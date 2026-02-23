import { useMemo } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Alert, Button, Card, Descriptions, Empty, Space, Tag, Typography, message } from 'antd';
import { ClockCircleOutlined, DollarCircleOutlined, FolderOpenOutlined, MessageOutlined, ThunderboltOutlined } from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';
import { apiGet, apiPost, parseApiError } from '../services/http';
import type { ITask } from '../types';
import { taskStatusLabel } from '../utils/taskStatus';

const TaskDetailPage = () => {
  const { taskId } = useParams<{ taskId: string }>();
  const taskIdNumber = Number(taskId);
  const hasValidTaskId = Number.isFinite(taskIdNumber) && taskIdNumber > 0;
  const currentUserId = Number(localStorage.getItem('userId') ?? 0);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [messageApi, contextHolder] = message.useMessage();

  const detailQuery = useQuery({
    queryKey: ['app-task-detail', taskId],
    enabled: hasValidTaskId,
    queryFn: async () => apiGet<ITask>(`/api/app/tasks/${taskId}`),
    staleTime: 60_000,
  });

  const task = detailQuery.data;
  const statusLabel = taskStatusLabel(task?.status);
  const isOwnTask = !!task
    && currentUserId > 0
    && typeof task.publisherUserId === 'number'
    && task.publisherUserId === currentUserId;
  const canApply = task?.status === 'RECRUITING' && !isOwnTask;

  const applyMutation = useMutation({
    mutationFn: async () => apiPost<number>('/api/app/tasks/apply', { taskId: taskIdNumber }),
    onSuccess: async () => {
      messageApi.success('接单申请已提交，请在订单页跟进需求方审批与支付状态。');
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['app-tasks'] }),
        queryClient.invalidateQueries({ queryKey: ['app-orders'] }),
        queryClient.invalidateQueries({ queryKey: ['app-task-detail', taskId] }),
      ]);
      navigate('/orders');
    },
    onError: (error) => {
      messageApi.error(parseApiError(error, '接单失败，请稍后重试。'));
    },
  });

  const chatMutation = useMutation({
    mutationFn: async () => {
      if (!hasValidTaskId) {
        throw new Error('任务ID无效');
      }
      if (isOwnTask) {
        throw new Error('您发布的任务无需聊聊');
      }
      return apiPost<string>(`/api/app/tasks/${taskId}/chat/session`);
    },
    onSuccess: (sessionId) => {
      messageApi.success('会话已创建，正在进入聊天页。');
      navigate(`/messages?sessionId=${encodeURIComponent(sessionId)}`);
    },
    onError: (error) => {
      messageApi.error(parseApiError(error, '创建会话失败，请稍后重试。'));
    },
  });

  const summaryItems = useMemo(() => {
    if (!task) {
      return [];
    }
    return [
      { icon: <FolderOpenOutlined />, label: '分类', value: task.category || '-' },
      { icon: <DollarCircleOutlined />, label: '赏金', value: `¥${task.rewardAmount}` },
      { icon: <ClockCircleOutlined />, label: '截止时间', value: task.deadline || '-' },
    ];
  }, [task]);

  return (
    <>
      {contextHolder}
      <Space direction="vertical" size={16} style={{ display: 'flex' }}>
        <Card title={`任务详情 #${taskId}`} loading={detailQuery.isLoading}>
          {detailQuery.isError ? <Alert showIcon type="error" message="任务详情加载失败，请稍后重试。" /> : null}
          {!detailQuery.isError && !task ? <Empty description="未找到该任务" /> : null}

          {!detailQuery.isError && task ? (
            <Space direction="vertical" size={16} style={{ width: '100%' }}>
              <Card className="market-header-card" size="small">
                <Typography.Title level={4} style={{ margin: 0 }}>{task.title}</Typography.Title>
                <Typography.Paragraph style={{ marginBottom: 0 }} type="secondary">{task.description}</Typography.Paragraph>
                <Space wrap style={{ marginTop: 10 }}>
                  <Tag color="blue">{task.category}</Tag>
                  <Tag>{statusLabel}</Tag>
                  <Tag color="gold">赏金 ¥{task.rewardAmount}</Tag>
                </Space>
              </Card>

              <Descriptions bordered column={1}>
                <Descriptions.Item label="任务标题">{task.title}</Descriptions.Item>
                <Descriptions.Item label="任务状态"><Tag>{statusLabel}</Tag></Descriptions.Item>
                <Descriptions.Item label="任务描述">{task.description}</Descriptions.Item>
              </Descriptions>

              <Space wrap>
                {summaryItems.map((item) => (
                  <Tag key={item.label} icon={item.icon}>{item.label}: {item.value}</Tag>
                ))}
              </Space>

              <Space wrap className="task-detail-actions">
                <Button className="task-detail-action-secondary" onClick={() => navigate('/tasks')}>
                  返回任务市场
                </Button>
                {!isOwnTask ? (
                  <Button
                    type="primary"
                    icon={<ThunderboltOutlined />}
                    className="task-detail-action-primary"
                    loading={applyMutation.isPending}
                    disabled={!canApply}
                    onClick={() => applyMutation.mutate()}
                  >
                    立即接单
                  </Button>
                ) : null}
                {!isOwnTask ? (
                  <Button
                    icon={<MessageOutlined />}
                    className="task-detail-action-chat"
                    loading={chatMutation.isPending}
                    disabled={!hasValidTaskId}
                    onClick={() => chatMutation.mutate()}
                  >
                    聊聊
                  </Button>
                ) : null}
              </Space>

              {isOwnTask ? <Typography.Text type="secondary">您发布的任务</Typography.Text> : null}
              {!isOwnTask && !canApply ? (
                <Typography.Text type="secondary">当前任务不在“招募中”，暂不可接单。</Typography.Text>
              ) : null}
            </Space>
          ) : null}
        </Card>
      </Space>
    </>
  );
};

export default TaskDetailPage;
