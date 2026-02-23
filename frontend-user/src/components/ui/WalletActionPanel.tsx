import { useState } from 'react';
import { BankOutlined, PlusCircleOutlined } from '@ant-design/icons';
import { Button, Form, Input, InputNumber, Modal, Select, Space } from 'antd';
import { normalizeYuanInput } from '../../utils/money';

interface IRechargeValues {
  amount: string;
  paymentType: 'WECHAT' | 'ALIPAY' | 'BANK';
}

interface IWithdrawValues {
  amount: string;
  accountNo: string;
}

interface IWalletActionPanelProps {
  recharging: boolean;
  withdrawing: boolean;
  onRecharge: (values: IRechargeValues) => void;
  onWithdraw: (values: IWithdrawValues) => void;
}

const rechargeTypeOptions = [
  { label: '微信', value: 'WECHAT' },
  { label: '支付宝', value: 'ALIPAY' },
  { label: '银行卡', value: 'BANK' },
];

const WalletActionPanel = ({
  recharging,
  withdrawing,
  onRecharge,
  onWithdraw,
}: IWalletActionPanelProps) => {
  const [rechargeOpen, setRechargeOpen] = useState(false);
  const [withdrawOpen, setWithdrawOpen] = useState(false);
  const [rechargeForm] = Form.useForm<IRechargeValues>();
  const [withdrawForm] = Form.useForm<IWithdrawValues>();

  return (
    <>
      <div className="mytb-wallet-actions mytb-wallet-actions-compact">
        <button type="button" onClick={() => setRechargeOpen(true)}>
          <PlusCircleOutlined />
          <span>充值</span>
        </button>
        <button type="button" onClick={() => setWithdrawOpen(true)}>
          <BankOutlined />
          <span>提现</span>
        </button>
      </div>

      <Modal
        title="余额充值"
        open={rechargeOpen}
        onCancel={() => setRechargeOpen(false)}
        footer={null}
        destroyOnHidden
      >
        <Form<IRechargeValues>
          form={rechargeForm}
          layout="vertical"
          initialValues={{ paymentType: 'WECHAT' }}
          onFinish={(values) => {
            onRecharge(values);
            rechargeForm.resetFields();
            setRechargeOpen(false);
          }}
        >
          <Form.Item name="amount" label="充值金额" rules={[{ required: true, message: '请输入充值金额' }]}>
            <InputNumber
              stringMode
              min="0.01"
              parser={(value) => normalizeYuanInput(value ?? '')}
              formatter={(value) => normalizeYuanInput(value ?? '')}
              style={{ width: '100%' }}
              placeholder="例如 100.00"
            />
          </Form.Item>
          <Form.Item name="paymentType" label="充值方式" rules={[{ required: true, message: '请选择充值方式' }]}>
            <Select options={rechargeTypeOptions} />
          </Form.Item>
          <Space style={{ width: '100%', justifyContent: 'flex-end' }}>
            <Button onClick={() => setRechargeOpen(false)}>取消</Button>
            <Button htmlType="submit" type="primary" loading={recharging}>
              提交充值
            </Button>
          </Space>
        </Form>
      </Modal>

      <Modal
        title="余额提现"
        open={withdrawOpen}
        onCancel={() => setWithdrawOpen(false)}
        footer={null}
        destroyOnHidden
      >
        <Form<IWithdrawValues>
          form={withdrawForm}
          layout="vertical"
          onFinish={(values) => {
            onWithdraw(values);
            withdrawForm.resetFields();
            setWithdrawOpen(false);
          }}
        >
          <Form.Item name="amount" label="提现金额" rules={[{ required: true, message: '请输入提现金额' }]}>
            <InputNumber
              stringMode
              min="0.01"
              parser={(value) => normalizeYuanInput(value ?? '')}
              formatter={(value) => normalizeYuanInput(value ?? '')}
              style={{ width: '100%' }}
              placeholder="例如 100.00"
            />
          </Form.Item>
          <Form.Item
            name="accountNo"
            label="收款账号"
            rules={[{ required: true, message: '请输入收款账号' }]}
          >
            <Input placeholder="银行卡号或支付账号" />
          </Form.Item>
          <Space style={{ width: '100%', justifyContent: 'flex-end' }}>
            <Button onClick={() => setWithdrawOpen(false)}>取消</Button>
            <Button htmlType="submit" type="primary" loading={withdrawing}>
              提交提现
            </Button>
          </Space>
        </Form>
      </Modal>
    </>
  );
};

export type { IRechargeValues, IWithdrawValues };
export default WalletActionPanel;
