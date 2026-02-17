import { useCallback, memo } from 'react'
import { Row, Col, Card, Carousel, Tag, Avatar, Button, Rate } from 'antd'
import {
  FireOutlined,
  RightOutlined,
  ClockCircleOutlined,
  UserOutlined,
  HeartOutlined,
  ThunderboltOutlined,
  SafetyOutlined,
  CrownOutlined,
  StarFilled,
  EyeOutlined,
  CompassOutlined
} from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import { useAppSelector } from '@/hooks/store'
import './Home.less'

const bannerImages = [
  { url: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=1200&h=400&fit=crop', title: '新学期特惠' },
  { url: 'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?w=1200&h=400&fit=crop', title: '专业设计服务' },
  { url: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=1200&h=400&fit=crop', title: '技术开发优选' },
]

const categories = [
  { key: 'campus', name: '校园服务', icon: '🎓', color: '#ff6a00', count: 1280, hot: true },
  { key: 'design', name: '设计创意', icon: '🎨', color: '#ff4081', count: 860, hot: true },
  { key: 'life', name: '生活服务', icon: '🏠', color: '#00c853', count: 2150 },
  { key: 'tech', name: '技术开发', icon: '💻', color: '#2979ff', count: 640, hot: true },
  { key: 'writing', name: '文案写作', icon: '✍️', color: '#7c4dff', count: 920 },
  { key: 'market', name: '推广营销', icon: '📢', color: '#ff1744', count: 780 },
  { key: 'video', name: '影音游戏', icon: '🎮', color: '#00b0ff', count: 520 },
  { key: 'other', name: '其他服务', icon: '📦', color: '#78909c', count: 350 },
]

const recommendTasks = [
  {
    id: 1,
    title: 'Python数据分析代写 | 完整报告+代码',
    category: '技术开发',
    reward: 399,
    originalPrice: 599,
    applicants: 156,
    views: 2340,
    avatar: 'A',
    username: '数据小王子',
    rating: 4.9,
    sales: 520,
    tags: ['包修改', '可加急', '好评如潮'],
    image: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=300&h=300&fit=crop',
    hot: true
  },
  {
    id: 2,
    title: '专业Logo设计 | 原创品牌设计 | VI系统',
    category: '设计创意',
    reward: 168,
    originalPrice: 368,
    applicants: 89,
    views: 1850,
    avatar: 'B',
    username: '设计师小李',
    rating: 5.0,
    sales: 1280,
    tags: ['原创', '可修改', '满意为止'],
    image: 'https://images.unsplash.com/photo-1626785774573-4b799315345d?w=300&h=300&fit=crop',
    hot: true
  },
  {
    id: 3,
    title: '校园快递代取 | 当天送达 | 免手续费',
    category: '校园服务',
    reward: 5,
    originalPrice: 8,
    applicants: 520,
    views: 8960,
    avatar: 'C',
    username: '校园跑腿哥',
    rating: 4.8,
    sales: 8900,
    tags: ['准时', '安全', '量大优惠'],
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=300&h=300&fit=crop'
  },
  {
    id: 4,
    title: '毕业论文查重 | 知网/维普/万方 | 快速出结果',
    category: '校园服务',
    reward: 58,
    originalPrice: 88,
    applicants: 320,
    views: 5680,
    avatar: 'D',
    username: '查重专家',
    rating: 4.9,
    sales: 3500,
    tags: ['准确', '快速', '售后保障'],
    image: 'https://images.unsplash.com/photo-1456324504439-367cee3b3c32?w=300&h=300&fit=crop',
    hot: true
  },
  {
    id: 5,
    title: '小程序开发 | 微信/支付宝小程序',
    category: '技术开发',
    reward: 1888,
    originalPrice: 2888,
    applicants: 45,
    views: 980,
    avatar: 'E',
    username: '程序猿小张',
    rating: 4.7,
    sales: 280,
    tags: ['源码交付', '终身维护', '可定制'],
    image: 'https://images.unsplash.com/photo-1551650975-87deedd944c3?w=300&h=300&fit=crop'
  },
  {
    id: 6,
    title: '短视频剪辑 | PR/AE | 抖音快手',
    category: '影音游戏',
    reward: 68,
    originalPrice: 128,
    applicants: 180,
    views: 3200,
    avatar: 'F',
    username: '剪辑师小王',
    rating: 4.8,
    sales: 1680,
    tags: ['专业', '快速', '素材丰富'],
    image: 'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?w=300&h=300&fit=crop'
  },
  {
    id: 7,
    title: 'PPT制作美化 | 商务/学术/答辩',
    category: '设计创意',
    reward: 88,
    originalPrice: 158,
    applicants: 234,
    views: 4560,
    avatar: 'G',
    username: 'PPT达人',
    rating: 4.9,
    sales: 2100,
    tags: ['精美', '高效', '可修改'],
    image: 'https://images.unsplash.com/photo-1542744173-8e7e53415bb0?w=300&h=300&fit=crop'
  },
  {
    id: 8,
    title: '英语论文翻译 | 专业学术翻译',
    category: '文案写作',
    reward: 128,
    originalPrice: 228,
    applicants: 67,
    views: 1230,
    avatar: 'H',
    username: '翻译官',
    rating: 4.8,
    sales: 890,
    tags: ['专业', '准确', '保密'],
    image: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=300&h=300&fit=crop'
  },
]

const flashSales = [
  { id: 1, title: '帮占图书馆座位', reward: 5, applicants: 89, endTime: '2小时', image: '📚' },
  { id: 2, title: '代取快递小件', reward: 5, applicants: 156, endTime: '3小时', image: '📦' },
  { id: 3, title: '期末高数辅导', reward: 100, applicants: 23, endTime: '5小时', image: '📐' },
  { id: 4, title: '四六级代报名', reward: 20, applicants: 45, endTime: '8小时', image: '📝' },
]

const topSellers = [
  { name: '设计大师', avatar: 'D', sales: 5200, rating: 5.0, specialty: '设计创意' },
  { name: '代码工匠', avatar: 'C', sales: 3800, rating: 4.9, specialty: '技术开发' },
  { name: '校园跑腿王', avatar: 'P', sales: 12000, rating: 4.8, specialty: '校园服务' },
  { name: '文案高手', avatar: 'W', sales: 2900, rating: 4.9, specialty: '文案写作' },
]

const Home = memo(function Home() {
  const navigate = useNavigate()
  const { username } = useAppSelector((state) => state.auth)

  const handleTaskClick = useCallback((id: number) => {
    navigate(`/task/${id}`)
  }, [navigate])

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero-section">
        <Row gutter={16}>
          {/* Category Sidebar */}
          <Col xs={0} lg={4}>
            <div className="category-sidebar">
              {categories.map((cat) => (
                <div
                  key={cat.name}
                  className="category-item"
                  onClick={() => navigate(`/category/${cat.key}`)}
                >
                  <span className="cat-icon">{cat.icon}</span>
                  <span className="cat-name">{cat.name}</span>
                  {cat.hot && <Tag color="#ff5000" className="hot-tag">HOT</Tag>}
                  <RightOutlined className="cat-arrow" />
                </div>
              ))}
            </div>
          </Col>

          {/* Banner Carousel */}
          <Col xs={24} lg={16}>
            <Carousel autoplay dots={{ className: 'banner-dots' }} className="banner-carousel">
              {bannerImages.map((img, index) => (
                <div key={index} className="banner-item">
                  <img src={img.url} alt={img.title} />
                  <div className="banner-overlay">
                    <h3>{img.title}</h3>
                    <Button type="primary" size="large">立即查看</Button>
                  </div>
                </div>
              ))}
            </Carousel>
          </Col>

          {/* User Panel */}
          <Col xs={0} lg={4}>
            <div className="user-panel">
              <div className="user-panel-header">
                <Avatar size={56} icon={<UserOutlined />} className="user-avatar" />
                <div className="user-info">
                  <p className="greeting">Hi, {username || '游客'}</p>
                  <p className="sub-text">欢迎来到万象生活</p>
                </div>
              </div>
              <div className="user-actions">
                <Button type="primary" block size="large" onClick={() => navigate('/publish')}>
                  <ThunderboltOutlined /> 发布任务
                </Button>
                <Button block size="large" onClick={() => navigate('/category')}>
                  <CompassOutlined /> 浏览任务
                </Button>
              </div>
              <div className="user-stats">
                <div className="stat-item">
                  <span className="stat-num">12</span>
                  <span className="stat-text">进行中</span>
                </div>
                <div className="stat-item">
                  <span className="stat-num">58</span>
                  <span className="stat-text">已完成</span>
                </div>
                <div className="stat-item">
                  <span className="stat-num">¥1280</span>
                  <span className="stat-text">余额</span>
                </div>
              </div>
            </div>

            {/* Notice */}
            <Card className="notice-card" title="平台公告" size="small">
              <div className="notice-list">
                <div className="notice-item">
                  <span className="notice-dot" />
                  <span>【重要】春节服务安排通知</span>
                </div>
                <div className="notice-item">
                  <span className="notice-dot" />
                  <span>【公告】新增视频剪辑类目</span>
                </div>
                <div className="notice-item">
                  <span className="notice-dot" />
                  <span>【活动】新用户首单立减10元</span>
                </div>
              </div>
            </Card>
          </Col>
        </Row>
      </section>

      {/* Flash Sales */}
      <section className="flash-section">
        <div className="section-header">
          <div className="section-title">
            <ClockCircleOutlined className="flash-icon" />
            <span>限时抢购</span>
            <Tag color="#ff5000">距结束 02:35:48</Tag>
          </div>
          <a className="more-link" onClick={() => navigate('/flash-sale')}>
            查看全部 <RightOutlined />
          </a>
        </div>
        <div className="flash-grid">
          {flashSales.map((item) => (
            <div key={item.id} className="flash-card" onClick={() => handleTaskClick(item.id)}>
              <div className="flash-image">{item.image}</div>
              <div className="flash-content">
                <div className="flash-title">{item.title}</div>
                <div className="flash-price">
                  <span className="price-symbol">¥</span>
                  <span className="price-num">{item.reward}</span>
                </div>
                <div className="flash-meta">
                  <span>{item.applicants}人已抢</span>
                  <span className="end-time">剩{item.endTime}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Recommend Section */}
      <section className="recommend-section">
        <div className="section-header">
          <div className="section-title">
            <FireOutlined className="fire-icon" />
            <span>热门推荐</span>
          </div>
          <div className="section-tabs">
            <span className="tab active">综合</span>
            <span className="tab">销量</span>
            <span className="tab">价格</span>
            <span className="tab">好评</span>
          </div>
        </div>
        <Row gutter={[20, 20]}>
          {recommendTasks.map((task) => (
            <Col xs={12} sm={12} md={8} lg={6} xl={6} key={task.id}>
              <Card
                className="task-card"
                hoverable
                cover={
                  <div className="task-cover-wrapper">
                    <img alt={task.title} src={task.image} className="task-cover" />
                    {task.hot && <div className="hot-badge">HOT</div>}
                    <div className="task-actions">
                      <Button shape="circle" icon={<HeartOutlined />} size="small" title="收藏" />
                      <Button shape="circle" icon={<EyeOutlined />} size="small" title="查看详情" />
                    </div>
                  </div>
                }
                onClick={() => handleTaskClick(task.id)}
              >
                <div className="task-content">
                  <div className="task-tags">
                    {task.tags.slice(0, 2).map(tag => (
                      <Tag key={tag} className="task-tag">{tag}</Tag>
                    ))}
                  </div>
                  <div className="task-title">{task.title}</div>
                  <div className="task-price">
                    <span className="price">¥{task.reward}</span>
                    <span className="original-price">¥{task.originalPrice}</span>
                  </div>
                  <div className="task-meta">
                    <span><UserOutlined /> {task.applicants}人已接</span>
                  </div>
                  <div className="task-seller">
                    <Avatar size={20} style={{ backgroundColor: '#ff5000' }}>{task.avatar}</Avatar>
                    <span className="seller-name">{task.username}</span>
                    <Rate disabled defaultValue={task.rating} className="seller-rating" />
                  </div>
                </div>
              </Card>
            </Col>
          ))}
        </Row>
      </section>

      {/* Top Sellers */}
      <section className="sellers-section">
        <div className="section-header">
          <div className="section-title">
            <CrownOutlined className="crown-icon" />
            <span>金牌服务商</span>
          </div>
          <a className="more-link" onClick={() => navigate('/sellers')}>
            查看全部 <RightOutlined />
          </a>
        </div>
        <Row gutter={[16, 16]}>
          {topSellers.map((seller, index) => (
            <Col xs={12} sm={6} key={index}>
              <Card className="seller-card" hoverable>
                <div className="seller-rank">{index + 1}</div>
                <Avatar size={64} style={{ backgroundColor: '#ff5000' }}>{seller.avatar}</Avatar>
                <div className="seller-name">{seller.name}</div>
                <div className="seller-specialty">{seller.specialty}</div>
                <div className="seller-stats">
                  <div className="stat">
                    <span className="stat-value">{seller.sales}</span>
                    <span className="stat-label">成交量</span>
                  </div>
                  <div className="stat">
                    <span className="stat-value">{seller.rating}</span>
                    <span className="stat-label">评分</span>
                  </div>
                </div>
                <Button type="primary" block size="small">立即咨询</Button>
              </Card>
            </Col>
          ))}
        </Row>
      </section>

      {/* Features */}
      <section className="features-section">
        <Row gutter={[24, 24]}>
          <Col xs={24} md={12}>
            <Card className="feature-card guarantee-card">
              <div className="feature-content">
                <div className="feature-icon-wrapper">
                  <SafetyOutlined className="feature-icon" />
                </div>
                <div className="feature-text">
                  <h3>平台担保交易</h3>
                  <p>资金托管，满意后才放款，保障您的权益</p>
                </div>
              </div>
            </Card>
          </Col>
          <Col xs={24} md={12}>
            <Card className="feature-card quality-card">
              <div className="feature-content">
                <div className="feature-icon-wrapper">
                  <StarFilled className="feature-icon" />
                </div>
                <div className="feature-text">
                  <h3>优质服务保障</h3>
                  <p>实名认证服务商，专业可靠，售后无忧</p>
                </div>
              </div>
            </Card>
          </Col>
        </Row>
      </section>
    </div>
  )
})

export default Home
