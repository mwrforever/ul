import { useMutation } from '@tanstack/react-query';
import { Button, Card, Form, Input, Typography, message } from 'antd';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import type { IUserToken } from '../types';
import { authApi } from '../services/auth';
import { parseApiError } from '../services/http';
import { setAuth } from '../store';
import ThirdPartyLogin from '../components/auth/ThirdPartyLogin';

interface ILoginForm {
  username: string;
  password: string;
}

const LoginPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [messageApi, contextHolder] = message.useMessage();

  const writeTokenAndEnter = (token: IUserToken) => {
    dispatch(setAuth({
      token: token.accessToken,
      refreshToken: token.refreshToken,
      userId: token.userId,
      roles: token.roles ?? [],
      permissions: token.permissions ?? [],
    }));
    navigate('/');
  };

  const loginMutation = useMutation({
    mutationFn: authApi.login,
    onSuccess: writeTokenAndEnter,
    onError: (error) => {
      messageApi.error(parseApiError(error, '登录失败，请检查用户名和密码。'));
    },
  });

  const oauthUrlMutation = useMutation({
    mutationFn: authApi.getWechatOauthUrl,
    onSuccess: (result) => {
      window.location.href = result.authorizeUrl;
    },
    onError: (error) => {
      messageApi.error(parseApiError(error, '微信登录初始化失败，请稍后重试。'));
    },
  });

  return (
    <div className="auth-page auth-page-login">
      {contextHolder}
      <div className="auth-hero">
        <section className="auth-side">
          <Typography.Text className="auth-side-kicker">UNIVERSE LIFE</Typography.Text>
          <Typography.Title level={2} className="auth-side-title">更简单的任务与订单协作</Typography.Title>
          <Typography.Paragraph className="auth-side-desc">
            模拟 Gitee 登录区的结构，采用双栏布局与简洁表单，让认证流程更清晰。
          </Typography.Paragraph>
        </section>

        <Card className="auth-card" bordered={false}>
          <div className="auth-card-top">
            <Typography.Title level={3} className="auth-title">登录</Typography.Title>
            <Typography.Paragraph className="auth-subtitle">欢迎回到万象生活</Typography.Paragraph>
          </div>

          <Form<ILoginForm> layout="vertical" className="auth-form" onFinish={(values) => loginMutation.mutate(values)}>
            <Form.Item name="username" label="用户名" rules={[{ required: true, message: '请输入用户名' }]}>
              <Input size="large" placeholder="请输入用户名" />
            </Form.Item>
            <Form.Item name="password" label="密码" rules={[{ required: true, message: '请输入密码' }]}>
              <Input.Password size="large" placeholder="请输入密码" />
            </Form.Item>
            <Button
              htmlType="submit"
              type="primary"
              size="large"
              block
              className="auth-submit-btn"
              loading={loginMutation.isPending}
            >
              登录
            </Button>
          </Form>

          <ThirdPartyLogin
            onWechatLogin={() => oauthUrlMutation.mutate(`${window.location.origin}/wechat/callback`)}
            loading={oauthUrlMutation.isPending}
          />

          <div className="auth-footer-links">
            <Typography.Text type="secondary">没有账号？<Link to="/register">去注册</Link></Typography.Text>
            <Typography.Text type="secondary">忘记密码？<Link to="/reset-password">去重置</Link></Typography.Text>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default LoginPage;

