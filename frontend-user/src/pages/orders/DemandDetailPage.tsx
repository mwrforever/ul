import { useMemo, useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Alert,
  Button,
  Card,
  Empty,
  Form,
  Input,
  List,
  Modal,
  Segmented,
  Select,
  Space,
  Statistic,
  Tag,
  Typography,
  message,
  Image,
} from 'antd';
import { useNavigate, useParams } from 'react-router-dom';
import { PaperClipOutlined, FileImageOutlined, FilePdfOutlined, FileWordOutlined, FileTextOutlined, FileOutlined, DeleteOutlined, EyeOutlined } from '@ant-design/icons';
import COS from 'cos-js-sdk-v5';
import PageSkeleton from '../../components/ui/PageSkeleton';
import { apiGet, apiPost, parseApiError } from '../../services/http';
import type { IOrder, ITask, IChatUploadCredential, IChatFileUploadResult, IAppeal } from '../../types';
import { getOrderStatusMeta } from '../../utils/orderStatus';
import { taskStatusLabel } from '../../utils/taskStatus';
import FilePreviewModal, { type IPreviewFile, type PreviewFileType } from '../../components/FilePreviewModal';

type ApprovalFilter =
  | 'all'
  | 'WAIT_APPROVAL'
  | 'WAIT_PAY'
  | 'IN_PROGRESS'
  | 'WAIT_CONFIRM'
  | 'WAIT_RECEIVE'
  | 'COMPLETED'
  | 'REJECTED'
  | 'CANCELED';

interface IAppealAttachment {
  id: string;
  fileName: string;
  fileSize: number;
  fileUrl: string;
  objectKey: string;
  isImage: boolean;
}

const APPEAL_FILE_MAX_SIZE = 50 * 1024 * 1024;

const approvalFilterOptions: Array<{ value: ApprovalFilter; label: string }> = [
  { value: 'all', label: '全部' },
  { value: 'WAIT_APPROVAL', label: '待审批' },
  { value: 'WAIT_PAY', label: '待支付保证金' },
  { value: 'IN_PROGRESS', label: '进行中' },
  { value: 'WAIT_CONFIRM', label: '待确认' },
  { value: 'WAIT_RECEIVE', label: '待结算' },
  { value: 'COMPLETED', label: '已完成' },
  { value: 'REJECTED', label: '已拒绝' },
  { value: 'CANCELED', label: '已取消' },
];

const toTagColor = (
  color: ReturnType<typeof getOrderStatusMeta>['color'],
): 'default' | 'blue' | 'gold' | 'green' | 'red' => {
  if (color === 'processing') {
    return 'blue';
  }
  if (color === 'warning') {
    return 'gold';
  }
  if (color === 'success') {
    return 'green';
  }
  if (color === 'error') {
    return 'red';
  }
  return 'default';
};

const createLocalId = (): string => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const getFileExt = (fileName: string): string => {
  const source = fileName.split('?')[0];
  const index = source.lastIndexOf('.');
  if (index < 0) return '';
  return source.slice(index + 1).toLowerCase();
};

const renderFileIcon = (ext: string) => {
  if (ext === 'pdf') return <FilePdfOutlined style={{ color: '#ff4d4f', fontSize: 24 }} />;
  if (ext === 'doc' || ext === 'docx') return <FileWordOutlined style={{ color: '#1890ff', fontSize: 24 }} />;
  if (ext === 'txt' || ext === 'md') return <FileTextOutlined style={{ color: '#52c41a', fontSize: 24 }} />;
  if (['png', 'jpg', 'jpeg', 'gif', 'webp', 'bmp', 'svg'].includes(ext)) return <FileImageOutlined style={{ color: '#faad14', fontSize: 24 }} />;
  return <FileOutlined style={{ color: '#8c8c8c', fontSize: 24 }} />;
};

const formatFileSize = (size: number): string => {
  if (size < 1024) return `${size}B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)}KB`;
  return `${(size / (1024 * 1024)).toFixed(1)}MB`;
};

const isImageFile = (file: File): boolean => file.type.startsWith('image/') || /\.(png|jpe?g|gif|webp|bmp|svg)$/i.test(file.name);

const isImageExt = (ext: string): boolean => ['png', 'jpg', 'jpeg', 'gif', 'webp', 'bmp', 'svg'].includes(ext);

const parseEvidenceUrls = (urls?: string): string[] => {
  if (!urls || urls.trim() === '') return [];
  return urls.split(',').map((url) => url.trim()).filter(Boolean);
};

const DemandDetailPage = () => {
  const { taskId } = useParams<{ taskId: string }>();
  const taskIdNum = Number(taskId);
  const currentUserId = Number(localStorage.getItem('userId') || '0');
  const validTaskId = Number.isFinite(taskIdNum) && taskIdNum > 0;
  const [approvalFilter, setApprovalFilter] = useState<ApprovalFilter>('all');
  const [appealOpen, setAppealOpen] = useState(false);
  const [appealTargetOrder, setAppealTargetOrder] = useState<IOrder | null>(null);
  const [appealAttachments, setAppealAttachments] = useState<IAppealAttachment[]>([]);
  const [appealUploading, setAppealUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [appealForm] = Form.useForm<{ appealType: string; reason: string }>();
  const [messageApi, contextHolder] = message.useMessage();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [viewAppealOpen, setViewAppealOpen] = useState(false);
  const [viewAppealTarget, setViewAppealTarget] = useState<IAppeal | null>(null);
  const [previewFile, setPreviewFile] = useState<IPreviewFile | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);

  const taskDetailQuery = useQuery({
    queryKey: ['app-task-detail', taskIdNum],
    enabled: validTaskId,
    queryFn: async () => apiGet<ITask>(`/api/app/tasks/${taskIdNum}`),
    staleTime: 30_000,
  });

  const taskOrdersQuery = useQuery({
    queryKey: ['app-orders'],
    enabled: validTaskId,
    queryFn: async () => apiGet<IOrder[]>('/api/app/orders'),
    staleTime: 10_000,
  });

  // 查询订单申诉列表（用于展示已提交的申诉及附件）
  const appealsQuery = useQuery({
    queryKey: ['app-appeals', taskIdNum],
    enabled: validTaskId,
    queryFn: async () => apiGet<IAppeal[]>('/api/app/appeals'),
    staleTime: 30_000,
  });

  const orderAppealsMap = useMemo(() => {
    const map = new Map<number, IAppeal[]>();
    (appealsQuery.data ?? []).forEach((appeal) => {
      const list = map.get(appeal.orderId) ?? [];
      list.push(appeal);
      map.set(appeal.orderId, list);
    });
    return map;
  }, [appealsQuery.data]);

  const approveMutation = useMutation({
    mutationFn: async (orderId: number) => apiPost<IOrder>(`/api/app/orders/${orderId}/approve`),
    onSuccess: async () => {
      messageApi.warning('已同意接单，请在30分钟内支付50%保证金，逾期将自动取消并回到招募中。');
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['app-orders'] }),
        queryClient.invalidateQueries({ queryKey: ['app-task-detail', taskIdNum] }),
        queryClient.invalidateQueries({ queryKey: ['app-tasks'] }),
      ]);
    },
    onError: (error) => {
      messageApi.error(parseApiError(error, '同意接单失败，请稍后重试。'));
    },
  });

  const rejectMutation = useMutation({
    mutationFn: async (orderId: number) => apiPost<IOrder>(`/api/app/orders/${orderId}/reject`),
    onSuccess: async () => {
      messageApi.success('已拒绝该接单申请。');
      await queryClient.invalidateQueries({ queryKey: ['app-orders'] });
    },
    onError: (error) => {
      messageApi.error(parseApiError(error, '拒绝接单失败，请稍后重试。'));
    },
  });

  const appealMutation = useMutation({
    mutationFn: async (values: { appealType: string; reason: string }) => {
      if (!appealTargetOrder) {
        throw new Error('缺少申诉订单');
      }
      const evidenceUrls = appealAttachments.map((item) => item.fileUrl);
      return apiPost<number>('/api/app/appeals', {
        orderId: appealTargetOrder.id,
        appealType: values.appealType,
        reason: values.reason,
        evidenceUrls,
      });
    },
    onSuccess: async () => {
      messageApi.success('申诉已提交，平台客服会尽快介入。');
      setAppealOpen(false);
      setAppealTargetOrder(null);
      setAppealAttachments([]);
      appealForm.resetFields();
      await queryClient.invalidateQueries({ queryKey: ['app-orders'] });
    },
    onError: (error) => {
      messageApi.error(parseApiError(error, '申诉提交失败，请稍后重试。'));
    },
  });

  const cancelDemandMutation = useMutation({
    mutationFn: async () => apiPost<ITask>(`/api/app/tasks/${taskIdNum}/cancel`),
    onSuccess: async () => {
      messageApi.success('需求已取消。');
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['app-orders'] }),
        queryClient.invalidateQueries({ queryKey: ['app-task-detail', taskIdNum] }),
        queryClient.invalidateQueries({ queryKey: ['app-tasks'] }),
      ]);
    },
    onError: (error) => {
      messageApi.error(parseApiError(error, '取消需求失败，请稍后重试。'));
    },
  });

  const task = taskDetailQuery.data;
  const taskOrders = useMemo(
    () =>
      (taskOrdersQuery.data ?? []).filter(
        (item) => item.taskId === taskIdNum && item.publisherUserId === currentUserId,
      ),
    [currentUserId, taskIdNum, taskOrdersQuery.data],
  );

  const canCancelDemand = task?.status.toUpperCase() === 'RECRUITING' && taskOrders.length === 0;

  const visibleOrders = useMemo(() => {
    if (approvalFilter === 'all') {
      return taskOrders;
    }
    return taskOrders.filter((item) => item.status.toUpperCase() === approvalFilter);
  }, [approvalFilter, taskOrders]);

  const loading = taskDetailQuery.isLoading || taskOrdersQuery.isLoading;
  const hasError = taskDetailQuery.isError || taskOrdersQuery.isError;
  const loadErrorMessage = parseApiError(
    taskDetailQuery.error ?? taskOrdersQuery.error,
    '审批数据加载失败，请稍后重试。',
  );

  const openAppealModal = (order: IOrder) => {
    setAppealTargetOrder(order);
    setAppealAttachments([]);
    setAppealOpen(true);
    appealForm.setFieldsValue({ appealType: 'SERVICE_DISPUTE', reason: '' });
  };

  const isTerminalStatus = (status: string): boolean => {
    const s = status.toUpperCase();
    return s === 'COMPLETED' || s === 'CANCELED' || s === 'REJECTED' || s === 'ABANDONED';
  };

  const openViewAppealModal = (order: IOrder) => {
    const appeals = orderAppealsMap.get(order.id) ?? [];
    const latestAppeal = appeals[appeals.length - 1];
    if (latestAppeal) {
      setViewAppealTarget(latestAppeal);
      setViewAppealOpen(true);
    }
  };

  const handlePreviewAttachment = async (fileUrl: string, fileName: string) => {
    const ext = getFileExt(fileName).toLowerCase();
    let type: PreviewFileType = 'unknown';
    if (['png', 'jpg', 'jpeg', 'gif', 'webp', 'bmp', 'svg'].includes(ext)) {
      type = 'image';
    } else if (ext === 'pdf') {
      type = 'pdf';
    } else if (['doc', 'docx'].includes(ext)) {
      type = 'doc';
    } else if (['txt', 'md'].includes(ext)) {
      type = 'txt';
    }
    setPreviewFile({ url: fileUrl, name: fileName, type });
    setPreviewOpen(true);
  };

  // 从 URL 提取 objectKey
  const extractObjectKey = (url: string): string | null => {
    if (!url) return null;
    try {
      const parsed = url.startsWith('http://') || url.startsWith('https://')
        ? new URL(url)
        : new URL(url, window.location.origin);
      const path = parsed.pathname || '';
      // 尝试从路径中提取 objectKey (bucket/key 格式)
      const match = path.match(/\/([^/]+\/(?:avatar|chat|appeal)\/[^?]+)/);
      if (match) {
        return decodeURIComponent(match[1]);
      }
      return decodeURIComponent(path.replace(/^\/+/, ''));
    } catch {
      return null;
    }
  };

  // 获取签名 URL
  const fetchSignedUrl = async (fileUrl: string): Promise<string> => {
    const objectKey = extractObjectKey(fileUrl);
    if (!objectKey) {
      return fileUrl;
    }
    try {
      const result = await apiPost<{ url: string; expireAt: string }>('/api/files/chat/sign-url', {
        objectKey,
      });
      if (result?.url) {
        return result.url;
      }
      return fileUrl;
    } catch (error) {
      console.error('获取签名URL失败:', error);
      return fileUrl;
    }
  };

  const appealTypeLabel = (type: string): string => {
    const map: Record<string, string> = {
      SERVICE_DISPUTE: '服务争议',
      AMOUNT_DISPUTE: '金额争议',
      DELIVERY_DISPUTE: '履约争议',
    };
    return map[type] ?? type;
  };

  const appealStatusLabel = (status: string): string => {
    const map: Record<string, string> = {
      WAIT_PROCESSING: '等待处理',
      PROCESSING: '处理中',
      COMPLETED: '已完成',
    };
    return map[status] ?? status;
  };

  // 申诉文件上传相关函数
  const fetchAppealUploadCredential = async (file: File): Promise<IChatUploadCredential> => {
    return apiPost<IChatUploadCredential>('/api/files/appeal/upload-credential', {
      fileName: file.name,
      contentType: file.type || '',
      fileSize: file.size,
    });
  };

  const uploadAppealFile = async (file: File): Promise<IAppealAttachment | null> => {
    if (file.size > APPEAL_FILE_MAX_SIZE) {
      messageApi.error(`文件 ${file.name} 超过 50MB，无法上传。`);
      return null;
    }
    try {
      const credential = await fetchAppealUploadCredential(file);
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
      const result = await apiPost<IChatFileUploadResult>('/api/files/appeal/commit', {
        tempObjectKey: credential.tempObjectKey,
        originalFileName: file.name,
        contentType: file.type || '',
      });
      return {
        id: createLocalId(),
        fileName: result.originalFileName || file.name,
        fileSize: result.fileSize || file.size,
        fileUrl: result.fileUrl,
        objectKey: result.objectKey,
        isImage: isImageFile(file),
      };
    } catch (error) {
      messageApi.error(parseApiError(error, `文件 ${file.name} 上传失败。`));
      return null;
    }
  };

  const handleAppealFileSelect = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setAppealUploading(true);
    try {
      const uploaded = await Promise.all(Array.from(files).map((file) => uploadAppealFile(file)));
      const valid = uploaded.filter((item): item is IAppealAttachment => Boolean(item));
      if (valid.length > 0) {
        setAppealAttachments((prev) => [...prev, ...valid]);
        messageApi.success(`已上传 ${valid.length} 个附件`);
      }
    } finally {
      setAppealUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const removeAppealAttachment = (id: string) => {
    setAppealAttachments((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <>
      {contextHolder}
      <Card
        title={validTaskId ? `需求详情与审批 #${taskIdNum}` : '需求详情与审批'}
        className="card-appear delay-1 order-module-card"
      >
        <div className="order-detail-head-row">
          <Space wrap>
            <Button onClick={() => navigate('/orders/demands')}>返回需求列表</Button>
            {canCancelDemand ? (
              <Button danger loading={cancelDemandMutation.isPending} onClick={() => cancelDemandMutation.mutate()}>
                取消需求
              </Button>
            ) : null}
          </Space>
          <Statistic title="接单记录" value={taskOrders.length} />
        </div>

        {task ? (
          <div className="order-task-summary">
            <Space wrap>
              <Typography.Text strong>{task.title}</Typography.Text>
              <Tag color="blue">{taskStatusLabel(task.status)}</Tag>
            </Space>
            <Typography.Paragraph type="secondary" style={{ marginBottom: 0 }}>
              {task.description}
            </Typography.Paragraph>
          </div>
        ) : null}

        <Segmented
          block
          value={approvalFilter}
          className="order-module-segment"
          onChange={(value) => setApprovalFilter(value as ApprovalFilter)}
          options={approvalFilterOptions}
          style={{ marginBottom: 14 }}
        />

        {loading ? <PageSkeleton rows={4} /> : null}
        {hasError ? <Alert showIcon type="error" message={loadErrorMessage} /> : null}
        {!loading && !hasError && visibleOrders.length === 0 ? (
          <Empty description="当前筛选下暂无接单记录" />
        ) : null}

        {!loading && !hasError && visibleOrders.length > 0 ? (
          <List
            className="market-task-list"
            dataSource={visibleOrders}
            renderItem={(order) => {
              const statusMeta = getOrderStatusMeta(order.status);
              const status = order.status.toUpperCase();
              const canApprove = status === 'WAIT_APPROVAL';
              const canPayDeposit = status === 'WAIT_PAY';
              const canSettle = status === 'WAIT_RECEIVE';
              const canAppeal = status !== 'WAIT_APPROVAL' && status !== 'REJECTED';
              const appeals = orderAppealsMap.get(order.id) ?? [];
              const hasAppeal = appeals.length > 0;
              const showViewAppeal = hasAppeal && !isTerminalStatus(status);
              return (
                <List.Item className="market-task-item order-item-v2 order-rich-item">
                  <Space direction="vertical" size={8} style={{ width: '100%' }}>
                    <Space wrap>
                      <Typography.Text strong>订单 #{order.id}</Typography.Text>
                      <Typography.Text type="secondary">接单方 #{order.workerUserId}</Typography.Text>
                      <Typography.Text>金额 ￥{order.amount}</Typography.Text>
                      <Tag color={toTagColor(statusMeta.color)}>{statusMeta.label}</Tag>
                      {showViewAppeal ? (
                        <Tag color="orange">已申诉</Tag>
                      ) : null}
                    </Space>

                    <Space wrap>
                      {canApprove ? (
                        <>
                          <Button
                            type="primary"
                            loading={approveMutation.isPending}
                            onClick={() => approveMutation.mutate(order.id)}
                          >
                            同意接单
                          </Button>
                          <Button
                            danger
                            loading={rejectMutation.isPending}
                            onClick={() => rejectMutation.mutate(order.id)}
                          >
                            拒绝
                          </Button>
                        </>
                      ) : null}

                      {canPayDeposit ? (
                        <Button type="primary" onClick={() => navigate(`/checkout/${order.id}`)}>
                          立即支付
                        </Button>
                      ) : null}

                      {canSettle ? (
                        <Button type="primary" onClick={() => navigate(`/checkout/${order.id}`)}>
                          立即结算
                        </Button>
                      ) : null}

                      {canAppeal && !hasAppeal ? (
                        <Button danger ghost onClick={() => openAppealModal(order)}>
                          发起申诉
                        </Button>
                      ) : null}

                      {showViewAppeal ? (
                        <Button onClick={() => openViewAppealModal(order)}>
                          查看申诉
                        </Button>
                      ) : null}

                      {!canApprove && !canPayDeposit && !canSettle && !canAppeal && !showViewAppeal ? (
                        <Typography.Text type="secondary">该订单当前处于 {statusMeta.label} 阶段。</Typography.Text>
                      ) : null}
                    </Space>
                  </Space>
                </List.Item>
              );
            }}
          />
        ) : null}
      </Card>

      <Modal
        title={`发起申诉（订单 #${appealTargetOrder?.id ?? ''}）`}
        open={appealOpen}
        onCancel={() => {
          if (appealMutation.isPending || appealUploading) {
            return;
          }
          setAppealOpen(false);
          setAppealTargetOrder(null);
          setAppealAttachments([]);
          appealForm.resetFields();
        }}
        onOk={async () => {
          const values = await appealForm.validateFields();
          appealMutation.mutate(values);
        }}
        confirmLoading={appealMutation.isPending || appealUploading}
        okText="提交申诉"
        cancelText="取消"
        destroyOnHidden
      >
        <Form form={appealForm} layout="vertical">
          <Form.Item name="appealType" label="申诉类型" rules={[{ required: true, message: '请选择申诉类型' }]}>
            <Select
              options={[
                { label: '服务争议', value: 'SERVICE_DISPUTE' },
                { label: '金额争议', value: 'AMOUNT_DISPUTE' },
                { label: '履约争议', value: 'DELIVERY_DISPUTE' },
              ]}
            />
          </Form.Item>
          <Form.Item name="reason" label="申诉说明" rules={[{ required: true, message: '请填写申诉说明' }]}>
            <Input.TextArea rows={4} placeholder="请描述争议经过与诉求，便于平台快速介入处理。" />
          </Form.Item>
          <Form.Item label="证据附件（可选）">
            <input
              ref={fileInputRef}
              type="file"
              multiple
              onChange={(e) => handleAppealFileSelect(e.target.files)}
              style={{ display: 'none' }}
            />
            <Space direction="vertical" size={8} style={{ width: '100%' }}>
              <Space>
                <Button
                  icon={<PaperClipOutlined />}
                  onClick={() => fileInputRef.current?.click()}
                  loading={appealUploading}
                  disabled={appealUploading}
                >
                  选择文件
                </Button>
                <Typography.Text type="secondary">
                  支持图片、PDF、Word等格式，单个文件不超过50MB
                </Typography.Text>
              </Space>
              {appealAttachments.length > 0 && (
                <div>
                  {appealAttachments.map((item) => (
                    <div
                      key={item.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        padding: '8px 12px',
                        marginBottom: 8,
                        background: '#f5f5f5',
                        borderRadius: 4,
                      }}
                    >
                      {renderFileIcon(getFileExt(item.fileName))}
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <Typography.Text ellipsis={{ tooltip: item.fileName }} style={{ display: 'block' }}>
                          {item.fileName}
                        </Typography.Text>
                        <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                          {formatFileSize(item.fileSize)}
                        </Typography.Text>
                      </div>
                      <Space>
                        {item.isImage ? (
                          <Image
                            src={item.fileUrl}
                            style={{ display: 'none' }}
                            preview={{
                              visible: false,
                              src: item.fileUrl,
                            }}
                          >
                            <Button type="text" size="small" icon={<EyeOutlined />}>
                              预览
                            </Button>
                          </Image>
                        ) : (
                          <Button
                            type="text"
                            size="small"
                            icon={<EyeOutlined />}
                            onClick={() => handlePreviewAttachment(item.fileUrl, item.fileName)}
                          >
                            预览
                          </Button>
                        )}
                        <Button
                          type="text"
                          size="small"
                          danger
                          icon={<DeleteOutlined />}
                          onClick={() => removeAppealAttachment(item.id)}
                        />
                      </Space>
                    </div>
                  ))}
                </div>
              )}
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title={`申诉详情（订单 #${viewAppealTarget?.orderId ?? ''}）`}
        open={viewAppealOpen}
        onCancel={() => {
          setViewAppealOpen(false);
          setViewAppealTarget(null);
        }}
        footer={[
          <Button key="close" onClick={() => {
            setViewAppealOpen(false);
            setViewAppealTarget(null);
          }}>
            关闭
          </Button>,
        ]}
        destroyOnHidden
      >
        {viewAppealTarget ? (
          <Space direction="vertical" size={16} style={{ width: '100%' }}>
            <div>
              <Typography.Text type="secondary">申诉类型：</Typography.Text>
              <Typography.Text strong>{appealTypeLabel(viewAppealTarget.appealType)}</Typography.Text>
            </div>
            <div>
              <Typography.Text type="secondary">申诉状态：</Typography.Text>
              <Tag color={viewAppealTarget.status === 'COMPLETED' ? 'green' : viewAppealTarget.status === 'PROCESSING' ? 'blue' : 'orange'}>
                {appealStatusLabel(viewAppealTarget.status)}
              </Tag>
            </div>
            <div>
              <Typography.Text type="secondary">申诉说明：</Typography.Text>
              <Typography.Paragraph style={{ marginTop: 8, marginBottom: 0, padding: 12, background: '#f5f5f5', borderRadius: 4 }}>
                {viewAppealTarget.reason}
              </Typography.Paragraph>
            </div>
            {viewAppealTarget.processResult ? (
              <div>
                <Typography.Text type="secondary">处理结果：</Typography.Text>
                <Typography.Paragraph style={{ marginTop: 8, marginBottom: 0, padding: 12, background: '#f5f5f5', borderRadius: 4 }}>
                  {viewAppealTarget.processResult}
                  {viewAppealTarget.processNote ? ` - ${viewAppealTarget.processNote}` : ''}
                </Typography.Paragraph>
              </div>
            ) : null}
            {(() => {
              const evidenceUrls = parseEvidenceUrls(viewAppealTarget.evidenceUrls);
              if (evidenceUrls.length === 0) return null;
              return (
                <div style={{ width: '100%' }}>
                  <Typography.Text type="secondary">证据附件：</Typography.Text>
                  <div style={{ marginTop: 8 }}>
                    {evidenceUrls.map((url, index) => {
                      const fileName = url.split('/').pop() || `附件 ${index + 1}`;
                      const ext = getFileExt(fileName);
                      const isImg = isImageExt(ext);
                      return (
                        <div
                          key={url}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 8,
                            padding: '8px 12px',
                            marginBottom: 8,
                            background: '#f5f5f5',
                            borderRadius: 4,
                          }}
                        >
                          {renderFileIcon(ext)}
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <Typography.Text ellipsis={{ tooltip: fileName }} style={{ display: 'block' }}>
                              {fileName}
                            </Typography.Text>
                          </div>
                          <Space>
                            <Button
                              type="text"
                              size="small"
                              icon={<EyeOutlined />}
                              onClick={async () => {
                                const signedUrl = await fetchSignedUrl(url);
                                if (isImg) {
                                  // 图片使用 Image 组件预览
                                  const image = new window.Image();
                                  image.src = signedUrl;
                                  const imgWindow = window.open('', '_blank');
                                  if (imgWindow) {
                                    imgWindow.document.write(`<img src="${signedUrl}" style="max-width:100%;max-height:100vh;" />`);
                                  }
                                } else {
                                  window.open(signedUrl, '_blank', 'noopener,noreferrer');
                                }
                              }}
                            >
                              预览
                            </Button>
                          </Space>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })()}
          </Space>
        ) : null}
      </Modal>
      <FilePreviewModal
        open={previewOpen}
        file={previewFile}
        onClose={() => {
          setPreviewOpen(false);
          setPreviewFile(null);
        }}
      />
    </>
  );
};

export default DemandDetailPage;
