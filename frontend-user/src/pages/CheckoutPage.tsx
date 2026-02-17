import { useMemo } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Alert, Button, Card, Empty, Grid, Space, Typography, message } from 'antd';
import { useNavigate, useParams } from 'react-router-dom';
import PaymentFormPanel from '../components/ui/PaymentFormPanel';
import { apiPost, parseApiError } from '../services/http';

interface IPayForm {
  orderId: number;
  paymentType: string;
  amount: number;
}

const CheckoutPage = () => {
  const { orderId } = useParams<{ orderId: string }>();
  const navigate = useNavigate();
  const [messageApi, contextHolder] = message.useMessage();
  const screens = Grid.useBreakpoint();
  const isMobile = !screens.md;

  const orderIdNumber = useMemo(() => Number(orderId), [orderId]);
  const invalidOrderId = !orderId || Number.isNaN(orderIdNumber) || orderIdNumber <= 0;

  const payMutation = useMutation({
    mutationFn: async (values: IPayForm) => apiPost<number>('/api/app/payments', values),
    onSuccess: () => {
      messageApi.success('支付创建成功，可在订单中心查看状态。');
      navigate('/orders');
    },
    onError: (error) => {
      messageApi.error(parseApiError(error, '支付失败，请稍后重试。'));
    },
  });

  return (
    <>
      {contextHolder}
      <Card title={`订单支付 #${orderId ?? '-'}`}>
        {invalidOrderId ? (
          <>
            <Alert showIcon type="warning" message="无效订单号，无法发起支付。" style={{ marginBottom: 12 }} />
            <Empty description="请从任务市场或订单页重新进入结算。" />
            <Button onClick={() => navigate('/orders')}>返回订单中心</Button>
          </>
        ) : (
          <Space direction="vertical" size={16} style={{ width: '100%' }}>
            <Card className="market-header-card" size="small">
              <Typography.Title level={4} style={{ margin: 0 }}>确认支付信息</Typography.Title>
              <Typography.Paragraph type="secondary" style={{ marginBottom: 0 }}>
                完成支付后可在“我的订单”中持续跟踪状态流转。
              </Typography.Paragraph>
            </Card>

            <PaymentFormPanel
              fixedOrderId={orderIdNumber}
              isMobile={isMobile}
              loading={payMutation.isPending}
              onSubmit={(values) => payMutation.mutate(values)}
            />

            <Button onClick={() => navigate('/orders')}>暂不支付</Button>
          </Space>
        )}
      </Card>
    </>
  );
};

export default CheckoutPage;
