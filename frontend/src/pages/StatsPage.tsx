import { Card, Col, Empty, Row, Statistic } from 'antd';
import { useQuery } from '@tanstack/react-query';
import { useSelector } from 'react-redux';
import { apiGet } from '../services/http';
import type { TRootState } from '../store';
import type { IUserStats } from '../types/api';

const StatsPage = () => {
  const userId = useSelector((state: TRootState) => state.auth.userId);

  const statsQuery = useQuery({
    queryKey: ['admin-dashboard-user', userId],
    enabled: userId !== null,
    queryFn: async (): Promise<IUserStats> => apiGet<IUserStats>('/api/admin/dashboard/user', { params: { userId } }),
  });

  if (userId === null) {
    return <Empty description="No user context, please login again." />;
  }

  const stats = statsQuery.data;

  return (
    <Card title="Admin Dashboard" loading={statsQuery.isLoading}>
      <Row gutter={[16, 16]}>
        <Col xs={24} md={12} xl={6}><Statistic title="Published Tasks" value={stats?.publishedTaskCount ?? 0} /></Col>
        <Col xs={24} md={12} xl={6}><Statistic title="Participated Orders" value={stats?.participatedOrderCount ?? 0} /></Col>
        <Col xs={24} md={12} xl={6}><Statistic title="Completed Orders" value={stats?.completedOrderCount ?? 0} /></Col>
        <Col xs={24} md={12} xl={6}><Statistic title="Appeals" value={stats?.appealCount ?? 0} /></Col>
        <Col xs={24} md={12} xl={6}><Statistic title="Notifications" value={stats?.notificationCount ?? 0} /></Col>
        <Col xs={24} md={12} xl={6}><Statistic title="Unread Notifications" value={stats?.unreadNotificationCount ?? 0} /></Col>
        <Col xs={24} md={12} xl={6}><Statistic title="Successful Payment Amount" value={stats?.successPaymentAmount ?? 0} precision={2} /></Col>
      </Row>
    </Card>
  );
};

export default StatsPage;
