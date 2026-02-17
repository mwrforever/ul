import { Button, Card, DatePicker, Form, InputNumber, List, Select, Space, Tag, Typography, message } from 'antd';
import { useMutation, useQuery } from '@tanstack/react-query';
import type { Dayjs } from 'dayjs';
import { apiGet, apiPost } from '../services/http';
import type { IPaymentRecord } from '../types/api';

interface ICreatePaymentForm {
  userId: number;
  orderId: number;
  paymentType: string;
  amount: number;
}

interface IFlowFilterForm {
  userId: number;
  bizType?: string;
  status?: string;
  startDate?: Dayjs;
  endDate?: Dayjs;
}

interface ICallbackForm {
  paymentId: number;
  paymentStatus: string;
}

const PaymentPage = () => {
  const [messageApi, contextHolder] = message.useMessage();
  const [filterForm] = Form.useForm<IFlowFilterForm>();

  const userId = Form.useWatch('userId', filterForm);
  const bizType = Form.useWatch('bizType', filterForm);
  const status = Form.useWatch('status', filterForm);
  const startDate = Form.useWatch('startDate', filterForm);
  const endDate = Form.useWatch('endDate', filterForm);

  const paymentListQuery = useQuery({
    queryKey: ['admin-payments', userId],
    enabled: typeof userId === 'number' && userId > 0,
    queryFn: async (): Promise<IPaymentRecord[]> => apiGet<IPaymentRecord[]>('/api/admin/payments', { params: { userId } }),
  });

  const flowQuery = useQuery({
    queryKey: ['admin-payment-flows', userId, bizType, status, startDate?.valueOf(), endDate?.valueOf()],
    enabled: typeof userId === 'number' && userId > 0,
    queryFn: async (): Promise<IPaymentRecord[]> => apiGet<IPaymentRecord[]>('/api/admin/payments/flows', {
      params: {
        userId,
        bizType: bizType || undefined,
        status: status || undefined,
        startDate: startDate ? startDate.format('YYYY-MM-DD') : undefined,
        endDate: endDate ? endDate.format('YYYY-MM-DD') : undefined,
      },
    }),
  });

  const createMutation = useMutation({
    mutationFn: async (values: ICreatePaymentForm): Promise<void> => {
      await apiPost<number>('/api/admin/payments', values);
    },
    onSuccess: async () => {
      messageApi.success('Payment record created');
      await paymentListQuery.refetch();
      await flowQuery.refetch();
    },
    onError: () => {
      messageApi.error('Create failed');
    },
  });

  const callbackMutation = useMutation({
    mutationFn: async (values: ICallbackForm): Promise<void> => {
      await apiPost('/api/admin/payments/callback', values);
    },
    onSuccess: async () => {
      messageApi.success('Callback processed');
      await paymentListQuery.refetch();
      await flowQuery.refetch();
    },
    onError: () => {
      messageApi.error('Callback failed');
    },
  });

  const exportCsv = (): void => {
    if (!(typeof userId === 'number' && userId > 0)) {
      return;
    }
    const params = new URLSearchParams({ userId: String(userId) });
    if (bizType) {
      params.set('bizType', bizType);
    }
    if (status) {
      params.set('status', status);
    }
    if (startDate) {
      params.set('startDate', startDate.format('YYYY-MM-DD'));
    }
    if (endDate) {
      params.set('endDate', endDate.format('YYYY-MM-DD'));
    }
    window.open(`http://localhost:8080/api/admin/payments/flows/export?${params.toString()}`, '_blank');
  };

  return (
    <Space direction="vertical" style={{ width: '100%' }} size={16}>
      {contextHolder}
      <Card title="Create Payment Record (Admin)">
        <Form<ICreatePaymentForm> layout="inline" onFinish={(values) => createMutation.mutate(values)} initialValues={{ userId: 1001 }}>
          <Form.Item name="userId" label="User ID" rules={[{ required: true }]}>
            <InputNumber min={1} />
          </Form.Item>
          <Form.Item name="orderId" label="Order ID" rules={[{ required: true }]}>
            <InputNumber min={1} />
          </Form.Item>
          <Form.Item name="paymentType" label="Type" rules={[{ required: true }]}>
            <Select
              style={{ width: 160 }}
              options={[
                { label: 'WECHAT', value: 'WECHAT' },
                { label: 'ALIPAY', value: 'ALIPAY' },
                { label: 'BANK_CARD', value: 'BANK_CARD' },
              ]}
            />
          </Form.Item>
          <Form.Item name="amount" label="Amount" rules={[{ required: true }]}>
            <InputNumber min={0.01} precision={2} />
          </Form.Item>
          <Button type="primary" htmlType="submit" loading={createMutation.isPending}>Create</Button>
        </Form>
      </Card>

      <Card title="Payment Callback Simulation">
        <Form<ICallbackForm> layout="inline" onFinish={(values) => callbackMutation.mutate(values)}>
          <Form.Item name="paymentId" label="Payment ID" rules={[{ required: true }]}>
            <InputNumber min={1} />
          </Form.Item>
          <Form.Item name="paymentStatus" label="Status" rules={[{ required: true }]}>
            <Select style={{ width: 160 }} options={[{ label: 'SUCCESS', value: 'SUCCESS' }, { label: 'FAILED', value: 'FAILED' }]} />
          </Form.Item>
          <Button htmlType="submit" loading={callbackMutation.isPending}>Submit</Button>
        </Form>
      </Card>

      <Card title="Flow Filter" extra={<Button onClick={exportCsv}>Export CSV</Button>}>
        <Form form={filterForm} layout="inline" initialValues={{ userId: 1001 }}>
          <Form.Item name="userId" label="User ID" rules={[{ required: true }]}>
            <InputNumber min={1} />
          </Form.Item>
          <Form.Item name="bizType" label="Biz Type">
            <Select
              allowClear
              style={{ width: 220 }}
              options={[
                { label: 'DEPOSIT_OR_BALANCE', value: 'DEPOSIT_OR_BALANCE' },
                { label: 'OTHER', value: 'OTHER' },
              ]}
            />
          </Form.Item>
          <Form.Item name="status" label="Status">
            <Select
              allowClear
              style={{ width: 160 }}
              options={[
                { label: 'PROCESSING', value: 'PROCESSING' },
                { label: 'SUCCESS', value: 'SUCCESS' },
                { label: 'FAILED', value: 'FAILED' },
              ]}
            />
          </Form.Item>
          <Form.Item name="startDate" label="Start"><DatePicker /></Form.Item>
          <Form.Item name="endDate" label="End"><DatePicker /></Form.Item>
        </Form>
      </Card>

      <Card title="Payment Records" loading={paymentListQuery.isLoading}>
        <List
          dataSource={paymentListQuery.data ?? []}
          renderItem={(item) => (
            <List.Item>
              <Space direction="vertical" size={2}>
                <Space>
                  <Typography.Text strong>Payment #{item.id}</Typography.Text>
                  <Tag color="blue">{item.paymentType}</Tag>
                  <Tag color={item.status === 'SUCCESS' ? 'green' : item.status === 'FAILED' ? 'red' : 'gold'}>{item.status}</Tag>
                </Space>
                <Typography.Text type="secondary">
                  user {item.userId} | order {item.orderId} | amount {item.amount} | {item.createTime}
                </Typography.Text>
              </Space>
            </List.Item>
          )}
        />
      </Card>

      <Card title="Fund Flows" loading={flowQuery.isLoading}>
        <List
          dataSource={flowQuery.data ?? []}
          renderItem={(item) => (
            <List.Item>
              <Space>
                <Typography.Text>Flow #{item.id}</Typography.Text>
                <Tag>{item.bizType}</Tag>
                <Tag color={item.status === 'SUCCESS' ? 'green' : 'red'}>{item.status}</Tag>
                <Typography.Text>amount {item.amount}</Typography.Text>
              </Space>
            </List.Item>
          )}
        />
      </Card>
    </Space>
  );
};

export default PaymentPage;
