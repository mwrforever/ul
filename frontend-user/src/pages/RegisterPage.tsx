import { useMutation } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { Button, Card, Form, Input, Typography, message } from 'antd';
import { Link, useNavigate } from 'react-router-dom';
import { authApi } from '../services/auth';
import { parseApiError } from '../services/http';
import ThirdPartyLogin from '../components/auth/ThirdPartyLogin';

interface IRegisterForm {
  username: string;
  password: string;
  confirmPassword: string;
  email: string;
  captchaCode: string;
}

type RegisterStep = 'account' | 'verify' | 'success';

const emailPattern = /^\S+@\S+\.\S+$/;

const RegisterPage = () => {
  const navigate = useNavigate();
  const [messageApi, contextHolder] = message.useMessage();
  const [form] = Form.useForm<IRegisterForm>();
  const [step, setStep] = useState<RegisterStep>('account');
  const [captchaCooldown, setCaptchaCooldown] = useState(0);
  const emailValue = Form.useWatch('email', form);

  const canSendCaptcha = typeof emailValue === 'string' && emailPattern.test(emailValue);

  const registerMutation = useMutation({
    mutationFn: authApi.registerByEmail,
    onSuccess: () => {
      setStep('success');
      messageApi.success('注册成功');
    },
    onError: (error) => {
      messageApi.error(parseApiError(error, '注册失败，请确认信息后重试。'));
    },
  });

  const sendCaptchaMutation = useMutation({
    mutationFn: authApi.sendEmailCaptcha,
    onSuccess: () => {
      messageApi.success('验证码已发送到邮箱。');
      setCaptchaCooldown(60);
    },
    onError: (error) => {
      messageApi.error(parseApiError(error, '验证码发送失败，请稍后重试。'));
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

  useEffect(() => {
    if (captchaCooldown <= 0) {
      return undefined;
    }
    const timer = window.setInterval(() => {
      setCaptchaCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [captchaCooldown]);

  const goToVerifyStep = async () => {
    try {
      await form.validateFields(['username', 'password', 'confirmPassword']);
      setStep('verify');
    } catch {
      // validation errors are shown by form items
    }
  };

  const submitRegister = async () => {
    try {
      const values = await form.validateFields(['username', 'password', 'email', 'captchaCode']);
      registerMutation.mutate({
        username: values.username,
        password: values.password,
        email: values.email,
        captchaCode: values.captchaCode,
      });
    } catch {
      // validation errors are shown by form items
    }
  };

  return (
    <div className="auth-page auth-page-register">
      {contextHolder}
      <div className="auth-hero">
        <section className="auth-side">
          <Typography.Text className="auth-side-kicker">SIGN UP</Typography.Text>
          <Typography.Title level={2} className="auth-side-title">创建你的万象生活账号</Typography.Title>
          <Typography.Paragraph className="auth-side-desc">
            先完善账号信息，再完成邮箱验证码验证即可注册成功。
          </Typography.Paragraph>
        </section>

        <Card className="auth-card" bordered={false}>
          <div className="auth-card-top">
            <Typography.Title level={3} className="auth-title">注册</Typography.Title>
            <Typography.Paragraph className="auth-subtitle">
              {step === 'account' && '第一步：填写用户名与密码'}
              {step === 'verify' && '第二步：完成邮箱验证码验证'}
              {step === 'success' && '注册流程完成'}
            </Typography.Paragraph>
          </div>

          {step !== 'success' && (
            <Form<IRegisterForm> form={form} layout="vertical" className="auth-form">
              {step === 'account' && (
                <div className="auth-form-section">
                  <Typography.Text className="auth-section-title">账号信息</Typography.Text>
                  <Form.Item
                    name="username"
                    label="用户名"
                    rules={[
                      { required: true, message: '请输入用户名' },
                      { min: 3, message: '用户名至少 3 位' },
                      { max: 32, message: '用户名最多 32 位' },
                    ]}
                  >
                    <Input size="large" placeholder="请输入用户名" />
                  </Form.Item>
                  <Form.Item
                    name="password"
                    label="密码"
                    rules={[{ required: true, message: '请输入密码' }, { min: 8, message: '密码至少 8 位' }]}
                  >
                    <Input.Password size="large" placeholder="至少 8 位密码" />
                  </Form.Item>
                  <Form.Item
                    name="confirmPassword"
                    label="确认密码"
                    dependencies={['password']}
                    rules={[
                      { required: true, message: '请再次输入密码' },
                      ({ getFieldValue }) => ({
                        validator(_, value) {
                          if (!value || getFieldValue('password') === value) {
                            return Promise.resolve();
                          }
                          return Promise.reject(new Error('两次输入的密码不一致'));
                        },
                      }),
                    ]}
                  >
                    <Input.Password size="large" placeholder="请再次输入密码" />
                  </Form.Item>

                  <Button type="primary" size="large" block onClick={goToVerifyStep}>
                    下一步：邮箱验证
                  </Button>
                </div>
              )}

              {step === 'verify' && (
                <>
                  <div className="auth-form-section">
                    <Typography.Text className="auth-section-title">邮箱验证</Typography.Text>
                    <Form.Item
                      name="email"
                      label="邮箱"
                      rules={[{ required: true, message: '请输入邮箱' }, { type: 'email', message: '邮箱格式不正确' }]}
                    >
                      <div className="email-captcha-combo">
                        <Input size="large" placeholder="请输入邮箱地址" />
                        <Button
                          className="captcha-send-btn email-captcha-send-btn"
                          onClick={() => sendCaptchaMutation.mutate({ email: String(emailValue ?? ''), scene: 'REGISTER' })}
                          loading={sendCaptchaMutation.isPending}
                          disabled={!canSendCaptcha || captchaCooldown > 0}
                          htmlType="button"
                        >
                          {captchaCooldown > 0 ? `${captchaCooldown}s 后重试` : '发送验证码'}
                        </Button>
                      </div>
                    </Form.Item>
                    <Typography.Text type="secondary" className="captcha-tip">
                      验证码有效期 5 分钟。
                    </Typography.Text>
                  </div>

                  <div className="auth-form-section auth-form-section-code">
                    <Typography.Text className="auth-section-title">验证码</Typography.Text>
                    <Form.Item
                      name="captchaCode"
                      rules={[{ required: true, message: '请输入验证码' }, { len: 6, message: '验证码长度应为 6 位' }]}
                    >
                      <Input size="large" maxLength={6} placeholder="请输入 6 位验证码" />
                    </Form.Item>
                  </div>

                  <Button
                    htmlType="button"
                    type="primary"
                    size="large"
                    block
                    className="auth-submit-btn"
                    loading={registerMutation.isPending}
                    onClick={submitRegister}
                  >
                    完成注册
                  </Button>
                  <Button htmlType="button" size="large" block onClick={() => setStep('account')}>
                    返回上一步
                  </Button>
                </>
              )}
            </Form>
          )}

          {step === 'success' && (
            <div className="auth-form-section">
              <Typography.Title level={4} className="auth-title">注册成功</Typography.Title>
              <Typography.Paragraph className="auth-subtitle">
                账号已创建完成，请使用用户名和密码登录。
              </Typography.Paragraph>
              <Button type="primary" size="large" block onClick={() => navigate('/login')}>
                去登录
              </Button>
            </div>
          )}

          <ThirdPartyLogin
            onWechatLogin={() => oauthUrlMutation.mutate(`${window.location.origin}/wechat/callback`)}
            loading={oauthUrlMutation.isPending}
          />

          <div className="auth-footer-links">
            <Typography.Text type="secondary">已有账号？<Link to="/login">去登录</Link></Typography.Text>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default RegisterPage;
