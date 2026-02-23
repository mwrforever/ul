import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Alert, Button, Card, Empty, List, Segmented, Space, Statistic, Tag, Typography } from 'antd';
import { useNavigate } from 'react-router-dom';
import PageSkeleton from '../../components/ui/PageSkeleton';
import { apiGet } from '../../services/http';
import type { IOrder, ITask } from '../../types';
import { taskStatusLabel } from '../../utils/taskStatus';

type DemandStage = 'all' | 'audit' | 'recruiting' | 'pay' | 'progress' | 'done' | 'closed';

const demandStageLabelMap: Record<DemandStage, string> = {
  all: '全部',
  audit: '审核中',
  recruiting: '招募中',
  pay: '待支付',
  progress: '进行中',
  done: '已完成',
  closed: '已关闭',
};

const normalizeDemandStatus = (status: string): string => {
  const normalized = status.trim().toUpperCase();
  if (normalized === 'PENDING_AUDIT') {
    return 'PENDING';
  }
  if (normalized === 'IN_PROGRESS') {
    return 'PROGRESS';
  }
  if (normalized === 'CANCELED') {
    return 'CANCELLED';
  }
  return normalized;
};

const getDemandStage = (status: string): DemandStage => {
  const normalized = normalizeDemandStatus(status);
  if (normalized === 'PENDING' || normalized === 'REJECTED') {
    return 'audit';
  }
  if (normalized === 'RECRUITING') {
    return 'recruiting';
  }
  if (normalized === 'WAIT_PAY') {
    return 'pay';
  }
  if (normalized === 'PROGRESS' || normalized === 'WAIT_CONFIRM') {
    return 'progress';
  }
  if (normalized === 'COMPLETED') {
    return 'done';
  }
  return 'closed';
};

const DemandListPage = () => {
  const [demandStage, setDemandStage] = useState<DemandStage>('all');
  const navigate = useNavigate();
  const currentUserId = Number(localStorage.getItem('userId') || '0');

  const taskQuery = useQuery({
    queryKey: ['app-tasks'],
    queryFn: async () => apiGet<ITask[]>('/api/app/tasks'),
    staleTime: 30_000,
  });

  const orderQuery = useQuery({
    queryKey: ['app-orders'],
    queryFn: async () => apiGet<IOrder[]>('/api/app/orders'),
    staleTime: 30_000,
  });

  const myDemandTasks = useMemo(
    () => (taskQuery.data ?? []).filter((item) => item.publisherUserId === currentUserId),
    [currentUserId, taskQuery.data],
  );

  const taskOrderCountMap = useMemo(() => {
    const map = new Map<number, number>();
    for (const order of orderQuery.data ?? []) {
      if (order.publisherUserId !== currentUserId) {
        continue;
      }
      map.set(order.taskId, (map.get(order.taskId) ?? 0) + 1);
    }
    return map;
  }, [currentUserId, orderQuery.data]);

  const demandCountMap = useMemo(
    () =>
      myDemandTasks.reduce<Record<DemandStage, number>>(
        (acc, item) => {
          const stage = getDemandStage(item.status);
          acc[stage] += 1;
          acc.all += 1;
          return acc;
        },
        {
          all: 0,
          audit: 0,
          recruiting: 0,
          pay: 0,
          progress: 0,
          done: 0,
          closed: 0,
        },
      ),
    [myDemandTasks],
  );

  const visibleDemands = useMemo(() => {
    if (demandStage === 'all') {
      return myDemandTasks;
    }
    return myDemandTasks.filter((item) => getDemandStage(item.status) === demandStage);
  }, [demandStage, myDemandTasks]);

  const loading = taskQuery.isLoading || orderQuery.isLoading;
  const hasError = taskQuery.isError || orderQuery.isError;

  return (
    <Card title="我的需求（发布方）" className="card-appear delay-1 order-module-card">
      <div className="order-kpi-row">
        <Statistic title="需求总数" value={demandCountMap.all} />
        <Statistic title="待审批/招募" value={demandCountMap.audit + demandCountMap.recruiting} />
        <Statistic title="进行中" value={demandCountMap.progress} />
        <Statistic title="待支付保证金" value={demandCountMap.pay} />
      </div>

      <Segmented
        block
        value={demandStage}
        className="order-module-segment"
        onChange={(value) => setDemandStage(value as DemandStage)}
        options={(Object.keys(demandStageLabelMap) as DemandStage[]).map((stage) => ({
          label: `${demandStageLabelMap[stage]} ${demandCountMap[stage]}`,
          value: stage,
        }))}
        style={{ marginBottom: 14 }}
      />

      {loading ? <PageSkeleton rows={4} /> : null}
      {hasError ? <Alert showIcon type="error" message="需求数据加载失败，请稍后重试。" /> : null}
      {!loading && !hasError && visibleDemands.length === 0 ? (
        <Empty description="当前分类下暂无需求" />
      ) : null}

      {!loading && !hasError && visibleDemands.length > 0 ? (
        <List
          className="market-task-list"
          dataSource={visibleDemands}
          renderItem={(task) => (
            <List.Item className="market-task-item order-item-v2 order-rich-item">
              <Space direction="vertical" size={8} style={{ width: '100%' }}>
                <Space wrap>
                  <Typography.Text strong>需求 #{task.id}</Typography.Text>
                  <Typography.Text type="secondary">分类 {task.category}</Typography.Text>
                  <Typography.Text>预算 ￥{task.rewardAmount}</Typography.Text>
                  <Tag color="blue">{taskStatusLabel(task.status)}</Tag>
                  <Tag>接单记录 {taskOrderCountMap.get(task.id) ?? 0}</Tag>
                </Space>
                <Typography.Text strong>{task.title}</Typography.Text>
                <Typography.Paragraph className="order-rich-desc" ellipsis={{ rows: 2 }} type="secondary">
                  {task.description}
                </Typography.Paragraph>
                <Space>
                  <Button type="primary" onClick={() => navigate(`/orders/demands/${task.id}`)}>
                    查看详情
                  </Button>
                </Space>
              </Space>
            </List.Item>
          )}
        />
      ) : null}
    </Card>
  );
};

export default DemandListPage;
