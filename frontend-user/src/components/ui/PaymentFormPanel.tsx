import { Button, Form, InputNumber, Select } from 'antd';

export interface IPaymentFormPanelValues {
  orderId: number;
  paymentType: string;
  amount: number;
}

interface IPaymentFormPanelProps {
  loading: boolean;
  isMobile: boolean;
  fixedOrderId?: number;
  onSubmit: (values: IPaymentFormPanelValues) => void;
}

const paymentTypeOptions = [
  { label: '微信', value: 'WECHAT' },
  { label: '支付宝', value: 'ALIPAY' },
  { label: '银行卡', value: 'BANK' },
];

const PaymentFormPanel = ({ loading, isMobile, fixedOrderId, onSubmit }: IPaymentFormPanelProps) => {
  const hasFixedOrder = typeof fixedOrderId === 'number' && fixedOrderId > 0;

  return (
    <Form<IPaymentFormPanelValues>
      layout={isMobile ? 'vertical' : 'inline'}
      initialValues={{ paymentType: 'WECHAT', orderId: fixedOrderId }}
      onFinish={onSubmit}
    >
      <Form.Item
        name="orderId"
        label="订单 ID"
        rules={[{ required: true, message: '请输入订单 ID' }]}
      >
        <InputNumber
          min={1}
          disabled={hasFixedOrder}
          placeholder="如：3001"
          style={{ width: isMobile ? '100%' : 160 }}
        />
      </Form.Item>
      <Form.Item
        name="paymentType"
        label="支付方式"
        rules={[{ required: true, message: '请选择支付方式' }]}
      >
        <Select style={{ width: isMobile ? '100%' : 140 }} options={paymentTypeOptions} />
      </Form.Item>
      <Form.Item
        name="amount"
        label="金额"
        rules={[{ required: true, message: '请输入金额' }]}
      >
        <InputNumber min={0.01} precision={2} placeholder="0.00" style={{ width: isMobile ? '100%' : 140 }} />
      </Form.Item>
      <Button htmlType="submit" type="primary" loading={loading} block={isMobile}>立即支付</Button>
    </Form>
  );
};

export default PaymentFormPanel;
