import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Alert, Button, Card, Col, Empty, List, Row, Space } from 'antd';
import { ArrowRightOutlined, FireOutlined, ThunderboltOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import HeroPanel from '../components/ui/HeroPanel';
import MetricCard from '../components/ui/MetricCard';
import PageSkeleton from '../components/ui/PageSkeleton';
import TaskCardV2 from '../components/ui/TaskCardV2';
import { apiGet } from '../services/http';
import type { ITask } from '../types';

const toNumber = (value: string): number => {
  const amount = Number(value);
  return Number.isNaN(amount) ? 0 : amount;
};

const HomePage = () => {
  const navigate = useNavigate();

  const recommendQuery = useQuery({
    queryKey: ['app-task-recommend'],
    queryFn: async () => apiGet<ITask[]>('/api/app/tasks/recommend', { params: { limit: 8 } }),
    staleTime: 45_000,
  });

  const tasks = recommendQuery.data ?? [];

  const summary = useMemo(() => {
    if (tasks.length === 0) {
      return {
        total: 0,
        avgReward: 0,
        highRewardCount: 0,
      };
    }

    const rewardList = tasks.map((item) => toNumber(item.rewardAmount));
    const rewardTotal = rewardList.reduce((sum, amount) => sum + amount, 0);

    return {
      total: tasks.length,
      avgReward: Math.round(rewardTotal / tasks.length),
      highRewardCount: rewardList.filter((amount) => amount >= 100).length,
    };
  }, [tasks]);

  return (
    <Space direction="vertical" size={16} style={{ display: 'flex' }}>
      <Card className="dashboard-hero-card card-appear">
        <HeroPanel
          tag="实时推荐"
          icon={<FireOutlined />}
          title="为你筛选高价值任务"
          description="系统优先展示赏金与成交效率更高的任务，建议优先查看“立即接单”入口。"
          actions={(
            <Button type="primary" icon={<ArrowRightOutlined />} onClick={() => navigate('/tasks')}>
              进入任务市场
            </Button>
          )}
        />
      </Card>

      <Row gutter={[16, 16]}>
        <Col xs={24} md={8}>
          <MetricCard title="推荐任务数量" value={summary.total} delayClassName="delay-1" />
        </Col>
        <Col xs={24} md={8}>
          <MetricCard title="平均赏金" value={`￥ ${summary.avgReward}`} delayClassName="delay-2" />
        </Col>
        <Col xs={24} md={8}>
          <MetricCard title="高赏金任务" value={summary.highRewardCount} delayClassName="delay-3" />
        </Col>
      </Row>

      <Card
        className="card-appear delay-2"
        title={<Space><ThunderboltOutlined />推荐任务</Space>}
        extra={<Button type="link" onClick={() => navigate('/tasks')}>查看全部</Button>}
      >
        {recommendQuery.isLoading ? <PageSkeleton rows={4} /> : null}

        {recommendQuery.isError ? (
          <Alert showIcon type="error" message="推荐任务加载失败，请稍后重试。" />
        ) : null}

        {!recommendQuery.isLoading && !recommendQuery.isError && tasks.length === 0 ? (
          <Empty description="暂无推荐任务" />
        ) : null}

        {!recommendQuery.isLoading && !recommendQuery.isError && tasks.length > 0 ? (
          <List
            className="dashboard-task-list"
            dataSource={tasks}
            renderItem={(item) => (
              <List.Item className="dashboard-task-item">
                <TaskCardV2
                  task={item}
                  onViewDetail={(taskId) => navigate(`/tasks/${taskId}`)}
                />
              </List.Item>
            )}
          />
        ) : null}
      </Card>
    </Space>
  );
};

export default HomePage;
