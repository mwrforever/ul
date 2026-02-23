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
  Tag,
  Typography,
  message,
} from 'antd';
import { useNavigate, useParams } from 'react-router-dom';
import PageSkeleton from '../../components/ui/PageSkeleton';
import { apiGet, apiPost, parseApiError } from '../../services/http';
import type { IOrder, ITask } from '../../types';
import { getOrderStatusMeta } from '../../utils/orderStatus';
import { taskStatusLabel } from '../../utils/taskStatus';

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

const DemandDetailPage = () => {
  const { taskId } = useParams<{ taskId: string }>();
  const taskIdNum = Number(taskId);
  const currentUserId = Number(localStorage.getItem('userId') || '0');
  const validTaskId = Number.isFinite(taskIdNum) && taskIdNum > 0;
  const [approvalFilter, setApprovalFilter] = useState<ApprovalFilter>('all');
  const [appealOpen, setAppealOpen] = useState(false);
  const [appealTargetOrder, setAppealTargetOrder] = useState<IOrder | null>(null);
  const [appealForm] = Form.useForm<{ appealType: string; reason: string; evidenceText?: string }>();
  const [messageApi, contextHolder] = message.useMessage();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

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
    setAppealOpen(true);
    appealForm.setFieldsValue({ appealType: 'SERVICE_DISPUTE', reason: '' });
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
              return (
                <List.Item className="market-task-item order-item-v2 order-rich-item">
                  <Space direction="vertical" size={8} style={{ width: '100%' }}>
                    <Space wrap>
                      <Typography.Text strong>订单 #{order.id}</Typography.Text>
                      <Typography.Text type="secondary">接单方 #{order.workerUserId}</Typography.Text>
                      <Typography.Text>金额 ￥{order.amount}</Typography.Text>
                      <Tag color={toTagColor(statusMeta.color)}>{statusMeta.label}</Tag>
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

                      {canAppeal ? (
                        <Button danger ghost onClick={() => openAppealModal(order)}>
                          发起申诉
                        </Button>
                      ) : null}

                      {!canApprove && !canPayDeposit && !canSettle && !canAppeal ? (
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

export default DemandDetailPage;
