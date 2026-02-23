import axios from 'axios';
import { Button, Card, Form, Input, Space, Tag, Typography, message } from 'antd';
import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { apiPost } from '../services/http';
import { setAuth } from '../store';
import type { IUserToken } from '../types/api';

interface ILoginForm {
  username: string;
  password: string;
}

const getErrorMessage = (error: unknown): string => {
  if (axios.isAxiosError(error)) {
    if (error.response?.status === 404) {
      return '登录接口不存在（404）。请确认后端已启动，并检查前端代理是否指向后端服务。';
    }
    const apiMessage = (error.response?.data as { message?: string } | undefined)?.message;
    if (apiMessage) {
      return apiMessage;
    }
    if (error.message) {
      return error.message;
    }
  }
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return '登录失败，请检查账号或密码';
};

const LoginPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [messageApi, contextHolder] = message.useMessage();
  const [submitting, setSubmitting] = useState(false);

  const handleFinish = async (values: ILoginForm): Promise<void> => {
    setSubmitting(true);
    try {
      let data: IUserToken;
      try {
        data = await apiPost<IUserToken>('/api/auth/login', values);
      } catch (error) {
        if (axios.isAxiosError(error) && error.response?.status === 404) {
          data = await apiPost<IUserToken>('/api/users/login', values);
        } else {
          throw error;
        }
      }
      dispatch(
        setAuth({
          token: data.accessToken,
          refreshToken: data.refreshToken,
          userId: data.userId,
          roles: data.roles ?? [],
          permissions: data.permissions ?? [],
        }),
      );
      navigate('/stats', { replace: true });
    } catch (error) {
      messageApi.error(getErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {contextHolder}
      <div className="login-shell">
        <Card className="login-card" bodyStyle={{ padding: 0 }}>
          <div className="login-grid">
            <section className="login-brand-panel">
              <Typography.Title level={2} className="login-title">
                万象生活管理后台
              </Typography.Title>
              <Typography.Paragraph className="login-desc">
                统一处理任务审核、订单协同、争议协调与客服转接。仅授权管理员与平台员工可登录。
              </Typography.Paragraph>
              <Space wrap>
                <Tag color="cyan">任务治理</Tag>
                <Tag color="geekblue">争议处理</Tag>
                <Tag color="green">支付协同</Tag>
              </Space>
            </section>
            <section className="login-form-panel">
              <Typography.Title level={3} style={{ marginTop: 0, marginBottom: 10 }}>
                管理后台登录
              </Typography.Title>
              <Form layout="vertical" onFinish={handleFinish}>
                <Form.Item name="username" label="账号" rules={[{ required: true, message: '请输入账号' }]}>
                  <Input placeholder="请输入管理员账号" autoComplete="username" disabled={submitting} />
                </Form.Item>
                <Form.Item name="password" label="密码" rules={[{ required: true, message: '请输入密码' }]}>
                  <Input.Password placeholder="请输入密码" autoComplete="current-password" disabled={submitting} />
                </Form.Item>
                <Button htmlType="submit" type="primary" block size="large" loading={submitting} disabled={submitting}>
                  登录
                </Button>
              </Form>
            </section>
          </div>
        </Card>
      </div>
    </>
  );
};

export default LoginPage;
