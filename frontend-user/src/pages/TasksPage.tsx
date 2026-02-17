import { useCallback, useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Alert, Card, Empty, Input, List, Segmented, Space, Typography, message } from 'antd';
import { useNavigate } from 'react-router-dom';
import PageSkeleton from '../components/ui/PageSkeleton';
import TaskCardV2 from '../components/ui/TaskCardV2';
import { apiGet, apiPost, parseApiError } from '../services/http';
import type { ITask } from '../types';

const statusOptions = [
  { label: '全部', value: 'all' },
  { label: '可接单', value: 'PUBLISHED' },
  { label: '进行中', value: 'IN_PROGRESS' },
  { label: '已结束', value: 'FINISHED' },
];

const TasksPage = () => {
  const [messageApi, contextHolder] = message.useMessage();
  const [keyword, setKeyword] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const taskQuery = useQuery({
    queryKey: ['app-tasks'],
    queryFn: async () => apiGet<ITask[]>('/api/app/tasks'),
    staleTime: 30_000,
  });

  const applyMutation = useMutation({
    mutationFn: async (taskId: number) => apiPost<number>('/api/app/tasks/apply', { taskId }),
    onSuccess: async () => {
      messageApi.success('接单成功，请前往订单中心跟进状态。');
      await queryClient.invalidateQueries({ queryKey: ['app-tasks'] });
    },
    onError: (error) => {
      messageApi.error(parseApiError(error, '接单失败，请稍后重试。'));
    },
  });

  const handlePrefetchDetail = useCallback((taskId: number) => {
    void queryClient.prefetchQuery({
      queryKey: ['app-task-detail', String(taskId)],
      queryFn: async () => apiGet<ITask>(`/api/app/tasks/${taskId}`),
      staleTime: 60_000,
    });
  }, [queryClient]);

  const visibleTasks = useMemo(() => {
    const source = taskQuery.data ?? [];
    const normalizedKeyword = keyword.trim().toLowerCase();

    return source.filter((item) => {
      const statusMatched = statusFilter === 'all' || item.status === statusFilter;
      const keywordMatched =
        normalizedKeyword.length === 0
        || item.title.toLowerCase().includes(normalizedKeyword)
        || item.description.toLowerCase().includes(normalizedKeyword)
        || item.category.toLowerCase().includes(normalizedKeyword);
      return statusMatched && keywordMatched;
    });
  }, [keyword, statusFilter, taskQuery.data]);

  return (
    <>
      {contextHolder}
      <Space direction="vertical" size={16} style={{ display: 'flex' }}>
        <Card className="market-header-card card-appear">
          <Space direction="vertical" size={8} style={{ width: '100%' }}>
            <Typography.Title level={3} style={{ margin: 0 }}>任务市场</Typography.Title>
            <Typography.Text type="secondary">按关键词或状态筛选任务，支持详情预览与快速接单。</Typography.Text>
            <Space wrap>
              <Input.Search
                allowClear
                placeholder="搜索标题、分类或描述"
                style={{ width: 320, maxWidth: '100%' }}
                onChange={(event) => setKeyword(event.target.value)}
              />
              <Segmented
                value={statusFilter}
                options={statusOptions}
                onChange={(value) => setStatusFilter(String(value))}
              />
            </Space>
          </Space>
        </Card>

        <Card className="card-appear delay-2">
          {taskQuery.isLoading ? <PageSkeleton rows={5} /> : null}

          {taskQuery.isError ? (
            <Alert showIcon type="error" message="任务列表加载失败，请刷新后重试。" />
          ) : null}

          {!taskQuery.isLoading && !taskQuery.isError && visibleTasks.length === 0 ? (
            <Empty description="没有匹配条件的任务" />
          ) : null}

          {!taskQuery.isLoading && !taskQuery.isError && visibleTasks.length > 0 ? (
            <List
              className="market-task-list"
              dataSource={visibleTasks}
              renderItem={(item) => (
                <List.Item
                  className="market-task-item"
                  onMouseEnter={() => handlePrefetchDetail(item.id)}
                  onFocus={() => handlePrefetchDetail(item.id)}
                >
                  <TaskCardV2
                    task={item}
                    onViewDetail={(taskId) => navigate(`/tasks/${taskId}`)}
                    onApply={(taskId) => applyMutation.mutate(taskId)}
                    applyLoading={applyMutation.isPending}
                  />
                </List.Item>
              )}
            />
          ) : null}
        </Card>
      </Space>
    </>
  );
};

export default TasksPage;
