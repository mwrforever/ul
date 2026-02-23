import {
  AppstoreOutlined,
  BellOutlined,
  CloseOutlined,
  FileTextOutlined,
  FundOutlined,
  LogoutOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  MessageOutlined,
  OrderedListOutlined,
  TagOutlined,
  TeamOutlined,
  ToTopOutlined,
  UserOutlined,
  WalletOutlined,
} from '@ant-design/icons';
import { Avatar, Button, Layout, Menu, Space, Typography, type MenuProps } from 'antd';
import { useQuery } from '@tanstack/react-query';
import { useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { apiGet, apiPost } from '../services/http';
import { clearAuth, type TRootState } from '../store';
import type { IUserDetail } from '../types/api';
import SystemAnnouncementModal from './SystemAnnouncementModal';

const { Header, Sider, Content } = Layout;

const VISITED_ROUTES_KEY = 'admin:visited-routes';
const LAST_ROUTE_KEY = 'admin:last-route';
const SIDER_COLLAPSED_KEY = 'admin:sider-collapsed';

type IMenuItem = {
  key: string;
  label: string;
  icon: ReactNode;
  permission?: string;
};

const allMenuItems: IMenuItem[] = [
  { key: '/stats', label: '数据看板', icon: <FundOutlined />, permission: 'DASHBOARD_VIEW' },
  { key: '/users', label: '用户管理', icon: <UserOutlined />, permission: 'USER_VIEW' },
  { key: '/tasks', label: '任务审核', icon: <ToTopOutlined />, permission: 'TASK_REVIEW' },
  { key: '/orders', label: '订单交易', icon: <OrderedListOutlined />, permission: 'ORDER_MANAGE' },
  { key: '/payments', label: '支付管理', icon: <WalletOutlined />, permission: 'ORDER_MANAGE' },
  { key: '/appeals', label: '申诉处理', icon: <FileTextOutlined />, permission: 'APPEAL_PROCESS' },
  { key: '/notifications', label: '通知中心', icon: <BellOutlined />, permission: 'NOTIFICATION_MANAGE' },
  { key: '/organization', label: '组织管理', icon: <TeamOutlined />, permission: 'ORG_MANAGE' },
  { key: '/chat', label: '客服会话', icon: <MessageOutlined />, permission: 'CHAT_MANAGE' },
];

const TRACKED_ROUTE_SET = new Set(allMenuItems.map((item) => item.key));

const readVisitedRoutes = (): string[] => {
  const raw = localStorage.getItem(VISITED_ROUTES_KEY);
  if (!raw) {
    return [];
  }
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed.filter((item): item is string => typeof item === 'string' && TRACKED_ROUTE_SET.has(item));
  } catch {
    return [];
  }
};

const appendVisitedRoute = (routes: string[], pathname: string): string[] => {
  const deduped = routes.filter((route) => route !== pathname);
  return [...deduped, pathname];
};

const removeVisitedRoute = (routes: string[], pathname: string): string[] => routes.filter((route) => route !== pathname);

const AppLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const userId = useSelector((state: TRootState) => state.auth.userId);
  const roles = useSelector((state: TRootState) => state.auth.roles);
  const permissions = useSelector((state: TRootState) => state.auth.permissions);
  const refreshToken = useSelector((state: TRootState) => state.auth.refreshToken);
  const [collapsed, setCollapsed] = useState<boolean>(() => localStorage.getItem(SIDER_COLLAPSED_KEY) === '1');
  const [visitedRoutes, setVisitedRoutes] = useState<string[]>(readVisitedRoutes);

  const userDetailQuery = useQuery({
    queryKey: ['header-user-detail', userId],
    enabled: typeof userId === 'number' && userId > 0,
    queryFn: async (): Promise<IUserDetail> => apiGet<IUserDetail>(`/api/admin/users/${userId}/detail`, { params: { tradeLimit: 1 } }),
  });

  const selectedKeys = useMemo(() => [location.pathname], [location.pathname]);

  const visibleMenuItems = useMemo(() => {
    if (!permissions.length) {
      return allMenuItems;
    }
    return allMenuItems.filter((item) => !item.permission || permissions.includes(item.permission));
  }, [permissions]);

  const menuItems = useMemo<MenuProps['items']>(
    () => visibleMenuItems.map((item) => ({ key: item.key, label: item.label, icon: item.icon })),
    [visibleMenuItems],
  );

  const currentPageLabel = useMemo(
    () => visibleMenuItems.find((item) => item.key === location.pathname)?.label ?? '管理后台',
    [location.pathname, visibleMenuItems],
  );

  const headerUserName = userDetailQuery.data?.username || '管理员';
  const headerAvatarUrl = userDetailQuery.data?.avatarUrl || undefined;
  const headerRoleText = roles.join(' / ') || '未分配角色';

  useEffect(() => {
    localStorage.setItem(SIDER_COLLAPSED_KEY, collapsed ? '1' : '0');
  }, [collapsed]);

  useEffect(() => {
    if (!TRACKED_ROUTE_SET.has(location.pathname)) {
      return;
    }
    localStorage.setItem(LAST_ROUTE_KEY, location.pathname);
    setVisitedRoutes((prev) => appendVisitedRoute(prev, location.pathname));
  }, [location.pathname]);

  useEffect(() => {
    localStorage.setItem(VISITED_ROUTES_KEY, JSON.stringify(visitedRoutes));
  }, [visitedRoutes]);

  const routeLabelMap = useMemo(() => {
    const map = new Map<string, string>();
    visibleMenuItems.forEach((item) => map.set(item.key, item.label));
    return map;
  }, [visibleMenuItems]);

  const visitedRouteTabs = useMemo(
    () =>
      visitedRoutes.map((path, index) => ({
        key: path,
        order: index + 1,
        label: routeLabelMap.get(path) ?? path,
      })),
    [routeLabelMap, visitedRoutes],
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

  const handleRemoveRouteTag = (path: string): void => {
    const nextRoutes = removeVisitedRoute(visitedRoutes, path);
    setVisitedRoutes(nextRoutes);
    if (location.pathname !== path) {
      return;
    }
    const fallbackPath = nextRoutes[nextRoutes.length - 1] ?? '/stats';
    localStorage.setItem(LAST_ROUTE_KEY, fallbackPath);
    navigate(fallbackPath, { replace: true });
  };

  return (
    <Layout className="admin-shell">
      <Sider
        width={250}
        theme="dark"
        breakpoint="lg"
        collapsedWidth={88}
        collapsible
        trigger={null}
        collapsed={collapsed}
        onCollapse={(value) => setCollapsed(value)}
      >
        <div className="brand">
          <div className="brand-badge"><AppstoreOutlined /></div>
          <div className={collapsed ? 'brand-meta collapsed' : 'brand-meta'}>
            <div className="brand-title">万象管理台</div>
            <div className="brand-subtitle">平台运营中心</div>
          </div>
        </div>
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
          <Space style={{ width: '100%', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <Space align="start">
              <Button
                type="text"
                className="sider-toggle-btn"
                icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
                onClick={() => setCollapsed((value) => !value)}
              />
              <Space direction="vertical" size={0}>
                <Typography.Text className="header-title">
                  {currentPageLabel}
                </Typography.Text>
                <Typography.Text className="header-subtitle">
                  平台运营与客服协同中心
                </Typography.Text>
              </Space>
            </Space>
            <Space align="center" size="middle">
              <div className="header-user">
                <Avatar size={38} src={headerAvatarUrl}>
                  {headerUserName.slice(0, 1).toUpperCase()}
                </Avatar>
                <div className="header-user-meta">
                  <Typography.Text className="header-user-name">{headerUserName}</Typography.Text>
                  <Typography.Text className="header-user-sub">用户编号: {userId ?? '--'} | {headerRoleText}</Typography.Text>
                </div>
              </div>
              <Button icon={<LogoutOutlined />} onClick={() => void logout()} className="logout-btn">
                退出登录
              </Button>
            </Space>
          </Space>

          <div className="route-tags-wrap" aria-label="历史访问路由标签">
            <div className="route-tags-icon"><TagOutlined /></div>
            <div className="route-tags-scroll">
              {visitedRouteTabs.map((tab) => (
                <div
                  key={tab.key}
                  className={tab.key === location.pathname ? 'route-tag route-tag-active' : 'route-tag'}
                >
                  <button
                    type="button"
                    className="route-tag-main"
                    onClick={() => navigate(tab.key)}
                  >
                    <span className="route-tag-order">{tab.order}</span>
                    <span className="route-tag-label">{tab.label}</span>
                  </button>
                  <button
                    type="button"
                    className="route-tag-close"
                    aria-label={`删除${tab.label}标签`}
                    onClick={(event) => {
                      event.stopPropagation();
                      handleRemoveRouteTag(tab.key);
                    }}
                  >
                    <CloseOutlined />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </Header>

        <Content className="content-shell">
          <div className="content-card">
            <Outlet />
          </div>
        </Content>
      </Layout>
      <SystemAnnouncementModal userId={userId} />
    </Layout>
  );
};

export default AppLayout;
