import { Routes, Route, Navigate } from 'react-router-dom'
import { useAppSelector } from './hooks/store'
import UserLayout from './components/layouts/UserLayout'
import AdminLayout from './components/layouts/AdminLayout'
import Login from './pages/auth/Login'
import Register from './pages/auth/Register'
import Home from './pages/user/Home'
import Dashboard from './pages/admin/Dashboard'

// 任务模块
import TaskList from './pages/task/TaskList'
import TaskDetail from './pages/task/TaskDetail'
import TaskPublish from './pages/task/TaskPublish'
import TaskAudit from './pages/task/TaskAudit'

// 个人中心模块
import ProfileInfo from './pages/profile/Info'
import ProfileSetting from './pages/profile/Setting'

// 支付模块
import Wallet from './pages/payment/Wallet'
import Recharge from './pages/payment/Recharge'
import Withdraw from './pages/payment/Withdraw'
import Favorites from './pages/user/Favorites'

// 交易模块
import OrderList from './pages/trade/OrderList'
import ComplaintList from './pages/trade/ComplaintList'

// 通讯模块
import ChatList from './pages/chat/ChatList'
import ChatWindow from './pages/chat/ChatWindow'

// 系统管理模块
import UserList from './pages/system/UserList'
import RoleList from './pages/system/RoleList'

function App() {
  const { token, role } = useAppSelector((state) => state.auth)
  const isAdmin = role === 'admin'

  // 未登录时显示登录页
  if (!token) {
    return (
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    )
  }

  return (
    <Routes>
      {/* 管理端路由 */}
      {isAdmin ? (
        <Route path="/" element={<AdminLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="admin" element={<Dashboard />} />
          <Route path="admin/dashboard" element={<Dashboard />} />
          <Route path="admin/users" element={<UserList />} />
          <Route path="admin/roles" element={<RoleList />} />
          <Route path="admin/categories" element={<div>分类管理</div>} />
          <Route path="admin/tasks" element={<TaskList />} />
          <Route path="admin/task-audit" element={<TaskAudit />} />
          <Route path="admin/orders" element={<OrderList />} />
          <Route path="admin/payments" element={<div>支付流水</div>} />
          <Route path="admin/withdrawals" element={<div>提现管理</div>} />
          <Route path="admin/reports" element={<div>数据报表</div>} />
          <Route path="admin/messages" element={<ChatList />} />
          <Route path="admin/config" element={<div>配置管理</div>} />
          <Route path="admin/logs" element={<div>操作日志</div>} />
          <Route path="*" element={<Navigate to="/" />} />
        </Route>
      ) : (
        /* 用户端路由 */
        <Route path="/" element={<UserLayout />}>
          <Route index element={<Home />} />
          <Route path="category" element={<TaskList />} />
          <Route path="category/:key" element={<TaskList />} />
          <Route path="publish" element={<TaskPublish />} />
          <Route path="orders" element={<OrderList />} />
          <Route path="messages" element={<ChatList />} />
          <Route path="chat/:sessionId" element={<ChatWindow />} />
          <Route path="profile" element={<ProfileInfo />} />
          <Route path="profile/setting" element={<ProfileSetting />} />
          <Route path="wallet" element={<Wallet />} />
          <Route path="wallet/recharge" element={<Recharge />} />
          <Route path="wallet/withdraw" element={<Withdraw />} />
          <Route path="favorites" element={<Favorites />} />
          <Route path="notifications" element={<div>通知中心</div>} />
          <Route path="search" element={<TaskList />} />
          <Route path="task/:id" element={<TaskDetail />} />
          <Route path="flash-sale" element={<div>限时抢购</div>} />
          <Route path="sellers" element={<div>金牌服务商</div>} />
          <Route path="complaints" element={<ComplaintList />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Route>
      )}
    </Routes>
  )
}

export default App
