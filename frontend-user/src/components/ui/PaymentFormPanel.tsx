import {
  AlipayCircleFilled,
  CreditCardOutlined,
  LockOutlined,
  SafetyCertificateOutlined,
  WalletOutlined,
  WechatOutlined,
} from '@ant-design/icons';
import { Button, Form, Input, InputNumber, Typography } from 'antd';
import { useEffect, useMemo } from 'react';
import { normalizeYuanInput } from '../../utils/money';

export interface IPaymentFormPanelValues {
  orderId: number;
  paymentType: string;
  amount: string;
  bankCardNo?: string;
}

interface IPaymentFormPanelProps {
  loading: boolean;
  isMobile: boolean;
  fixedOrderId?: number;
  fixedAmount?: string;
  onSubmit: (values: IPaymentFormPanelValues) => void;
}

const bankCardOptions = [
  { label: '招商银行 6225 **** 1024', value: 'CMB_1024' },
  { label: '中国银行 6217 **** 8891', value: 'BOC_8891' },
  { label: '建设银行 6217 **** 2236', value: 'CCB_2236' },
];

const otherPayOptions = [
  { label: '微信支付', value: 'WECHAT', icon: <WechatOutlined /> },
  { label: '支付宝', value: 'ALIPAY', icon: <AlipayCircleFilled /> },
];

const PaymentFormPanel = ({
  loading,
  isMobile,
  fixedOrderId,
  fixedAmount,
  onSubmit,
}: IPaymentFormPanelProps) => {
  const [form] = Form.useForm<IPaymentFormPanelValues>();
  const hasFixedOrder = typeof fixedOrderId === 'number' && fixedOrderId > 0;
  const hasFixedAmount = typeof fixedAmount === 'string' && fixedAmount.trim().length > 0;
  const paymentType = Form.useWatch('paymentType', form);
  const selectedBankCardNo = Form.useWatch('bankCardNo', form);

  useEffect(() => {
    if (hasFixedOrder) {
      form.setFieldValue('orderId', fixedOrderId);
    }
  }, [fixedOrderId, form, hasFixedOrder]);

  useEffect(() => {
    if (hasFixedAmount) {
      form.setFieldValue('amount', fixedAmount);
    }
  }, [fixedAmount, form, hasFixedAmount]);

  const payTypeHint = useMemo(() => {
    if (paymentType === 'BALANCE') {
      return '提交后将弹出支付密码窗口确认。';
    }
    if (paymentType === 'BANK') {
      return '已选择银行卡号支付。';
    }
    return '将生成支付链接并跳转到对应支付渠道。';
  }, [paymentType]);

  return (
    <Form<IPaymentFormPanelValues>
      form={form}
      layout="vertical"
      className="checkout-form-panel"
      initialValues={{
        paymentType: 'WECHAT',
        orderId: fixedOrderId,
        amount: fixedAmount,
        bankCardNo: bankCardOptions[0].value,
      }}
      onFinish={onSubmit}
    >
      <div className="checkout-amount-card">
        <Typography.Text type="secondary">本次应付金额</Typography.Text>
        <Form.Item name="amount" style={{ marginBottom: 6 }} rules={[{ required: true, message: '请输入金额' }]}>
          <InputNumber
            stringMode
            min="0.01"
            disabled={hasFixedAmount}
            parser={(value) => normalizeYuanInput(value ?? '')}
            formatter={(value) => normalizeYuanInput(value ?? '')}
            prefix="￥"
            placeholder="0.00"
            className="checkout-amount-input"
            style={{ width: '100%' }}
          />
        </Form.Item>
        {hasFixedAmount ? (
          <Typography.Text type="secondary" className="checkout-fixed-tip">
            <LockOutlined /> 金额已按订单阶段自动计算，不可修改
          </Typography.Text>
        ) : null}
      </div>

      <Form.Item name="orderId" label="订单 ID" rules={[{ required: true, message: '请输入订单ID' }]}>
        <InputNumber
          min={1}
          disabled={hasFixedOrder}
          placeholder="如：3001"
          style={{ width: isMobile ? '100%' : 260 }}
        />
      </Form.Item>

      <Form.Item name="paymentType" rules={[{ required: true, message: '请选择支付方式' }]}>
        <Input style={{ display: 'none' }} />
      </Form.Item>
      <Form.Item
        name="bankCardNo"
        rules={[
          {
            validator: (_, value) => {
              if (paymentType !== 'BANK') {
                return Promise.resolve();
              }
              if (value) {
                return Promise.resolve();
              }
              return Promise.reject(new Error('请选择银行卡号。'));
            },
          },
        ]}
      >
        <Input style={{ display: 'none' }} />
      </Form.Item>

      <div className="checkout-paytype-section">
        <Typography.Text className="checkout-paytype-title">
          <WalletOutlined /> 余额支付
        </Typography.Text>
        <button
          type="button"
          className={`checkout-paytype-card wide ${paymentType === 'BALANCE' ? 'active' : ''}`}
          onClick={() => form.setFieldsValue({ paymentType: 'BALANCE' })}
        >
          <span className="checkout-paytype-icon"><SafetyCertificateOutlined /></span>
          <span>余额支付（需支付密码）</span>
        </button>
      </div>

      <div className="checkout-paytype-section">
        <Typography.Text className="checkout-paytype-title">
          <CreditCardOutlined /> 银行卡号支付列表
        </Typography.Text>
        <div className="checkout-bank-grid">
          {bankCardOptions.map((item) => (
            <button
              type="button"
              key={item.value}
              className={`checkout-paytype-card bank ${paymentType === 'BANK' && selectedBankCardNo === item.value ? 'active' : ''}`}
              onClick={() => form.setFieldsValue({ paymentType: 'BANK', bankCardNo: item.value })}
            >
              <span className="checkout-paytype-icon"><CreditCardOutlined /></span>
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="checkout-paytype-section">
        <Typography.Text className="checkout-paytype-title">其他支付方式</Typography.Text>
        <div className="checkout-paytype-grid">
          {otherPayOptions.map((item) => {
            const active = paymentType === item.value;
            return (
              <button
                type="button"
                key={item.value}
                className={`checkout-paytype-card ${active ? 'active' : ''}`}
                onClick={() => form.setFieldsValue({ paymentType: item.value })}
              >
                <span className="checkout-paytype-icon">{item.icon}</span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <Typography.Text type="secondary" className="checkout-paytype-hint">
        {payTypeHint}
      </Typography.Text>

      <Button htmlType="submit" type="primary" loading={loading} block className="checkout-submit-btn">
        立即支付
      </Button>
    </Form>
  );
};

export default PaymentFormPanel;
