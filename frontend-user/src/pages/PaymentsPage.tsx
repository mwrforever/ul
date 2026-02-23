import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Alert, Card, Empty, Form, List, Modal, Segmented, Space, Tag, Typography, message } from 'antd';
import { useNavigate } from 'react-router-dom';
import OrderPaymentActions from '../components/ui/OrderPaymentActions';
import PageSkeleton from '../components/ui/PageSkeleton';
import PaymentPinInput from '../components/ui/PaymentPinInput';
import { apiGet, apiPost, parseApiError } from '../services/http';
import type { IOrder, IPaymentRecord, ITask } from '../types';

type RecordView = 'pending' | 'all' | 'processing' | 'success' | 'failed' | 'flow';

const paymentStatusColor = (status: string): 'green' | 'gold' | 'red' => {
  if (status === 'SUCCESS') {
    return 'green';
  }
  if (status === 'PROCESSING') {
    return 'gold';
  }
  return 'red';
};

const PaymentsPage = () => {
  const [recordView, setRecordView] = useState<RecordView>('pending');
  const [messageApi, contextHolder] = message.useMessage();
  const [cancelPayPwdOpen, setCancelPayPwdOpen] = useState(false);
  const [cancelTargetOrder, setCancelTargetOrder] = useState<IOrder | null>(null);
  const [cancelForm] = Form.useForm<{ payPassword: string }>();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const currentUserId = Number(localStorage.getItem('userId') || '0');

  const orderQuery = useQuery({
    queryKey: ['app-orders'],
    queryFn: async () => apiGet<IOrder[]>('/api/app/orders'),
    staleTime: 20_000,
  });

  const taskQuery = useQuery({
    queryKey: ['app-tasks'],
    queryFn: async () => apiGet<ITask[]>('/api/app/tasks'),
    staleTime: 20_000,
  });

  const paymentQuery = useQuery({
    queryKey: ['app-payments'],
    queryFn: async () => apiGet<IPaymentRecord[]>('/api/app/payments'),
    staleTime: 20_000,
  });

  const flowQuery = useQuery({
    queryKey: ['app-payment-flows'],
    queryFn: async () => apiGet<IPaymentRecord[]>('/api/app/payments/flows'),
    staleTime: 20_000,
  });

  const cancelMutation = useMutation({
    mutationFn: async ({ orderId, payPassword }: { orderId: number; payPassword?: string }) =>
      apiPost<IOrder>(`/api/app/orders/${orderId}/cancel`, payPassword ? { payPassword } : undefined),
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

  const orders = orderQuery.data ?? [];
  const tasks = taskQuery.data ?? [];
  const payments = paymentQuery.data ?? [];
  const flows = flowQuery.data ?? [];

  const taskStatusById = useMemo(() => {
    const map = new Map<number, string>();
    tasks.forEach((item) => map.set(item.id, item.status));
    return map;
  }, [tasks]);

  const canPayNow = (order: IOrder): boolean => {
    const status = order.status.toUpperCase();
    if (status === 'WAIT_PAY' || status === 'WAIT_RECEIVE') {
      return true;
    }
    return status === 'IN_PROGRESS' && taskStatusById.get(order.taskId) === 'WAIT_PAY';
  };

  const canCancel = (order: IOrder): boolean => {
    if (!canPayNow(order)) {
      return false;
    }
    if (order.status.toUpperCase() === 'WAIT_RECEIVE' && order.publisherUserId === currentUserId) {
      return false;
    }
    return true;
  };

  const needPayPasswordWhenCancel = (order: IOrder): boolean => {
    return order.status.toUpperCase() === 'WAIT_RECEIVE' && order.workerUserId === currentUserId;
  };

  const payableOrders = useMemo(
    () => orders.filter((item) => canPayNow(item)),
    [orders, taskStatusById],
  );

  const filteredPayments = useMemo(() => {
    if (recordView === 'all') {
      return payments;
    }
    if (recordView === 'processing') {
      return payments.filter((item) => item.status === 'PROCESSING');
    }
    if (recordView === 'success') {
      return payments.filter((item) => item.status === 'SUCCESS');
    }
    if (recordView === 'failed') {
      return payments.filter((item) => item.status === 'FAILED');
    }
    return payments;
  }, [payments, recordView]);

  const handleCancel = (order: IOrder) => {
    if (needPayPasswordWhenCancel(order)) {
      setCancelTargetOrder(order);
      setCancelPayPwdOpen(true);
      return;
    }
    cancelMutation.mutate({ orderId: order.id });
  };

  return (
    <>
      {contextHolder}
      <Space direction="vertical" size={16} style={{ display: 'flex' }}>
        <Card title="交易记录" className="card-appear">
          <Segmented
            block
            value={recordView}
            options={[
              { label: '待支付/待结算', value: 'pending' },
              { label: '全部记录', value: 'all' },
              { label: '处理中', value: 'processing' },
              { label: '支付成功', value: 'success' },
              { label: '支付失败', value: 'failed' },
              { label: '资金流水', value: 'flow' },
            ]}
            onChange={(value) => setRecordView(value as RecordView)}
          />

          {recordView === 'pending' ? (
            <>
              {orderQuery.isLoading || taskQuery.isLoading ? <PageSkeleton rows={3} /> : null}
              {orderQuery.isError || taskQuery.isError ? <Alert showIcon type="error" message="订单加载失败" /> : null}
              {!orderQuery.isLoading && !taskQuery.isLoading && !orderQuery.isError && !taskQuery.isError && payableOrders.length === 0 ? (
                <Empty description="暂无待支付或待结算订单" />
              ) : null}
              {!orderQuery.isLoading && !taskQuery.isLoading && !orderQuery.isError && !taskQuery.isError && payableOrders.length > 0 ? (
                <List
                  className="market-task-list"
                  dataSource={payableOrders}
                  renderItem={(item) => (
                    <List.Item className="market-task-item">
                      <Space direction="vertical" size={8} style={{ width: '100%' }}>
                        <Space wrap>
                          <Typography.Text strong>订单 #{item.id}</Typography.Text>
                          <Tag color="gold">
                            {item.status === 'WAIT_RECEIVE' ? '待结算' : '待支付'}
                          </Tag>
                          <Typography.Text>任务 #{item.taskId}</Typography.Text>
                          <Typography.Text>金额 ¥{item.amount}</Typography.Text>
                        </Space>
                        <OrderPaymentActions
                          canPay
                          canCancel={canCancel(item)}
                          cancelLoading={cancelMutation.isPending}
                          cancelDescription={needPayPasswordWhenCancel(item) ? '接单方在待结算取消订单时，需要输入支付密码。' : '取消后任务将同步变为已取消。'}
                          onPay={() => navigate(`/checkout/${item.id}`)}
                          onCancel={() => handleCancel(item)}
                        />
                      </Space>
                    </List.Item>
                  )}
                />
              ) : null}
            </>
          ) : null}

          {recordView !== 'pending' && recordView !== 'flow' ? (
            <>
              {paymentQuery.isLoading ? <PageSkeleton rows={3} /> : null}
              {paymentQuery.isError ? <Alert showIcon type="error" message="支付记录加载失败" /> : null}
              {!paymentQuery.isLoading && !paymentQuery.isError && filteredPayments.length === 0 ? <Empty description="暂无支付记录" /> : null}
              {!paymentQuery.isLoading && !paymentQuery.isError && filteredPayments.length > 0 ? (
                <List
                  className="market-task-list"
                  dataSource={filteredPayments}
                  renderItem={(item) => (
                    <List.Item className="market-task-item">
                      <Space direction="vertical" size={4} style={{ width: '100%' }}>
                        <Space wrap>
                          <Typography.Text strong>支付 #{item.id}</Typography.Text>
                          <Tag color={paymentStatusColor(item.status)}>{item.status}</Tag>
                          <Tag>{item.paymentType}</Tag>
                        </Space>
                        <Typography.Text>订单 #{item.orderId} | ¥{item.amount}</Typography.Text>
                        <Typography.Text type="secondary">{item.createTime}</Typography.Text>
                      </Space>
                    </List.Item>
                  )}
                />
              ) : null}
            </>
          ) : null}

          {recordView === 'flow' ? (
            <>
              {flowQuery.isLoading ? <PageSkeleton rows={3} /> : null}
              {flowQuery.isError ? <Alert showIcon type="error" message="资金流水加载失败" /> : null}
              {!flowQuery.isLoading && !flowQuery.isError && flows.length === 0 ? <Empty description="暂无资金流水" /> : null}
              {!flowQuery.isLoading && !flowQuery.isError && flows.length > 0 ? (
                <List
                  className="market-task-list"
                  dataSource={flows}
                  renderItem={(item) => (
                    <List.Item className="market-task-item">
                      <Space wrap>
                        <Typography.Text strong>流水 #{item.id}</Typography.Text>
                        <Tag color="blue">{item.bizType}</Tag>
                        <Tag color={paymentStatusColor(item.status)}>{item.status}</Tag>
                        <Typography.Text>订单 #{item.orderId}</Typography.Text>
                        <Typography.Text>¥{item.amount}</Typography.Text>
                        <Typography.Text type="secondary">{item.createTime}</Typography.Text>
                      </Space>
                    </List.Item>
                  )}
                />
              ) : null}
            </>
          ) : null}
        </Card>
      </Space>

      <Modal
        title={cancelTargetOrder ? `取消订单 #${cancelTargetOrder.id}` : '取消订单'}
        open={cancelPayPwdOpen}
        onCancel={() => {
          setCancelPayPwdOpen(false);
          setCancelTargetOrder(null);
          cancelForm.resetFields();
        }}
        okText="确认取消"
        cancelText="我再想想"
        onOk={async () => {
          try {
            const values = await cancelForm.validateFields();
            if (!cancelTargetOrder) {
              return;
            }
            cancelMutation.mutate({ orderId: cancelTargetOrder.id, payPassword: values.payPassword }, {
              onSuccess: () => {
                setCancelPayPwdOpen(false);
                setCancelTargetOrder(null);
                cancelForm.resetFields();
              },
            });
          } catch {
            // keep modal open when validation fails
          }
        }}
        confirmLoading={cancelMutation.isPending}
      >
        <Typography.Paragraph type="secondary">
          接单方在待结算状态取消订单时，需要先输入支付密码。
        </Typography.Paragraph>
        <Form form={cancelForm} layout="vertical">
          <Form.Item
            label="支付密码"
            name="payPassword"
            rules={[
              { required: true, message: '请输入6位支付密码' },
              { pattern: /^\d{6}$/, message: '支付密码必须是6位数字' },
            ]}
          >
            <PaymentPinInput />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};

export default PaymentsPage;
