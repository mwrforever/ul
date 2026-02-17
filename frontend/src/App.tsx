import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Spin } from 'antd';
import PrivateRoute from './components/PrivateRoute';
import AppLayout from './components/AppLayout';

const LoginPage = lazy(() => import('./pages/LoginPage'));
const TaskPage = lazy(() => import('./pages/TaskPage'));
const OrderPage = lazy(() => import('./pages/OrderPage'));
const ChatPage = lazy(() => import('./pages/ChatPage'));
const AppealPage = lazy(() => import('./pages/AppealPage'));
const NotificationPage = lazy(() => import('./pages/NotificationPage'));
const OrganizationPage = lazy(() => import('./pages/OrganizationPage'));
const FilePage = lazy(() => import('./pages/FilePage'));
const StatsPage = lazy(() => import('./pages/StatsPage'));
const AdminUsersPage = lazy(() => import('./pages/AdminUsersPage'));
const PaymentPage = lazy(() => import('./pages/PaymentPage'));
const CaptchaPage = lazy(() => import('./pages/CaptchaPage'));

const PageLoading = () => (
  <div style={{ minHeight: '60vh', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
    <Spin size="large" />
  </div>
);

const App = () => {
  return (
    <BrowserRouter basename="/admin">
      <Suspense fallback={<PageLoading />}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/" element={<PrivateRoute><AppLayout /></PrivateRoute>}>
            <Route index element={<Navigate to="/stats" replace />} />
            <Route path="/stats" element={<StatsPage />} />
            <Route path="/users" element={<AdminUsersPage />} />
            <Route path="/tasks" element={<TaskPage />} />
            <Route path="/orders" element={<OrderPage />} />
            <Route path="/payments" element={<PaymentPage />} />
            <Route path="/appeals" element={<AppealPage />} />
            <Route path="/notifications" element={<NotificationPage />} />
            <Route path="/organization" element={<OrganizationPage />} />
            <Route path="/files" element={<FilePage />} />
            <Route path="/captchas" element={<CaptchaPage />} />
            <Route path="/chat" element={<ChatPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/stats" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
};

export default App;
