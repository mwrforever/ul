import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Alert, Button, Card, Col, Empty, List, Row, Space } from 'antd';
import {
  ArrowRightOutlined,
  FireOutlined,
  GiftOutlined,
  MessageOutlined,
  OrderedListOutlined,
  WalletOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import HeroPanel from '../components/ui/HeroPanel';
import MetricCard from '../components/ui/MetricCard';
import PageSkeleton from '../components/ui/PageSkeleton';
import TaskCardV2 from '../components/ui/TaskCardV2';
import { apiGet } from '../services/http';
import type { ITask } from '../types';

const quickActions = [
  { key: 'tasks', title: '逛任务商城', desc: '按分类浏览，快速接单', icon: <GiftOutlined />, path: '/tasks' },
  { key: 'orders', title: '跟进订单', desc: '查看履约与交付进度', icon: <OrderedListOutlined />, path: '/orders' },
  { key: 'payments', title: '钱包中心', desc: '充值、支付与流水管理', icon: <WalletOutlined />, path: '/payments' },
  { key: 'messages', title: '买卖家沟通', desc: '实时处理需求细节', icon: <MessageOutlined />, path: '/messages' },
];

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

  const tasks = useMemo(
    () => (recommendQuery.data ?? []).filter((item) => item.status?.toUpperCase() === 'RECRUITING'),
    [recommendQuery.data],
  );

  const summary = useMemo(() => {
    if (tasks.length === 0) {
      return {
        total: 0,
        avgReward: 0,
        highRewardCount: 0,
        topReward: 0,
      };
    }

    const rewardList = tasks.map((item) => toNumber(item.rewardAmount));
    const rewardTotal = rewardList.reduce((sum, amount) => sum + amount, 0);

    return {
      total: tasks.length,
      avgReward: Math.round(rewardTotal / tasks.length),
      highRewardCount: rewardList.filter((amount) => amount >= 100).length,
      topReward: Math.max(...rewardList),
    };
  }, [tasks]);

  return (
    <Space direction="vertical" size={16} style={{ display: 'flex' }}>
      <Card className="dashboard-hero-card card-appear ecommerce-hero-card">
        <HeroPanel
          tag="平台精选"
          icon={<FireOutlined />}
          title="今天值得优先抢的任务都在这里"
          description="系统基于赏金、时效与成交表现进行推荐。先看精选，再去商城筛选，可显著提高接单效率。"
          highlights={[
            `精选数量 ${summary.total}`,
            `平均赏金 ￥${summary.avgReward}`,
            `最高赏金 ￥${summary.topReward}`,
          ]}
          actions={(
            <Button type="primary" icon={<ArrowRightOutlined />} onClick={() => navigate('/tasks')}>
              立即逛商城
            </Button>
          )}
        />
      </Card>

      <Row gutter={[16, 16]}>
        <Col xs={24} md={8}>
          <MetricCard title="今日推荐" value={summary.total} delayClassName="delay-1" />
        </Col>
        <Col xs={24} md={8}>
          <MetricCard title="平均赏金" value={`￥ ${summary.avgReward}`} delayClassName="delay-2" />
        </Col>
        <Col xs={24} md={8}>
          <MetricCard title="高赏金任务" value={summary.highRewardCount} delayClassName="delay-3" />
        </Col>
      </Row>

      <Card className="card-appear delay-1 ecommerce-action-card" title="快捷入口">
        <Row gutter={[12, 12]}>
          {quickActions.map((item) => (
            <Col xs={24} sm={12} lg={6} key={item.key}>
              <button type="button" className="ecommerce-quick-action" onClick={() => navigate(item.path)}>
                <span className="ecommerce-quick-icon">{item.icon}</span>
                <span className="ecommerce-quick-title">{item.title}</span>
                <span className="ecommerce-quick-desc">{item.desc}</span>
              </button>
            </Col>
          ))}
        </Row>
      </Card>

      <Card
        className="card-appear delay-2 ecommerce-product-stream"
        title={<Space><FireOutlined />今日爆款任务</Space>}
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

