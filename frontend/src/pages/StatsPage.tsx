import { Card, Empty, Typography } from 'antd';
import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import RefreshButton from '../components/RefreshButton';
import { apiGet } from '../services/http';
import type { TRootState } from '../store';
import type { ITask, IUserStats } from '../types/api';

interface IMonthlyPublishedPoint {
  month: string;
  count: number;
}

const buildLastSixMonthsPublishSeries = (tasks: ITask[]): IMonthlyPublishedPoint[] => {
  const now = new Date();
  const monthKeys: string[] = [];
  const counts = new Map<string, number>();

  for (let i = 5; i >= 0; i -= 1) {
    const monthDate = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${monthDate.getFullYear()}-${String(monthDate.getMonth() + 1).padStart(2, '0')}`;
    monthKeys.push(key);
    counts.set(key, 0);
  }

  tasks.forEach((task) => {
    if (!task.createTime) {
      return;
    }
    const createDate = new Date(task.createTime);
    if (Number.isNaN(createDate.getTime())) {
      return;
    }
    const key = `${createDate.getFullYear()}-${String(createDate.getMonth() + 1).padStart(2, '0')}`;
    if (!counts.has(key)) {
      return;
    }
    counts.set(key, (counts.get(key) ?? 0) + 1);
  });

  return monthKeys.map((key) => {
    const month = Number(key.split('-')[1] ?? 1);
    return {
      month: `${month}月`,
      count: counts.get(key) ?? 0,
    };
  });
};

const StatsPage = () => {
  const userId = useSelector((state: TRootState) => state.auth.userId);

  const statsQuery = useQuery({
    queryKey: ['admin-dashboard-user', userId],
    enabled: userId !== null,
    queryFn: async (): Promise<IUserStats> => apiGet<IUserStats>('/api/admin/dashboard/user', { params: { userId } }),
  });

  const taskQuery = useQuery({
    queryKey: ['admin-dashboard-task-trend'],
    queryFn: async (): Promise<ITask[]> => apiGet<ITask[]>('/api/admin/tasks/review'),
  });

  const publishTrendData = useMemo(
    () => buildLastSixMonthsPublishSeries(taskQuery.data ?? []),
    [taskQuery.data],
  );

  if (userId === null) {
    return <Empty description="未获取到用户信息，请重新登录" />;
  }

  const stats = statsQuery.data;
  const metrics = [
    { label: '发布任务数', value: stats?.publishedTaskCount ?? 0 },
    { label: '参与订单数', value: stats?.participatedOrderCount ?? 0 },
    { label: '完成订单数', value: stats?.completedOrderCount ?? 0 },
    { label: '申诉数', value: stats?.appealCount ?? 0 },
    { label: '通知数', value: stats?.notificationCount ?? 0 },
    { label: '未读通知数', value: stats?.unreadNotificationCount ?? 0 },
    { label: '成功支付金额', value: stats?.successPaymentAmount ?? 0 },
  ];

  return (
    <div className="admin-page-stack">
      <section className="admin-hero">
        <h2 className="admin-hero-title">运营总览</h2>
        <p className="admin-hero-text">
          这里汇总当前平台核心业务指标，并展示近 6 个月需求发布趋势，便于快速判断任务供给变化。
        </p>
      </section>

      <Card
        title="核心指标"
        className="admin-data-card"
        loading={statsQuery.isLoading}
        extra={(
          <RefreshButton onRefresh={async () => {
            await statsQuery.refetch();
            await taskQuery.refetch();
          }}
          />
        )}
      >
        <div className="stats-grid">
          {metrics.map((metric) => (
            <article key={metric.label} className="metric-tile">
              <Typography.Text className="metric-label">{metric.label}</Typography.Text>
              <div className="metric-value">{metric.value}</div>
            </article>
          ))}
        </div>
      </Card>

      <Card title="需求发布数量（近6个月）" className="admin-data-card" loading={taskQuery.isLoading}>
        <div style={{ width: '100%', height: 300 }}>
          <ResponsiveContainer>
            <AreaChart data={publishTrendData} margin={{ top: 16, right: 18, left: -12, bottom: 0 }}>
              <defs>
                <linearGradient id="publishTrend" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0b8f7a" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#0b8f7a" stopOpacity={0.04} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="4 4" stroke="rgba(15,43,36,0.12)" />
              <XAxis dataKey="month" tickLine={false} axisLine={false} />
              <YAxis allowDecimals={false} tickLine={false} axisLine={false} />
              <Tooltip formatter={(value) => [`${value} 条`, '发布数量']} />
              <Area type="monotone" dataKey="count" stroke="#0b8f7a" strokeWidth={2} fill="url(#publishTrend)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  );
};

export default StatsPage;
