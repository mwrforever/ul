import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Alert, Card, Empty, Input, List, Space, Typography, message } from 'antd';
import { useNavigate } from 'react-router-dom';
import PageSkeleton from '../components/ui/PageSkeleton';
import PublishRequirementPanel from '../components/ui/PublishRequirementPanel';
import TaskCardV2 from '../components/ui/TaskCardV2';
import { apiGet, apiPost, parseApiError } from '../services/http';
import type { ITask } from '../types';

const PAGE_SIZE = 10;

const TasksPage = () => {
  const [messageApi, contextHolder] = message.useMessage();
  const [keyword, setKeyword] = useState('');
  const [pageNo, setPageNo] = useState(1);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);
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

  const recruitingTasks = useMemo(() => {
    const source = taskQuery.data ?? [];
    const normalizedKeyword = keyword.trim().toLowerCase();

    return source.filter((item) => {
      if (item.status !== 'RECRUITING') {
        return false;
      }
      if (normalizedKeyword.length === 0) {
        return true;
      }
      return item.title.toLowerCase().includes(normalizedKeyword)
        || item.description.toLowerCase().includes(normalizedKeyword)
        || item.category.toLowerCase().includes(normalizedKeyword);
    });
  }, [keyword, taskQuery.data]);

  useEffect(() => {
    setPageNo(1);
  }, [keyword, recruitingTasks.length]);

  const pageTasks = useMemo(() => recruitingTasks.slice(0, pageNo * PAGE_SIZE), [recruitingTasks, pageNo]);
  const hasMore = pageTasks.length < recruitingTasks.length;

  useEffect(() => {
    const node = loadMoreRef.current;
    if (!node || !hasMore) {
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      const entry = entries[0];
      if (entry?.isIntersecting) {
        setPageNo((prev) => prev + 1);
      }
    }, {
      root: null,
      rootMargin: '160px 0px',
      threshold: 0,
    });

    observer.observe(node);
    return () => observer.disconnect();
  }, [hasMore]);

  return (
    <>
      {contextHolder}
      <Space direction="vertical" size={16} style={{ display: 'flex' }}>
        <Card className="market-header-card card-appear">
          <Space direction="vertical" size={8} style={{ width: '100%' }}>
            <Typography.Title level={3} style={{ margin: 0 }}>任务市场</Typography.Title>
            <Typography.Text type="secondary">仅展示招募中的需求，向下滚动可自动加载更多。</Typography.Text>
            <Space wrap>
              <Input.Search
                allowClear
                placeholder="搜索标题、分类或描述"
                style={{ width: 320, maxWidth: '100%' }}
                onChange={(event) => setKeyword(event.target.value)}
              />
              <PublishRequirementPanel />
            </Space>
          </Space>
        </Card>

        <Card className="card-appear delay-2">
          {taskQuery.isLoading ? <PageSkeleton rows={5} /> : null}

          {taskQuery.isError ? (
            <Alert showIcon type="error" message="任务列表加载失败，请刷新后重试。" />
          ) : null}

          {!taskQuery.isLoading && !taskQuery.isError && recruitingTasks.length === 0 ? (
            <Empty description="当前没有招募中的任务" />
          ) : null}

          {!taskQuery.isLoading && !taskQuery.isError && recruitingTasks.length > 0 ? (
            <>
              <List
                className="market-task-list"
                dataSource={pageTasks}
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

              <div ref={loadMoreRef} style={{ height: 1 }} />
              <Typography.Text type="secondary">
                已显示 {pageTasks.length} / {recruitingTasks.length}
              </Typography.Text>
            </>
          ) : null}
        </Card>
      </Space>
    </>
  );
};

export default TasksPage;
