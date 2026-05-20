import { type ReactNode, type UIEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Alert,
  Avatar,
  Badge,
  Button,
  Card,
  Col,
  Empty,
  Input,
  List,
  Modal,
  Row,
  Segmented,
  Space,
  Statistic,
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
  SearchOutlined,
} from '@ant-design/icons';
import { useSearchParams } from 'react-router-dom';
import COS from 'cos-js-sdk-v5';
import MessageComposer, { type IMessageAttachment } from '../components/ui/MessageComposer';
import PageSkeleton from '../components/ui/PageSkeleton';
import FilePreviewModal, { type IPreviewFile, type PreviewFileType } from '../components/FilePreviewModal';
import { SessionRenameModal, SessionDeleteConfirm, SessionActionsMenu } from '../components/session';
import { apiGet, apiPost, parseApiError } from '../services/http';
import { createChatClient } from '../services/ws';
import type { IChatFileUploadResult, IChatMessage, IChatSession, ITask, IChatUploadCredential } from '../types';

type ChatClientState = 'pending' | 'failed';

interface IChatRenderMessage extends IChatMessage {
  clientState?: ChatClientState;
  clientLocalId?: string;
  errorMessage?: string;
}

interface IMessageMutationContext {
  localId: string;
}

interface IMarkReadContext {
  previousSessions?: IChatSession[];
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

const INITIAL_PAGE_SIZE = 30;
const PAGE_SIZE_STEP = 20;
const CHAT_FILE_MAX_SIZE = 100 * 1024 * 1024;
const CHAT_CREDENTIAL_CACHE_PREFIX = 'chat-upload-cred:';

const taskSessionMatcher = /^(?:task_(\d+)_u_\d+_\d+|t(\d+)_\d+_\d+)$/i;
const messageLinkMatcher = /(https?:\/\/[^\s]+|\/api\/files\/chat\/public\/[^\s]+)/g;
const attachmentTitleMatcher = /^\[附件\]\s*(.+)$/;
const imageLinkMatcher = /\.(png|jpe?g|gif|webp|bmp|svg)(\?.*)?$/i;
const imageMimeMatcher = /^image\//i;
const TIMESTAMP_BREAK_MS = 30 * 60 * 1000;

const resolveSessionTitle = (session: IChatSession, taskTitleMap: Map<number, string>): string => {
  // 优先使用自定义名称
  if (session.customName) {
    return session.customName;
  }
  const sessionId = session.sessionId;
  const taskMatch = sessionId.match(taskSessionMatcher);
  if (taskMatch) {
    const taskId = Number(taskMatch[1] ?? taskMatch[2]);
    const taskTitle = taskTitleMap.get(taskId);
    return taskTitle || `任务 #${taskId}`;
  }
  if (sessionId.startsWith('order_')) {
    return `订单会话 ${sessionId.replace('order_', '#')}`;
  }
  return `会话 ${sessionId}`;
};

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

const renderTextWithBreak = (text: string, keyPrefix: string): ReactNode[] => {
  return text.split('\n').map((line, index, arr) => (
    <span key={`${keyPrefix}-${index}`}>
      {line}
      {index < arr.length - 1 ? <br /> : null}
    </span>
  ));
};

const isImageLink = (url: string): boolean => {
  if (imageLinkMatcher.test(url)) {
    return true;
  }
  return url.includes('/api/files/chat/public/') && /(png|jpe?g|gif|webp|bmp|svg)/i.test(url);
};

const getFileExt = (fileName: string, fileUrl: string): string => {
  const source = (fileName || fileUrl).split('?')[0];
  const index = source.lastIndexOf('.');
  if (index < 0) {
    return '';
  }
  return source.slice(index + 1).toLowerCase();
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

const renderLinkText = (content: string, keyPrefix: string, resolveFileUrl?: (url: string) => string): ReactNode[] => {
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
    nodes.push(
      <a
        key={`lnk-${linkIndex}`}
        href={resolvedUrl}
        target="_blank"
        rel="noreferrer"
        className="message-content-link"
      >
        {resolvedUrl}
      </a>,
    );
    cursor = start + matched.length;
    linkIndex += 1;
  }

  if (cursor < content.length) {
    nodes.push(...renderTextWithBreak(content.slice(cursor), `txt-tail-${linkIndex}`));
  }

  return nodes.length > 0 ? nodes : renderTextWithBreak(content, 'txt-full');
};

const renderMessageContent = (
  content: string,
  resolveFileUrl?: (url: string) => string,
  onPreview?: (url: string, name: string) => void,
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
            key={`img-${index}`}
            type="button"
            className="message-image-btn"
            onClick={() => onPreview?.(fileUrl, fileName)}
          >
            <img src={resolvedFileUrl} alt={fileName} className="message-content-image" />
          </button>,
        );
        return;
      }
      const ext = getFileExt(fileName, resolvedFileUrl);
      nodes.push(
        <button
          key={`file-${index}`}
          type="button"
          className="message-file-card"
          onClick={() => onPreview?.(fileUrl, fileName)}
        >
          <span className="message-file-icon">{renderFileIcon(ext)}</span>
          <span className="message-file-info">
            <Typography.Text className="message-file-name" ellipsis={{ tooltip: fileName }}>
              {fileName}
            </Typography.Text>
            <Typography.Text type="secondary" className="message-file-meta">
              {ext ? ext.toUpperCase() : 'FILE'}
            </Typography.Text>
          </span>
          <span className="message-file-action">
            <DownloadOutlined />
            下载
          </span>
        </button>,
      );
      return;
    }
    nodes.push(
      <span key={`txt-${index}`} className="message-text-block">
        {renderLinkText(trimmedBlock, `seg-${index}`, resolveFileUrl)}
      </span>,
    );
  });

  if (nodes.length > 0) {
    return nodes;
  }
  return renderLinkText(content, 'txt-full', resolveFileUrl);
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

const MessagesPage = () => {
  const [searchParams] = useSearchParams();
  const preferredSessionId = searchParams.get('sessionId') ?? '';
  const [activeSessionId, setActiveSessionId] = useState(preferredSessionId);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [sessionFilter, setSessionFilter] = useState<'all' | 'unread'>('all');
  const [messagePageSize, setMessagePageSize] = useState(INITIAL_PAGE_SIZE);
  const [composerContent, setComposerContent] = useState('');
  const [attachments, setAttachments] = useState<IMessageAttachment[]>([]);
  const [uploadingAttachment, setUploadingAttachment] = useState(false);
  const [wsConnected, setWsConnected] = useState(false);
  const [signedImageUrlMap, setSignedImageUrlMap] = useState<Record<string, string>>({});
  const [previewFile, setPreviewFile] = useState<IPreviewFile | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  // Session action modals state
  const [renameModalOpen, setRenameModalOpen] = useState(false);
  const [renameTargetSession, setRenameTargetSession] = useState<IResolvedSession | null>(null);
  const [renameInputValue, setRenameInputValue] = useState('');
  const [renameError, setRenameError] = useState<string | null>(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleteTargetSession, setDeleteTargetSession] = useState<IResolvedSession | null>(null);
  const [messageApi, contextHolder] = message.useMessage();
  const queryClient = useQueryClient();
  const token = localStorage.getItem('accessToken') ?? '';
  const userId = Number(localStorage.getItem('userId') ?? 0);
  const pendingReadSessionSet = useRef(new Set<string>());
  const clientRef = useRef(createChatClient(token));
  const chatBodyRef = useRef<HTMLDivElement>(null);
  const shouldScrollToBottomRef = useRef(true);

  const sessionQuery = useQuery({
    queryKey: ['app-chat-sessions'],
    queryFn: async () => apiGet<IChatSession[]>('/api/app/chat/sessions'),
    staleTime: 15_000,
  });

  const taskQuery = useQuery({
    queryKey: ['app-tasks'],
    queryFn: async () => apiGet<ITask[]>('/api/app/tasks'),
    staleTime: 30_000,
  });

  const taskTitleMap = useMemo(() => {
    const map = new Map<number, string>();
    (taskQuery.data ?? []).forEach((task) => {
      map.set(task.id, task.title);
    });
    return map;
  }, [taskQuery.data]);

  const sessions = sessionQuery.data ?? [];

  const resolvedSessions = useMemo<IResolvedSession[]>(() => {
    return sessions.map((item) => ({
      ...item,
      resolvedTitle: resolveSessionTitle(item, taskTitleMap),
      lastMessageLower: (item.lastMessage ?? '').toLowerCase(),
    }));
  }, [sessions, taskTitleMap]);

  const unreadCount = useMemo(
    () => resolvedSessions.reduce((acc, item) => acc + Math.max(0, item.unreadCount || 0), 0),
    [resolvedSessions],
  );

  const visibleSessions = useMemo(() => {
    const keyword = searchKeyword.trim().toLowerCase();
    return resolvedSessions.filter((item) => {
      if (sessionFilter === 'unread' && item.unreadCount <= 0) {
        return false;
      }
      if (!keyword) {
        return true;
      }
      return item.resolvedTitle.toLowerCase().includes(keyword) || item.lastMessageLower.includes(keyword);
    });
  }, [resolvedSessions, searchKeyword, sessionFilter]);

  useEffect(() => {
    if (!preferredSessionId) {
      return;
    }
    if (resolvedSessions.some((item) => item.sessionId === preferredSessionId)) {
      setActiveSessionId(preferredSessionId);
    }
  }, [preferredSessionId, resolvedSessions]);

  useEffect(() => {
    if (visibleSessions.length === 0) {
      setActiveSessionId('');
      return;
    }
    const hasActive = visibleSessions.some((item) => item.sessionId === activeSessionId);
    if (!hasActive) {
      setActiveSessionId(visibleSessions[0].sessionId);
    }
  }, [visibleSessions, activeSessionId]);

  useEffect(() => {
    setMessagePageSize(INITIAL_PAGE_SIZE);
    setComposerContent('');
    setAttachments((prev) => {
      releaseAttachmentPreviews(prev);
      return [];
    });
    // Reset scroll flag when switching sessions
    shouldScrollToBottomRef.current = true;
  }, [activeSessionId]);

  const activeSession = useMemo(
    () => resolvedSessions.find((item) => item.sessionId === activeSessionId),
    [resolvedSessions, activeSessionId],
  );

  const messageQuery = useQuery({
    queryKey: ['app-chat-history', activeSessionId, messagePageSize],
    enabled: activeSessionId.trim().length > 0,
    queryFn: async () => apiGet<IChatRenderMessage[]>('/api/app/chat/history', {
      params: { sessionId: activeSessionId, pageNo: 1, pageSize: messagePageSize },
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

  const resolveLastKnownSeq = useCallback((): number => {
    const queryKey = ['app-chat-history', activeSessionId, messagePageSize] as const;
    const items = queryClient.getQueryData<IChatRenderMessage[]>(queryKey) ?? [];
    return items.reduce((maxSeq, item) => {
      const currentSeq = item.seq ?? 0;
      return currentSeq > maxSeq ? currentSeq : maxSeq;
    }, 0);
  }, [activeSessionId, messagePageSize, queryClient]);

  const sendMutation = useMutation<IChatMessage, unknown, { content: string; localId: string }, IMessageMutationContext>({
    mutationFn: async (payload) => {
      if (!activeSessionId || userId <= 0) {
        throw new Error('NO_SESSION');
      }
      const lastSeq = resolveLastKnownSeq();
      const client = clientRef.current;
      if (wsConnected && client.connected) {
        client.publish({
          destination: '/app/chat.send',
          body: JSON.stringify({
            sessionId: activeSessionId,
            senderId: userId,
            content: payload.content,
            lastSeq,
          }),
        });
        return {
          id: -Date.now(),
          sessionId: activeSessionId,
          senderId: userId,
          content: payload.content,
          seq: 0,
          createTime: new Date().toISOString(),
        };
      }
      return apiPost('/api/app/chat/send', { sessionId: activeSessionId, content: payload.content, lastSeq });
    },
    onMutate: async ({ content, localId }) => {
      const queryKey = ['app-chat-history', activeSessionId, messagePageSize] as const;
      await queryClient.cancelQueries({ queryKey });
      const optimisticMessage: IChatRenderMessage = {
        id: -Date.now(),
        sessionId: activeSessionId,
        senderId: userId || 0,
        content,
        createTime: new Date().toISOString().slice(0, 19).replace('T', ' '),
        clientState: 'pending',
        clientLocalId: localId,
      };
      queryClient.setQueryData<IChatRenderMessage[]>(queryKey, (old = []) => [...old, optimisticMessage]);
      return { localId };
    },
    onSuccess: async (savedMessage, _, context) => {
      const queryKey = ['app-chat-history', activeSessionId, messagePageSize] as const;
      if (savedMessage.id > 0) {
        queryClient.setQueryData<IChatRenderMessage[]>(queryKey, (old = []) => old.map((item) => (
          item.clientLocalId === context?.localId ? { ...savedMessage } : item
        )));
      }
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['app-chat-history', activeSessionId] }),
        queryClient.invalidateQueries({ queryKey: ['app-chat-sessions'] }),
      ]);
    },
    onError: (error, _, context) => {
      const queryKey = ['app-chat-history', activeSessionId, messagePageSize] as const;
      queryClient.setQueryData<IChatRenderMessage[]>(queryKey, (old = []) => old.map((item) => (
        item.clientLocalId === context?.localId
          ? { ...item, clientState: 'failed', errorMessage: parseApiError(error, '消息发送失败，请稍后重试。') }
          : item
      )));
      messageApi.error(parseApiError(error, '消息发送失败，请稍后重试。'));
    },
  });

  const markReadMutation = useMutation<string, unknown, { sessionId: string; lastReadSeq?: number }, IMarkReadContext>({
    mutationFn: async ({ sessionId, lastReadSeq }) =>
      apiPost(`/api/app/chat/sessions/${encodeURIComponent(sessionId)}/read`, { lastReadSeq }),
    onMutate: async ({ sessionId }) => {
      await queryClient.cancelQueries({ queryKey: ['app-chat-sessions'] });
      const previousSessions = queryClient.getQueryData<IChatSession[]>(['app-chat-sessions']);
      queryClient.setQueryData<IChatSession[]>(['app-chat-sessions'], (old = []) => old.map((item) => (
        item.sessionId === sessionId ? { ...item, unreadCount: 0 } : item
      )));
      return { previousSessions };
    },
    onError: (error, { sessionId }, context) => {
      if (context?.previousSessions) {
        queryClient.setQueryData(['app-chat-sessions'], context.previousSessions);
      }
      messageApi.error(parseApiError(error, '标记已读失败，请稍后重试。'));
      pendingReadSessionSet.current.delete(sessionId);
    },
    onSuccess: (_, { sessionId }) => {
      pendingReadSessionSet.current.delete(sessionId);
    },
    onSettled: async () => {
      await queryClient.invalidateQueries({ queryKey: ['app-chat-sessions'] });
    },
  });

  useEffect(() => {
    const client = clientRef.current;
    if (!activeSessionId || !wsConnected || !client.connected) {
      return;
    }
    const subscription = client.subscribe(`/topic/session.${activeSessionId}`, async (msg) => {
      const body = JSON.parse(msg.body) as IChatMessage;
      await queryClient.invalidateQueries({ queryKey: ['app-chat-history', activeSessionId] });
      await queryClient.invalidateQueries({ queryKey: ['app-chat-sessions'] });
      markReadMutation.mutate({ sessionId: activeSessionId, lastReadSeq: body.seq });
    });
    return () => {
      subscription.unsubscribe();
    };
  }, [activeSessionId, markReadMutation, queryClient, wsConnected]);

  const markSessionReadIfNeeded = useCallback((session?: IResolvedSession) => {
    if (!session || session.unreadCount <= 0) {
      return;
    }
    if (pendingReadSessionSet.current.has(session.sessionId)) {
      return;
    }
    pendingReadSessionSet.current.add(session.sessionId);
    markReadMutation.mutate({ sessionId: session.sessionId });
  }, [markReadMutation]);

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
      messageApi.error(parseApiError(error, `文件 ${file.name} 上传失败。`));
      return null;
    }
  };

  const handlePickFiles = async (files: File[]) => {
    if (!files.length || !activeSessionId) {
      return;
    }
    setUploadingAttachment(true);
    try {
      const uploaded = await Promise.all(files.map((file) => uploadChatFile(file, activeSessionId)));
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

  useEffect(() => () => {
    releaseAttachmentPreviews(attachments);
  }, [attachments]);

  const messages = messageQuery.data ?? [];
  const historyErrorMessage = messageQuery.isError ? parseApiError(messageQuery.error, '消息记录加载失败，请稍后重试。') : '';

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
      } catch (error) {
        if (cancelled) {
          return;
        }
        setSignedImageUrlMap({});
        messageApi.error(parseApiError(error, '图片签名刷新失败，请稍后重试。'));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [messages, messageApi]);

  const resolveDisplayFileUrl = useCallback((url: string): string => {
    return signedImageUrlMap[url] ?? url;
  }, [signedImageUrlMap]);

  const submitMessage = async () => {
    const text = composerContent.trim();
    if (!text && attachments.length === 0) {
      return;
    }
    if (!activeSessionId) {
      return;
    }
    const sendingAttachments = [...attachments];
    releaseAttachmentPreviews(sendingAttachments);
    setComposerContent('');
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
      // Error state and toast are handled in mutation onError.
    }
  };

  const retryFailedMessage = async (target: IChatRenderMessage) => {
    if (!target.clientLocalId || target.clientState !== 'failed') {
      return;
    }
    const queryKey = ['app-chat-history', activeSessionId, messagePageSize] as const;
    queryClient.setQueryData<IChatRenderMessage[]>(queryKey, (old = []) => old.map((item) => (
      item.clientLocalId === target.clientLocalId
        ? { ...item, clientState: 'pending', errorMessage: undefined }
        : item
    )));
    try {
      const lastSeq = resolveLastKnownSeq();
      const savedMessage = await apiPost<IChatMessage>('/api/app/chat/send', {
        sessionId: activeSessionId,
        content: target.content,
        lastSeq,
      });
      queryClient.setQueryData<IChatRenderMessage[]>(queryKey, (old = []) => old.map((item) => (
        item.clientLocalId === target.clientLocalId ? { ...savedMessage } : item
      )));
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['app-chat-history', activeSessionId] }),
        queryClient.invalidateQueries({ queryKey: ['app-chat-sessions'] }),
      ]);
    } catch (error) {
      queryClient.setQueryData<IChatRenderMessage[]>(queryKey, (old = []) => old.map((item) => (
        item.clientLocalId === target.clientLocalId
          ? { ...item, clientState: 'failed', errorMessage: parseApiError(error, '消息发送失败') }
          : item
      )));
      messageApi.error(parseApiError(error, '消息发送失败，请稍后重试。'));
    }
  };

  const topMutation = useMutation({
    mutationFn: async (params: { sessionId: string; topFlag: number }) =>
      apiPost(`/api/app/chat/sessions/${encodeURIComponent(params.sessionId)}/top?topFlag=${params.topFlag}`),
    onSuccess: async () => {
      messageApi.success('操作成功');
      await queryClient.invalidateQueries({ queryKey: ['app-chat-sessions'] });
    },
    onError: (error) => {
      messageApi.error(parseApiError(error, '操作失败'));
    },
  });

  const muteMutation = useMutation({
    mutationFn: async (params: { sessionId: string; muteFlag: number }) =>
      apiPost(`/api/app/chat/sessions/${encodeURIComponent(params.sessionId)}/mute?muteFlag=${params.muteFlag}`),
    onSuccess: async () => {
      messageApi.success('操作成功');
      await queryClient.invalidateQueries({ queryKey: ['app-chat-sessions'] });
    },
    onError: (error) => {
      messageApi.error(parseApiError(error, '操作失败'));
    },
  });

  const deleteViewMutation = useMutation({
    mutationFn: async (sessionId: string) =>
      apiPost(`/api/app/chat/sessions/${encodeURIComponent(sessionId)}/delete-view`, {}),
    onSuccess: async () => {
      messageApi.success('会话已删除');
      if (activeSessionId) {
        setActiveSessionId('');
      }
      await queryClient.invalidateQueries({ queryKey: ['app-chat-sessions'] });
    },
    onError: (error) => {
      messageApi.error(parseApiError(error, '删除失败'));
    },
  });

  const renameMutation = useMutation({
    mutationFn: async (params: { sessionId: string; customName: string }) =>
      apiPost(`/api/app/chat/sessions/${encodeURIComponent(params.sessionId)}/rename?customName=${encodeURIComponent(params.customName)}`),
    onSuccess: async (_, { sessionId, customName }) => {
      messageApi.success('会话已重命名');
      // 立即更新缓存并强制重新获取
      queryClient.setQueryData<IChatSession[]>(['app-chat-sessions'], (old = []) =>
        old.map((item) =>
          item.sessionId === sessionId ? { ...item, customName } : item
        )
      );
      // 强制立即重新获取确保数据一致性
      await queryClient.refetchQueries({ queryKey: ['app-chat-sessions'], type: 'active' });
    },
    onError: (error) => {
      messageApi.error(parseApiError(error, '重命名失败'));
    },
  });

  const handleRename = (session: IResolvedSession | IChatSession) => {
    const resolvedSession = session as IResolvedSession;
    setRenameTargetSession(resolvedSession);
    setRenameInputValue(resolvedSession.customName || resolvedSession.resolvedTitle || '');
    setRenameError(null);
    setRenameModalOpen(true);
  };

  const handleConfirmRename = async (newName: string) => {
    if (!renameTargetSession) return;
    try {
      await renameMutation.mutateAsync({ sessionId: renameTargetSession.sessionId, customName: newName });
      setRenameModalOpen(false);
      setRenameTargetSession(null);
    } catch {
      // 错误已在 mutation onError 中处理，保持模态框打开以便重试
    }
  };

  const handleCancelRename = () => {
    setRenameModalOpen(false);
    setRenameTargetSession(null);
    setRenameInputValue('');
    setRenameError(null);
  };

  const handleDelete = (session: IResolvedSession | IChatSession) => {
    setDeleteTargetSession(session as IResolvedSession);
    setDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTargetSession) return;
    try {
      await deleteViewMutation.mutateAsync(deleteTargetSession.sessionId);
      setDeleteModalOpen(false);
      setDeleteTargetSession(null);
    } catch {
      // 错误已在 mutation onError 中处理，保持模态框打开以便重试
    }
  };

  const handleCancelDelete = () => {
    setDeleteModalOpen(false);
    setDeleteTargetSession(null);
  };

  const handleToggleTop = (session: IResolvedSession) => {
    topMutation.mutate({ sessionId: session.sessionId, topFlag: session.topFlag === 1 ? 0 : 1 });
  };

  const handleToggleMute = (session: IResolvedSession) => {
    muteMutation.mutate({ sessionId: session.sessionId, muteFlag: session.muteFlag === 1 ? 0 : 1 });
  };

  const handleMarkRead = (session: IResolvedSession) => {
    markReadMutation.mutate({ sessionId: session.sessionId });
  };

  const handleOpenPreview = useCallback((fileUrl: string, fileName: string) => {
    const ext = getFileExt(fileName, fileUrl);
    const type = getPreviewFileType(ext);
    setPreviewFile({ url: fileUrl, name: fileName, type });
    setPreviewOpen(true);
  }, []);

  const handleClosePreview = useCallback(() => {
    setPreviewOpen(false);
    setTimeout(() => setPreviewFile(null), 200);
  }, []);

  const handleChatScroll = (event: UIEvent<HTMLElement>) => {
    const target = event.currentTarget;
    const remain = target.scrollHeight - target.scrollTop - target.clientHeight;
    if (remain > 24 || messageQuery.isFetching || messages.length < messagePageSize) {
      return;
    }
    setMessagePageSize((prev) => prev + PAGE_SIZE_STEP);
  };

  return (
    <>
      {contextHolder}
      <FilePreviewModal open={previewOpen} file={previewFile} onClose={handleClosePreview} />
      <Row gutter={[16, 16]} className="message-layout">
        <Col xs={24} lg={9} xl={8}>
          <Card title="消息会话" className="message-panel card-appear message-panel-fixed message-module-card">
            <div className="message-overview-grid">
              <Statistic title="会话总数" value={resolvedSessions.length} />
              <Statistic title="未读总数" value={unreadCount} />
            </div>

            <div className="message-panel-tools">
              <Input
                allowClear
                prefix={<SearchOutlined />}
                placeholder="搜索会话或最近消息"
                value={searchKeyword}
                onChange={(event) => setSearchKeyword(event.target.value)}
              />
              <Segmented
                block
                value={sessionFilter}
                options={[
                  { label: '全部会话', value: 'all' },
                  { label: '仅未读', value: 'unread' },
                ]}
                onChange={(value) => setSessionFilter(value as 'all' | 'unread')}
              />
            </div>

            <div className="message-session-list message-session-list-fixed">
              {sessionQuery.isLoading ? <PageSkeleton rows={5} /> : null}
              {sessionQuery.isError ? <Alert showIcon type="error" message="会话列表加载失败" /> : null}
              {!sessionQuery.isLoading && !sessionQuery.isError && visibleSessions.length === 0 ? (
                <Empty description="暂无匹配会话" image={Empty.PRESENTED_IMAGE_SIMPLE} />
              ) : null}
              {!sessionQuery.isLoading && !sessionQuery.isError && visibleSessions.length > 0 ? (
                <List
                  dataSource={visibleSessions}
                  renderItem={(item) => (
                    <List.Item
                      className={`message-session-item ${item.sessionId === activeSessionId ? 'active' : ''}`}
                      onClick={() => {
                        setActiveSessionId(item.sessionId);
                        markSessionReadIfNeeded(item);
                      }}
                      actions={[
                        <SessionActionsMenu
                          key="actions"
                          session={item}
                          onRename={handleRename}
                          onDelete={handleDelete}
                          onMarkRead={handleMarkRead}
                          onToggleTop={handleToggleTop}
                          onToggleMute={handleToggleMute}
                          loading={markReadMutation.isPending || topMutation.isPending || muteMutation.isPending || deleteViewMutation.isPending}
                        />,
                      ]}
                    >
                      <Space style={{ width: '100%' }} align="start">
                        <Avatar className="message-session-avatar" size={38} icon={<MessageOutlined />} />
                        <Space direction="vertical" size={2} style={{ width: '100%', maxWidth: 'calc(100% - 50px)' }}>
                          <Space style={{ width: '100%', justifyContent: 'space-between' }}>
                            <Typography.Text strong>{item.resolvedTitle}</Typography.Text>
                            {item.unreadCount > 0 ? <Badge count={item.unreadCount} /> : null}
                          </Space>
                          <Typography.Text style={{ maxWidth: '100%' }} ellipsis={{ tooltip: item.lastMessage }}>
                            {item.lastMessage
                              ? item.lastMessage.length > 30
                                ? `${item.lastMessage.slice(0, 30)}...`
                                : item.lastMessage
                              : '暂无消息'}
                          </Typography.Text>
                          <Space size={6}>
                            {item.topFlag === 1 ? <Tag color="gold">置顶</Tag> : null}
                            {item.muteFlag === 1 ? <Tag>免打扰</Tag> : null}
                            <Typography.Text type="secondary">{item.lastMessageTime || '-'}</Typography.Text>
                          </Space>
                        </Space>
                      </Space>
                    </List.Item>
                  )}
                />
              ) : null}
            </div>
          </Card>
        </Col>

        <Col xs={24} lg={15} xl={16}>
          <Card className="message-chat-panel card-appear delay-1 message-chat-panel-fixed message-module-card">
            {!activeSession ? <Empty description="请选择会话后开始聊天" /> : null}
            {activeSession ? (
              <div className="message-chat-layout message-chat-layout-fixed">
                <div className="message-chat-head">
                  <Space style={{ width: '100%', justifyContent: 'space-between' }} wrap>
                    <Space>
                      <Avatar className="message-session-avatar" icon={<MessageOutlined />} />
                      <div>
                        <Typography.Title level={5} style={{ margin: 0 }}>
                          {activeSession.resolvedTitle}
                        </Typography.Title>
                        <Typography.Text type="secondary">会话内容持续保留，便于任务沟通和留痕。</Typography.Text>
                      </div>
                    </Space>
                    <Space>
                      <SessionActionsMenu
                        session={activeSession}
                        onRename={handleRename}
                        onDelete={handleDelete}
                        onMarkRead={handleMarkRead}
                        onToggleTop={handleToggleTop}
                        onToggleMute={handleToggleMute}
                        loading={markReadMutation.isPending || topMutation.isPending || muteMutation.isPending || deleteViewMutation.isPending}
                        size="middle"
                      />
                      {activeSession.unreadCount > 0 ? <Tag color="orange">未读 {activeSession.unreadCount}</Tag> : <Tag color="green">已读</Tag>}
                      {activeSession.muteFlag === 1 ? <Tag>免打扰</Tag> : null}
                    </Space>
                  </Space>
                </div>

                <div className="message-chat-body message-chat-body-fixed" ref={chatBodyRef} onScroll={handleChatScroll}>
                  {messageQuery.isLoading ? <PageSkeleton rows={6} /> : null}
                  {messageQuery.isError ? (
                    <Alert
                      showIcon
                      type="error"
                      message="消息记录加载失败"
                      description={historyErrorMessage}
                      action={(
                        <Typography.Link onClick={() => void messageQuery.refetch()}>
                          重试
                        </Typography.Link>
                      )}
                    />
                  ) : null}
                  {!messageQuery.isLoading && !messageQuery.isError && messages.length === 0 ? (
                    <Empty description="当前会话暂无消息" image={Empty.PRESENTED_IMAGE_SIMPLE} />
                  ) : null}
                  {!messageQuery.isLoading && !messageQuery.isError && messages.length > 0 ? (
                    <List
                      className="message-chat-list"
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
                              <div className="message-time-divider">{formatDividerTime(item.createTime)}</div>
                            ) : null}
                            <List.Item className={`message-chat-item ${mine ? 'mine' : ''}`}>
                              <div className={`message-bubble ${mine ? 'mine' : ''}`}>
                                <div className="message-content">
                                  {mine && item.clientState === 'pending' ? (
                                    <LoadingOutlined className="message-inline-status pending" />
                                  ) : null}
                                  {mine && item.clientState === 'failed' ? (
                                    <ExclamationCircleFilled
                                      className="message-inline-status failed clickable"
                                      title={item.errorMessage || '发送失败，点击重试'}
                                      onClick={() => void retryFailedMessage(item)}
                                    />
                                  ) : null}
                                  <div className="message-content-body">{renderMessageContent(item.content, resolveDisplayFileUrl, handleOpenPreview)}</div>
                                </div>
                              </div>
                            </List.Item>
                          </>
                        );
                      }}
                    />
                  ) : null}
                  {messageQuery.isFetching && !messageQuery.isLoading ? (
                    <Typography.Text type="secondary">加载更多消息中...</Typography.Text>
                  ) : null}
                </div>

                <div className="message-chat-input">
                  <MessageComposer
                    value={composerContent}
                    onChange={setComposerContent}
                    onSubmit={submitMessage}
                    onPickFiles={handlePickFiles}
                    attachments={attachments}
                    onRemoveAttachment={removeAttachment}
                    uploading={uploadingAttachment}
                    loading={sendMutation.isPending}
                    disabled={!activeSessionId}
                  />
                </div>
              </div>
            ) : null}
          </Card>
        </Col>
      </Row>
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
            <Button
              onClick={handleCancelRename}
              disabled={renameMutation.isPending}
              icon={<CloseOutlined />}
            >
              取消
            </Button>
            <Button
              type="primary"
              onClick={async () => {
                const trimmed = renameInputValue.trim();
                if (!trimmed) {
                  setRenameError('会话名称不能为空');
                  return;
                }
                if (trimmed.length > 50) {
                  setRenameError('会话名称不能超过50个字符');
                  return;
                }
                const currentName = renameTargetSession?.customName || renameTargetSession?.resolvedTitle || '';
                if (trimmed === currentName) {
                  handleCancelRename();
                  return;
                }
                if (renameTargetSession) {
                  try {
                    await renameMutation.mutateAsync({ sessionId: renameTargetSession.sessionId, customName: trimmed });
                    handleCancelRename();
                  } catch {
                    // 错误已在 mutation onError 中处理
                  }
                }
              }}
              loading={renameMutation.isPending}
              disabled={!renameInputValue.trim() || renameInputValue.trim() === (renameTargetSession?.customName || renameTargetSession?.resolvedTitle || '')}
              icon={<CheckOutlined />}
              style={{
                background: 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)',
                border: 'none',
              }}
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
                  const trimmed = renameInputValue.trim();
                  if (!trimmed) {
                    setRenameError('会话名称不能为空');
                    return;
                  }
                  if (trimmed.length > 50) {
                    setRenameError('会话名称不能超过50个字符');
                    return;
                  }
                  const currentName = renameTargetSession?.customName || renameTargetSession?.resolvedTitle || '';
                  if (trimmed === currentName) {
                    handleCancelRename();
                    return;
                  }
                  if (renameTargetSession) {
                    renameMutation.mutateAsync({ sessionId: renameTargetSession.sessionId, customName: trimmed }).then(() => {
                      handleCancelRename();
                    }).catch(() => {
                      // 错误已在 mutation onError 中处理
                    });
                  }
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
      <SessionDeleteConfirm
        session={deleteTargetSession}
        open={deleteModalOpen}
        loading={deleteViewMutation.isPending}
        onCancel={handleCancelDelete}
        onConfirm={handleConfirmDelete}
      />
    </>
  );
};

export default MessagesPage;
