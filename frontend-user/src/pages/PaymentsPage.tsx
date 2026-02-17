import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Alert, Card, Empty, Grid, List, Space, Tag, Typography, message } from 'antd';
import PageSkeleton from '../components/ui/PageSkeleton';
import PaymentFormPanel, { type IPaymentFormPanelValues } from '../components/ui/PaymentFormPanel';
import { apiGet, apiPost, parseApiError } from '../services/http';
import type { IPaymentRecord } from '../types';

interface IPaymentMutationContext {
  previousPayments?: IPaymentRecord[];
  previousFlows?: IPaymentRecord[];
}

const paymentStatusColor = (status: string) => {
  if (status === 'SUCCESS') {
    return 'green';
  }
  if (status === 'PROCESSING') {
    return 'gold';
  }
  return 'red';
};

const PaymentsPage = () => {
  const [messageApi, contextHolder] = message.useMessage();
  const queryClient = useQueryClient();
  const screens = Grid.useBreakpoint();
  const isMobile = !screens.md;
  const userId = Number(localStorage.getItem('userId') ?? 0);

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

  const payMutation = useMutation<number, unknown, IPaymentFormPanelValues, IPaymentMutationContext>({
    mutationFn: async (values) => apiPost<number>('/api/app/payments', values),
    onMutate: async (values) => {
      const paymentKey = ['app-payments'] as const;
      const flowKey = ['app-payment-flows'] as const;

      await Promise.all([
        queryClient.cancelQueries({ queryKey: paymentKey }),
        queryClient.cancelQueries({ queryKey: flowKey }),
      ]);

      const previousPayments = queryClient.getQueryData<IPaymentRecord[]>(paymentKey);
      const previousFlows = queryClient.getQueryData<IPaymentRecord[]>(flowKey);

      const optimisticRecord: IPaymentRecord = {
        id: -Date.now(),
        userId: userId || 0,
        orderId: values.orderId,
        paymentType: values.paymentType,
        bizType: 'PAYMENT',
        amount: String(values.amount),
        status: 'PROCESSING',
        createTime: new Date().toISOString().slice(0, 19).replace('T', ' '),
      };

      queryClient.setQueryData<IPaymentRecord[]>(paymentKey, (old = []) => [optimisticRecord, ...old]);
      queryClient.setQueryData<IPaymentRecord[]>(flowKey, (old = []) => [optimisticRecord, ...old]);

      return {
        previousPayments,
        previousFlows,
      };
    },
    onSuccess: async () => {
      messageApi.success('支付记录已创建');
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['app-payments'] }),
        queryClient.invalidateQueries({ queryKey: ['app-payment-flows'] }),
      ]);
    },
    onError: (error, _, context) => {
      queryClient.setQueryData(['app-payments'], context?.previousPayments ?? []);
      queryClient.setQueryData(['app-payment-flows'], context?.previousFlows ?? []);
      messageApi.error(parseApiError(error, '创建支付失败，请稍后重试'));
    },
  });

  const payments = paymentQuery.data ?? [];
  const flows = flowQuery.data ?? [];

  return (
    <>
      {contextHolder}
      <Space direction="vertical" size={16} style={{ display: 'flex' }}>
        <Card title="发起支付" className="market-header-card card-appear">
          <PaymentFormPanel
            loading={payMutation.isPending}
            isMobile={isMobile}
            onSubmit={(values) => payMutation.mutate(values)}
          />
        </Card>

        <Card title="支付记录" className="card-appear delay-2">
          {paymentQuery.isLoading ? <PageSkeleton rows={3} /> : null}
          {paymentQuery.isError ? <Alert showIcon type="error" message="支付记录加载失败" /> : null}
          {!paymentQuery.isLoading && !paymentQuery.isError && payments.length === 0 ? <Empty description="暂无支付记录" /> : null}
          {!paymentQuery.isLoading && !paymentQuery.isError && payments.length > 0 ? (
            <List
              className="market-task-list"
              dataSource={payments}
              renderItem={(item) => (
                <List.Item className="market-task-item">
                  <Space wrap>
                    <Typography.Text strong>#{item.id}</Typography.Text>
                    <Tag>{item.paymentType}</Tag>
                    <Tag color={paymentStatusColor(item.status)}>{item.status}</Tag>
                    <Typography.Text>订单 {item.orderId}</Typography.Text>
                    <Typography.Text type={item.id < 0 ? 'secondary' : undefined}>金额 ￥{item.amount}</Typography.Text>
                  </Space>
                </List.Item>
              )}
            />
          ) : null}
        </Card>

        <Card title="资金流水" className="card-appear delay-3">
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
                    <Typography.Text strong>#{item.id}</Typography.Text>
                    <Tag color="blue">{item.bizType}</Tag>
                    <Tag>{item.status}</Tag>
                    <Typography.Text type="secondary">{item.createTime}</Typography.Text>
                  </Space>
                </List.Item>
              )}
            />
          ) : null}
        </Card>
      </Space>
    </>
  );
};

export default PaymentsPage;
