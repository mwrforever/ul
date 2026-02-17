import {
  BellOutlined,
  FileTextOutlined,
  FundOutlined,
  LockOutlined,
  LogoutOutlined,
  MessageOutlined,
  OrderedListOutlined,
  TeamOutlined,
  ToTopOutlined,
  UserOutlined,
  WalletOutlined,
} from '@ant-design/icons';
import { Button, Layout, Menu, Space, Typography, type MenuProps } from 'antd';
import { useMemo } from 'react';
import type { ReactNode } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { apiPost } from '../services/http';
import { clearAuth, type TRootState } from '../store';

const { Header, Sider, Content } = Layout;

type IMenuItem = {
  key: string;
  label: string;
  icon: ReactNode;
  permission?: string;
};

const allMenuItems: IMenuItem[] = [
  { key: '/stats', label: 'Dashboard', icon: <FundOutlined />, permission: 'DASHBOARD_VIEW' },
  { key: '/users', label: 'Users', icon: <UserOutlined />, permission: 'USER_VIEW' },
  { key: '/tasks', label: 'Task Review', icon: <ToTopOutlined />, permission: 'TASK_REVIEW' },
  { key: '/orders', label: 'Order Management', icon: <OrderedListOutlined />, permission: 'ORDER_MANAGE' },
  { key: '/payments', label: 'Payments', icon: <WalletOutlined />, permission: 'ORDER_MANAGE' },
  { key: '/appeals', label: 'Appeals', icon: <FileTextOutlined />, permission: 'APPEAL_PROCESS' },
  { key: '/notifications', label: 'Notifications', icon: <BellOutlined />, permission: 'NOTIFICATION_MANAGE' },
  { key: '/organization', label: 'Organization', icon: <TeamOutlined />, permission: 'ORG_MANAGE' },
  { key: '/files', label: 'Files', icon: <FileTextOutlined />, permission: 'FILE_MANAGE' },
  { key: '/captchas', label: 'Captcha', icon: <LockOutlined />, permission: 'CAPTCHA_MANAGE' },
  { key: '/chat', label: 'Chat', icon: <MessageOutlined />, permission: 'CHAT_MANAGE' },
];

const AppLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const userId = useSelector((state: TRootState) => state.auth.userId);
  const refreshToken = useSelector((state: TRootState) => state.auth.refreshToken);
  const roles = useSelector((state: TRootState) => state.auth.roles);
  const permissions = useSelector((state: TRootState) => state.auth.permissions);

  const selectedKeys = useMemo(() => [location.pathname], [location.pathname]);
  const menuItems = useMemo<MenuProps['items']>(
    () => allMenuItems
      .filter((item) => roles.includes('SUPER_ADMIN') || !item.permission || permissions.includes(item.permission))
      .map((item) => ({ key: item.key, label: item.label, icon: item.icon })),
    [permissions, roles],
  );

  const logout = async (): Promise<void> => {
    if (refreshToken) {
      try {
        await apiPost<string>('/api/auth/logout', { refreshToken });
      } catch {
        // Ignore logout API errors and continue local cleanup.
      }
    }
    dispatch(clearAuth());
    navigate('/login', { replace: true });
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider width={232} theme="dark" breakpoint="lg" collapsedWidth={80}>
        <div className="brand">Universe Life Admin</div>
        <Menu
          mode="inline"
          selectedKeys={selectedKeys}
          items={menuItems}
          theme="dark"
          onClick={({ key }) => navigate(String(key))}
          style={{ borderInlineEnd: 0 }}
        />
      </Sider>
      <Layout>
        <Header className="header">
          <Space style={{ width: '100%', justifyContent: 'space-between' }}>
            <Typography.Text style={{ color: '#dce2ff' }}>
              Admin Console
            </Typography.Text>
            <Space>
              <Typography.Text style={{ color: '#dce2ff' }}>
                UserID: {userId ?? '--'}
              </Typography.Text>
              <Button icon={<LogoutOutlined />} onClick={() => void logout()}>
                Logout
              </Button>
            </Space>
          </Space>
        </Header>
        <Content className="content-shell">
          <div className="content-card">
            <Outlet />
          </div>
        </Content>
      </Layout>
    </Layout>
  );
};

export default AppLayout;
