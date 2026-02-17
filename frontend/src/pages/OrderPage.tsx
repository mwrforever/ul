import { Button, Card, Form, InputNumber, List, Space, Tag, Typography, message } from 'antd';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiGet, apiPost } from '../services/http';
import type { IOrder } from '../types/api';

interface IFilterForm {
  userId: number;
}

const actions = [
  { key: 'approve', label: 'Approve' },
  { key: 'reject', label: 'Reject' },
  { key: 'resolve-dispute/receive', label: 'Resolve->Receive' },
  { key: 'resolve-dispute/cancel', label: 'Resolve->Cancel' },
] as const;

const OrderPage = () => {
  const [messageApi, contextHolder] = message.useMessage();
  const [form] = Form.useForm<IFilterForm>();
  const userId = Form.useWatch('userId', form);
  const queryClient = useQueryClient();

  const orderQuery = useQuery({
    queryKey: ['admin-orders', userId],
    enabled: typeof userId === 'number' && userId > 0,
    queryFn: async (): Promise<IOrder[]> => apiGet<IOrder[]>('/api/admin/orders', { params: { userId } }),
  });

  const actionMutation = useMutation({
    mutationFn: async (params: { orderId: number; action: (typeof actions)[number]['key'] }): Promise<void> => {
      await apiPost<IOrder>(`/api/admin/orders/${params.orderId}/${params.action}`);
    },
    onSuccess: async () => {
      messageApi.success('Order updated');
      await queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
    },
    onError: () => {
      messageApi.error('Order action failed');
    },
  });

  return (
    <>
      {contextHolder}
      <Card title="Order Management" style={{ marginBottom: 16 }}>
        <Form form={form} layout="inline" initialValues={{ userId: 1001 }}>
          <Form.Item name="userId" label="User ID" rules={[{ required: true }]}>
            <InputNumber min={1} />
          </Form.Item>
        </Form>
      </Card>

      <Card title="Orders" loading={orderQuery.isLoading}>
        <List
          dataSource={orderQuery.data ?? []}
          renderItem={(item) => (
            <List.Item actions={actions.map((action) => (
              <Button key={`${item.id}-${action.key}`} type="link" onClick={() => actionMutation.mutate({ orderId: item.id, action: action.key })}>
                {action.label}
              </Button>
            ))}>
              <Space direction="vertical" size={2}>
                <Space>
                  <Typography.Text strong>Order #{item.id}</Typography.Text>
                  <Tag color="geekblue">{item.status}</Tag>
                </Space>
                <Typography.Text type="secondary">task #{item.taskId} | publisher {item.publisherUserId} | worker {item.workerUserId}</Typography.Text>
              </Space>
            </List.Item>
          )}
        />
      </Card>
    </>
  );
};

export default OrderPage;
