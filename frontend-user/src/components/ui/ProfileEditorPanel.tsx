import { useState } from 'react';
import { Avatar, Button, Form, Input, Space, Typography, Upload, message } from 'antd';
import { LoadingOutlined, UploadOutlined, UserOutlined } from '@ant-design/icons';
import type { IUserDetail } from '../../types';

export interface IProfileEditorValues {
  userId: number;
  email: string;
  phone: string;
  avatarUrl: string;
}

interface IProfileEditorPanelProps {
  profile: IUserDetail;
  loading: boolean;
  avatarUploading: boolean;
  onUploadAvatar: (file: unknown) => Promise<string>;
  onSubmit: (values: IProfileEditorValues) => void;
}

const ProfileEditorPanel = ({
  profile,
  loading,
  avatarUploading,
  onUploadAvatar,
  onSubmit,
}: IProfileEditorPanelProps) => {
  const [messageApi, contextHolder] = message.useMessage();
  const [form] = Form.useForm<IProfileEditorValues>();
  const [previewUrl, setPreviewUrl] = useState(profile.avatarUrl ?? '');

  return (
    <Space direction="vertical" size={16} style={{ width: '100%' }}>
      {contextHolder}
      <Space size={16} align="center">
        <Avatar size={64} src={previewUrl || undefined} icon={<UserOutlined />} />
        <Space direction="vertical" size={2}>
          <Typography.Title level={4} style={{ margin: 0 }}>{profile.username}</Typography.Title>
          <Typography.Text type="secondary">用户 ID: {profile.userId}</Typography.Text>
        </Space>
      </Space>

      <Form<IProfileEditorValues>
        form={form}
        layout="vertical"
        initialValues={{
          userId: profile.userId,
          email: profile.email ?? '',
          phone: profile.phone ?? '',
          avatarUrl: profile.avatarUrl ?? '',
        }}
        onFinish={onSubmit}
      >
        <Form.Item name="userId" hidden>
          <Input />
        </Form.Item>

        <Form.Item label="头像">
          <Space>
            <Upload
              accept="image/*"
              maxCount={1}
              showUploadList={false}
              beforeUpload={async (file) => {
                try {
                  const avatarUrl = await onUploadAvatar(file);
                  setPreviewUrl(avatarUrl);
                  form.setFieldValue('avatarUrl', avatarUrl);
                  messageApi.success('头像上传成功');
                } catch (error) {
                  const reason = error instanceof Error ? error.message : '头像上传失败';
                  messageApi.error(reason);
                }
                return false;
              }}
            >
              <Button icon={avatarUploading ? <LoadingOutlined /> : <UploadOutlined />} loading={avatarUploading}>
                上传头像
              </Button>
            </Upload>
            <Typography.Text type="secondary">支持 jpg/png/webp，大小不超过 2MB</Typography.Text>
          </Space>
        </Form.Item>

        <Form.Item name="avatarUrl" hidden>
          <Input />
        </Form.Item>

        <Form.Item name="email" label="邮箱" rules={[{ type: 'email', message: '邮箱格式不正确' }]}>
          <Input placeholder="请输入邮箱" />
        </Form.Item>
        <Form.Item name="phone" label="手机号">
          <Input placeholder="请输入手机号" />
        </Form.Item>
        <Button type="primary" htmlType="submit" loading={loading}>保存资料</Button>
      </Form>
    </Space>
  );
};

export default ProfileEditorPanel;
