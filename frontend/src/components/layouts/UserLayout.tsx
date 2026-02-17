import { useState, useCallback, memo, useEffect } from 'react'
import { Layout, Menu, Avatar, Badge, Input, Button, Dropdown, Drawer, BackTop } from 'antd'
import {
  HomeOutlined,
  MessageOutlined,
  UserOutlined,
  LogoutOutlined,
  SearchOutlined,
  PlusOutlined,
  FireOutlined,
  ShopOutlined,
  FileTextOutlined,
  WalletOutlined,
  HeartOutlined,
  CustomerServiceOutlined,
  MenuOutlined,
  CompassOutlined,
  ShoppingOutlined
} from '@ant-design/icons'
import { Outlet, useNavigate, useLocation, Link } from 'react-router-dom'
import { useAppSelector, useAppDispatch } from '@/hooks/store'
import { clearAuth } from '@/store/authSlice'
import { authApi } from '@/api/auth'
import { message } from 'antd'
import './UserLayout.less'

const { Header, Content } = Layout
const { Search } = Input

const hotKeywords = ['Python代写', 'Logo设计', '快递代取', '论文查重', '小程序开发', '视频剪辑']

const UserLayout = memo(function UserLayout() {
  const navigate = useNavigate()
  const location = useLocation()
  const dispatch = useAppDispatch()
  const { username, avatar } = useAppSelector((state) => state.auth)
  const [searchKeyword, setSearchKeyword] = useState('')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)

  // 监听滚动事件，实现头部固定效果
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 80)
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const handleLogout = useCallback(async () => {
    try {
      await authApi.logout()
    } catch (error) {
      // ignore error
    }
    dispatch(clearAuth())
    message.success('已退出登录')
    navigate('/login')
  }, [dispatch, navigate])

  const userMenuItems = [
    { key: 'profile', icon: <UserOutlined />, label: '个人中心', onClick: () => navigate('/profile') },
    { key: 'orders', icon: <ShoppingOutlined />, label: '我的订单', onClick: () => navigate('/orders') },
    { key: 'wallet', icon: <WalletOutlined />, label: '我的钱包', onClick: () => navigate('/wallet') },
    { key: 'favorites', icon: <HeartOutlined />, label: '我的收藏', onClick: () => navigate('/favorites') },
    { type: 'divider' as const },
    { key: 'logout', icon: <LogoutOutlined />, label: '退出登录', onClick: handleLogout },
  ]

  const handleSearch = useCallback((value: string) => {
    if (value.trim()) {
      navigate(`/search?keyword=${encodeURIComponent(value)}`)
    }
  }, [navigate])

  // 移动端菜单项
  const mobileNavItems = [
    { key: '/', icon: <HomeOutlined />, label: '首页' },
    { key: '/category', icon: <CompassOutlined />, label: '分类' },
    { key: '/publish', icon: <PlusOutlined />, label: '发布' },
    { key: '/orders', icon: <FileTextOutlined />, label: '订单' },
    { key: '/messages', icon: <MessageOutlined />, label: '消息' },
  ]

  return (
    <Layout className="user-layout">
      {/* Top Bar - 滚动后隐藏 */}
      <div className={`top-bar ${isScrolled ? 'hidden' : ''}`}>
        <div className="top-bar-content">
          <div className="top-bar-left">
            <span className="welcome-text">欢迎来到万象生活</span>
          </div>
          <div className="top-bar-right">
            {username ? (
              <>
                <Link to="/profile" className="top-link">{username}</Link>
                <Link to="/orders" className="top-link">我的订单</Link>
                <Link to="/favorites" className="top-link">收藏夹</Link>
                <a onClick={handleLogout} className="top-link">退出</a>
              </>
            ) : (
              <>
                <Link to="/login" className="top-link highlight">请登录</Link>
                <Link to="/register" className="top-link">免费注册</Link>
              </>
            )}
            <span className="divider">|</span>
            <Link to="/seller" className="top-link seller">商家中心</Link>
            <Link to="/help" className="top-link"><CustomerServiceOutlined /> 帮助中心</Link>
          </div>
        </div>
      </div>

      {/* Main Header - 滚动后固定 */}
      <Header className={`main-header ${isScrolled ? 'fixed' : ''}`}>
        <div className="header-content">
          {/* Logo */}
          <Link to="/" className="logo">
            <div className="logo-icon">
              <ShopOutlined />
            </div>
            <div className="logo-text">
              <span className="logo-main">万象生活</span>
              <span className="logo-sub">WANXIANG</span>
            </div>
          </Link>

          {/* Search */}
          <div className="search-section">
            <Search
              placeholder="搜索任务、服务商..."
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
              onSearch={handleSearch}
              enterButton={<><SearchOutlined /> 搜索</>}
              className="main-search"
              size="large"
            />
            <div className={`hot-keywords ${isScrolled ? 'hidden' : ''}`}>
              <span className="hot-label"><FireOutlined /> 热搜:</span>
              {hotKeywords.map((word, i) => (
                <span key={i} className="hot-word" onClick={() => handleSearch(word)}>
                  {word}
                </span>
              ))}
            </div>
          </div>

          {/* Actions - 添加发布、订单、消息快捷入口 */}
          <div className="header-actions">
            <Button 
              type="text" 
              icon={<PlusOutlined />} 
              className="action-btn nav-action-btn" 
              onClick={() => navigate('/publish')}
            >
              发布
            </Button>
            <Button 
              type="text" 
              icon={<FileTextOutlined />} 
              className="action-btn nav-action-btn" 
              onClick={() => navigate('/orders')}
            >
              订单
            </Button>
            <Badge count={5} size="small" offset={[-2, 2]}>
              <Button 
                type="text" 
                icon={<MessageOutlined />} 
                className="action-btn nav-action-btn" 
                onClick={() => navigate('/messages')}
              >
                消息
              </Button>
            </Badge>
            <Badge count={3} size="small" offset={[-2, 2]}>
              <Button type="text" icon={<HeartOutlined />} className="action-btn" onClick={() => navigate('/favorites')}>
                收藏
              </Button>
            </Badge>
            <Dropdown menu={{ items: userMenuItems }} placement="bottomRight" trigger={['click']}>
              <div className="user-profile">
                <Avatar src={avatar} icon={!avatar && <UserOutlined />} size={40} />
                <span className="username">{username || '请登录'}</span>
              </div>
            </Dropdown>
          </div>

          {/* Mobile Menu Button */}
          <Button
            type="text"
            icon={<MenuOutlined />}
            className="mobile-menu-btn"
            onClick={() => setMobileMenuOpen(true)}
          />
        </div>
      </Header>

      {/* 占位元素，防止固定头部遮挡内容 */}
      <div className={`header-placeholder ${isScrolled ? 'visible' : ''}`} />

      {/* Mobile Drawer */}
      <Drawer
        title="菜单"
        placement="left"
        onClose={() => setMobileMenuOpen(false)}
        open={mobileMenuOpen}
        className="mobile-drawer"
      >
        <div className="mobile-user-info">
          <Avatar src={avatar} icon={!avatar && <UserOutlined />} size={64} />
          <div className="mobile-username">{username || '请登录'}</div>
        </div>
        <Menu
          mode="inline"
          selectedKeys={[location.pathname]}
          items={[
            ...mobileNavItems.map(item => ({
              key: item.key,
              icon: item.icon,
              label: item.label,
              onClick: () => {
                navigate(item.key)
                setMobileMenuOpen(false)
              }
            })),
            { type: 'divider' as const },
            { key: 'profile', icon: <UserOutlined />, label: '个人中心', onClick: () => { navigate('/profile'); setMobileMenuOpen(false) } },
            { key: 'logout', icon: <LogoutOutlined />, label: '退出登录', onClick: handleLogout },
          ]}
        />
      </Drawer>

      {/* Main Content */}
      <Content className="main-content">
        <div className="content-wrapper">
          <Outlet />
        </div>
      </Content>

      {/* Footer */}
      <footer className="main-footer">
        <div className="footer-content">
          <div className="footer-top">
            <div className="footer-feature">
              <div className="feature-item">
                <div className="feature-icon">🛡️</div>
                <div className="feature-text">
                  <h4>资金托管</h4>
                  <p>满意后才放款</p>
                </div>
              </div>
              <div className="feature-item">
                <div className="feature-icon">✅</div>
                <div className="feature-text">
                  <h4>实名认证</h4>
                  <p>服务商真实可靠</p>
                </div>
              </div>
              <div className="feature-item">
                <div className="feature-icon">⚡</div>
                <div className="feature-text">
                  <h4>极速响应</h4>
                  <p>24小时在线服务</p>
                </div>
              </div>
              <div className="feature-item">
                <div className="feature-icon">💰</div>
                <div className="feature-text">
                  <h4>先行赔付</h4>
                  <p>平台保障权益</p>
                </div>
              </div>
            </div>
          </div>
          <div className="footer-links">
            <div className="link-group">
              <h4>购物指南</h4>
              <a href="#">购物流程</a>
              <a href="#">会员介绍</a>
              <a href="#">生活旅行</a>
              <a href="#">常见问题</a>
            </div>
            <div className="link-group">
              <h4>配送方式</h4>
              <a href="#">上门自提</a>
              <a href="#">211限时达</a>
              <a href="#">配送服务查询</a>
              <a href="#">配送费收取标准</a>
            </div>
            <div className="link-group">
              <h4>支付方式</h4>
              <a href="#">货到付款</a>
              <a href="#">在线支付</a>
              <a href="#">分期付款</a>
              <a href="#">公司转账</a>
            </div>
            <div className="link-group">
              <h4>售后服务</h4>
              <a href="#">售后政策</a>
              <a href="#">价格保护</a>
              <a href="#">退款说明</a>
              <a href="#">取消订单</a>
            </div>
            <div className="link-group">
              <h4>特色服务</h4>
              <a href="#">夺宝岛</a>
              <a href="#">DIY装机</a>
              <a href="#">延保服务</a>
              <a href="#">万象E卡</a>
            </div>
          </div>
          <div className="footer-bottom">
            <p>关于我们 | 联系我们 | 联系客服 | 合作招商 | 商家帮助 | 营销中心 | 手机万象 | 友情链接 | 销售联盟 | 万象社区 | 风险监测 | 隐私政策 | 万象公益</p>
            <p>Copyright © 2026 万象生活 版权所有 | ICP证：京ICP备12345678号</p>
          </div>
        </div>
      </footer>

      <BackTop className="back-top">
        <div className="back-top-inner">↑</div>
      </BackTop>
    </Layout>
  )
})

export default UserLayout
