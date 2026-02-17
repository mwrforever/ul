import { lazy, Suspense, useCallback, useMemo, useState } from 'react';
import { BrowserRouter, Navigate, Outlet, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { Button, Drawer, Grid, Layout, Menu, Spin, Typography } from 'antd';
import {
  CreditCardOutlined,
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
import { clearAuth } from './store';

const LoginPage = lazy(() => import('./pages/LoginPage'));
const RegisterPage = lazy(() => import('./pages/RegisterPage'));
const ResetPasswordPage = lazy(() => import('./pages/ResetPasswordPage'));
const WechatCallbackPage = lazy(() => import('./pages/WechatCallbackPage'));
const HomePage = lazy(() => import('./pages/HomePage'));
const TasksPage = lazy(() => import('./pages/TasksPage'));
const TaskDetailPage = lazy(() => import('./pages/TaskDetailPage'));
const OrdersPage = lazy(() => import('./pages/OrdersPage'));
const PaymentsPage = lazy(() => import('./pages/PaymentsPage'));
const CheckoutPage = lazy(() => import('./pages/CheckoutPage'));
const MessagesPage = lazy(() => import('./pages/MessagesPage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));

const navigationItems = [
  { key: '/', icon: <HomeOutlined />, label: '首页' },
  { key: '/tasks', icon: <ShopOutlined />, label: '任务市场' },
  { key: '/orders', icon: <OrderedListOutlined />, label: '我的订单' },
  { key: '/payments', icon: <CreditCardOutlined />, label: '支付中心' },
  { key: '/messages', icon: <MessageOutlined />, label: '消息中心' },
  { key: '/profile', icon: <UserOutlined />, label: '个人中心' },
  { key: '/login', icon: <LogoutOutlined />, label: '退出登录' },
];

const pageTitleMap: Record<string, string> = {
  '/': '任务推荐看板',
  '/tasks': '任务市场',
  '/orders': '我的订单',
  '/payments': '支付中心',
  '/messages': '消息中心',
  '/profile': '个人中心',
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
    if (location.pathname.startsWith('/tasks/')) {
      return '/tasks';
    }
    return location.pathname;
  }, [location.pathname]);

  const currentPageTitle = useMemo(() => pageTitleMap[selectedKey] ?? '万象生活', [selectedKey]);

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
      mode="inline"
      selectedKeys={[selectedKey]}
      className="app-menu"
      items={navigationItems}
      onClick={({ key }) => {
        handleNavigate(String(key));
        setDrawerOpen(false);
      }}
    />
  );

  return (
    <Layout className="app-shell">
      {!isMobile ? (
        <Layout.Sider width={252} theme="light" className="app-sider">
          <div className="app-brand">万象生活</div>
          {menuNode}
        </Layout.Sider>
      ) : null}
      <Layout className="app-main-layout">
        <Layout.Header className="app-topbar">
          <div className="app-topbar-left">
            {isMobile ? (
              <Button
                className="app-menu-trigger"
                type="text"
                icon={<MenuOutlined />}
                aria-label="打开导航菜单"
                onClick={() => setDrawerOpen(true)}
              />
            ) : null}
            <Typography.Title level={4} className="app-page-title">
              {currentPageTitle}
            </Typography.Title>
          </div>
          <Typography.Text className="app-topbar-tip">随时查看任务、订单与支付状态</Typography.Text>
        </Layout.Header>
        <Layout.Content className="app-content">
          <div className="app-content-inner">
            <RouteTransition>
              <Outlet />
            </RouteTransition>
          </div>
        </Layout.Content>
      </Layout>
      <Drawer
        width={280}
        title="万象生活"
        placement="left"
        open={isMobile && drawerOpen}
        onClose={() => setDrawerOpen(false)}
      >
        {menuNode}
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
          <Route path="/orders" element={<OrdersPage />} />
          <Route path="/payments" element={<PaymentsPage />} />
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
