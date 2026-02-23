import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Spin } from 'antd';
import PrivateRoute from './components/PrivateRoute';
import AppLayout from './components/AppLayout';

const LAST_ROUTE_KEY = 'admin:last-route';
const ADMIN_ROUTE_PATHS = [
  '/stats',
  '/users',
  '/tasks',
  '/orders',
  '/payments',
  '/appeals',
  '/notifications',
  '/organization',
  '/chat',
] as const;

const LoginPage = lazy(() => import('./pages/LoginPage'));
const TaskPage = lazy(() => import('./pages/TaskPage'));
const OrderPage = lazy(() => import('./pages/OrderPage'));
const ChatPage = lazy(() => import('./pages/ChatPage'));
const AppealPage = lazy(() => import('./pages/AppealPage'));
const NotificationPage = lazy(() => import('./pages/NotificationPage'));
const OrganizationPage = lazy(() => import('./pages/OrganizationPage'));
const StatsPage = lazy(() => import('./pages/StatsPage'));
const AdminUsersPage = lazy(() => import('./pages/AdminUsersPage'));
const PaymentPage = lazy(() => import('./pages/PaymentPage'));

const PageLoading = () => (
  <div style={{ minHeight: '60vh', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
    <Spin size="large" />
  </div>
);

const LastRouteRedirect = () => {
  const lastRoute = localStorage.getItem(LAST_ROUTE_KEY);
  const fallbackRoute = '/stats';
  const target = lastRoute && ADMIN_ROUTE_PATHS.includes(lastRoute as (typeof ADMIN_ROUTE_PATHS)[number]) ? lastRoute : fallbackRoute;
  return <Navigate to={target} replace />;
};

const App = () => {
  return (
    <BrowserRouter>
      <Suspense fallback={<PageLoading />}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/" element={<PrivateRoute><AppLayout /></PrivateRoute>}>
            <Route index element={<LastRouteRedirect />} />
            <Route path="/stats" element={<StatsPage />} />
            <Route path="/users" element={<AdminUsersPage />} />
            <Route path="/tasks" element={<TaskPage />} />
            <Route path="/orders" element={<OrderPage />} />
            <Route path="/payments" element={<PaymentPage />} />
            <Route path="/appeals" element={<AppealPage />} />
            <Route path="/notifications" element={<NotificationPage />} />
            <Route path="/organization" element={<OrganizationPage />} />
            <Route path="/chat" element={<ChatPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/stats" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
};

export default App;
