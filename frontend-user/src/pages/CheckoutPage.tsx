import { useMemo, useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Alert, Button, Card, Empty, Form, Grid, Modal, Space, Typography, message } from 'antd';
import { SafetyCertificateOutlined } from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';
import PaymentFormPanel, { type IPaymentFormPanelValues } from '../components/ui/PaymentFormPanel';
import PaymentPinInput from '../components/ui/PaymentPinInput';
import { apiGet, apiPost, parseApiError } from '../services/http';
import type { IOrder, IPaymentCheckoutResult, ITask } from '../types';
import { yuanToFenString } from '../utils/money';

const CheckoutPage = () => {
  const { orderId } = useParams<{ orderId: string }>();
  const navigate = useNavigate();
  const [messageApi, contextHolder] = message.useMessage();
  const screens = Grid.useBreakpoint();
  const isMobile = !screens.md;
  const [pendingPayValues, setPendingPayValues] = useState<IPaymentFormPanelValues | null>(null);
  const [payPwdModalOpen, setPayPwdModalOpen] = useState(false);
  const [payPwdForm] = Form.useForm<{ payPassword: string }>();

  const orderIdNumber = useMemo(() => Number(orderId), [orderId]);
  const invalidOrderId = !orderId || Number.isNaN(orderIdNumber) || orderIdNumber <= 0;

  const orderQuery = useQuery({
    queryKey: ['app-orders'],
    enabled: !invalidOrderId,
    queryFn: async () => apiGet<IOrder[]>('/api/app/orders'),
  });

  const order = useMemo(
    () => (orderQuery.data ?? []).find((item) => item.id === orderIdNumber),
    [orderIdNumber, orderQuery.data],
  );

  const taskQuery = useQuery({
    queryKey: ['app-task-by-order', order?.taskId],
    enabled: Boolean(order?.taskId),
    queryFn: async () => apiGet<ITask>(`/api/app/tasks/${order?.taskId}`),
  });

  const fixedAmount = useMemo(() => {
    if (!order) {
      return '';
    }
    const status = order.status.toUpperCase();
    if (status === 'WAIT_PAY') {
      return taskQuery.data?.depositAmount || '';
    }
    if (status === 'WAIT_RECEIVE') {
      return order.amount;
    }
    return '';
  }, [order, taskQuery.data?.depositAmount]);

  const payMutation = useMutation({
    mutationFn: async (values: IPaymentFormPanelValues & { payPassword?: string }) =>
      apiPost<IPaymentCheckoutResult>('/api/app/payments/checkout', {
        orderId: values.orderId,
        paymentType: values.paymentType,
        amountFen: yuanToFenString(values.amount),
        payPassword: values.payPassword,
      }),
    onSuccess: (result) => {
      messageApi.success(`支付单创建成功：#${result.paymentId}`);
      setPendingPayValues(null);
      setPayPwdModalOpen(false);
      payPwdForm.resetFields();
    },
    onError: (error) => {
      const msg = parseApiError(error, '支付失败，请稍后重试。');
      messageApi.error(msg);
      if (msg.includes('请先设置支付密码') || msg.toLowerCase().includes('payment password not set')) {
        messageApi.info('请先到“我的 > 支付设置”完成邮箱验证并设置支付密码，再使用余额支付。');
        navigate('/profile?tab=pay-settings');
      }
    },
  });

  const submitPay = (values: IPaymentFormPanelValues & { payPassword?: string }) => {
    payMutation.mutate(values);
  };

  const handleSubmitPayment = (values: IPaymentFormPanelValues) => {
    if (values.paymentType === 'BALANCE') {
      setPendingPayValues(values);
      setPayPwdModalOpen(true);
      return;
    }
    submitPay(values);
  };

  const handleConfirmBalancePay = async () => {
    if (!pendingPayValues) {
      return;
    }
    try {
      const values = await payPwdForm.validateFields();
      submitPay({ ...pendingPayValues, payPassword: values.payPassword });
    } catch {
      // keep modal open
    }
  };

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
            <Card className="market-header-card checkout-header-card" size="small">
              <Typography.Title level={4} style={{ margin: 0 }}>确认支付信息</Typography.Title>
              <Typography.Paragraph type="secondary" style={{ marginBottom: 0 }}>
                系统会根据订单阶段自动计算固定金额：待支付=保证金，待结算=尾款。
              </Typography.Paragraph>
            </Card>

            <PaymentFormPanel
              fixedOrderId={orderIdNumber}
              fixedAmount={fixedAmount}
              isMobile={isMobile}
              loading={payMutation.isPending}
              onSubmit={handleSubmitPayment}
            />

            {payMutation.data ? (
              <Card size="small" title="支付引导信息" className="checkout-result-card">
                <Space direction="vertical" size={8} style={{ width: '100%' }}>
                  <Typography.Text>支付单号：#{payMutation.data.paymentId}</Typography.Text>
                  <Typography.Text>渠道订单号：{payMutation.data.channelOrderNo}</Typography.Text>
                  <Typography.Text>支付渠道：{payMutation.data.channelType}</Typography.Text>
                  {payMutation.data.channelPayUrl ? (
                    <Typography.Text copyable={{ text: payMutation.data.channelPayUrl }}>
                      支付链接：{payMutation.data.channelPayUrl}
                    </Typography.Text>
                  ) : (
                    <Typography.Text type="success">余额支付已完成，无需跳转外部支付页。</Typography.Text>
                  )}
                  <Space>
                    {payMutation.data.channelPayUrl ? (
                      <Button type="primary" onClick={() => window.open(payMutation.data?.channelPayUrl, '_blank')}>
                        打开支付页
                      </Button>
                    ) : null}
                    <Button onClick={() => navigate('/orders')}>已完成支付，返回订单</Button>
                  </Space>
                </Space>
              </Card>
            ) : null}

            <Button onClick={() => navigate('/orders')}>暂不支付</Button>
          </Space>
        )}
      </Card>

      <Modal
        title="余额支付验证"
        open={payPwdModalOpen}
        onCancel={() => {
          if (payMutation.isPending) {
            return;
          }
          setPayPwdModalOpen(false);
          setPendingPayValues(null);
          payPwdForm.resetFields();
        }}
        onOk={handleConfirmBalancePay}
        okText="确认支付"
        cancelText="取消"
        confirmLoading={payMutation.isPending}
      >
        <Space direction="vertical" size={10} style={{ width: '100%' }}>
          <Typography.Text type="secondary">
            <SafetyCertificateOutlined /> 为保障资金安全，请输入 6 位支付密码。
          </Typography.Text>
          {pendingPayValues ? (
            <Typography.Text>
              本次支付金额：<Typography.Text strong>￥{pendingPayValues.amount}</Typography.Text>
            </Typography.Text>
          ) : null}
          <Form form={payPwdForm} layout="vertical">
            <Form.Item
              label="支付密码"
              name="payPassword"
              rules={[
                { required: true, message: '请输入支付密码。' },
                { pattern: /^\d{6}$/, message: '支付密码必须是 6 位数字。' },
              ]}
            >
              <PaymentPinInput />
            </Form.Item>
          </Form>
        </Space>
      </Modal>
    </>
  );
};

export default CheckoutPage;
