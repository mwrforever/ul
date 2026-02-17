import { useMutation } from '@tanstack/react-query';
import { Alert, Button, Form, Input, Modal, message } from 'antd';
import { authApi } from '../../services/auth';
import { parseApiError } from '../../services/http';
import type { IUserToken } from '../../types';

interface IFormValue {
  email: string;
  captchaCode: string;
}

interface IProps {
  open: boolean;
  bindTicket: string | null;
  onClose: () => void;
  onBindSuccess: (token: IUserToken) => void;
}

const WechatBindModal = ({ open, bindTicket, onClose, onBindSuccess }: IProps) => {
  const [messageApi, contextHolder] = message.useMessage();
  const [form] = Form.useForm<IFormValue>();

  const sendCaptchaMutation = useMutation({
    mutationFn: async (email: string) => authApi.sendEmailCaptcha({ email }),
    onSuccess: () => {
      messageApi.success('验证码已发送到邮箱。');
    },
    onError: (error) => {
      messageApi.error(parseApiError(error, '验证码发送失败，请稍后重试。'));
    },
  });

  const bindMutation = useMutation({
    mutationFn: async (values: IFormValue) => authApi.bindWechatByEmail({
      bindTicket: bindTicket ?? '',
      email: values.email,
      captchaCode: values.captchaCode,
    }),
    onSuccess: (token) => {
      messageApi.success('绑定成功，正在进入主界面。');
      onBindSuccess(token);
      form.resetFields();
    },
    onError: (error) => {
      messageApi.error(parseApiError(error, '绑定失败，请确认验证码后重试。'));
    },
  });

  return (
    <>
      {contextHolder}
      <Modal
        title="绑定邮箱后继续"
        open={open}
        onCancel={onClose}
        footer={null}
        destroyOnClose
      >
        <Alert
          showIcon
          type="info"
          message="检测到当前微信未关联账号，请填写邮箱并完成验证码校验。"
          style={{ marginBottom: 12 }}
        />
        <Form<IFormValue> form={form} layout="vertical" onFinish={(values) => bindMutation.mutate(values)}>
          <Form.Item
            name="email"
            label="邮箱"
            rules={[{ required: true, message: '请输入邮箱' }, { type: 'email', message: '邮箱格式不正确' }]}
          >
            <Input placeholder="请输入邮箱地址" />
          </Form.Item>
          <Form.Item
            name="captchaCode"
            label="邮箱验证码"
            rules={[{ required: true, message: '请输入验证码' }, { len: 6, message: '验证码长度应为 6 位' }]}
          >
            <Input placeholder="请输入 6 位验证码" maxLength={6} />
          </Form.Item>
          <Form.Item shouldUpdate noStyle>
            {({ getFieldValue }) => (
              <Button
                style={{ marginBottom: 12 }}
                onClick={() => sendCaptchaMutation.mutate(String(getFieldValue('email') ?? ''))}
                loading={sendCaptchaMutation.isPending}
              >
                发送邮箱验证码
              </Button>
            )}
          </Form.Item>
          <Button htmlType="submit" type="primary" block loading={bindMutation.isPending}>
            验证并进入
          </Button>
        </Form>
      </Modal>
    </>
  );
};

export default WechatBindModal;
