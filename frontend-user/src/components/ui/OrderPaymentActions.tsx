import { Button, Popconfirm, Space, Tooltip } from 'antd';
import { CreditCardOutlined, StopOutlined } from '@ant-design/icons';

interface IOrderPaymentActionsProps {
  canPay: boolean;
  canCancel: boolean;
  cancelLoading?: boolean;
  cancelTitle?: string;
  cancelDescription?: string;
  onPay: () => void;
  onCancel: () => void;
}

const OrderPaymentActions = ({
  canPay,
  canCancel,
  cancelLoading = false,
  cancelTitle = '确认取消当前订单？',
  cancelDescription = '取消后任务将同步变为已取消。',
  onPay,
  onCancel,
}: IOrderPaymentActionsProps) => {
  if (!canPay && !canCancel) {
    return null;
  }

  return (
    <Space className="order-action-row" wrap>
      {canPay ? (
        <Tooltip title="立即进入支付流程">
          <Button
            type="primary"
            icon={<CreditCardOutlined />}
            className="order-action-btn order-action-btn-pay"
            onClick={onPay}
          >
            立即支付
          </Button>
        </Tooltip>
      ) : null}
      {canCancel ? (
        <Popconfirm
          title={cancelTitle}
          description={cancelDescription}
          okText="确认取消"
          cancelText="我再想想"
          onConfirm={onCancel}
        >
          <Button
            danger
            icon={<StopOutlined />}
            className="order-action-btn order-action-btn-cancel"
            loading={cancelLoading}
          >
            取消订单
          </Button>
        </Popconfirm>
      ) : null}
    </Space>
  );
};

export default OrderPaymentActions;
