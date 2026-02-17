import { useState, useCallback, memo } from 'react'
import { Layout, Menu, Avatar, Dropdown, Badge, Button, Breadcrumb, Tooltip } from 'antd'
import {
  DashboardOutlined,
  AppstoreOutlined,
  TeamOutlined,
  FileTextOutlined,
  BarChartOutlined,
  SettingOutlined,
  LogoutOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  BellOutlined,
  UserOutlined,
  SafetyOutlined,
  ShopOutlined,
  WalletOutlined,
  MessageOutlined,
  CrownOutlined,
  SearchOutlined,
  FullscreenOutlined,
  MoonOutlined,
  SunOutlined
} from '@ant-design/icons'
import { Outlet, useNavigate, useLocation, Link } from 'react-router-dom'
import { useAppSelector, useAppDispatch } from '@/hooks/store'
import { clearAuth } from '@/store/authSlice'
import { authApi } from '@/api/auth'
import { message } from 'antd'
import './AdminLayout.less'

const { Header, Sider, Content } = Layout

const AdminLayout = memo(function AdminLayout() {
  const navigate = useNavigate()
  const location = useLocation()
  const dispatch = useAppDispatch()
  const { username, avatar } = useAppSelector((state) => state.auth)
  const [collapsed, setCollapsed] = useState(false)
  const [darkMode, setDarkMode] = useState(true)

  const handleLogout = useCallback(async () => {
    try {
      await authApi.logout()
    } catch (error) {
      // ignore
    }
    dispatch(clearAuth())
    message.success('已安全退出')
    navigate('/login')
  }, [dispatch, navigate])

  const userMenuItems = [
    {
      key: 'profile',
      icon: <UserOutlined />,
      label: '个人中心',
      onClick: () => navigate('/admin/profile'),
    },
    {
      key: 'setting',
      icon: <SettingOutlined />,
      label: '系统设置',
      onClick: () => navigate('/admin/setting'),
    },
    { type: 'divider' as const },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: '退出登录',
      onClick: handleLogout,
    },
  ]

  const menuItems = [
    {
      key: '/admin',
      icon: <DashboardOutlined />,
      label: '数据概览',
    },
    {
      key: 'platform',
      icon: <ShopOutlined />,
      label: '平台管理',
      children: [
        { key: '/admin/users', icon: <TeamOutlined />, label: '用户管理' },
        { key: '/admin/roles', icon: <CrownOutlined />, label: '角色管理' },
        { key: '/admin/categories', icon: <AppstoreOutlined />, label: '分类管理' },
      ],
    },
    {
      key: 'business',
      icon: <FileTextOutlined />,
      label: '业务管理',
      children: [
        { key: '/admin/tasks', icon: <FileTextOutlined />, label: '任务管理' },
        { key: '/admin/task-audit', icon: <SafetyOutlined />, label: '任务审核' },
        { key: '/admin/orders', icon: <ShopOutlined />, label: '订单管理' },
      ],
    },
    {
      key: 'finance',
      icon: <WalletOutlined />,
      label: '财务管理',
      children: [
        { key: '/admin/payments', icon: <WalletOutlined />, label: '支付流水' },
        { key: '/admin/withdrawals', icon: <BarChartOutlined />, label: '提现管理' },
      ],
    },
    {
      key: '/admin/reports',
      icon: <BarChartOutlined />,
      label: '数据报表',
    },
    {
      key: '/admin/messages',
      icon: <MessageOutlined />,
      label: '消息管理',
    },
    {
      key: 'system',
      icon: <SettingOutlined />,
      label: '系统设置',
      children: [
        { key: '/admin/config', icon: <SettingOutlined />, label: '配置管理' },
        { key: '/admin/logs', icon: <FileTextOutlined />, label: '操作日志' },
      ],
    },
  ]

  const getBreadcrumbItems = useCallback(() => {
    const pathSnippets = location.pathname.split('/').filter(i => i)
    const items: { title: string; path?: string }[] = [{ title: '首页', path: '/admin' }]

    let currentKey = ''
    pathSnippets.forEach((snippet) => {
      currentKey += `/${snippet}`
      const findLabel = (menus: typeof menuItems): string | null => {
        for (const item of menus) {
          if (item.key === currentKey) return item.label
          if ('children' in item && item.children) {
            const found = item.children.find((c: any) => c.key === currentKey)
            if (found) return found.label
          }
        }
        return null
      }
      const label = findLabel(menuItems)
      if (label) {
        items.push({ title: label, path: currentKey })
      }
    })

    return items
  }, [location.pathname])

  const breadcrumbItems = getBreadcrumbItems()

  return (
    <Layout className={`admin-layout ${darkMode ? 'dark' : 'light'}`}>
      <Sider
        trigger={null}
        collapsible
        collapsed={collapsed}
        width={260}
        collapsedWidth={80}
        className="admin-sider"
      >
        <div className="sider-header">
          <div className="logo">
            <div className="logo-icon">
              <CrownOutlined />
            </div>
            {!collapsed && (
              <div className="logo-text">
                <span className="logo-main">万象管理</span>
                <span className="logo-sub">Admin Panel</span>
              </div>
            )}
          </div>
        </div>

        <Menu
          theme={darkMode ? 'dark' : 'light'}
          mode="inline"
          selectedKeys={[location.pathname]}
          items={menuItems}
          onClick={({ key }) => {
            if (key.startsWith('/')) {
              navigate(key)
            }
          }}
          className="admin-menu"
        />

        {!collapsed && (
          <div className="sider-footer">
            <div className="system-status">
              <span className="status-dot online" />
              <span>系统运行正常</span>
            </div>
            <div className="version">v2.0.0</div>
          </div>
        )}
      </Sider>

      <Layout className="admin-main">
        <Header className="admin-header">
          <div className="header-left">
            <Button
              type="text"
              icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
              onClick={() => setCollapsed(!collapsed)}
              className="collapse-btn"
            />

            <Breadcrumb
              items={breadcrumbItems.map((item) => ({
                title: item.path ? (
                  <Link to={item.path}>{item.title}</Link>
                ) : (
                  item.title
                ),
              }))}
              className="admin-breadcrumb"
            />
          </div>

          <div className="header-right">
            <Tooltip title={darkMode ? '切换亮色模式' : '切换暗色模式'}>
              <Button
                type="text"
                icon={darkMode ? <SunOutlined /> : <MoonOutlined />}
                onClick={() => setDarkMode(!darkMode)}
                className="header-btn"
              />
            </Tooltip>

            <Tooltip title="全屏">
              <Button
                type="text"
                icon={<FullscreenOutlined />}
                className="header-btn"
              />
            </Tooltip>

            <Tooltip title="搜索">
              <Button
                type="text"
                icon={<SearchOutlined />}
                className="header-btn"
              />
            </Tooltip>

            <Badge count={5} size="small" offset={[-2, 2]}>
              <Button
                type="text"
                icon={<BellOutlined />}
                className="header-btn"
              />
            </Badge>

            <Dropdown menu={{ items: userMenuItems }} placement="bottomRight" trigger={['click']}>
              <div className="user-profile">
                <Avatar
                  src={avatar}
                  icon={!avatar && <UserOutlined />}
                  className="user-avatar"
                />
                {!collapsed && (
                  <div className="user-info">
                    <span className="username">{username || '管理员'}</span>
                    <span className="role">超级管理员</span>
                  </div>
                )}
              </div>
            </Dropdown>
          </div>
        </Header>

        <Content className="admin-content">
          <div className="content-wrapper">
            <Outlet />
          </div>
        </Content>
      </Layout>
    </Layout>
  )
})

export default AdminLayout
