import { Button, Card, Form, Input, Typography, message } from 'antd';
import { useDispatch } from 'react-redux';
import { apiPost } from '../services/http';
import { setAuth } from '../store';
import type { IUserToken } from '../types/api';

interface ILoginForm {
  username: string;
  password: string;
}

const LoginPage = () => {
  const dispatch = useDispatch();
  const [messageApi, contextHolder] = message.useMessage();

  const handleFinish = async (values: ILoginForm): Promise<void> => {
    try {
      const data = await apiPost<IUserToken>('/api/auth/login', values);
      dispatch(
        setAuth({
          token: data.accessToken,
          refreshToken: data.refreshToken,
          userId: data.userId,
          roles: data.roles ?? [],
          permissions: data.permissions ?? [],
        }),
      );
      window.location.href = '/admin/stats';
    } catch {
      messageApi.error('Login failed, please check username and password.');
    }
  };

  return (
    <>
      {contextHolder}
      <Card style={{ maxWidth: 420, margin: '96px auto', borderRadius: 16 }}>
        <Typography.Title level={3}>Universe Life Admin Login</Typography.Title>
        <Form layout="vertical" onFinish={handleFinish}>
          <Form.Item name="username" label="Username" rules={[{ required: true, message: 'Please input username.' }]}>
            <Input placeholder="Please input username" />
          </Form.Item>
          <Form.Item name="password" label="Password" rules={[{ required: true, message: 'Please input password.' }]}>
            <Input.Password placeholder="Please input password" />
          </Form.Item>
          <Button htmlType="submit" type="primary" block>
            Login
          </Button>
        </Form>
        <Typography.Text type="secondary">
          Password reset moved to user app: <a href="/reset-password">/reset-password</a>
        </Typography.Text>
      </Card>
    </>
  );
};

export default LoginPage;
