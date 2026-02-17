import { AlipayCircleOutlined, QqOutlined, WechatOutlined } from '@ant-design/icons';
import { Button, Tooltip, Typography, message } from 'antd';

interface IProps {
  onWechatLogin: () => void;
  loading?: boolean;
}

const ThirdPartyLogin = ({ onWechatLogin, loading }: IProps) => {
  const [messageApi, contextHolder] = message.useMessage();

  const showReserved = () => {
    messageApi.info('该第三方登录暂未开放，敬请期待。');
  };

  return (
    <>
      {contextHolder}
      <div className="oauth-section">
        <div className="oauth-divider">
          <span>第三方登录</span>
        </div>
        <div className="oauth-provider-grid">
          <Tooltip title="微信登录">
            <Button
              aria-label="微信登录"
              className="oauth-provider oauth-provider-wechat"
              onClick={onWechatLogin}
              loading={loading}
            >
              <WechatOutlined className="oauth-provider-icon" />
              <Typography.Text className="oauth-provider-label">微信</Typography.Text>
            </Button>
          </Tooltip>

          <Tooltip title="支付宝（敬请期待）">
            <Button
              aria-label="支付宝登录"
              className="oauth-provider oauth-provider-reserved"
              onClick={showReserved}
            >
              <AlipayCircleOutlined className="oauth-provider-icon" />
              <Typography.Text className="oauth-provider-label">支付宝</Typography.Text>
            </Button>
          </Tooltip>

          <Tooltip title="QQ（敬请期待）">
            <Button
              aria-label="QQ登录"
              className="oauth-provider oauth-provider-reserved"
              onClick={showReserved}
            >
              <QqOutlined className="oauth-provider-icon" />
              <Typography.Text className="oauth-provider-label">QQ</Typography.Text>
            </Button>
          </Tooltip>
        </div>
      </div>
    </>
  );
};

export default ThirdPartyLogin;
