import { useEffect, useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Avatar,
  Button,
  Card,
  Col,
  Descriptions,
  Empty,
  Form,
  Input,
  Progress,
  Row,
  Space,
  Table,
  Tag,
  Typography,
  Upload,
  message,
} from 'antd';
import { RedoOutlined, UploadOutlined, UserOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import type { UploadProps } from 'antd';
import ImgCrop from 'antd-img-crop';
import { useSelector } from 'react-redux';
import { apiGet, apiPost, apiPostForm, apiPut } from '../services/http';
import type { TRootState } from '../store';
import type { IAvatarUploadResult, IUserDetail, IUserTradeHistoryItem } from '../types/api';
import { paymentStatusColor, paymentStatusLabel } from '../utils/statusLabel';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim() ?? window.location.origin;
const AVATAR_HISTORY_LIMIT = 6;

const paymentColumns: ColumnsType<IUserTradeHistoryItem> = [
  { title: '支付ID', dataIndex: 'paymentId', key: 'paymentId', width: 120 },
  { title: '订单ID', dataIndex: 'orderId', key: 'orderId', width: 120 },
  { title: '支付方式', dataIndex: 'paymentType', key: 'paymentType', width: 140 },
  { title: '金额', dataIndex: 'amount', key: 'amount', width: 120 },
  {
    title: '状态',
    dataIndex: 'status',
    key: 'status',
    width: 120,
    render: (value: string) => <Tag color={paymentStatusColor(value)}>{paymentStatusLabel(value)}</Tag>,
  },
  { title: '时间', dataIndex: 'createTime', key: 'createTime' },
];

interface IChangePasswordForm {
  oldPassword: string;
  newPassword: string;
  confirmPassword: string;
}

interface IProfileForm {
  email: string;
  phone: string;
  avatarUrl: string;
}

const toAbsoluteAvatarUrl = (avatarUrl?: string | null): string | undefined => {
  if (!avatarUrl) {
    return undefined;
  }
  if (avatarUrl.startsWith('http://') || avatarUrl.startsWith('https://')) {
    return avatarUrl;
  }
  return `${API_BASE_URL}${avatarUrl.startsWith('/') ? '' : '/'}${avatarUrl}`;
};

const UserCenterPage = () => {
  const userId = useSelector((state: TRootState) => state.auth.userId);
  const queryClient = useQueryClient();
  const [passwordForm] = Form.useForm<IChangePasswordForm>();
  const [profileForm] = Form.useForm<IProfileForm>();
  const [uploadPercent, setUploadPercent] = useState<number>(0);
  const [uploading, setUploading] = useState<boolean>(false);
  const [lastFailedFile, setLastFailedFile] = useState<File | null>(null);
  const [avatarHistory, setAvatarHistory] = useState<string[]>([]);

  const detailQuery = useQuery({
    queryKey: ['user-detail', userId],
    enabled: userId !== null,
    queryFn: async (): Promise<IUserDetail> =>
      apiGet<IUserDetail>(`/api/users/${userId}/detail`, {
        params: { tradeLimit: 20 },
      }),
  });

  useEffect(() => {
    if (!detailQuery.data) {
      return;
    }
    profileForm.setFieldsValue({
      email: detailQuery.data.email ?? '',
      phone: detailQuery.data.phone ?? '',
      avatarUrl: detailQuery.data.avatarUrl ?? '',
    });
  }, [detailQuery.data, profileForm]);

  useEffect(() => {
    if (userId === null) {
      return;
    }
    const storageKey = `avatar_history_${userId}`;
    const raw = localStorage.getItem(storageKey);
    if (!raw) {
      setAvatarHistory([]);
      return;
    }
    try {
      const parsed = JSON.parse(raw) as string[];
      setAvatarHistory(Array.isArray(parsed) ? parsed : []);
    } catch {
      setAvatarHistory([]);
    }
  }, [userId]);

  const changePasswordMutation = useMutation({
    mutationFn: async (values: IChangePasswordForm): Promise<string> => {
      return apiPost<string>('/api/users/password/change', {
        userId,
        oldPassword: values.oldPassword,
        newPassword: values.newPassword,
      });
    },
    onSuccess: (msg) => {
      message.success(msg || '密码修改成功');
      passwordForm.resetFields();
    },
    onError: (error: unknown) => {
      const err = error as { response?: { data?: { message?: string } } };
      message.error(err.response?.data?.message ?? '密码修改失败，请检查输入');
    },
  });

  const updateProfileMutation = useMutation({
    mutationFn: async (values: IProfileForm): Promise<string> => {
      return apiPut<string>('/api/users/profile', {
        userId,
        email: values.email,
        phone: values.phone,
        avatarUrl: values.avatarUrl,
      });
    },
    onSuccess: (msg) => {
      message.success(msg || '资料更新成功');
      void queryClient.invalidateQueries({ queryKey: ['user-detail', userId] });
    },
    onError: (error: unknown) => {
      const err = error as { response?: { data?: { message?: string } } };
      message.error(err.response?.data?.message ?? '资料更新失败');
    },
  });

  const uploadAvatarFile = async (file: File): Promise<IAvatarUploadResult> => {
    setUploading(true);
    setUploadPercent(0);
    const formData = new FormData();
    formData.append('file', file);
    try {
      const result = await apiPostForm<IAvatarUploadResult>('/api/files/avatar/upload', formData, {
        onUploadProgress: (event) => {
          const total = event.total ?? file.size;
          if (total > 0) {
            const percent = Math.min(99, Math.round((event.loaded / total) * 100));
            setUploadPercent(percent);
          }
        },
      });
      setUploadPercent(100);
      setLastFailedFile(null);
      return result;
    } catch (error) {
      setLastFailedFile(file);
      throw error;
    } finally {
      setUploading(false);
    }
  };

  const uploadAvatarMutation = useMutation({
    mutationFn: uploadAvatarFile,
    onSuccess: (result) => {
      const current = profileForm.getFieldsValue();
      profileForm.setFieldValue('avatarUrl', result.avatarUrl);
      persistAvatarHistory(result.avatarUrl);
      updateProfileMutation.mutate({
        email: current.email,
        phone: current.phone,
        avatarUrl: result.avatarUrl,
      });
      message.success('头像上传成功，资料已自动保存');
    },
    onError: (error: unknown) => {
      const err = error as { response?: { data?: { message?: string } } };
      message.error(err.response?.data?.message ?? '头像上传失败，可点击重试');
    },
  });

  const retryUpload = (): void => {
    if (!lastFailedFile) {
      message.info('当前没有可重试的上传任务');
      return;
    }
    uploadAvatarMutation.mutate(lastFailedFile);
  };

  const persistAvatarHistory = (avatarUrl: string): void => {
    if (userId === null || !avatarUrl) {
      return;
    }
    const storageKey = `avatar_history_${userId}`;
    setAvatarHistory((prev) => {
      const deduped = [avatarUrl, ...prev.filter((item) => item !== avatarUrl)];
      const trimmed = deduped.slice(0, AVATAR_HISTORY_LIMIT);
      localStorage.setItem(storageKey, JSON.stringify(trimmed));
      return trimmed;
    });
  };

  const rollbackAvatar = (avatarUrl: string): void => {
    const current = profileForm.getFieldsValue();
    profileForm.setFieldValue('avatarUrl', avatarUrl);
    persistAvatarHistory(avatarUrl);
    updateProfileMutation.mutate({
      email: current.email,
      phone: current.phone,
      avatarUrl,
    });
  };

  const avatarUploadProps: UploadProps = {
    showUploadList: false,
    customRequest: ({ file, onSuccess, onError }) => {
      uploadAvatarMutation
        .mutateAsync(file as File)
        .then((result) => {
          onSuccess?.(result);
        })
        .catch((error) => {
          onError?.(error as Error);
        });
    },
    beforeUpload: (file) => {
      const isImage = file.type.startsWith('image/');
      if (!isImage) {
        message.error('仅支持图片文件');
        return Upload.LIST_IGNORE;
      }
      const under2mb = file.size / 1024 / 1024 < 2;
      if (!under2mb) {
        message.error('图片大小不能超过 2MB');
        return Upload.LIST_IGNORE;
      }
      return true;
    },
  };

  const tableData = useMemo(
    () => (detailQuery.data?.tradeHistory ?? []).map((item) => ({ ...item, key: item.paymentId })),
    [detailQuery.data?.tradeHistory],
  );

  const submitPasswordChange = (values: IChangePasswordForm): void => {
    if (userId === null) {
      message.error('未获取到用户信息，请重新登录');
      return;
    }
    changePasswordMutation.mutate(values);
  };

  const submitProfile = (values: IProfileForm): void => {
    if (userId === null) {
      message.error('未获取到用户信息，请重新登录');
      return;
    }
    updateProfileMutation.mutate(values);
  };

  if (userId === null) {
    return <Empty description="未获取到用户信息，请重新登录" />;
  }

  const avatarUrl = toAbsoluteAvatarUrl(profileForm.getFieldValue('avatarUrl') ?? detailQuery.data?.avatarUrl);
  const uploadBusy = uploading || uploadAvatarMutation.isPending;

  return (
    <Row gutter={[16, 16]}>
      <Col xs={24} xl={16}>
        <Card title="用户中心" loading={detailQuery.isLoading}>
          <Descriptions column={{ xs: 1, md: 2, xl: 2 }} bordered size="small">
            <Descriptions.Item label="头像">
              <Avatar size={56} src={avatarUrl} icon={<UserOutlined />} />
            </Descriptions.Item>
            <Descriptions.Item label="用户ID">{detailQuery.data?.userId ?? '-'}</Descriptions.Item>
            <Descriptions.Item label="用户名">{detailQuery.data?.username ?? '-'}</Descriptions.Item>
            <Descriptions.Item label="邮箱">{detailQuery.data?.email ?? '-'}</Descriptions.Item>
            <Descriptions.Item label="手机号">{detailQuery.data?.phone ?? '-'}</Descriptions.Item>
            <Descriptions.Item label="信用评分">{detailQuery.data?.creditScore ?? 0}</Descriptions.Item>
            <Descriptions.Item label="完成订单">{detailQuery.data?.completedOrderCount ?? 0}</Descriptions.Item>
            <Descriptions.Item label="申诉次数">{detailQuery.data?.appealCount ?? 0}</Descriptions.Item>
            <Descriptions.Item label="评价摘要">
              <Typography.Text>{detailQuery.data?.evaluationSummary ?? '暂无评价'}</Typography.Text>
            </Descriptions.Item>
          </Descriptions>
        </Card>
      </Col>
      <Col xs={24} xl={8}>
        <Card title="资料编辑">
          <Form<IProfileForm> form={profileForm} layout="vertical" onFinish={submitProfile}>
            <Form.Item
              name="email"
              label="邮箱"
              rules={[
                { required: true, message: '请输入邮箱' },
                { type: 'email', message: '邮箱格式不正确' },
              ]}
            >
              <Input placeholder="请输入邮箱" />
            </Form.Item>
            <Form.Item
              name="phone"
              label="手机号"
              rules={[{ required: true, message: '请输入手机号' }]}
            >
              <Input placeholder="请输入手机号" />
            </Form.Item>
            <Form.Item
              name="avatarUrl"
              label="头像URL"
              rules={[{ required: true, message: '请上传头像或填写头像URL' }]}
            >
              <Input placeholder="/api/files/avatar/xxxxx.png" />
            </Form.Item>
            <Space style={{ width: '100%' }} direction="vertical" size={12}>
              <ImgCrop rotationSlider quality={1} aspect={1}>
                <Upload {...avatarUploadProps}>
                  <Button icon={<UploadOutlined />} loading={uploadBusy} block>
                    上传头像（可裁剪）
                  </Button>
                </Upload>
              </ImgCrop>
              {uploadBusy && <Progress percent={uploadPercent} size="small" status="active" />}
              {!uploadBusy && lastFailedFile && (
                <Button icon={<RedoOutlined />} onClick={retryUpload} block>
                  重试上次失败上传
                </Button>
              )}
              <Button
                type="primary"
                htmlType="submit"
                loading={updateProfileMutation.isPending || uploadBusy}
                block
              >
                保存资料
              </Button>
            </Space>
          </Form>
          {avatarHistory.length > 0 && (
            <Space direction="vertical" style={{ width: '100%', marginTop: 16 }} size={8}>
              <Typography.Text type="secondary">最近头像（可回滚）</Typography.Text>
              <Space wrap>
                {avatarHistory.map((item) => (
                  <Button
                    key={item}
                    size="small"
                    onClick={() => rollbackAvatar(item)}
                    loading={updateProfileMutation.isPending}
                    icon={<Avatar size={20} src={toAbsoluteAvatarUrl(item)} icon={<UserOutlined />} />}
                  >
                    设为当前
                  </Button>
                ))}
              </Space>
            </Space>
          )}
        </Card>
      </Col>
      <Col xs={24} xl={8}>
        <Card title="修改密码">
          <Form<IChangePasswordForm> form={passwordForm} layout="vertical" onFinish={submitPasswordChange}>
            <Form.Item
              name="oldPassword"
              label="旧密码"
              rules={[{ required: true, message: '请输入旧密码' }]}
            >
              <Input.Password placeholder="请输入旧密码" />
            </Form.Item>
            <Form.Item
              name="newPassword"
              label="新密码"
              rules={[
                { required: true, message: '请输入新密码' },
                { min: 8, message: '新密码至少 8 位' },
              ]}
            >
              <Input.Password placeholder="请输入新密码" />
            </Form.Item>
            <Form.Item
              name="confirmPassword"
              label="确认新密码"
              dependencies={['newPassword']}
              rules={[
                { required: true, message: '请确认新密码' },
                ({ getFieldValue }) => ({
                  validator(_, value) {
                    if (!value || getFieldValue('newPassword') === value) {
                      return Promise.resolve();
                    }
                    return Promise.reject(new Error('两次输入的新密码不一致'));
                  },
                }),
              ]}
            >
              <Input.Password placeholder="请再次输入新密码" />
            </Form.Item>
            <Button type="primary" htmlType="submit" block loading={changePasswordMutation.isPending}>
              提交修改
            </Button>
          </Form>
        </Card>
      </Col>
      <Col span={24}>
        <Card title="最近交易记录" loading={detailQuery.isLoading}>
          <Table<IUserTradeHistoryItem>
            columns={paymentColumns}
            dataSource={tableData}
            pagination={{ pageSize: 5, showSizeChanger: false }}
            locale={{ emptyText: '暂无交易记录' }}
            scroll={{ x: 920 }}
          />
        </Card>
      </Col>
    </Row>
  );
};

export default UserCenterPage;
