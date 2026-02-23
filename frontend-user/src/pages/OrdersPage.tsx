import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, Segmented, Space, Statistic, Typography } from 'antd';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { apiGet } from '../services/http';
import type { IOrder, ITask } from '../types';

type OrderTab = 'demands' | 'taking';

const OrdersPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const currentUserId = Number(localStorage.getItem('userId') || '0');

  const activeTab: OrderTab = location.pathname.startsWith('/orders/taking') ? 'taking' : 'demands';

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

  const summary = useMemo(() => {
    const tasks = taskQuery.data ?? [];
    const orders = orderQuery.data ?? [];
    const myDemandCount = tasks.filter((item) => item.publisherUserId === currentUserId).length;
    const myTakingCount = orders.filter((item) => item.workerUserId === currentUserId).length;
    const waitingCount = orders.filter((item) => {
      const status = item.status.toUpperCase();
      return status === 'WAIT_APPROVAL' || status === 'WAIT_CONFIRM' || status === 'WAIT_RECEIVE';
    }).length;
    return {
      myDemandCount,
      myTakingCount,
      waitingCount,
    };
  }, [currentUserId, orderQuery.data, taskQuery.data]);

  return (
    <>
      <Card className="card-appear order-shell-card" style={{ marginBottom: 16 }}>
        <div className="order-shell-head">
          <div>
            <Typography.Text className="order-shell-eyebrow">交易工作台</Typography.Text>
            <Typography.Title level={4} style={{ margin: '6px 0 4px' }}>
              订单与需求管理中心
            </Typography.Title>
            <Typography.Text type="secondary">
              用子路由拆分发布方与接单方视角，审批、支付、执行流转一站完成。
            </Typography.Text>
          </div>
          <Space size={20} wrap>
            <Statistic title="我的需求" value={summary.myDemandCount} />
            <Statistic title="我的接单" value={summary.myTakingCount} />
            <Statistic title="待处理节点" value={summary.waitingCount} />
          </Space>
        </div>

        <Segmented
          block
          className="order-shell-tabs"
          value={activeTab}
          onChange={(value) => navigate(value === 'taking' ? '/orders/taking' : '/orders/demands')}
          options={[
            { value: 'demands', label: '我的需求（发布方）' },
            { value: 'taking', label: '我的接单（接单方）' },
          ]}
        />
      </Card>
      <Outlet />
    </>
  );
};

export default OrdersPage;
