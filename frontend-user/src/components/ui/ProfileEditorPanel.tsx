import { Avatar, Button, Form, Input, Space, Typography } from 'antd';
import { UserOutlined } from '@ant-design/icons';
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
  onSubmit: (values: IProfileEditorValues) => void;
}

const ProfileEditorPanel = ({ profile, loading, onSubmit }: IProfileEditorPanelProps) => (
  <Space direction="vertical" size={16} style={{ width: '100%' }}>
    <Space size={16} align="center">
      <Avatar size={64} src={profile.avatarUrl ?? undefined} icon={<UserOutlined />} />
      <Space direction="vertical" size={2}>
        <Typography.Title level={4} style={{ margin: 0 }}>{profile.username}</Typography.Title>
        <Typography.Text type="secondary">用户 ID: {profile.userId}</Typography.Text>
      </Space>
    </Space>

    <Form<IProfileEditorValues>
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
      <Form.Item name="email" label="邮箱" rules={[{ type: 'email', message: '邮箱格式不正确' }]}> 
        <Input placeholder="请输入邮箱" />
      </Form.Item>
      <Form.Item name="phone" label="手机号">
        <Input placeholder="请输入手机号" />
      </Form.Item>
      <Form.Item name="avatarUrl" label="头像链接">
        <Input placeholder="https://..." />
      </Form.Item>
      <Button type="primary" htmlType="submit" loading={loading}>保存资料</Button>
    </Form>
  </Space>
);

export default ProfileEditorPanel;
