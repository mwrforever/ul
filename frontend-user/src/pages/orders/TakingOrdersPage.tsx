import { useMemo, useState } from 'react';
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
  Steps,
  Tag,
  Typography,
  message,
} from 'antd';
import { useNavigate } from 'react-router-dom';
import PageSkeleton from '../../components/ui/PageSkeleton';
import { apiGet, apiPost, parseApiError } from '../../services/http';
import type { IOrder } from '../../types';
import { getOrderStatusMeta } from '../../utils/orderStatus';

type WorkerOrderFilter =
  | 'all'
  | 'WAIT_APPROVAL'
  | 'IN_PROGRESS'
  | 'WAIT_CONFIRM'
  | 'WAIT_RECEIVE'
  | 'DISPUTING'
  | 'COMPLETED'
  | 'REJECTED'
  | 'CANCELED'
  | 'ABANDONED';

type WorkerActionType = 'progress' | 'deliver';

const workerFilterOptions: Array<{ value: WorkerOrderFilter; label: string }> = [
  { value: 'all', label: '全部' },
  { value: 'WAIT_APPROVAL', label: '待审批' },
  { value: 'IN_PROGRESS', label: '进行中' },
  { value: 'WAIT_CONFIRM', label: '待确认' },
  { value: 'WAIT_RECEIVE', label: '待结算' },
  { value: 'DISPUTING', label: '争议中' },
  { value: 'COMPLETED', label: '已完成' },
  { value: 'REJECTED', label: '已拒绝' },
  { value: 'CANCELED', label: '已取消' },
  { value: 'ABANDONED', label: '已放弃' },
];

const flowSteps = ['待审批', '进行中', '待确认', '待结算', '已完成'];

const getStatusHint = (status: string): string => {
  switch (status.toUpperCase()) {
    case 'WAIT_APPROVAL':
      return '发布方审批中，审批通过后会进入保证金支付阶段。';
    case 'WAIT_PAY':
      return '已审批通过，等待发布方支付50%保证金（30分钟超时自动取消）。';
    case 'IN_PROGRESS':
      return '执行中，可持续提交进度或直接提交交付。';
    case 'WAIT_CONFIRM':
      return '已提交交付，等待发布方确认；可退回修改或发起争议。';
    case 'WAIT_RECEIVE':
      return '发布方待支付尾款，到账后订单将自动完成。';
    case 'DISPUTING':
      return '争议处理中，请等待平台裁决。';
    case 'COMPLETED':
      return '订单已完成。';
    case 'REJECTED':
      return '接单申请已被拒绝。';
    case 'CANCELED':
      return '订单已取消。';
    case 'ABANDONED':
      return '订单已放弃。';
    default:
      return '当前状态无可执行动作。';
  }
};

const toTagColor = (color: ReturnType<typeof getOrderStatusMeta>['color']): 'default' | 'blue' | 'gold' | 'green' | 'red' => {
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

const TakingOrdersPage = () => {
  const [workerOrderFilter, setWorkerOrderFilter] = useState<WorkerOrderFilter>('all');
  const [messageApi, contextHolder] = message.useMessage();
  const [actionType, setActionType] = useState<WorkerActionType | null>(null);
  const [actionTargetOrder, setActionTargetOrder] = useState<IOrder | null>(null);
  const [appealOpen, setAppealOpen] = useState(false);
  const [appealTargetOrder, setAppealTargetOrder] = useState<IOrder | null>(null);
  const [actionForm] = Form.useForm<{ content: string; attachmentUrl?: string }>();
  const [appealForm] = Form.useForm<{ appealType: string; reason: string; evidenceText?: string }>();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const currentUserId = Number(localStorage.getItem('userId') || '0');

  const orderQuery = useQuery({
    queryKey: ['app-orders'],
    queryFn: async () => apiGet<IOrder[]>('/api/app/orders'),
    staleTime: 30_000,
  });

  const submitProgressMutation = useMutation({
    mutationFn: async ({ orderId, content }: { orderId: number; content: string }) =>
      apiPost<number>(`/api/app/orders/${orderId}/progress`, { content }),
    onSuccess: async () => {
      messageApi.success('进度提交成功。');
      setActionType(null);
      setActionTargetOrder(null);
      actionForm.resetFields();
      await queryClient.invalidateQueries({ queryKey: ['app-orders'] });
    },
    onError: (error) => {
      messageApi.error(parseApiError(error, '进度提交失败，请稍后重试。'));
    },
  });

  const deliverMutation = useMutation({
    mutationFn: async ({ orderId, content, attachmentUrl }: { orderId: number; content: string; attachmentUrl?: string }) =>
      apiPost<IOrder>(`/api/app/orders/${orderId}/deliver`, { content, attachmentUrl }),
    onSuccess: async () => {
      messageApi.success('交付提交成功，订单已进入待确认。');
      setActionType(null);
      setActionTargetOrder(null);
      actionForm.resetFields();
      await queryClient.invalidateQueries({ queryKey: ['app-orders'] });
    },
    onError: (error) => {
      messageApi.error(parseApiError(error, '提交交付失败，请稍后重试。'));
    },
  });

  const backMutation = useMutation({
    mutationFn: async (orderId: number) => apiPost<IOrder>(`/api/app/orders/${orderId}/back`),
    onSuccess: async () => {
      messageApi.success('订单已退回进行中，可继续修改后再交付。');
      await queryClient.invalidateQueries({ queryKey: ['app-orders'] });
    },
    onError: (error) => {
      messageApi.error(parseApiError(error, '退回进行中失败，请稍后重试。'));
    },
  });

  const disputeMutation = useMutation({
    mutationFn: async (orderId: number) => apiPost<IOrder>(`/api/app/orders/${orderId}/dispute`),
    onSuccess: async () => {
      messageApi.success('已发起争议。');
      await queryClient.invalidateQueries({ queryKey: ['app-orders'] });
    },
    onError: (error) => {
      messageApi.error(parseApiError(error, '发起争议失败，请稍后重试。'));
    },
  });

  const appealMutation = useMutation({
    mutationFn: async (values: { appealType: string; reason: string; evidenceText?: string }) => {
      if (!appealTargetOrder) {
        throw new Error('缺少申诉订单');
      }
      const evidenceUrls = (values.evidenceText ?? '')
        .split(/\r?\n|,/) 
        .map((item) => item.trim())
        .filter(Boolean);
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
      appealForm.resetFields();
      await queryClient.invalidateQueries({ queryKey: ['app-orders'] });
    },
    onError: (error) => {
      messageApi.error(parseApiError(error, '申诉提交失败，请稍后重试。'));
    },
  });

  const cancelMutation = useMutation({
    mutationFn: async (orderId: number) => apiPost<IOrder>(`/api/app/orders/${orderId}/cancel`),
    onSuccess: async () => {
      messageApi.success('订单已取消。');
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['app-orders'] }),
        queryClient.invalidateQueries({ queryKey: ['app-tasks'] }),
      ]);
    },
    onError: (error) => {
      messageApi.error(parseApiError(error, '取消订单失败，请稍后重试。'));
    },
  });

  const myTakingOrders = useMemo(
    () => (orderQuery.data ?? []).filter((item) => item.workerUserId === currentUserId),
    [currentUserId, orderQuery.data],
  );

  const visibleWorkerOrders = useMemo(() => {
    if (workerOrderFilter === 'all') {
      return myTakingOrders;
    }
    return myTakingOrders.filter((item) => item.status.toUpperCase() === workerOrderFilter);
  }, [myTakingOrders, workerOrderFilter]);

  const takingStats = useMemo(() => ({
    total: myTakingOrders.length,
    inProgress: myTakingOrders.filter((item) => item.status.toUpperCase() === 'IN_PROGRESS').length,
    waitingConfirm: myTakingOrders.filter((item) => item.status.toUpperCase() === 'WAIT_CONFIRM').length,
    completed: myTakingOrders.filter((item) => item.status.toUpperCase() === 'COMPLETED').length,
  }), [myTakingOrders]);

  const openActionModal = (type: WorkerActionType, order: IOrder) => {
    setActionType(type);
    setActionTargetOrder(order);
    actionForm.resetFields();
  };

  const openAppealModal = (order: IOrder) => {
    setAppealTargetOrder(order);
    setAppealOpen(true);
    appealForm.setFieldsValue({ appealType: 'SERVICE_DISPUTE', reason: '' });
  };

  const closeActionModal = () => {
    if (submitProgressMutation.isPending || deliverMutation.isPending) {
      return;
    }
    setActionType(null);
    setActionTargetOrder(null);
    actionForm.resetFields();
  };

  const handleActionSubmit = async () => {
    if (!actionTargetOrder || !actionType) {
      return;
    }
    try {
      const values = await actionForm.validateFields();
      if (actionType === 'progress') {
        submitProgressMutation.mutate({ orderId: actionTargetOrder.id, content: values.content });
        return;
      }
      deliverMutation.mutate({
        orderId: actionTargetOrder.id,
        content: values.content,
        attachmentUrl: values.attachmentUrl?.trim() || undefined,
      });
    } catch {
      // keep modal open when validation fails
    }
  };

  const renderOrderActions = (order: IOrder) => {
    const status = order.status.toUpperCase();
    const canCancel = status === 'WAIT_APPROVAL' || status === 'WAIT_PAY' || status === 'IN_PROGRESS' || status === 'WAIT_CONFIRM';
    const canAppeal = status !== 'WAIT_APPROVAL' && status !== 'REJECTED';

    return (
      <Space wrap>
        <Button size="small" onClick={() => navigate(`/orders/taking/${order.id}`)}>
          查看详情
        </Button>
        {status === 'IN_PROGRESS' ? (
          <>
            <Button size="small" type="primary" onClick={() => openActionModal('progress', order)}>
              提交进度
            </Button>
            <Button size="small" type="primary" ghost onClick={() => openActionModal('deliver', order)}>
              提交交付
            </Button>
          </>
        ) : null}
        {status === 'WAIT_CONFIRM' ? (
          <>
            <Button size="small" onClick={() => backMutation.mutate(order.id)} loading={backMutation.isPending}>
              退回进行中
            </Button>
            <Button size="small" danger onClick={() => disputeMutation.mutate(order.id)} loading={disputeMutation.isPending}>
              发起争议
            </Button>
          </>
        ) : null}
        {canAppeal ? (
          <Button size="small" danger ghost onClick={() => openAppealModal(order)}>
            发起申诉
          </Button>
        ) : null}
        {canCancel ? (
          <Button size="small" danger onClick={() => cancelMutation.mutate(order.id)} loading={cancelMutation.isPending}>
            取消订单
          </Button>
        ) : null}
      </Space>
    );
  };

  return (
    <>
      {contextHolder}
      <Card
        title="我的接单"
        className="card-appear delay-1 order-module-card"
        extra={<Typography.Text type="secondary">这里仅展示你作为接单方的订单流程与执行动作。</Typography.Text>}
      >
        <div className="order-kpi-row">
          <Statistic title="接单总数" value={takingStats.total} />
          <Statistic title="进行中" value={takingStats.inProgress} />
          <Statistic title="待确认" value={takingStats.waitingConfirm} />
          <Statistic title="已完成" value={takingStats.completed} />
        </div>

        <Segmented
          block
          className="order-module-segment"
          value={workerOrderFilter}
          options={workerFilterOptions}
          onChange={(value) => setWorkerOrderFilter(value as WorkerOrderFilter)}
          style={{ marginBottom: 14 }}
        />

        {orderQuery.isLoading ? <PageSkeleton rows={4} /> : null}
        {orderQuery.isError ? <Alert showIcon type="error" message="订单数据加载失败，请稍后重试。" /> : null}
        {!orderQuery.isLoading && !orderQuery.isError && visibleWorkerOrders.length === 0 ? (
          <Empty description="当前筛选下暂无接单记录" />
        ) : null}

        {!orderQuery.isLoading && !orderQuery.isError && visibleWorkerOrders.length > 0 ? (
          <List
            className="market-task-list"
            dataSource={visibleWorkerOrders}
            renderItem={(item) => {
              const statusMeta = getOrderStatusMeta(item.status);
              return (
                <List.Item className="market-task-item order-item-v2 order-rich-item">
                  <Space direction="vertical" size={10} style={{ width: '100%' }}>
                    <Space wrap>
                      <Typography.Text strong>订单 #{item.id}</Typography.Text>
                      <Typography.Text type="secondary">关联任务 #{item.taskId}</Typography.Text>
                      <Typography.Text>金额 ￥{item.amount}</Typography.Text>
                      <Tag color={toTagColor(statusMeta.color)}>{statusMeta.label}</Tag>
                    </Space>

                    <div className="status-timeline">
                      <Steps
                        size="small"
                        current={statusMeta.timelineStep}
                        items={flowSteps.map((title) => ({ title }))}
                      />
                    </div>

                    <Typography.Text type="secondary">{getStatusHint(item.status)}</Typography.Text>
                    {renderOrderActions(item)}
                  </Space>
                </List.Item>
              );
            }}
          />
        ) : null}
      </Card>

      <Modal
        title={
          actionType === 'progress'
            ? `提交进度（订单 #${actionTargetOrder?.id ?? ''}）`
            : `提交交付（订单 #${actionTargetOrder?.id ?? ''}）`
        }
        open={Boolean(actionType && actionTargetOrder)}
        onCancel={closeActionModal}
        onOk={handleActionSubmit}
        okText="确认提交"
        cancelText="取消"
        confirmLoading={submitProgressMutation.isPending || deliverMutation.isPending}
        destroyOnHidden
      >
        <Form form={actionForm} layout="vertical">
          <Form.Item
            label={actionType === 'progress' ? '进度说明' : '交付说明'}
            name="content"
            rules={[{ required: true, message: '请填写内容后再提交。' }]}
          >
            <Input.TextArea rows={4} placeholder={actionType === 'progress' ? '例如：已完成需求分析与原型设计。' : '例如：已完成开发并附上验收说明。'} />
          </Form.Item>

          {actionType === 'deliver' ? (
            <Form.Item
              label="附件链接（可选）"
              name="attachmentUrl"
              rules={[{ type: 'url', warningOnly: true, message: '请输入有效的 URL，例如 https://example.com/file.zip' }]}
            >
              <Input placeholder="https://example.com/deliverables" />
            </Form.Item>
          ) : null}
        </Form>
      </Modal>

      <Modal
        title={`发起申诉（订单 #${appealTargetOrder?.id ?? ''}）`}
        open={appealOpen}
        onCancel={() => {
          if (appealMutation.isPending) {
            return;
          }
          setAppealOpen(false);
          setAppealTargetOrder(null);
          appealForm.resetFields();
        }}
        onOk={async () => {
          const values = await appealForm.validateFields();
          appealMutation.mutate(values);
        }}
        confirmLoading={appealMutation.isPending}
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
          <Form.Item name="evidenceText" label="证据链接（可选）">
            <Input.TextArea rows={3} placeholder="可填写多个链接，支持逗号或换行分隔。" />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};

export default TakingOrdersPage;
