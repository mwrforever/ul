import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Alert, Button, Card, Descriptions, Empty, Space, Tag, Typography } from 'antd';
import { ClockCircleOutlined, DollarCircleOutlined, FolderOpenOutlined } from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';
import { apiGet } from '../services/http';
import type { ITask } from '../types';

const TaskDetailPage = () => {
  const { taskId } = useParams<{ taskId: string }>();
  const navigate = useNavigate();

  const detailQuery = useQuery({
    queryKey: ['app-task-detail', taskId],
    enabled: !!taskId,
    queryFn: async () => apiGet<ITask>(`/api/app/tasks/${taskId}`),
    staleTime: 60_000,
  });

  const task = detailQuery.data;

  const summaryItems = useMemo(() => {
    if (!task) {
      return [];
    }
    return [
      { icon: <FolderOpenOutlined />, label: '分类', value: task.category },
      { icon: <DollarCircleOutlined />, label: '赏金', value: `￥${task.rewardAmount}` },
      { icon: <ClockCircleOutlined />, label: '截止', value: task.deadline },
    ];
  }, [task]);

  return (
    <Space direction="vertical" size={16} style={{ display: 'flex' }}>
      <Card title={`任务详情 #${taskId}`} loading={detailQuery.isLoading}>
        {detailQuery.isError ? <Alert showIcon type="error" message="任务详情加载失败，请稍后重试。" /> : null}

        {!detailQuery.isError && !task ? <Empty description="未找到任务详情" /> : null}

        {!detailQuery.isError && task ? (
          <Space direction="vertical" size={16} style={{ width: '100%' }}>
            <Card className="market-header-card" size="small">
              <Typography.Title level={4} style={{ margin: 0 }}>{task.title}</Typography.Title>
              <Typography.Paragraph style={{ marginBottom: 0 }} type="secondary">{task.description}</Typography.Paragraph>
              <Space wrap style={{ marginTop: 10 }}>
                <Tag color="blue">{task.category}</Tag>
                <Tag>{task.status}</Tag>
                <Tag color="gold">赏金 ￥{task.rewardAmount}</Tag>
              </Space>
            </Card>

            <Descriptions bordered column={1}>
              <Descriptions.Item label="任务标题">{task.title}</Descriptions.Item>
              <Descriptions.Item label="任务状态"><Tag>{task.status}</Tag></Descriptions.Item>
              <Descriptions.Item label="任务描述">{task.description}</Descriptions.Item>
            </Descriptions>

            <Space wrap>
              {summaryItems.map((item) => (
                <Tag key={item.label} icon={item.icon}>{item.label}: {item.value}</Tag>
              ))}
            </Space>

            <Space>
              <Button onClick={() => navigate('/tasks')}>返回任务市场</Button>
            </Space>
          </Space>
        ) : null}
      </Card>
    </Space>
  );
};

export default TaskDetailPage;
