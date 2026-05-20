import {
  Alert,
  Avatar,
  Badge,
  Button,
  Card,
  Dropdown,
  Empty,
  Input,
  List,
  Modal,
  Space,
  Tag,
  Typography,
  message,
} from 'antd';
import {
  DownloadOutlined,
  EditOutlined,
  ExclamationCircleFilled,
  CloseOutlined,
  CheckOutlined,
  FileImageOutlined,
  FileOutlined,
  FilePdfOutlined,
  FileTextOutlined,
  FileWordOutlined,
  LoadingOutlined,
  MessageOutlined,
  MoreOutlined,
  PaperClipOutlined,
  SearchOutlined,
  SendOutlined,
  WarningOutlined,
} from '@ant-design/icons';
import type { MenuProps } from 'antd';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { type KeyboardEvent, type ReactNode, type UIEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import COS from 'cos-js-sdk-v5';
import { apiGet, apiPost } from '../services/http';
import { createChatClient } from '../services/ws';
import RefreshButton from '../components/RefreshButton';
import FilePreviewModal, { type IPreviewFile, type PreviewFileType } from '../components/FilePreviewModal';
import type { TRootState } from '../store';
import type { IAppeal, IChatFileUploadResult, IChatMessage, IChatSession, IChatUploadCredential, IOrder, IPageResult, ITask } from '../types/api';

type ChatClientState = 'pending' | 'failed';

interface IChatRenderMessage extends IChatMessage {
  clientState?: ChatClientState;
  clientLocalId?: string;
  errorMessage?: string;
}

interface IMessageAttachment {
  id: string;
  fileName: string;
  fileSize: number;
  fileUrl: string;
  objectKey?: string;
  isImage?: boolean;
  previewUrl?: string;
}

interface IResolvedSession extends IChatSession {
  resolvedTitle: string;
  lastMessageLower: string;
}

interface IChatFileSignedItem {
  objectKey: string;
  signedUrl: string;
  expireAt: string;
}

interface IChatFileBatchSignResult {
  items: IChatFileSignedItem[];
}

const INITIAL_PAGE_SIZE = 50;
const PAGE_SIZE_STEP = 30;
const CHAT_FILE_MAX_SIZE = 100 * 1024 * 1024;
const CHAT_CREDENTIAL_CACHE_PREFIX = 'chat-upload-cred:';

const taskSessionMatcher = /^(?:task_(\d+)_u_(\d+)_(\d+)|t(\d+)_(\d+)_(\d+))$/i;
const orderSessionMatcher = /^order_(\d+)$/i;
const appealSessionMatcher = /^ap_([0-9a-z]+)_s_[0-9a-z]+_u_([0-9a-z]+)$/i;
const messageLinkMatcher = /(https?:\/\/[^\s]+|\/api\/files\/chat\/public\/[^\s]+)/g;
const attachmentTitleMatcher = /^\[附件\]\s*(.+)$/;
const imageLinkMatcher = /\.(png|jpe?g|gif|webp|bmp|svg)(\?.*)?$/i;
const imageMimeMatcher = /^image\//i;
const TIMESTAMP_BREAK_MS = 30 * 60 * 1000;

const parseMessageTime = (value?: string): number | null => {
  if (!value) {
    return null;
  }
  const normalized = value.includes('T') ? value : value.replace(' ', 'T');
  const ms = Date.parse(normalized);
  return Number.isNaN(ms) ? null : ms;
};

const formatDividerTime = (value?: string): string => {
  const ms = parseMessageTime(value);
  if (ms == null) {
    return value || '';
  }
  return new Date(ms).toLocaleString('zh-CN', { hour12: false });
};

const roleSuffix = (viewerUserId: number | null, publisherUserId?: number, workerUserId?: number): string => {
  if (viewerUserId && publisherUserId && viewerUserId === publisherUserId) {
    return '需求方';
  }
  if (viewerUserId && workerUserId && viewerUserId === workerUserId) {
    return '接单方';
  }
  return '需求方或接单方';
};

const decodeBase36Id = (raw?: string): number | null => {
  if (!raw) {
    return null;
  }
  const parsed = Number.parseInt(raw, 36);
  return Number.isFinite(parsed) ? parsed : null;
};

const resolveOrderSide = (participantUserId: number | null, order?: IOrder): string | null => {
  if (!order || !participantUserId) {
    return null;
  }
  if (participantUserId === order.workerUserId) {
    return '接单方';
  }
  if (participantUserId === order.publisherUserId) {
    return '需求方';
  }
  return null;
};

const parseAppealSession = (sessionId: string): { appealId: number; participantUserId: number } | null => {
  const matched = sessionId.match(appealSessionMatcher);
  if (!matched) {
    return null;
  }
  const appealId = decodeBase36Id(matched[1]);
  const participantUserId = decodeBase36Id(matched[2]);
  if (!appealId || !participantUserId) {
    return null;
  }
  return { appealId, participantUserId };
};

const resolveSessionTitle = (
  session: IChatSession,
  taskTitleMap: Map<number, string>,
  orderMap: Map<number, IOrder>,
  appealOrderMap: Map<number, number>,
  viewerUserId: number | null,
): string => {
  // 优先使用自定义名称
  if (session.customName) {
    return session.customName;
  }
  const sessionId = session.sessionId;
  const taskMatch = sessionId.match(taskSessionMatcher);
  if (taskMatch) {
    const taskId = Number(taskMatch[1] ?? taskMatch[4]);
    const publisherUserId = Number(taskMatch[2] ?? taskMatch[5]);
    const workerUserId = Number(taskMatch[3] ?? taskMatch[6]);
    const title = taskTitleMap.get(taskId) || `需求 #${taskId}`;
    return `${title}（${roleSuffix(viewerUserId, publisherUserId, workerUserId)}）`;
  }

  const orderMatch = sessionId.match(orderSessionMatcher);
  if (orderMatch) {
    const orderId = Number(orderMatch[1]);
    const order = orderMap.get(orderId);
    if (order) {
      const title = taskTitleMap.get(order.taskId) || `需求 #${order.taskId}`;
      return `${title}（${roleSuffix(viewerUserId, order.publisherUserId, order.workerUserId)}）`;
    }
    return `订单会话 #${orderId}`;
  }

  const appealSession = parseAppealSession(sessionId);
  if (appealSession) {
    const orderId = appealOrderMap.get(appealSession.appealId);
    const order = orderId ? orderMap.get(orderId) : undefined;
    if (order) {
      const title = taskTitleMap.get(order.taskId) || `需求 #${order.taskId}`;
      const side = resolveOrderSide(appealSession.participantUserId, order) ?? roleSuffix(viewerUserId, order.publisherUserId, order.workerUserId);
      return `${title}（${side}）`;
    }
    return `申诉会话 #${appealSession.appealId}`;
  }

  return `会话 ${sessionId}`;
};

const isImageLink = (url: string): boolean => {
  if (imageLinkMatcher.test(url)) {
    return true;
  }
  return url.includes('/api/files/chat/public/') && /(png|jpe?g|gif|webp|bmp|svg)/i.test(url);
};

const renderTextWithBreak = (text: string, keyPrefix: string): ReactNode[] => {
  return text.split('\n').map((line, index, arr) => (
    <span key={`${keyPrefix}-${index}`}>
      {line}
      {index < arr.length - 1 ? <br /> : null}
    </span>
  ));
};

const getFileExt = (fileName: string, fileUrl: string): string => {
  const source = (fileName || fileUrl).split('?')[0];
  const index = source.lastIndexOf('.');
  if (index < 0) {
    return '';
  }
  return source.slice(index + 1).toLowerCase();
};

const renderFileIcon = (ext: string): ReactNode => {
  if (ext === 'pdf') {
    return <FilePdfOutlined />;
  }
  if (ext === 'doc' || ext === 'docx') {
    return <FileWordOutlined />;
  }
  if (ext === 'txt' || ext === 'md') {
    return <FileTextOutlined />;
  }
  if (['png', 'jpg', 'jpeg', 'gif', 'webp', 'bmp', 'svg'].includes(ext)) {
    return <FileImageOutlined />;
  }
  return <FileOutlined />;
};

const getPreviewFileType = (ext: string): PreviewFileType => {
  if (['png', 'jpg', 'jpeg', 'gif', 'webp', 'bmp', 'svg'].includes(ext)) {
    return 'image';
  }
  if (ext === 'pdf') {
    return 'pdf';
  }
  if (ext === 'txt' || ext === 'md') {
    return 'txt';
  }
  if (ext === 'doc' || ext === 'docx') {
    return 'doc';
  }
  return 'unknown';
};

const renderLinkText = (
  content: string,
  keyPrefix: string,
  resolveFileUrl?: (url: string) => string,
  onImageClick?: (url: string) => void,
): ReactNode[] => {
  const nodes: ReactNode[] = [];
  let cursor = 0;
  let linkIndex = 0;

  for (const match of content.matchAll(messageLinkMatcher)) {
    const matched = match[0];
    const start = match.index ?? 0;
    if (start > cursor) {
      nodes.push(...renderTextWithBreak(content.slice(cursor, start), `txt-${linkIndex}`));
    }

    const resolvedUrl = resolveFileUrl ? resolveFileUrl(matched) : matched;
    if (isImageLink(resolvedUrl)) {
      nodes.push(
        <button
          key={`img-link-${linkIndex}`}
          type="button"
          className="admin-chat-image-btn"
          onClick={() => onImageClick?.(matched)}
        >
          <img src={resolvedUrl} alt="chat-attachment" className="admin-chat-image" />
        </button>,
      );
    } else {
      nodes.push(
        <a key={`lnk-${linkIndex}`} href={resolvedUrl} target="_blank" rel="noreferrer" className="admin-chat-link">
          {resolvedUrl}
        </a>,
      );
    }

    cursor = start + matched.length;
    linkIndex += 1;
  }

  if (cursor < content.length) {
    nodes.push(...renderTextWithBreak(content.slice(cursor), `txt-tail-${linkIndex}`));
  }

  return nodes.length > 0 ? nodes : renderTextWithBreak(content, keyPrefix);
};

const renderMessageContent = (
  content: string,
  resolveFileUrl?: (url: string) => string,
  onPreview?: (url: string, name: string) => void,
  onDownload?: (url: string, name: string) => void,
): ReactNode[] => {
  const blocks = content.split(/\n{2,}/);
  const nodes: ReactNode[] = [];

  blocks.forEach((block, index) => {
    const trimmedBlock = block.trim();
    if (!trimmedBlock) {
      return;
    }
    const lines = trimmedBlock.split('\n');
    const attachmentMatch = lines[0]?.match(attachmentTitleMatcher);
    const fileUrl = (lines[1] ?? '').trim();
    if (attachmentMatch && fileUrl) {
      const resolvedFileUrl = resolveFileUrl ? resolveFileUrl(fileUrl) : fileUrl;
      const fileName = attachmentMatch[1].trim() || '附件';
      if (isImageLink(resolvedFileUrl)) {
        nodes.push(
          <button
            key={`img-link-${index}`}
            type="button"
            className="admin-chat-image-btn"
            onClick={() => onPreview?.(fileUrl, fileName)}
          >
            <img src={resolvedFileUrl} alt={fileName} className="admin-chat-image" />
          </button>,
        );
        return;
      }
      const ext = getFileExt(fileName, resolvedFileUrl);
      nodes.push(
        <button
          key={`file-link-${index}`}
          type="button"
          className="admin-chat-file-card"
          onClick={() => onPreview?.(fileUrl, fileName)}
        >
          <span className="admin-chat-file-icon">{renderFileIcon(ext)}</span>
          <span className="admin-chat-file-info">
            <Typography.Text className="admin-chat-file-name" ellipsis={{ tooltip: fileName }}>
              {fileName}
            </Typography.Text>
            <Typography.Text type="secondary" className="admin-chat-file-meta">
              {ext ? ext.toUpperCase() : 'FILE'}
            </Typography.Text>
          </span>
          <span
            className="admin-chat-file-action"
            onClick={(e) => {
              e.stopPropagation();
              onDownload?.(fileUrl, fileName);
            }}
            role="button"
            tabIndex={0}
          >
            <DownloadOutlined />
            下载
          </span>
        </button>,
      );
      return;
    }
    nodes.push(
      <span key={`text-${index}`} className="admin-chat-text-block">
        {renderLinkText(trimmedBlock, `seg-${index}`, resolveFileUrl, (url) => onPreview?.(url, '图片'))}
      </span>,
    );
  });

  if (nodes.length > 0) {
    return nodes;
  }
  return renderLinkText(content, 'txt-full', resolveFileUrl, (url) => onPreview?.(url, '图片'));
};

const isImageFile = (file: File): boolean => imageMimeMatcher.test(file.type) || imageLinkMatcher.test(file.name);
const createLocalMessageId = (): string => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
const revokePreviewUrl = (previewUrl?: string): void => {
  if (previewUrl?.startsWith('blob:')) {
    URL.revokeObjectURL(previewUrl);
  }
};
const releaseAttachmentPreviews = (items: IMessageAttachment[]): void => {
  items.forEach((item) => revokePreviewUrl(item.previewUrl));
};

const credentialMemoryCache = new Map<string, IChatUploadCredential>();

const buildCredentialCacheKey = (sessionId: string, file: File): string =>
  `${CHAT_CREDENTIAL_CACHE_PREFIX}${sessionId}:${file.name}:${file.size}:${file.lastModified}:${file.type}`;

const extractAttachmentFileUrls = (content: string): string[] => {
  const blocks = content.split(/\n{2,}/);
  const urls: string[] = [];
  blocks.forEach((block) => {
    const trimmedBlock = block.trim();
    if (!trimmedBlock) {
      return;
    }
    const lines = trimmedBlock.split('\n');
    const attachmentMatch = lines[0]?.match(attachmentTitleMatcher);
    const fileUrl = (lines[1] ?? '').trim();
    if (attachmentMatch && fileUrl) {
      urls.push(fileUrl);
    }
  });
  return urls;
};

const tryDecodeURIComponent = (raw: string): string => {
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
};

const extractObjectKeyFromFileUrl = (fileUrl: string): string | null => {
  if (!fileUrl) {
    return null;
  }
  try {
    const parsed = fileUrl.startsWith('http://') || fileUrl.startsWith('https://')
      ? new URL(fileUrl)
      : new URL(fileUrl, window.location.origin);
    const path = parsed.pathname || '';
    if (!path || path === '/') {
      return null;
    }
    const publicPrefix = '/api/files/chat/public/';
    if (path.startsWith(publicPrefix)) {
      return tryDecodeURIComponent(path.slice(publicPrefix.length));
    }
    return tryDecodeURIComponent(path.replace(/^\/+/, ''));
  } catch {
    return null;
  }
};

const isCredentialUsable = (credential: IChatUploadCredential | null): credential is IChatUploadCredential => {
  if (!credential) {
    return false;
  }
  const nowInSeconds = Math.floor(Date.now() / 1000);
  return credential.expiredTime - 30 > nowInSeconds;
};

const readCachedCredential = (cacheKey: string): IChatUploadCredential | null => {
  const memoryCredential = credentialMemoryCache.get(cacheKey) ?? null;
  if (isCredentialUsable(memoryCredential)) {
    return memoryCredential;
  }
  credentialMemoryCache.delete(cacheKey);

  const raw = sessionStorage.getItem(cacheKey);
  if (!raw) {
    return null;
  }
  try {
    const parsed = JSON.parse(raw) as IChatUploadCredential;
    if (!isCredentialUsable(parsed)) {
      sessionStorage.removeItem(cacheKey);
      return null;
    }
    credentialMemoryCache.set(cacheKey, parsed);
    return parsed;
  } catch {
    sessionStorage.removeItem(cacheKey);
    return null;
  }
};

const saveCachedCredential = (cacheKey: string, credential: IChatUploadCredential): void => {
  credentialMemoryCache.set(cacheKey, credential);
  sessionStorage.setItem(cacheKey, JSON.stringify(credential));
};

const clearCachedCredential = (cacheKey: string): void => {
  credentialMemoryCache.delete(cacheKey);
  sessionStorage.removeItem(cacheKey);
};

const shouldRetryWithNewCredential = (error: unknown): boolean => {
  const typed = error as {
    code?: string;
    errorCode?: string;
    statusCode?: number;
    status?: number;
    message?: string;
  };
  const code = typed.code ?? typed.errorCode ?? '';
  const statusCode = typed.statusCode ?? typed.status ?? 0;
  const message = String(typed.message ?? '').toLowerCase();
  return (
    code === 'ExpiredToken' ||
    code === 'SignatureDoesNotMatch' ||
    code === 'AccessDenied' ||
    statusCode === 403 ||
    message.includes('expired') ||
    message.includes('signature') ||
    message.includes('accessdenied') ||
    message.includes('status code 403')
  );
};

const uploadToCosUsingCredential = async (file: File, credential: IChatUploadCredential): Promise<void> => {
  const cos = new COS({
    SecretId: credential.tmpSecretId,
    SecretKey: credential.tmpSecretKey,
    SecurityToken: credential.sessionToken,
    StartTime: credential.startTime,
    ExpiredTime: credential.expiredTime,
  });
  await new Promise<void>((resolve, reject) => {
    cos.putObject(
      {
        Bucket: credential.tempBucket,
        Region: credential.region,
        Key: credential.tempObjectKey,
        Body: file,
        ContentType: file.type || 'application/octet-stream',
      },
      (error) => {
        if (error) {
          reject(error);
          return;
        }
        resolve();
      },
    );
  });
};

const buildAttachmentMessage = (attachment: IMessageAttachment): string => `[附件] ${attachment.fileName}\n${attachment.fileUrl}`;

const ChatPage = () => {
  const userId = useSelector((state: TRootState) => state.auth.userId);
  const token = localStorage.getItem('accessToken') ?? '';
  const [selectedSessionId, setSelectedSessionId] = useState<string>('');
  const [content, setContent] = useState('');
  const [keyword, setKeyword] = useState('');
  const [messagePageSize, setMessagePageSize] = useState(INITIAL_PAGE_SIZE);
  const [attachments, setAttachments] = useState<IMessageAttachment[]>([]);
  const [uploadingAttachment, setUploadingAttachment] = useState(false);
  const [wsConnected, setWsConnected] = useState(false);
  const [signedImageUrlMap, setSignedImageUrlMap] = useState<Record<string, string>>({});
  const [previewFile, setPreviewFile] = useState<IPreviewFile | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  // Rename modal state
  const [renameModalOpen, setRenameModalOpen] = useState(false);
  const [renameTargetSession, setRenameTargetSession] = useState<IResolvedSession | null>(null);
  const [renameInputValue, setRenameInputValue] = useState('');
  const [renameError, setRenameError] = useState<string | null>(null);
  // Delete confirm modal state
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleteTargetSession, setDeleteTargetSession] = useState<IResolvedSession | null>(null);
  const [messageApi, contextHolder] = message.useMessage();
  const queryClient = useQueryClient();
  const pendingReadSessionSet = useRef(new Set<string>());
  const fileInputRef = useRef<HTMLInputElement>(null);
  const clientRef = useRef(createChatClient(token));
  const chatBodyRef = useRef<HTMLDivElement>(null);
  const shouldScrollToBottomRef = useRef(true);
  const resolveErrorMessage = (error: unknown, fallback: string): string => {
    const payloadMessage = (error as { response?: { data?: { message?: string } } })?.response?.data?.message;
    if (typeof payloadMessage === 'string' && payloadMessage.trim()) {
      return payloadMessage;
    }
    if (error instanceof Error && error.message) {
      return error.message;
    }
    return fallback;
  };

  const sessionQuery = useQuery({
    queryKey: ['chat-sessions', userId],
    enabled: userId !== null,
    queryFn: async (): Promise<IChatSession[]> => apiGet<IChatSession[]>('/api/admin/chat/sessions', { params: { userId } }),
  });

  const taskQuery = useQuery({
    queryKey: ['admin-chat-task-map'],
    queryFn: async (): Promise<ITask[]> => apiGet<ITask[]>('/api/admin/tasks/review'),
    staleTime: 30_000,
  });

  const orderQuery = useQuery({
    queryKey: ['admin-chat-order-map'],
    queryFn: async (): Promise<IOrder[]> => apiGet<IOrder[]>('/api/admin/orders'),
    staleTime: 30_000,
  });

  const appealQuery = useQuery({
    queryKey: ['admin-chat-appeal-map'],
    queryFn: async (): Promise<IPageResult<IAppeal>> => apiGet<IPageResult<IAppeal>>('/api/admin/appeals', {
      params: { pageNo: 1, pageSize: 1000 },
    }),
    staleTime: 30_000,
  });

  const historyQuery = useQuery({
    queryKey: ['chat-history', selectedSessionId, messagePageSize],
    enabled: selectedSessionId.length > 0,
    queryFn: async (): Promise<IChatRenderMessage[]> =>
      apiGet<IChatRenderMessage[]>('/api/admin/chat/history', {
        params: { sessionId: selectedSessionId, pageNo: 1, pageSize: messagePageSize },
      }),
  });

  useEffect(() => {
    const client = clientRef.current;
    client.onConnect = () => setWsConnected(true);
    client.onDisconnect = () => setWsConnected(false);
    client.onStompError = () => messageApi.error('会话服务连接失败');
    client.activate();
    return () => {
      client.deactivate();
    };
  }, [messageApi]);

  useEffect(() => {
    const client = clientRef.current;
    if (!selectedSessionId || !wsConnected || !client.connected) {
      return;
    }
    const subscription = client.subscribe(`/topic/session.${selectedSessionId}`, async (msg) => {
      const body = JSON.parse(msg.body) as IChatMessage;
      await queryClient.invalidateQueries({ queryKey: ['chat-history', selectedSessionId] });
      await queryClient.invalidateQueries({ queryKey: ['chat-sessions', userId] });
      if (userId !== null) {
        await apiPost('/api/admin/chat/sessions/' + selectedSessionId + '/read', { userId, lastReadSeq: body.seq });
      }
    });
    return () => {
      subscription.unsubscribe();
    };
  }, [queryClient, selectedSessionId, userId, wsConnected]);

  const markReadMutation = useMutation({
    mutationFn: async (sessionId: string): Promise<void> => {
      if (userId === null) {
        throw new Error('NO_USER_ID');
      }
      await apiPost(`/api/admin/chat/sessions/${sessionId}/read`, { userId });
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['chat-sessions', userId] });
    },
  });

  const topMutation = useMutation({
    mutationFn: async (params: { sessionId: string; topFlag: number }): Promise<void> => {
      if (userId === null) {
        throw new Error('NO_USER_ID');
      }
      await apiPost(`/api/admin/chat/sessions/${params.sessionId}/top`, undefined, {
        params: { userId, topFlag: params.topFlag },
      });
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['chat-sessions', userId] });
    },
  });

  const muteMutation = useMutation({
    mutationFn: async (params: { sessionId: string; muteFlag: number }): Promise<void> => {
      if (userId === null) {
        throw new Error('NO_USER_ID');
      }
      await apiPost(`/api/admin/chat/sessions/${params.sessionId}/mute`, undefined, {
        params: { userId, muteFlag: params.muteFlag },
      });
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['chat-sessions', userId] });
    },
  });

  const deleteViewMutation = useMutation({
    mutationFn: async (sessionId: string): Promise<void> => {
      if (userId === null) {
        throw new Error('NO_USER_ID');
      }
      await apiPost(`/api/admin/chat/sessions/${sessionId}/delete-view`, undefined, { params: { userId } });
    },
    onSuccess: async () => {
      messageApi.success('会话视图已删除');
      if (selectedSessionId) {
        setSelectedSessionId('');
      }
      await queryClient.invalidateQueries({ queryKey: ['chat-sessions', userId] });
    },
  });

  const renameMutation = useMutation({
    mutationFn: async (params: { sessionId: string; customName: string }): Promise<void> => {
      if (userId === null) {
        throw new Error('NO_USER_ID');
      }
      await apiPost(`/api/admin/chat/sessions/${params.sessionId}/rename`, undefined, {
        params: { userId, customName: params.customName },
      });
    },
    onSuccess: async () => {
      messageApi.success('会话已重命名');
      await queryClient.invalidateQueries({ queryKey: ['chat-sessions', userId] });
    },
    onError: (error) => {
      messageApi.error(resolveErrorMessage(error, '重命名失败'));
    },
  });

  const handleRename = (session: IResolvedSession) => {
    setRenameTargetSession(session);
    setRenameInputValue(session.customName || session.resolvedTitle || '');
    setRenameError(null);
    setRenameModalOpen(true);
  };

  const handleConfirmRename = async () => {
    if (!renameTargetSession) return;
    const trimmed = renameInputValue.trim();
    if (!trimmed) {
      setRenameError('会话名称不能为空');
      return;
    }
    if (trimmed.length > 50) {
      setRenameError('会话名称不能超过50个字符');
      return;
    }
    const currentName = renameTargetSession.customName || renameTargetSession.resolvedTitle || '';
    if (trimmed === currentName) {
      setRenameModalOpen(false);
      setRenameTargetSession(null);
      return;
    }
    try {
      await renameMutation.mutateAsync({ sessionId: renameTargetSession.sessionId, customName: trimmed });
      setRenameModalOpen(false);
      setRenameTargetSession(null);
    } catch {
      // 错误已在 mutation onError 中处理
    }
  };

  const handleCancelRename = () => {
    setRenameModalOpen(false);
    setRenameTargetSession(null);
    setRenameInputValue('');
    setRenameError(null);
  };

  const handleDelete = (session: IResolvedSession) => {
    setDeleteTargetSession(session);
    setDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTargetSession) return;
    try {
      await deleteViewMutation.mutateAsync(deleteTargetSession.sessionId);
      setDeleteModalOpen(false);
      setDeleteTargetSession(null);
    } catch {
      // 错误已在 mutation onError 中处理
    }
  };

  const handleCancelDelete = () => {
    setDeleteModalOpen(false);
    setDeleteTargetSession(null);
  };

  const sendMutation = useMutation<IChatMessage, unknown, { content: string; localId: string }, { localId: string }>({
    mutationFn: async ({ content: messageContent }) => {
      if (!selectedSessionId || userId === null) {
        throw new Error('NO_SESSION');
      }
      const queryKey = ['chat-history', selectedSessionId, messagePageSize] as const;
      const historyList = queryClient.getQueryData<IChatRenderMessage[]>(queryKey) ?? [];
      const lastSeq = historyList.reduce((maxSeq, item) => {
        return item.seq > maxSeq ? item.seq : maxSeq;
      }, 0);
      const payload = { sessionId: selectedSessionId, senderId: userId, content: messageContent, lastSeq };
      const client = clientRef.current;
      if (wsConnected && client.connected) {
        client.publish({
          destination: '/app/chat.send',
          body: JSON.stringify(payload),
        });
        return {
          id: -Date.now(),
          sessionId: selectedSessionId,
          senderId: userId,
          content: messageContent,
          seq: 0,
          createTime: new Date().toISOString(),
        };
      }
      return apiPost<IChatMessage>('/api/admin/chat/send', payload);
    },
    onMutate: async ({ content: messageContent, localId }) => {
      const queryKey = ['chat-history', selectedSessionId, messagePageSize] as const;
      await queryClient.cancelQueries({ queryKey });
      const optimisticMessage: IChatRenderMessage = {
        id: -Date.now(),
        sessionId: selectedSessionId,
        senderId: userId || 0,
        content: messageContent,
        seq: 0,
        createTime: new Date().toISOString().slice(0, 19).replace('T', ' '),
        clientState: 'pending',
        clientLocalId: localId,
      };
      queryClient.setQueryData<IChatRenderMessage[]>(queryKey, (old = []) => [...old, optimisticMessage]);
      return { localId };
    },
    onSuccess: async (savedMessage, _, context) => {
      if (savedMessage.id > 0) {
        const queryKey = ['chat-history', selectedSessionId, messagePageSize] as const;
        queryClient.setQueryData<IChatRenderMessage[]>(queryKey, (old = []) => old.map((item) => (
          item.clientLocalId === context?.localId ? { ...savedMessage } : item
        )));
      }
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['chat-history', selectedSessionId] }),
        queryClient.invalidateQueries({ queryKey: ['chat-sessions', userId] }),
      ]);
    },
    onError: (error, _, context) => {
      const queryKey = ['chat-history', selectedSessionId, messagePageSize] as const;
      queryClient.setQueryData<IChatRenderMessage[]>(queryKey, (old = []) => old.map((item) => (
        item.clientLocalId === context?.localId
          ? { ...item, clientState: 'failed', errorMessage: resolveErrorMessage(error, '消息发送失败') }
          : item
      )));
      messageApi.error(resolveErrorMessage(error, '消息发送失败，请稍后重试。'));
    },
  });

  const taskTitleMap = useMemo(() => {
    const map = new Map<number, string>();
    (taskQuery.data ?? []).forEach((task) => {
      map.set(task.id, task.title);
    });
    return map;
  }, [taskQuery.data]);

  const orderMap = useMemo(() => {
    const map = new Map<number, IOrder>();
    (orderQuery.data ?? []).forEach((order) => {
      map.set(order.id, order);
    });
    return map;
  }, [orderQuery.data]);

  const appealOrderMap = useMemo(() => {
    const map = new Map<number, number>();
    (appealQuery.data?.records ?? []).forEach((appeal) => {
      map.set(appeal.id, appeal.orderId);
    });
    return map;
  }, [appealQuery.data]);

  const resolvedSessions = useMemo<IResolvedSession[]>(() => {
    return (sessionQuery.data ?? []).map((item) => ({
      ...item,
      resolvedTitle: resolveSessionTitle(item, taskTitleMap, orderMap, appealOrderMap, userId),
      lastMessageLower: String(item.lastMessage ?? '').toLowerCase(),
    }));
  }, [appealOrderMap, orderMap, sessionQuery.data, taskTitleMap, userId]);

  const visibleSessions = useMemo(() => {
    const query = keyword.trim().toLowerCase();
    if (!query) {
      return resolvedSessions;
    }
    return resolvedSessions.filter((item) => {
      const sid = item.sessionId.toLowerCase();
      return item.resolvedTitle.toLowerCase().includes(query) || sid.includes(query) || item.lastMessageLower.includes(query);
    });
  }, [keyword, resolvedSessions]);

  useEffect(() => {
    if (visibleSessions.length === 0) {
      setSelectedSessionId('');
      return;
    }
    if (!selectedSessionId) {
      setSelectedSessionId(visibleSessions[0].sessionId);
      return;
    }
    if (!visibleSessions.some((item) => item.sessionId === selectedSessionId)) {
      setSelectedSessionId(visibleSessions[0].sessionId);
    }
  }, [selectedSessionId, visibleSessions]);

  useEffect(() => {
    setMessagePageSize(INITIAL_PAGE_SIZE);
    setAttachments((prev) => {
      releaseAttachmentPreviews(prev);
      return [];
    });
    // Reset scroll flag when switching sessions
    shouldScrollToBottomRef.current = true;
  }, [selectedSessionId]);

  useEffect(() => () => {
    releaseAttachmentPreviews(attachments);
  }, [attachments]);

  const messages = useMemo(() => historyQuery.data ?? [], [historyQuery.data]);

  // Auto-scroll to bottom when messages load or new messages arrive
  useEffect(() => {
    if (messages.length > 0 && chatBodyRef.current && shouldScrollToBottomRef.current) {
      const container = chatBodyRef.current;
      container.scrollTop = container.scrollHeight;
    }
  }, [messages]);

  // Scroll to bottom when new message is sent (optimistic update)
  useEffect(() => {
    const lastMessage = messages[messages.length - 1];
    if (lastMessage?.senderId === userId && lastMessage?.clientState === 'pending') {
      if (chatBodyRef.current) {
        const container = chatBodyRef.current;
        container.scrollTop = container.scrollHeight;
      }
    }
  }, [messages, userId]);

  useEffect(() => {
    let cancelled = false;
    if (messages.length === 0) {
      setSignedImageUrlMap({});
      return () => {
        cancelled = true;
      };
    }
    const imageUrls = new Set<string>();
    const objectKeySet = new Set<string>();
    const objectKeyToRawUrls = new Map<string, string[]>();
    messages.forEach((item) => {
      extractAttachmentFileUrls(item.content)
        .filter((url) => isImageLink(url))
        .forEach((url) => {
          imageUrls.add(url);
          const objectKey = extractObjectKeyFromFileUrl(url);
          if (!objectKey) {
            return;
          }
          objectKeySet.add(objectKey);
          const list = objectKeyToRawUrls.get(objectKey) ?? [];
          list.push(url);
          objectKeyToRawUrls.set(objectKey, list);
        });
    });
    if (objectKeySet.size === 0) {
      setSignedImageUrlMap({});
      return () => {
        cancelled = true;
      };
    }
    (async () => {
      try {
        const payload = await apiPost<IChatFileBatchSignResult>('/api/files/chat/sign-urls', {
          objectKeys: Array.from(objectKeySet),
        });
        if (cancelled) {
          return;
        }
        const resolvedMap: Record<string, string> = {};
        payload.items.forEach((item) => {
          const rawUrls = objectKeyToRawUrls.get(item.objectKey) ?? [];
          rawUrls.forEach((rawUrl) => {
            resolvedMap[rawUrl] = item.signedUrl;
          });
        });
        imageUrls.forEach((rawUrl) => {
          if (!resolvedMap[rawUrl]) {
            resolvedMap[rawUrl] = rawUrl;
          }
        });
        setSignedImageUrlMap(resolvedMap);
      } catch {
        if (cancelled) {
          return;
        }
        setSignedImageUrlMap({});
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [messages]);

  const resolveDisplayFileUrl = useCallback((url: string): string => {
    return signedImageUrlMap[url] ?? url;
  }, [signedImageUrlMap]);

  const handleOpenPreview = useCallback((fileUrl: string, fileName: string) => {
    const ext = getFileExt(fileName, fileUrl);
    const type = getPreviewFileType(ext);
    const resolvedUrl = resolveDisplayFileUrl(fileUrl);
    setPreviewFile({
      url: resolvedUrl,
      name: fileName,
      type,
    });
    setPreviewOpen(true);
  }, [resolveDisplayFileUrl]);

  const handleClosePreview = () => {
    setPreviewOpen(false);
    setTimeout(() => setPreviewFile(null), 300);
  };

  const handleDownloadFile = useCallback((fileUrl: string, fileName: string) => {
    const resolvedUrl = resolveDisplayFileUrl(fileUrl);
    const link = document.createElement('a');
    link.href = resolvedUrl;
    link.download = fileName;
    link.target = '_blank';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, [resolveDisplayFileUrl]);

  const markSessionReadIfNeeded = useCallback((session?: IResolvedSession) => {
    if (!session || session.unreadCount <= 0) {
      return;
    }
    if (pendingReadSessionSet.current.has(session.sessionId)) {
      return;
    }
    pendingReadSessionSet.current.add(session.sessionId);
    markReadMutation.mutate(session.sessionId, {
      onSettled: () => {
        pendingReadSessionSet.current.delete(session.sessionId);
      },
    });
  }, [markReadMutation]);

  const activeSession = useMemo(
    () => visibleSessions.find((item) => item.sessionId === selectedSessionId),
    [selectedSessionId, visibleSessions],
  );

  useEffect(() => {
    markSessionReadIfNeeded(activeSession);
  }, [activeSession, markSessionReadIfNeeded]);

  const fetchUploadCredential = async (sessionId: string, file: File): Promise<IChatUploadCredential> => {
    return apiPost<IChatUploadCredential>('/api/files/chat/upload-credential', {
      sessionId,
      fileName: file.name,
      contentType: file.type || '',
      fileSize: file.size,
    });
  };

  const uploadChatFile = async (file: File, sessionId: string): Promise<IMessageAttachment | null> => {
    if (file.size > CHAT_FILE_MAX_SIZE) {
      messageApi.error(`文件 ${file.name} 超过 100MB，无法上传。`);
      return null;
    }
    const cacheKey = buildCredentialCacheKey(sessionId, file);
    try {
      let credential = readCachedCredential(cacheKey);
      if (!credential) {
        credential = await fetchUploadCredential(sessionId, file);
        saveCachedCredential(cacheKey, credential);
      }
      try {
        await uploadToCosUsingCredential(file, credential);
      } catch (cosError) {
        if (!shouldRetryWithNewCredential(cosError)) {
          throw cosError;
        }
        clearCachedCredential(cacheKey);
        credential = await fetchUploadCredential(sessionId, file);
        saveCachedCredential(cacheKey, credential);
        await uploadToCosUsingCredential(file, credential);
      }

      const result = await apiPost<IChatFileUploadResult>('/api/files/chat/commit', {
        sessionId,
        tempObjectKey: credential.tempObjectKey,
        originalFileName: file.name,
        contentType: file.type || '',
      });
      clearCachedCredential(cacheKey);
      const imageFile = isImageFile(file);
      return {
        id: createLocalMessageId(),
        fileName: result.originalFileName || file.name,
        fileSize: result.fileSize || file.size,
        fileUrl: result.fileUrl,
        objectKey: result.objectKey,
        isImage: imageFile,
        previewUrl: imageFile ? URL.createObjectURL(file) : undefined,
      };
    } catch (error) {
      messageApi.error(resolveErrorMessage(error, `文件 ${file.name} 上传失败。`));
      return null;
    }
  };

  const handlePickFiles = async (files: File[]) => {
    if (!files.length || !selectedSessionId) {
      return;
    }
    setUploadingAttachment(true);
    try {
      const uploaded = await Promise.all(files.map((file) => uploadChatFile(file, selectedSessionId)));
      const valid = uploaded.filter((item): item is IMessageAttachment => Boolean(item));
      if (valid.length > 0) {
        setAttachments((prev) => [...prev, ...valid]);
        messageApi.success(`已上传 ${valid.length} 个附件`);
      }
    } finally {
      setUploadingAttachment(false);
    }
  };

  const removeAttachment = (id: string) => {
    setAttachments((prev) => {
      const target = prev.find((item) => item.id === id);
      revokePreviewUrl(target?.previewUrl);
      return prev.filter((item) => item.id !== id);
    });
  };

  const sessionMenu = (record: IResolvedSession): MenuProps => ({
    items: [
      { key: 'open', label: '打开会话' },
      { key: 'read', label: '标记已读' },
      { key: 'rename', label: '重命名' },
      { key: 'top', label: record.topFlag === 1 ? '取消置顶' : '置顶' },
      { key: 'mute', label: record.muteFlag === 1 ? '取消免打扰' : '免打扰' },
      { type: 'divider' },
      { key: 'delete', label: '隐藏会话', danger: true },
    ],
    onClick: ({ key }) => {
      if (key === 'open') {
        setSelectedSessionId(record.sessionId);
        return;
      }
      if (key === 'read') {
        markReadMutation.mutate(record.sessionId);
        return;
      }
      if (key === 'rename') {
        handleRename(record);
        return;
      }
      if (key === 'top') {
        topMutation.mutate({ sessionId: record.sessionId, topFlag: record.topFlag === 1 ? 0 : 1 });
        return;
      }
      if (key === 'mute') {
        muteMutation.mutate({ sessionId: record.sessionId, muteFlag: record.muteFlag === 1 ? 0 : 1 });
        return;
      }
      if (key === 'delete') {
        deleteViewMutation.mutate(record.sessionId);
      }
    },
  });

  const submitMessage = async () => {
    const text = content.trim();
    if (!text && attachments.length === 0) {
      return;
    }
    if (!selectedSessionId) {
      return;
    }
    const sendingAttachments = [...attachments];
    releaseAttachmentPreviews(sendingAttachments);
    setContent('');
    setAttachments([]);
    try {
      for (const attachment of sendingAttachments) {
        const localId = createLocalMessageId();
        await sendMutation.mutateAsync({ content: buildAttachmentMessage(attachment), localId });
      }
      if (text) {
        const localId = createLocalMessageId();
        await sendMutation.mutateAsync({ content: text, localId });
      }
    } catch {
      // error toast already handled in mutation callbacks
    }
  };

  const canSubmit = Boolean(selectedSessionId) && !sendMutation.isPending && (content.trim().length > 0 || attachments.length > 0);

  const handleComposerPressEnter = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.shiftKey || event.nativeEvent.isComposing) {
      return;
    }
    event.preventDefault();
    if (canSubmit) {
      void submitMessage();
    }
  };

  const handleMessageScroll = (event: UIEvent<HTMLElement>) => {
    const target = event.currentTarget;
    const remain = target.scrollHeight - target.scrollTop - target.clientHeight;
    if (remain > 24 || historyQuery.isFetching || messages.length < messagePageSize) {
      return;
    }
    setMessagePageSize((prev) => prev + PAGE_SIZE_STEP);
  };

  return (
    <div className="admin-page-stack">
      {contextHolder}
      <Card
        className="admin-data-card"
        title="客服会话中心"
        extra={(
          <RefreshButton
            onRefresh={async () => {
              await sessionQuery.refetch();
              await appealQuery.refetch();
              if (selectedSessionId) {
                await historyQuery.refetch();
              }
            }}
          />
        )}
      >
        <div className="admin-message-layout">
          <section className="admin-message-session-panel">
            <div className="admin-message-session-head">
              <div className="admin-message-kpis">
                <Badge count={resolvedSessions.reduce((sum, item) => sum + (item.unreadCount || 0), 0)}>
                  <Typography.Text strong>会话总数 {resolvedSessions.length}</Typography.Text>
                </Badge>
              </div>
              <Input
                allowClear
                prefix={<SearchOutlined />}
                placeholder="搜索会话/消息"
                value={keyword}
                onChange={(event) => setKeyword(event.target.value)}
              />
            </div>

            <div className="admin-message-session-scroll">
              {sessionQuery.isLoading ? <Typography.Text type="secondary">加载会话中...</Typography.Text> : null}
              {!sessionQuery.isLoading && visibleSessions.length === 0 ? <Empty description="暂无会话" /> : null}
              {!sessionQuery.isLoading && visibleSessions.length > 0 ? (
                <List
                  dataSource={visibleSessions}
                  renderItem={(item) => (
                    <List.Item
                      className={`admin-message-session-item ${item.sessionId === selectedSessionId ? 'active' : ''}`}
                      onClick={() => {
                        setSelectedSessionId(item.sessionId);
                        markSessionReadIfNeeded(item);
                      }}
                    >
                      <List.Item.Meta
                        avatar={<Avatar className="admin-message-avatar" icon={<MessageOutlined />} />}
                        title={(
                          <Space size={6}>
                            <Typography.Text strong>{item.resolvedTitle}</Typography.Text>
                            {item.topFlag === 1 ? <Tag color="gold">置顶</Tag> : null}
                            {item.muteFlag === 1 ? <Tag>免打扰</Tag> : null}
                            {item.unreadCount > 0 ? <Tag color="red">未读 {item.unreadCount}</Tag> : null}
                          </Space>
                        )}
                        description={(
                          <Space direction="vertical" size={2} style={{ maxWidth: '100%' }}>
                            <Typography.Text ellipsis={{ tooltip: item.lastMessage }}>
                              {item.lastMessage
                                ? item.lastMessage.length > 30
                                  ? `${item.lastMessage.slice(0, 30)}...`
                                  : item.lastMessage
                                : '暂无消息'}
                            </Typography.Text>
                            <Typography.Text type="secondary">{item.lastMessageTime || '-'}</Typography.Text>
                          </Space>
                        )}
                      />
                    </List.Item>
                  )}
                />
              ) : null}
            </div>
          </section>

          <section className="admin-message-chat-panel">
            {!activeSession ? <Empty description="请选择会话" /> : null}
            {activeSession ? (
              <div className="admin-message-chat-layout">
                <div className="admin-message-chat-head">
                  <Space style={{ width: '100%', justifyContent: 'space-between' }} wrap>
                    <Space>
                      <Avatar className="admin-message-avatar" icon={<MessageOutlined />} />
                      <div>
                        <Typography.Title level={5} style={{ margin: 0 }}>
                          {activeSession.resolvedTitle}
                        </Typography.Title>
                        <Typography.Text type="secondary">会话ID：{activeSession.sessionId}</Typography.Text>
                      </div>
                    </Space>
                    <Space>
                      <Dropdown
                        menu={{
                          items: [
                            { key: 'read', label: '标记已读' },
                            { key: 'rename', label: '重命名' },
                            { key: 'top', label: activeSession.topFlag === 1 ? '取消置顶' : '置顶' },
                            { key: 'mute', label: activeSession.muteFlag === 1 ? '取消免打扰' : '免打扰' },
                            { type: 'divider' },
                            { key: 'delete', label: '隐藏会话', danger: true },
                          ],
                          onClick: ({ key }) => {
                            if (key === 'read') {
                              markReadMutation.mutate(activeSession.sessionId);
                            } else if (key === 'rename') {
                              handleRename(activeSession);
                            } else if (key === 'top') {
                              topMutation.mutate({ sessionId: activeSession.sessionId, topFlag: activeSession.topFlag === 1 ? 0 : 1 });
                            } else if (key === 'mute') {
                              muteMutation.mutate({ sessionId: activeSession.sessionId, muteFlag: activeSession.muteFlag === 1 ? 0 : 1 });
                            } else if (key === 'delete') {
                              handleDelete(activeSession);
                            }
                          },
                        }}
                        trigger={['click']}
                        placement="bottomRight"
                      >
                        <Button type="text" icon={<MoreOutlined />} />
                      </Dropdown>
                      {activeSession.unreadCount > 0 ? <Tag color="orange">未读 {activeSession.unreadCount}</Tag> : <Tag color="green">已读</Tag>}
                      {activeSession.muteFlag === 1 ? <Tag>免打扰</Tag> : null}
                    </Space>
                  </Space>
                </div>

                <div className="admin-message-chat-body" ref={chatBodyRef} onScroll={handleMessageScroll}>
                  {historyQuery.isLoading ? <Typography.Text type="secondary">加载消息中...</Typography.Text> : null}
                  {historyQuery.isError ? (
                    <Alert showIcon type="error" message={resolveErrorMessage(historyQuery.error, '消息记录加载失败')} />
                  ) : null}
                  {!historyQuery.isLoading && !historyQuery.isError && messages.length === 0 ? (
                    <Empty description="当前会话暂无消息" image={Empty.PRESENTED_IMAGE_SIMPLE} />
                  ) : null}

                  {!historyQuery.isLoading && !historyQuery.isError && messages.length > 0 ? (
                    <List
                      className="admin-message-chat-list"
                      dataSource={messages}
                      renderItem={(item, index) => {
                        const mine = item.senderId === userId;
                        const previous = index > 0 ? messages[index - 1] : undefined;
                        const currentTime = parseMessageTime(item.createTime);
                        const previousTime = parseMessageTime(previous?.createTime);
                        const showDivider = index === 0
                          || currentTime == null
                          || previousTime == null
                          || currentTime - previousTime >= TIMESTAMP_BREAK_MS;
                        return (
                          <>
                            {showDivider ? (
                              <div className="admin-message-time-divider">{formatDividerTime(item.createTime)}</div>
                            ) : null}
                            <List.Item className={`admin-message-chat-item ${mine ? 'mine' : ''}`}>
                              <div className={`admin-message-bubble ${mine ? 'mine' : ''}`}>
                                <div className="admin-message-content">
                                  {mine && item.clientState === 'pending' ? <LoadingOutlined className="admin-message-inline-status pending" /> : null}
                                  {mine && item.clientState === 'failed' ? (
                                    <ExclamationCircleFilled className="admin-message-inline-status failed" title={item.errorMessage || '发送失败'} />
                                  ) : null}
                                  <div className="admin-message-content-body">{renderMessageContent(item.content, resolveDisplayFileUrl, handleOpenPreview, handleDownloadFile)}</div>
                                </div>
                              </div>
                            </List.Item>
                          </>
                        );
                      }}
                    />
                  ) : null}
                </div>

                <div className="admin-message-input-wrap">
                  {attachments.length > 0 && (
                    <div className="admin-message-attachment-strip">
                      {attachments.map((item) => {
                        const ext = getFileExt(item.fileName, item.fileUrl);
                        return (
                          <div key={item.id} className="admin-message-attachment-chip">
                            {item.isImage && item.previewUrl ? (
                              <img src={item.previewUrl} alt={item.fileName} className="admin-message-attachment-chip-thumb" />
                            ) : (
                              <span className="admin-message-attachment-chip-icon">{renderFileIcon(ext)}</span>
                            )}
                            <span className="admin-message-attachment-chip-name" title={item.fileName}>
                              {item.fileName.length > 20 ? `${item.fileName.slice(0, 20)}...` : item.fileName}
                            </span>
                            <span className="admin-message-attachment-chip-size">{(item.fileSize / 1024).toFixed(0)}KB</span>
                            <button
                              type="button"
                              className="admin-message-attachment-chip-remove"
                              onClick={() => removeAttachment(item.id)}
                              title="移除"
                            >
                              ×
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  <div className="admin-message-composer">
                    <input
                      ref={fileInputRef}
                      type="file"
                      multiple
                      hidden
                      onChange={async (event) => {
                        const files = Array.from(event.target.files ?? []);
                        await handlePickFiles(files);
                        event.target.value = '';
                      }}
                    />
                    <button
                      type="button"
                      className="admin-message-composer-attach"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={uploadingAttachment || !selectedSessionId}
                      title="添加附件"
                    >
                      {uploadingAttachment ? <LoadingOutlined /> : <PaperClipOutlined />}
                    </button>

                    <Input.TextArea
                      className="admin-message-composer-input"
                      value={content}
                      onChange={(event) => setContent(event.target.value)}
                      autoSize={{ minRows: 1, maxRows: 6 }}
                      onPressEnter={handleComposerPressEnter}
                      placeholder={selectedSessionId ? '输入消息...' : '请选择会话'}
                      disabled={!selectedSessionId}
                    />

                    <button
                      type="button"
                      className="admin-message-composer-send"
                      onClick={submitMessage}
                      disabled={!canSubmit}
                    >
                      <SendOutlined />
                    </button>
                  </div>

                  <div className="admin-message-composer-hint">
                    <span>Enter 发送 · Shift + Enter 换行</span>
                    <span>{content.length} 字</span>
                  </div>
                </div>
              </div>
            ) : null}
          </section>
        </div>
      </Card>
      <FilePreviewModal open={previewOpen} file={previewFile} onClose={handleClosePreview} />

      {/* 重命名模态框 */}
      <Modal
        title={
          <div style={{ textAlign: 'center' }}>
            <div
              style={{
                width: 64,
                height: 64,
                margin: '0 auto 16px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <EditOutlined style={{ fontSize: 28, color: '#ffffff' }} />
            </div>
            <Typography.Title level={5} style={{ margin: 0, color: '#1e1b4b', fontWeight: 600 }}>
              重命名会话
            </Typography.Title>
          </div>
        }
        open={renameModalOpen}
        onCancel={handleCancelRename}
        centered
        width={420}
        closable={false}
        maskClosable={!renameMutation.isPending}
        keyboard={!renameMutation.isPending}
        destroyOnClose={true}
        footer={
          <Space style={{ width: '100%', justifyContent: 'center', padding: '0 0 24px' }}>
            <Button onClick={handleCancelRename} disabled={renameMutation.isPending} icon={<CloseOutlined />}>
              取消
            </Button>
            <Button
              type="primary"
              onClick={handleConfirmRename}
              loading={renameMutation.isPending}
              disabled={!renameInputValue.trim()}
              icon={<CheckOutlined />}
              style={{ background: 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)', border: 'none' }}
            >
              确认
            </Button>
          </Space>
        }
      >
        <div style={{ padding: '0 24px' }}>
          <div
            style={{
              background: '#f5f3ff',
              borderRadius: 12,
              padding: '12px 16px',
              marginBottom: 20,
              border: '1px solid #ddd6fe',
              textAlign: 'center',
            }}
          >
            <Typography.Text type="secondary" style={{ display: 'block', fontSize: 12, marginBottom: 4, color: '#8b5cf6' }}>
              当前名称
            </Typography.Text>
            <Typography.Text style={{ display: 'block', fontSize: 14, color: '#4c1d95', fontWeight: 500 }} ellipsis>
              {renameTargetSession?.customName || renameTargetSession?.resolvedTitle || ''}
            </Typography.Text>
          </div>

          <div style={{ marginBottom: 24 }}>
            <Input
              value={renameInputValue}
              onChange={(e) => {
                setRenameInputValue(e.target.value);
                setRenameError(null);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleConfirmRename();
                }
                if (e.key === 'Escape') {
                  handleCancelRename();
                }
              }}
              placeholder="输入新的会话名称"
              maxLength={50}
              showCount
              status={renameError ? 'error' : undefined}
              style={{ borderRadius: 12 }}
              autoFocus
            />
            {renameError && (
              <Typography.Text type="danger" style={{ display: 'block', marginTop: 8, fontSize: 12 }}>
                {renameError}
              </Typography.Text>
            )}
          </div>
        </div>
      </Modal>

      {/* 删除确认对话框 */}
      <Modal
        title={
          <div style={{ textAlign: 'center' }}>
            <div
              style={{
                width: 64,
                height: 64,
                margin: '0 auto 16px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <WarningOutlined style={{ fontSize: 28, color: '#ffffff' }} />
            </div>
            <Typography.Title level={5} style={{ margin: 0, color: '#7f1d1d', fontWeight: 600 }}>
              隐藏会话
            </Typography.Title>
          </div>
        }
        open={deleteModalOpen}
        onCancel={handleCancelDelete}
        centered
        width={400}
        closable={false}
        maskClosable={!deleteViewMutation.isPending}
        keyboard={!deleteViewMutation.isPending}
        destroyOnClose={true}
        footer={
          <Space style={{ width: '100%', justifyContent: 'center', padding: '0 0 24px' }}>
            <Button onClick={handleCancelDelete} disabled={deleteViewMutation.isPending} icon={<CloseOutlined />}>
              取消
            </Button>
            <Button
              type="primary"
              danger
              onClick={handleConfirmDelete}
              loading={deleteViewMutation.isPending}
              icon={<CheckOutlined />}
            >
              确认隐藏
            </Button>
          </Space>
        }
      >
        <div style={{ padding: '0 24px', textAlign: 'center' }}>
          <Typography.Paragraph style={{ color: '#7f1d1d', marginBottom: 16 }}>
            此操作将隐藏该会话，会话中的消息记录仍然保留。
          </Typography.Paragraph>
          <div
            style={{
              background: '#fef2f2',
              borderRadius: 12,
              padding: '12px 16px',
              border: '1px solid #fecaca',
            }}
          >
            <Typography.Text type="secondary" style={{ display: 'block', fontSize: 12, marginBottom: 4, color: '#dc2626' }}>
              待隐藏会话
            </Typography.Text>
            <Typography.Text style={{ display: 'block', fontSize: 14, color: '#991b1b', fontWeight: 500 }} ellipsis>
              {deleteTargetSession?.resolvedTitle || deleteTargetSession?.sessionId || ''}
            </Typography.Text>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default ChatPage;
