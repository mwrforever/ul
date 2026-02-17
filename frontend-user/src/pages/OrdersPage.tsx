import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Alert, Card, Col, Empty, List, Row, Space, Typography } from 'antd';
import MetricCard from '../components/ui/MetricCard';
import PageSkeleton from '../components/ui/PageSkeleton';
import StatusTimeline from '../components/ui/StatusTimeline';
import { apiGet } from '../services/http';
import type { IOrder } from '../types';

const OrdersPage = () => {
  const orderQuery = useQuery({
    queryKey: ['app-orders'],
    queryFn: async () => apiGet<IOrder[]>('/api/app/orders'),
    staleTime: 30_000,
  });

  const orders = orderQuery.data ?? [];

  const summary = useMemo(() => {
    const processing = orders.filter((item) => item.status.includes('PROCESS') || item.status.includes('PENDING')).length;
    const completed = orders.filter((item) => item.status.includes('SUCCESS') || item.status.includes('DONE') || item.status.includes('FINISH') || item.status.includes('COMPLETED')).length;
    return {
      total: orders.length,
      processing,
      completed,
    };
  }, [orders]);

  return (
    <Space direction="vertical" size={16} style={{ display: 'flex' }}>
      <Row gutter={[16, 16]}>
        <Col xs={24} md={8}><MetricCard title="订单总数" value={summary.total} /></Col>
        <Col xs={24} md={8}><MetricCard title="处理中" value={summary.processing} delayClassName="delay-1" /></Col>
        <Col xs={24} md={8}><MetricCard title="已完成" value={summary.completed} delayClassName="delay-2" /></Col>
      </Row>

      <Card title="我的订单" className="card-appear delay-2">
        {orderQuery.isLoading ? <PageSkeleton rows={4} /> : null}
        {orderQuery.isError ? <Alert showIcon type="error" message="订单加载失败，请稍后重试。" /> : null}

        {!orderQuery.isLoading && !orderQuery.isError && orders.length === 0 ? <Empty description="暂无订单" /> : null}

        {!orderQuery.isLoading && !orderQuery.isError && orders.length > 0 ? (
          <List
            className="market-task-list"
            dataSource={orders}
            renderItem={(item) => (
              <List.Item className="market-task-item order-item-v2">
                <Space direction="vertical" size={8} style={{ width: '100%' }}>
                  <Space wrap>
                    <Typography.Text strong>订单 #{item.id}</Typography.Text>
                    <Typography.Text type="secondary">关联任务 #{item.taskId}</Typography.Text>
                    <Typography.Text>金额 ￥{item.amount}</Typography.Text>
                  </Space>
                  <StatusTimeline status={item.status} />
                </Space>
              </List.Item>
            )}
          />
        ) : null}
      </Card>
    </Space>
  );
};

export default OrdersPage;
