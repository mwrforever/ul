import { Button, Card, Descriptions, Form, InputNumber, Space } from 'antd';
import { useQuery } from '@tanstack/react-query';
import { apiGet } from '../services/http';
import type { IUserDetail } from '../types/api';

interface IQueryForm {
  userId: number;
}

const AdminUsersPage = () => {
  const [form] = Form.useForm<IQueryForm>();
  const userId = Form.useWatch('userId', form);

  const detailQuery = useQuery({
    queryKey: ['admin-user-detail', userId],
    enabled: typeof userId === 'number' && userId > 0,
    queryFn: async (): Promise<IUserDetail> => apiGet<IUserDetail>(`/api/admin/users/${userId}/detail`, { params: { tradeLimit: 20 } }),
  });

  return (
    <>
      <Card title="User Query" style={{ marginBottom: 16 }}>
        <Form form={form} layout="inline" initialValues={{ userId: 1001 }}>
          <Form.Item name="userId" label="User ID" rules={[{ required: true }]}>
            <InputNumber min={1} />
          </Form.Item>
          <Button onClick={() => detailQuery.refetch()}>Query</Button>
        </Form>
      </Card>
      <Card title="User Detail" loading={detailQuery.isLoading}>
        {detailQuery.data ? (
          <Descriptions bordered column={2}>
            <Descriptions.Item label="User ID">{detailQuery.data.userId}</Descriptions.Item>
            <Descriptions.Item label="Username">{detailQuery.data.username}</Descriptions.Item>
            <Descriptions.Item label="Email">{detailQuery.data.email}</Descriptions.Item>
            <Descriptions.Item label="Phone">{detailQuery.data.phone}</Descriptions.Item>
            <Descriptions.Item label="Credit Score">{detailQuery.data.creditScore}</Descriptions.Item>
            <Descriptions.Item label="Completed Orders">{detailQuery.data.completedOrderCount}</Descriptions.Item>
            <Descriptions.Item label="Appeal Count">{detailQuery.data.appealCount}</Descriptions.Item>
            <Descriptions.Item label="Evaluation" span={2}>{detailQuery.data.evaluationSummary}</Descriptions.Item>
          </Descriptions>
        ) : (
          <Space>No data</Space>
        )}
      </Card>
    </>
  );
};

export default AdminUsersPage;
