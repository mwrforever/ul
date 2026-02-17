import { Badge, Button, Card, Form, Input, InputNumber, List, Space, Tag, message } from 'antd';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiGet, apiPost } from '../services/http';
import type { INotification } from '../types/api';

interface ICreateForm {
  userId: number;
  title: string;
  content: string;
}

interface IQueryForm {
  userId: number;
}

const NotificationPage = () => {
  const [queryForm] = Form.useForm<IQueryForm>();
  const userId = Form.useWatch('userId', queryForm);
  const queryClient = useQueryClient();
  const [messageApi, contextHolder] = message.useMessage();

  const notificationQuery = useQuery({
    queryKey: ['admin-notifications', userId],
    enabled: typeof userId === 'number' && userId > 0,
    queryFn: async (): Promise<INotification[]> => apiGet<INotification[]>('/api/admin/notifications', { params: { userId } }),
  });

  const createMutation = useMutation({
    mutationFn: async (values: ICreateForm): Promise<void> => {
      await apiPost<number>('/api/admin/notifications', values);
    },
    onSuccess: async () => {
      messageApi.success('Notification created');
      await queryClient.invalidateQueries({ queryKey: ['admin-notifications'] });
    },
    onError: () => messageApi.error('Create failed'),
  });

  const readMutation = useMutation({
    mutationFn: async (notificationId: number): Promise<void> => {
      await apiPost(`/api/admin/notifications/${notificationId}/read`);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['admin-notifications'] });
    },
  });

  const unreadCount = (notificationQuery.data ?? []).filter((item) => item.readFlag === 0).length;

  return (
    <>
      {contextHolder}
      <Card title="Notification Query" style={{ marginBottom: 16 }}>
        <Form form={queryForm} layout="inline" initialValues={{ userId: 1001 }}>
          <Form.Item name="userId" label="User ID" rules={[{ required: true }]}>
            <InputNumber min={1} />
          </Form.Item>
        </Form>
      </Card>

      <Card title="Create Notification" style={{ marginBottom: 16 }}>
        <Form<ICreateForm> layout="vertical" onFinish={(values) => createMutation.mutate(values)} initialValues={{ userId: 1001 }}>
          <Form.Item name="userId" label="User ID" rules={[{ required: true }]}><InputNumber min={1} style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="title" label="Title" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="content" label="Content" rules={[{ required: true }]}><Input.TextArea rows={3} /></Form.Item>
          <Button htmlType="submit" type="primary" loading={createMutation.isPending}>Create</Button>
        </Form>
      </Card>

      <Card title={<Space><span>Notification List</span><Badge count={unreadCount} /></Space>} loading={notificationQuery.isLoading}>
        <List
          dataSource={notificationQuery.data ?? []}
          renderItem={(item) => (
            <List.Item actions={item.readFlag === 0 ? [<Button key="read" type="link" onClick={() => readMutation.mutate(item.id)}>Mark Read</Button>] : []}>
              <List.Item.Meta
                title={<Space>{item.title}{item.readFlag === 0 ? <Tag color="red">Unread</Tag> : <Tag color="green">Read</Tag>}</Space>}
                description={item.content}
              />
            </List.Item>
          )}
        />
      </Card>
    </>
  );
};

export default NotificationPage;
