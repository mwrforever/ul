import { useEffect, useRef, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Card, Spin, Typography, message } from 'antd';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import type { IUserToken } from '../types';
import { authApi } from '../services/auth';
import { parseApiError } from '../services/http';
import { setAuth } from '../store';
import WechatBindModal from '../components/auth/WechatBindModal';

const WechatCallbackPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [messageApi, contextHolder] = message.useMessage();
  const [bindModalOpen, setBindModalOpen] = useState(false);
  const [bindTicket, setBindTicket] = useState<string | null>(null);
  const [statusText, setStatusText] = useState('正在处理微信登录...');
  const handledRef = useRef(false);

  const code = searchParams.get('code');
  const state = searchParams.get('state');
  const denied = searchParams.get('error');

  const writeTokenAndEnter = (token: IUserToken) => {
    dispatch(setAuth({
      token: token.accessToken,
      refreshToken: token.refreshToken,
      userId: token.userId,
      roles: token.roles ?? [],
      permissions: token.permissions ?? [],
    }));
    setBindModalOpen(false);
    navigate('/');
  };

  const wechatLoginMutation = useMutation({
    mutationFn: authApi.wechatLogin,
    onSuccess: (result) => {
      if (result.linked && result.token) {
        writeTokenAndEnter(result.token);
        return;
      }
      setStatusText('该微信尚未绑定账号，请完成邮箱验证后进入系统。');
      setBindTicket(result.bindTicket);
      setBindModalOpen(true);
    },
    onError: (error) => {
      setStatusText('微信登录失败，请返回登录页重试。');
      messageApi.error(parseApiError(error, '微信登录失败，请稍后重试。'));
    },
  });

  useEffect(() => {
    if (handledRef.current) {
      return;
    }
    handledRef.current = true;
    if (denied) {
      setStatusText('你已取消微信授权，请返回登录页重试。');
      return;
    }
    if (!code || !state) {
      setStatusText('缺少微信回调参数，请返回登录页重新发起。');
      return;
    }
    wechatLoginMutation.mutate({ wechatAuthCode: code, state });
  }, [code, state, denied, wechatLoginMutation]);

  return (
    <div className="auth-page">
      {contextHolder}
      <div className="auth-hero">
        <div className="auth-glow auth-glow-a" />
        <div className="auth-glow auth-glow-b" />
        <Card className="auth-card" bordered={false}>
          <Typography.Title level={2} className="auth-title">微信登录</Typography.Title>
          <div className="oauth-callback-status">
            {wechatLoginMutation.isPending ? <Spin size="large" /> : null}
            <Typography.Paragraph>{statusText}</Typography.Paragraph>
            <Typography.Text type="secondary">
              <Link to="/login">返回登录页</Link>
            </Typography.Text>
          </div>
        </Card>
      </div>

      <WechatBindModal
        open={bindModalOpen}
        bindTicket={bindTicket}
        onClose={() => setBindModalOpen(false)}
        onBindSuccess={writeTokenAndEnter}
      />
    </div>
  );
};

export default WechatCallbackPage;
