import { useMutation } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { Button, Card, Form, Input, Space, Typography, message } from 'antd';
import { Link, useNavigate } from 'react-router-dom';
import { authApi, type IResetPasswordRequest } from '../services/auth';
import { parseApiError } from '../services/http';

interface ISendCaptchaForm {
  email: string;
}

const ResetPasswordPage = () => {
  const navigate = useNavigate();
  const [messageApi, contextHolder] = message.useMessage();
  const [captchaCooldown, setCaptchaCooldown] = useState(0);

  const sendMutation = useMutation({
    mutationFn: async (values: ISendCaptchaForm): Promise<void> => authApi.sendEmailCaptcha({
      ...values,
      scene: 'RESET_PASSWORD',
    }).then(() => {}),
    onSuccess: () => {
      messageApi.success('验证码已发送到邮箱。');
      setCaptchaCooldown(60);
    },
    onError: (error) => {
      messageApi.error(parseApiError(error, '验证码发送失败。'));
    },
  });

  const resetMutation = useMutation({
    mutationFn: async (values: IResetPasswordRequest): Promise<void> => authApi.resetPassword(values).then(() => {}),
    onSuccess: () => {
      messageApi.success('密码重置成功，请重新登录。');
      navigate('/login');
    },
    onError: (error) => {
      messageApi.error(parseApiError(error, '密码重置失败，请检查验证码。'));
    },
  });

  useEffect(() => {
    if (captchaCooldown <= 0) {
      return undefined;
    }
    const timer = window.setInterval(() => {
      setCaptchaCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [captchaCooldown]);

  return (
    <>
      {contextHolder}
      <Card style={{ maxWidth: 460, margin: '80px auto', borderRadius: 16 }} title="重置密码">
        <Space direction="vertical" style={{ width: '100%' }} size={16}>
          <Form<ISendCaptchaForm> layout="inline" onFinish={(values) => sendMutation.mutate(values)}>
            <Form.Item
              name="email"
              rules={[{ required: true, message: '请输入邮箱' }, { type: 'email', message: '邮箱格式不正确' }]}
            >
              <Input placeholder="邮箱地址" style={{ width: 280 }} />
            </Form.Item>
            <Button htmlType="submit" loading={sendMutation.isPending} disabled={captchaCooldown > 0}>
              {captchaCooldown > 0 ? `${captchaCooldown}s 后重试` : '发送验证码'}
            </Button>
          </Form>

          <Form<IResetPasswordRequest> layout="vertical" onFinish={(values) => resetMutation.mutate(values)}>
            <Form.Item
              name="email"
              label="邮箱"
              rules={[{ required: true, message: '请输入邮箱' }, { type: 'email', message: '邮箱格式不正确' }]}
            >
              <Input />
            </Form.Item>
            <Form.Item
              name="code"
              label="验证码"
              rules={[{ required: true, message: '请输入验证码' }, { len: 6, message: '验证码长度应为 6 位' }]}
            >
              <Input maxLength={6} />
            </Form.Item>
            <Form.Item
              name="newPassword"
              label="新密码"
              rules={[{ required: true, message: '请输入新密码' }, { min: 8, message: '至少 8 位' }]}
            >
              <Input.Password />
            </Form.Item>
            <Button htmlType="submit" type="primary" block loading={resetMutation.isPending}>
              确认重置
            </Button>
          </Form>

          <Typography.Text type="secondary">
            返回登录：<Link to="/login">去登录</Link>
          </Typography.Text>
        </Space>
      </Card>
    </>
  );
};

export default ResetPasswordPage;

