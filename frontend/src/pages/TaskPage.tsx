import { Button, Card, List, Space, Tag, Typography, message } from 'antd';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiGet, apiPost } from '../services/http';
import type { ITask } from '../types/api';

const TaskPage = () => {
  const queryClient = useQueryClient();
  const [messageApi, contextHolder] = message.useMessage();

  const taskQuery = useQuery({
    queryKey: ['admin-task-review'],
    queryFn: async (): Promise<ITask[]> => apiGet<ITask[]>('/api/admin/tasks/review'),
  });

  const actionMutation = useMutation({
    mutationFn: async (params: { taskId: number; action: 'approve' | 'open' }): Promise<void> => {
      await apiPost<ITask>(`/api/admin/tasks/review/${params.taskId}/${params.action}`);
    },
    onSuccess: async () => {
      messageApi.success('Task updated');
      await queryClient.invalidateQueries({ queryKey: ['admin-task-review'] });
    },
    onError: () => {
      messageApi.error('Task action failed');
    },
  });

  return (
    <>
      {contextHolder}
      <Card title="Task Review" loading={taskQuery.isLoading}>
        <List
          dataSource={taskQuery.data ?? []}
          renderItem={(item) => (
            <List.Item
              actions={[
                <Button key="approve" type="link" onClick={() => actionMutation.mutate({ taskId: item.id, action: 'approve' })}>Approve</Button>,
                <Button key="open" type="link" onClick={() => actionMutation.mutate({ taskId: item.id, action: 'open' })}>Open Recruit</Button>,
              ]}
            >
              <List.Item.Meta
                title={<Space><Typography.Text strong>Task #{item.id}</Typography.Text><Tag color="blue">{item.category}</Tag><Tag color="purple">{item.status}</Tag></Space>}
                description={`${item.title} | reward ${item.rewardAmount} | apply ${item.currentApplyCount}/${item.maxApplyCount}`}
              />
            </List.Item>
          )}
        />
      </Card>
    </>
  );
};

export default TaskPage;
