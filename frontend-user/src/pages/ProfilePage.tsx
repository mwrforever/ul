import { useEffect, useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Alert, Avatar, Button, Card, Col, Empty, Form, Input, Modal, Row, Space, Tag, Typography, message } from 'antd';
import {
  FileTextOutlined,
  MessageOutlined,
  OrderedListOutlined,
  SettingOutlined,
  ShopOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { useNavigate, useSearchParams } from 'react-router-dom';
import ProfileEditorPanel, { type IProfileEditorValues } from '../components/ui/ProfileEditorPanel';
import BillPanel, { type BillMode } from '../components/ui/BillPanel';
import WalletActionPanel, { type IRechargeValues, type IWithdrawValues } from '../components/ui/WalletActionPanel';
import PaymentPinInput from '../components/ui/PaymentPinInput';
import { apiGet, apiPost, apiPut, parseApiError } from '../services/http';
import type { IAvatarUploadResult, IPaymentCheckoutResult, IUserDetail } from '../types';
import { formatYuan, yuanToFenString } from '../utils/money';

type ProfileTab = 'home' | 'bill' | 'pay-settings';
type PaySettingStep = 'password' | 'captcha';

const toBalance = (value?: string): string => (value ? formatYuan(value) : '--');

const ProfilePage = () => {
  const [messageApi, contextHolder] = message.useMessage();
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [payPasswordModalOpen, setPayPasswordModalOpen] = useState(false);
  const [paySettingStep, setPaySettingStep] = useState<PaySettingStep>('password');
  const [pendingPayPassword, setPendingPayPassword] = useState('');
  const [captchaCooldown, setCaptchaCooldown] = useState(0);
  const [payPasswordForm] = Form.useForm<{ payPassword: string; confirmPayPassword: string }>();
  const [payCaptchaForm] = Form.useForm<{ captchaCode: string }>();

  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const tabRaw = searchParams.get('tab');
  const activeTab: ProfileTab = tabRaw === 'bill' ? 'bill' : tabRaw === 'pay-settings' ? 'pay-settings' : 'home';
  const activeBillMode: BillMode = searchParams.get('billTab') === 'overview' ? 'overview' : 'records';

  const detailQuery = useQuery({
    queryKey: ['app-profile'],
    queryFn: async () => apiGet<IUserDetail>('/api/app/profile', { params: { tradeLimit: 10 } }),
    staleTime: 60_000,
  });

  useEffect(() => {
    if (captchaCooldown <= 0) {
      return;
    }
    const timer = window.setTimeout(() => {
      setCaptchaCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [captchaCooldown]);

  const updateMutation = useMutation({
    mutationFn: async (values: IProfileEditorValues) => apiPut<string>('/api/app/profile', values),
    onSuccess: async () => {
      messageApi.success('个人资料已更新');
      setProfileModalOpen(false);
      await queryClient.invalidateQueries({ queryKey: ['app-profile'] });
    },
    onError: (error) => {
      messageApi.error(parseApiError(error, '更新失败，请稍后重试。'));
    },
  });

  const uploadAvatarMutation = useMutation({
    mutationFn: async (file: unknown) => {
      if (!(file instanceof window.File)) {
        throw new Error('无效的头像文件');
      }
      const formData = new window.FormData();
      formData.append('file', file);
      return apiPost<IAvatarUploadResult>('/api/files/avatar/upload', formData);
    },
    onError: (error) => {
      messageApi.error(parseApiError(error, '头像上传失败，请稍后重试。'));
    },
  });

  const rechargeMutation = useMutation({
    mutationFn: async (values: IRechargeValues) =>
      apiPost<IPaymentCheckoutResult>('/api/app/payments/wallet/recharge', {
        paymentType: values.paymentType,
        amountFen: yuanToFenString(values.amount),
      }),
    onSuccess: async (result) => {
      messageApi.success(`充值单已创建：#${result.paymentId}`);
      await queryClient.invalidateQueries({ queryKey: ['app-payments'] });
      await queryClient.invalidateQueries({ queryKey: ['app-payment-flows'] });
    },
    onError: (error) => {
      messageApi.error(parseApiError(error, '充值失败，请稍后重试。'));
    },
  });

  const withdrawMutation = useMutation({
    mutationFn: async (values: IWithdrawValues) =>
      apiPost<number>('/api/app/payments/wallet/withdraw', {
        accountNo: values.accountNo,
        amountFen: yuanToFenString(values.amount),
      }),
    onSuccess: async (withdrawId) => {
      messageApi.success(`提现申请已提交：#${withdrawId}`);
      await queryClient.invalidateQueries({ queryKey: ['app-payments'] });
      await queryClient.invalidateQueries({ queryKey: ['app-payment-flows'] });
    },
    onError: (error) => {
      messageApi.error(parseApiError(error, '提现失败，请稍后重试。'));
    },
  });

  const sendPayCaptchaMutation = useMutation({
    mutationFn: async () => apiPost<string>('/api/app/profile/pay-password/captcha/send'),
    onSuccess: () => {
      messageApi.success('验证码已发送至绑定邮箱');
      setCaptchaCooldown(60);
    },
    onError: (error) => {
      messageApi.error(parseApiError(error, '验证码发送失败，请稍后重试。'));
    },
  });

  const savePayPasswordMutation = useMutation({
    mutationFn: async (values: { payPassword: string; captchaCode: string }) =>
      apiPost<string>('/api/app/profile/pay-password', values),
    onSuccess: async () => {
      messageApi.success('支付密码设置成功');
      closePayPasswordModal();
      await queryClient.invalidateQueries({ queryKey: ['app-profile'] });
    },
    onError: (error) => {
      messageApi.error(parseApiError(error, '支付密码设置失败，请稍后重试。'));
    },
  });

  const profile = detailQuery.data;

  const closePayPasswordModal = () => {
    setPayPasswordModalOpen(false);
    setPaySettingStep('password');
    setPendingPayPassword('');
    payPasswordForm.resetFields();
    payCaptchaForm.resetFields();
  };

  const openPayPasswordModal = () => {
    setPaySettingStep('password');
    setPendingPayPassword('');
    payPasswordForm.resetFields();
    payCaptchaForm.resetFields();
    setPayPasswordModalOpen(true);
  };

  const quickEntries = useMemo(
    () => [
      { key: 'orders', title: '我的订单', icon: <OrderedListOutlined />, onClick: () => navigate('/orders') },
      { key: 'tasks', title: '任务商城', icon: <ShopOutlined />, onClick: () => navigate('/tasks') },
      { key: 'messages', title: '联系商家', icon: <MessageOutlined />, onClick: () => navigate('/messages') },
      { key: 'pay-settings', title: '支付设置', icon: <SettingOutlined />, onClick: () => setSearchParams({ tab: 'pay-settings' }) },
      { key: 'bill', title: '账单', icon: <FileTextOutlined />, onClick: () => setSearchParams({ tab: 'bill', billTab: 'records' }) },
    ],
    [navigate, setSearchParams],
  );

  return (
    <>
      {contextHolder}
      <Space direction="vertical" size={16} style={{ display: 'flex' }}>
        {detailQuery.isError ? <Alert showIcon type="error" message="个人信息加载失败" /> : null}
        {!detailQuery.isError && !profile && !detailQuery.isLoading ? <Empty description="暂无用户信息" /> : null}

        {!detailQuery.isError && profile && activeTab === 'home' ? (
          <>
            <Card className="mytb-hero-card card-appear" loading={detailQuery.isLoading}>
              <div className="mytb-hero">
                <Space size={14} align="center">
                  <Avatar size={72} src={profile.avatarUrl ?? undefined} icon={<UserOutlined />} className="mytb-avatar" />
                  <Space direction="vertical" size={2}>
                    <Typography.Title level={4} style={{ margin: 0 }}>
                      {profile.username}
                    </Typography.Title>
                    <Typography.Text>用户 ID: {profile.userId}</Typography.Text>
                    <Tag color="gold">信用分 {profile.creditScore}</Tag>
                    <Tag color={profile.hasPayPassword ? 'green' : 'orange'}>
                      {profile.hasPayPassword ? '已设置支付密码' : '未设置支付密码'}
                    </Tag>
                  </Space>
                </Space>
                <Space>
                  <Button type="primary" onClick={() => setProfileModalOpen(true)}>
                    资料设置
                  </Button>
                </Space>
              </div>
            </Card>

            <Card className="mytb-wallet-card card-appear delay-1">
              <Row gutter={[12, 12]} align="middle">
                <Col xs={24} md={10}>
                  <Space direction="vertical" size={2}>
                    <Typography.Text type="secondary">钱包余额</Typography.Text>
                    <Typography.Title level={2} style={{ margin: 0 }}>
                      {toBalance(profile.balanceAmount)}
                    </Typography.Title>
                    <Typography.Text type="secondary">余额用于订单支付，订单状态请在订单模块查看。</Typography.Text>
                  </Space>
                </Col>
                <Col xs={24} md={14}>
                  <WalletActionPanel
                    recharging={rechargeMutation.isPending}
                    withdrawing={withdrawMutation.isPending}
                    onRecharge={(values) => rechargeMutation.mutate(values)}
                    onWithdraw={(values) => withdrawMutation.mutate(values)}
                  />
                </Col>
              </Row>
            </Card>

            <Card className="mytb-entry-card card-appear delay-2" title="常用服务">
              <div className="mytb-entry-grid">
                {quickEntries.map((item) => (
                  <button key={item.key} type="button" className="mytb-entry-item" onClick={item.onClick}>
                    <span className="mytb-entry-icon">{item.icon}</span>
                    <span>{item.title}</span>
                  </button>
                ))}
              </div>
            </Card>
          </>
        ) : null}

        {activeTab === 'bill' ? (
          <Card className="card-appear">
            <BillPanel
              mode={activeBillMode}
              onBack={() => navigate(-1)}
              onOpenOverview={() => setSearchParams({ tab: 'bill', billTab: 'overview' })}
            />
          </Card>
        ) : null}

        {!detailQuery.isError && profile && activeTab === 'pay-settings' ? (
          <Card title="支付设置" className="card-appear">
            <div className="pay-settings-layout">
              <div className="pay-settings-meta">
                <div className="pay-settings-meta-item">
                  <Typography.Text type="secondary">绑定邮箱</Typography.Text>
                  <Typography.Title level={5} style={{ margin: '6px 0 0' }}>{profile.email || '-'}</Typography.Title>
                </div>
                <div className="pay-settings-meta-item">
                  <Typography.Text type="secondary">支付密码状态</Typography.Text>
                  <div style={{ marginTop: 8 }}>
                    <Tag color={profile.hasPayPassword ? 'green' : 'orange'}>
                      {profile.hasPayPassword ? '已设置' : '未设置'}
                    </Tag>
                  </div>
                </div>
              </div>

              {!profile.email ? (
                <Alert
                  type="warning"
                  showIcon
                  message="未绑定邮箱，暂时无法设置支付密码。"
                  description="请先到资料设置中绑定邮箱。"
                  action={<Button size="small" onClick={() => setProfileModalOpen(true)}>去绑定邮箱</Button>}
                />
              ) : (
                <Card size="small" title="支付密码">
                  <Space direction="vertical" size={12} style={{ width: '100%' }}>
                    <Typography.Text type="secondary">
                      支付密码为 6 位数字，用于余额支付和关键操作校验。设置时会进行邮箱验证码验证。
                    </Typography.Text>
                    <Space style={{ width: '100%', justifyContent: 'space-between' }}>
                      <Tag color={profile.hasPayPassword ? 'green' : 'orange'}>
                        {profile.hasPayPassword ? '已设置' : '未设置'}
                      </Tag>
                      <Button type="primary" onClick={openPayPasswordModal}>
                        {profile.hasPayPassword ? '修改支付密码' : '设置支付密码'}
                      </Button>
                    </Space>
                  </Space>
                </Card>
              )}
            </div>
          </Card>
        ) : null}
      </Space>

      {profile ? (
        <Modal
          title="资料设置"
          open={profileModalOpen}
          onCancel={() => setProfileModalOpen(false)}
          footer={null}
          destroyOnHidden
          width={640}
        >
          <ProfileEditorPanel
            profile={profile}
            loading={updateMutation.isPending}
            avatarUploading={uploadAvatarMutation.isPending}
            onUploadAvatar={async (file) => {
              const result = await uploadAvatarMutation.mutateAsync(file);
              return result.avatarUrl;
            }}
            onSubmit={(values) => updateMutation.mutate(values)}
          />
        </Modal>
      ) : null}

      {profile ? (
        <Modal
          title={paySettingStep === 'password' ? '设置支付密码' : '邮箱验证码确认'}
          open={payPasswordModalOpen}
          onCancel={closePayPasswordModal}
          footer={null}
          destroyOnHidden
          width={460}
        >
          {paySettingStep === 'password' ? (
            <Form
              form={payPasswordForm}
              layout="vertical"
              onFinish={(values: { payPassword: string; confirmPayPassword: string }) => {
                setPendingPayPassword(values.payPassword);
                sendPayCaptchaMutation.mutate(undefined, {
                  onSuccess: () => setPaySettingStep('captcha'),
                });
              }}
            >
              <Form.Item
                name="payPassword"
                label="支付密码"
                rules={[
                  { required: true, message: '请输入 6 位支付密码' },
                  { pattern: /^\d{6}$/, message: '支付密码必须是 6 位数字' },
                ]}
              >
                <PaymentPinInput autoFocus />
              </Form.Item>
              <Form.Item
                name="confirmPayPassword"
                label="确认支付密码"
                dependencies={['payPassword']}
                rules={[
                  { required: true, message: '请再次输入支付密码' },
                  ({ getFieldValue }) => ({
                    validator(_, value) {
                      if (!value || value === getFieldValue('payPassword')) {
                        return Promise.resolve();
                      }
                      return Promise.reject(new Error('两次输入的支付密码不一致'));
                    },
                  }),
                ]}
              >
                <PaymentPinInput />
              </Form.Item>
              <Space style={{ width: '100%', justifyContent: 'flex-end' }}>
                <Button onClick={closePayPasswordModal}>取消</Button>
                <Button type="primary" htmlType="submit" loading={sendPayCaptchaMutation.isPending}>
                  下一步：邮箱验证
                </Button>
              </Space>
            </Form>
          ) : (
            <Form
              form={payCaptchaForm}
              layout="vertical"
              onFinish={(values: { captchaCode: string }) => {
                savePayPasswordMutation.mutate({
                  payPassword: pendingPayPassword,
                  captchaCode: values.captchaCode,
                });
              }}
            >
              <Alert
                type="info"
                showIcon
                style={{ marginBottom: 12 }}
                message={`验证码已发送到：${profile.email}`}
              />
              <Form.Item
                name="captchaCode"
                label="邮箱验证码"
                rules={[
                  { required: true, message: '请输入验证码' },
                  { len: 6, message: '验证码应为 6 位数字' },
                ]}
              >
                <Input maxLength={6} placeholder="请输入 6 位邮箱验证码" />
              </Form.Item>
              <Space style={{ width: '100%', justifyContent: 'space-between' }}>
                <Button onClick={() => setPaySettingStep('password')}>上一步</Button>
                <Space>
                  <Button
                    onClick={() => sendPayCaptchaMutation.mutate()}
                    loading={sendPayCaptchaMutation.isPending}
                    disabled={captchaCooldown > 0}
                  >
                    {captchaCooldown > 0 ? `${captchaCooldown}s 后重发` : '重发验证码'}
                  </Button>
                  <Button type="primary" htmlType="submit" loading={savePayPasswordMutation.isPending}>
                    确认提交
                  </Button>
                </Space>
              </Space>
            </Form>
          )}
        </Modal>
      ) : null}
    </>
  );
};

export default ProfilePage;
