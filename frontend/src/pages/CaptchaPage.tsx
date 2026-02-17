import { Button, Card, Form, Input, Space, Typography, message } from 'antd';
import { useMutation } from '@tanstack/react-query';
import { apiPost } from '../services/http';

interface ISendForm {
  email: string;
}

interface IVerifyForm {
  email: string;
  code: string;
}

const CaptchaPage = () => {
  const [messageApi, contextHolder] = message.useMessage();

  const sendMutation = useMutation({
    mutationFn: async (values: ISendForm): Promise<void> => {
      await apiPost<string>('/api/admin/captchas/email/send', values);
    },
    onSuccess: () => {
      messageApi.success('验证码已发送');
    },
    onError: () => {
      messageApi.error('发送失败，可能触发频率限制');
    },
  });

  const verifyMutation = useMutation({
    mutationFn: async (values: IVerifyForm): Promise<boolean> => apiPost<boolean>('/api/admin/captchas/email/verify', values),
    onSuccess: (result) => {
      if (result) {
        messageApi.success('验证码校验通过');
      } else {
        messageApi.warning('验证码不正确或已过期');
      }
    },
    onError: () => {
      messageApi.error('校验失败');
    },
  });

  return (
    <Space direction="vertical" style={{ width: '100%' }} size={16}>
      {contextHolder}
      <Card title="发送邮箱验证码">
        <Form<ISendForm> layout="inline" onFinish={(values) => sendMutation.mutate(values)}>
          <Form.Item
            name="email"
            label="邮箱"
            rules={[{ required: true, message: '请输入邮箱' }, { type: 'email', message: '邮箱格式不正确' }]}
          >
            <Input style={{ width: 280 }} placeholder="user@example.com" />
          </Form.Item>
          <Button htmlType="submit" type="primary" loading={sendMutation.isPending}>发送验证码</Button>
        </Form>
      </Card>

      <Card title="校验邮箱验证码">
        <Form<IVerifyForm> layout="inline" onFinish={(values) => verifyMutation.mutate(values)}>
          <Form.Item
            name="email"
            label="邮箱"
            rules={[{ required: true, message: '请输入邮箱' }, { type: 'email', message: '邮箱格式不正确' }]}
          >
            <Input style={{ width: 280 }} />
          </Form.Item>
          <Form.Item
            name="code"
            label="验证码"
            rules={[{ required: true, message: '请输入验证码' }, { len: 6, message: '验证码为6位' }]}
          >
            <Input style={{ width: 120 }} maxLength={6} />
          </Form.Item>
          <Button htmlType="submit" loading={verifyMutation.isPending}>校验</Button>
        </Form>
        <Typography.Paragraph type="secondary" style={{ marginTop: 12, marginBottom: 0 }}>
          默认有效期5分钟，发送频率限制为60秒。
        </Typography.Paragraph>
      </Card>
    </Space>
  );
};

export default CaptchaPage;
