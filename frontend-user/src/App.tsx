import { lazy, Suspense, useCallback, useMemo, useState } from 'react';
import { BrowserRouter, Navigate, Outlet, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { Button, Drawer, Grid, Layout, Menu, Space, Spin, Typography } from 'antd';
import {
  AppstoreOutlined,
  HomeOutlined,
  LogoutOutlined,
  MenuOutlined,
  MessageOutlined,
  OrderedListOutlined,
  ShopOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { useDispatch } from 'react-redux';
import type { ReactElement } from 'react';
import RouteTransition from './components/ui/RouteTransition';
import AnnouncementPopup from './components/ui/AnnouncementPopup';
import { clearAuth } from './store';

const LoginPage = lazy(() => import('./pages/LoginPage'));
const RegisterPage = lazy(() => import('./pages/RegisterPage'));
const ResetPasswordPage = lazy(() => import('./pages/ResetPasswordPage'));
const WechatCallbackPage = lazy(() => import('./pages/WechatCallbackPage'));
const HomePage = lazy(() => import('./pages/HomePage'));
const TasksPage = lazy(() => import('./pages/TasksPage'));
const TaskDetailPage = lazy(() => import('./pages/TaskDetailPage'));
const OrdersPage = lazy(() => import('./pages/OrdersPage'));
const DemandListPage = lazy(() => import('./pages/orders/DemandListPage'));
const DemandDetailPage = lazy(() => import('./pages/orders/DemandDetailPage'));
const TakingOrdersPage = lazy(() => import('./pages/orders/TakingOrdersPage'));
const TakingOrderBillPage = lazy(() => import('./pages/orders/TakingOrderBillPage'));
const CheckoutPage = lazy(() => import('./pages/CheckoutPage'));
const MessagesPage = lazy(() => import('./pages/MessagesPage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));

const navigationItems = [
  { key: '/', icon: <HomeOutlined />, label: '首页' },
  { key: '/tasks', icon: <ShopOutlined />, label: '商城' },
  { key: '/orders', icon: <OrderedListOutlined />, label: '订单' },
  { key: '/messages', icon: <MessageOutlined />, label: '消息' },
  { key: '/profile', icon: <UserOutlined />, label: '我的' },
];

const pageTitleMap: Record<string, string> = {
  '/': '今日精选',
  '/tasks': '任务商城',
  '/orders': '我的订单',
  '/messages': '消息中心',
  '/profile': '个人主页',
};

const PrivateRoute = ({ children }: { children: ReactElement }) => {
  const token = localStorage.getItem('accessToken');
  return token ? children : <Navigate to="/login" replace />;
};

const Shell = () => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const screens = Grid.useBreakpoint();
  const isMobile = !screens.lg;

  const selectedKey = useMemo(() => {
    if (location.pathname.startsWith('/orders')) {
      return '/orders';
    }
    if (location.pathname.startsWith('/tasks/')) {
      return '/tasks';
    }
    if (location.pathname.startsWith('/checkout/')) {
      return '/orders';
    }
    if (location.pathname.startsWith('/payments')) {
      return '/profile';
    }
    return location.pathname;
  }, [location.pathname]);

  const profilePathItems = useMemo(() => {
    if (selectedKey !== '/profile') {
      return [];
    }
    const params = new window.URLSearchParams(location.search);
    const tab = params.get('tab') === 'bill' ? 'bill' : params.get('tab') === 'pay-settings' ? 'pay-settings' : 'home';
    const billTab = params.get('billTab') === 'overview' ? 'overview' : 'records';
    const items: Array<{ key: string; label: string; to: string }> = [
      { key: 'home', label: '个人主页', to: '/profile?tab=home' },
    ];
    if (tab === 'pay-settings') {
      items.push({ key: 'pay-settings', label: '支付设置', to: '/profile?tab=pay-settings' });
    }
    if (tab === 'bill') {
      items.push({ key: 'bill', label: '账单', to: '/profile?tab=bill&billTab=records' });
      if (billTab === 'overview') {
        items.push({ key: 'overview', label: '流水统计', to: '/profile?tab=bill&billTab=overview' });
      }
    }
    return items;
  }, [location.search, selectedKey]);

  const orderPathItems = useMemo(() => {
    if (selectedKey !== '/orders') {
      return [];
    }
    const path = location.pathname;
    const items: Array<{ key: string; label: string; to: string }> = [
      { key: 'root', label: '交易中心', to: '/orders' },
    ];
    if (path.startsWith('/orders/taking')) {
      items.push({ key: 'taking', label: '我的接单', to: '/orders/taking' });
      const match = path.match(/^\/orders\/taking\/(\d+)/);
      if (match) {
        items.push({ key: 'taking-detail', label: `接单#${match[1]}账单`, to: `/orders/taking/${match[1]}` });
      }
      return items;
    }
    items.push({ key: 'demands', label: '我的需求', to: '/orders/demands' });
    const match = path.match(/^\/orders\/demands\/(\d+)/);
    if (match) {
      items.push({ key: 'demand-detail', label: `需求#${match[1]}审批`, to: `/orders/demands/${match[1]}` });
    }
    return items;
  }, [location.pathname, selectedKey]);

  const currentPageTitle = useMemo(() => pageTitleMap[selectedKey] ?? '万象生活', [selectedKey]);
  const currentUserId = useMemo(() => {
    const raw = localStorage.getItem('userId');
    const value = raw ? Number(raw) : NaN;
    if (Number.isNaN(value) || value <= 0) {
      return null;
    }
    return value;
  }, [location.pathname]);

  const handleNavigate = useCallback((key: string) => {
    if (key === '/login') {
      dispatch(clearAuth());
      navigate('/login');
      return;
    }
    navigate(key);
  }, [dispatch, navigate]);

  const menuNode = (
    <Menu
      mode={isMobile ? 'inline' : 'horizontal'}
      selectedKeys={[selectedKey]}
      className="app-menu app-menu-shop"
      items={navigationItems}
      onClick={({ key }) => {
        handleNavigate(String(key));
        setDrawerOpen(false);
      }}
    />
  );

  return (
    <Layout className="app-shell app-shell-shop">
      <Layout className="app-main-layout">
        <Layout.Header className="app-shop-header">
          <div className="app-shop-header-inner">
            <div className="app-shop-brand-group">
              <div className="app-brand">万象生活</div>
              {!isMobile ? menuNode : null}
            </div>
            <div className="app-topbar-left">
              {!isMobile ? (
                <Button
                  type="text"
                  className="app-logout-btn"
                  icon={<LogoutOutlined />}
                  onClick={() => handleNavigate('/login')}
                >
                  退出
                </Button>
              ) : null}
              {isMobile ? (
                <Button
                  className="app-menu-trigger"
                  type="text"
                  icon={<MenuOutlined />}
                  aria-label="打开导航菜单"
                  onClick={() => setDrawerOpen(true)}
                />
              ) : null}
            </div>
          </div>
        </Layout.Header>

        <div className="app-shop-subnav">
          <div className="app-shop-subnav-inner">
            <Space size={12} align="center">
              <AppstoreOutlined />
              {selectedKey === '/profile' ? (
                <Space size={8} align="center" wrap className="profile-path-nav">
                  {profilePathItems.map((item, idx) => (
                    <Space size={8} align="center" key={item.key}>
                      {idx > 0 ? <Typography.Text className="profile-path-divider">/</Typography.Text> : null}
                      <Button
                        type="link"
                        className={`profile-path-link ${idx === profilePathItems.length - 1 ? 'active' : ''}`}
                        onClick={() => navigate(item.to)}
                      >
                        {item.label}
                      </Button>
                    </Space>
                  ))}
                </Space>
              ) : selectedKey === '/orders' ? (
                <Space size={8} align="center" wrap className="profile-path-nav">
                  {orderPathItems.map((item, idx) => (
                    <Space size={8} align="center" key={item.key}>
                      {idx > 0 ? <Typography.Text className="profile-path-divider">/</Typography.Text> : null}
                      <Button
                        type="link"
                        className={`profile-path-link ${idx === orderPathItems.length - 1 ? 'active' : ''}`}
                        onClick={() => navigate(item.to)}
                      >
                        {item.label}
                      </Button>
                    </Space>
                  ))}
                </Space>
              ) : (
                <Typography.Text className="app-shop-subnav-title">{currentPageTitle}</Typography.Text>
              )}
            </Space>
            <Typography.Text className="app-topbar-tip">像逛商城一样浏览任务、下单、支付和沟通</Typography.Text>
          </div>
        </div>

        <Layout.Content className="app-content app-content-shop">
          <div className="app-content-inner app-content-inner-shop">
            <RouteTransition>
              <Outlet />
            </RouteTransition>
          </div>
        </Layout.Content>

        {isMobile ? (
          <div className="app-mobile-dock">
            {navigationItems.map((item) => (
              <button
                key={item.key}
                type="button"
                className={`app-mobile-dock-item ${selectedKey === item.key ? 'active' : ''}`}
                onClick={() => handleNavigate(item.key)}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        ) : null}
      </Layout>
      <AnnouncementPopup userId={currentUserId} />

      <Drawer
        width={280}
        title="万象生活"
        placement="left"
        open={isMobile && drawerOpen}
        onClose={() => setDrawerOpen(false)}
      >
        {menuNode}
        <Button
          block
          icon={<LogoutOutlined />}
          style={{ marginTop: 12 }}
          onClick={() => handleNavigate('/login')}
        >
          退出登录
        </Button>
      </Drawer>
    </Layout>
  );
};

const App = () => (
  <BrowserRouter>
    <Suspense fallback={<div style={{ textAlign: 'center', paddingTop: 80 }}><Spin size="large" /></div>}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/wechat/callback" element={<WechatCallbackPage />} />
        <Route path="/" element={<PrivateRoute><Shell /></PrivateRoute>}>
          <Route index element={<HomePage />} />
          <Route path="/tasks" element={<TasksPage />} />
          <Route path="/tasks/:taskId" element={<TaskDetailPage />} />
          <Route path="/orders" element={<OrdersPage />}>
            <Route index element={<Navigate to="/orders/demands" replace />} />
            <Route path="demands" element={<DemandListPage />} />
            <Route path="demands/:taskId" element={<DemandDetailPage />} />
            <Route path="taking" element={<TakingOrdersPage />} />
            <Route path="taking/:orderId" element={<TakingOrderBillPage />} />
          </Route>
          <Route path="/payments" element={<Navigate to="/profile?tab=bill" replace />} />
          <Route path="/checkout/:orderId" element={<CheckoutPage />} />
          <Route path="/messages" element={<MessagesPage />} />
          <Route path="/profile" element={<ProfilePage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  </BrowserRouter>
);

export default App;

