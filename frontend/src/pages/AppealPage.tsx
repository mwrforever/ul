import { Button, Card, Form, Input, InputNumber, List, Select, Space, Tag, message } from 'antd';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiGet, apiPost } from '../services/http';
import type { IAppeal } from '../types/api';

interface IFilterForm {
  userId?: number;
  orderId?: number;
}

interface IProcessForm {
  appealId: number;
  processResult: string;
  processNote: string;
}

const AppealPage = () => {
  const [filterForm] = Form.useForm<IFilterForm>();
  const [messageApi, contextHolder] = message.useMessage();
  const queryClient = useQueryClient();
  const userId = Form.useWatch('userId', filterForm);
  const orderId = Form.useWatch('orderId', filterForm);

  const appealQuery = useQuery({
    queryKey: ['admin-appeals', userId, orderId],
    queryFn: async (): Promise<IAppeal[]> => apiGet<IAppeal[]>('/api/admin/appeals', { params: { userId: userId || undefined, orderId: orderId || undefined } }),
  });

  const processMutation = useMutation({
    mutationFn: async (values: IProcessForm): Promise<void> => {
      await apiPost(`/api/admin/appeals/${values.appealId}/process`, {
        processResult: values.processResult,
        processNote: values.processNote,
      });
    },
    onSuccess: async () => {
      messageApi.success('Appeal processed');
      await queryClient.invalidateQueries({ queryKey: ['admin-appeals'] });
    },
    onError: () => messageApi.error('Process failed'),
  });

  return (
    <>
      {contextHolder}
      <Card title="Appeal Query" style={{ marginBottom: 16 }}>
        <Form form={filterForm} layout="inline">
          <Form.Item name="userId" label="Applicant User ID"><InputNumber min={1} /></Form.Item>
          <Form.Item name="orderId" label="Order ID"><InputNumber min={1} /></Form.Item>
        </Form>
      </Card>

      <Card title="Process Appeal" style={{ marginBottom: 16 }}>
        <Form<IProcessForm> layout="inline" onFinish={(values) => processMutation.mutate(values)}>
          <Form.Item name="appealId" label="Appeal ID" rules={[{ required: true }]}><InputNumber min={1} /></Form.Item>
          <Form.Item name="processResult" label="Result" rules={[{ required: true }]}>
            <Select style={{ width: 180 }} options={[{ label: 'SUPPORT', value: 'SUPPORT' }, { label: 'REJECT', value: 'REJECT' }]} />
          </Form.Item>
          <Form.Item name="processNote" label="Note" rules={[{ required: true }]}><Input style={{ width: 300 }} /></Form.Item>
          <Button htmlType="submit" type="primary" loading={processMutation.isPending}>Process</Button>
        </Form>
      </Card>

      <Card title="Appeal List" loading={appealQuery.isLoading}>
        <List
          dataSource={appealQuery.data ?? []}
          renderItem={(item) => (
            <List.Item>
              <List.Item.Meta title={<Space>Appeal #{item.id}<Tag>{item.status}</Tag></Space>} description={`order ${item.orderId} | applicant ${item.applicantUserId} | ${item.reason}`} />
            </List.Item>
          )}
        />
      </Card>
    </>
  );
};

export default AppealPage;
