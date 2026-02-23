import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Alert, Button, Card, Descriptions, Empty, Space, Tag, Typography } from 'antd';
import { useNavigate, useParams } from 'react-router-dom';
import PageSkeleton from '../../components/ui/PageSkeleton';
import { apiGet } from '../../services/http';
import type { IOrder, ITask } from '../../types';
import { getOrderStatusMeta } from '../../utils/orderStatus';

const toTagColor = (
  color: ReturnType<typeof getOrderStatusMeta>['color'],
): 'default' | 'blue' | 'gold' | 'green' | 'red' => {
  if (color === 'processing') {
    return 'blue';
  }
  if (color === 'warning') {
    return 'gold';
  }
  if (color === 'success') {
    return 'green';
  }
  if (color === 'error') {
    return 'red';
  }
  return 'default';
};

const TakingOrderBillPage = () => {
  const navigate = useNavigate();
  const { orderId } = useParams<{ orderId: string }>();
  const orderIdNum = Number(orderId);
  const currentUserId = Number(localStorage.getItem('userId') || '0');
  const validOrderId = Number.isFinite(orderIdNum) && orderIdNum > 0;

  const orderQuery = useQuery({
    queryKey: ['app-orders'],
    queryFn: async () => apiGet<IOrder[]>('/api/app/orders'),
    staleTime: 30_000,
  });

  const taskQuery = useQuery({
    queryKey: ['app-tasks'],
    queryFn: async () => apiGet<ITask[]>('/api/app/tasks'),
    staleTime: 30_000,
  });

  const targetOrder = useMemo(() => {
    if (!validOrderId) {
      return null;
    }
    return (orderQuery.data ?? []).find(
      (item) => item.id === orderIdNum && item.workerUserId === currentUserId,
    ) ?? null;
  }, [currentUserId, orderIdNum, orderQuery.data, validOrderId]);

  const task = useMemo(() => {
    if (!targetOrder) {
      return null;
    }
    return (taskQuery.data ?? []).find((item) => item.id === targetOrder.taskId) ?? null;
  }, [targetOrder, taskQuery.data]);

  const loading = orderQuery.isLoading || taskQuery.isLoading;
  const hasError = orderQuery.isError || taskQuery.isError;

  if (!validOrderId) {
    return (
      <Card className="order-module-card">
        <Alert showIcon type="warning" message="订单ID不合法" />
      </Card>
    );
  }

  return (
    <Card
      title={`接单账单 #${orderIdNum}`}
      className="card-appear delay-1 order-module-card"
      extra={(
        <Space>
          <Button onClick={() => navigate('/orders/taking')}>返回我的接单</Button>
        </Space>
      )}
    >
      {loading ? <PageSkeleton rows={5} /> : null}
      {hasError ? <Alert showIcon type="error" message="账单信息加载失败，请稍后重试。" /> : null}
      {!loading && !hasError && !targetOrder ? <Empty description="未找到该接单记录或你无权查看" /> : null}

      {!loading && !hasError && targetOrder ? (
        <Space direction="vertical" size={14} style={{ width: '100%' }}>
          <Card size="small" title="订单摘要">
            <Descriptions size="small" column={2}>
              <Descriptions.Item label="订单编号">#{targetOrder.id}</Descriptions.Item>
              <Descriptions.Item label="任务编号">#{targetOrder.taskId}</Descriptions.Item>
              <Descriptions.Item label="订单金额">￥{targetOrder.amount}</Descriptions.Item>
              <Descriptions.Item label="当前状态">
                <Tag color={toTagColor(getOrderStatusMeta(targetOrder.status).color)}>
                  {getOrderStatusMeta(targetOrder.status).label}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="发布方ID">#{targetOrder.publisherUserId}</Descriptions.Item>
              <Descriptions.Item label="接单方ID">#{targetOrder.workerUserId}</Descriptions.Item>
            </Descriptions>
          </Card>

          <Card size="small" title="任务信息">
            {task ? (
              <Space direction="vertical" size={6} style={{ width: '100%' }}>
                <Typography.Text strong>{task.title}</Typography.Text>
                <Typography.Text type="secondary">{task.description}</Typography.Text>
              </Space>
            ) : (
              <Empty description="任务信息不可用" image={Empty.PRESENTED_IMAGE_SIMPLE} />
            )}
          </Card>

        </Space>
      ) : null}
    </Card>
  );
};

export default TakingOrderBillPage;
