import { useState, useCallback, useMemo, useEffect } from 'react'
import { 
  Card, 
  List, 
  Tag, 
  Button, 
  Empty, 
  Skeleton, 
  Dropdown, 
  message,
  Tabs,
  Badge,
  Tooltip,
  Pagination
} from 'antd'
import { 
  HeartFilled, 
  HeartOutlined,
  EyeOutlined,
  ClockCircleOutlined,
  FireOutlined,
  ShoppingOutlined,
  FilterOutlined,
  SortAscendingOutlined,
  ReloadOutlined
} from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import { useAppSelector } from '@/hooks/store'
import { favoriteApi, FavoriteItem } from '@/api/favorite'
import './Favorites.less'

// 任务状态映射
const TASK_STATUS_MAP: Record<string, { color: string; text: string }> = {
  pending: { color: 'orange', text: '待审核' },
  paid: { color: 'blue', text: '待支付' },
  recruiting: { color: 'green', text: '招募中' },
  ongoing: { color: 'processing', text: '进行中' },
  confirming: { color: 'warning', text: '待确认' },
  completed: { color: 'success', text: '已完成' },
  cancelled: { color: 'default', text: '已取消' },
}

// 分类颜色映射
const CATEGORY_COLOR_MAP: Record<number, string> = {
  1: '#2979ff', // 游戏服务
  2: '#00c853', // 企业服务
  3: '#ff6a00', // 校园服务
  4: '#ff4081', // 设计创意
  5: '#7c4dff', // 生活服务
  99: '#78909c', // 其他
}

// 排序选项
const sortOptions = [
  { key: 'newest', label: '最新收藏', icon: <ClockCircleOutlined /> },
  { key: 'price_asc', label: '价格从低到高', icon: <SortAscendingOutlined /> },
  { key: 'price_desc', label: '价格从高到低', icon: <SortAscendingOutlined /> },
  { key: 'hot', label: '热度优先', icon: <FireOutlined /> },
]

// 每页数量
const PAGE_SIZE = 12

/**
 * 我的收藏页面
 * 
 * 遵循React最佳实践：
 * 1. 使用useState管理本地状态
 * 2. 使用useCallback缓存回调函数
 * 3. 使用useMemo缓存计算结果
 * 4. 使用useEffect处理副作用
 * 5. 组件职责单一
 */
export default function Favorites() {
  const navigate = useNavigate()
  const { userId } = useAppSelector((state) => state.auth)
  
  // 数据状态
  const [favorites, setFavorites] = useState<FavoriteItem[]>([])
  const [loading, setLoading] = useState(false)
  const [total, setTotal] = useState(0)
  const [currentPage, setCurrentPage] = useState(1)
  
  // 筛选状态
  const [activeTab, setActiveTab] = useState('all')
  const [sortBy, setSortBy] = useState('newest')

  /**
   * 获取收藏列表
   * 使用useCallback缓存函数引用
   */
  const fetchFavorites = useCallback(async (page: number = 1) => {
    if (!userId) {
      message.warning('请先登录')
      navigate('/login')
      return
    }
    
    setLoading(true)
    try {
      const [listRes, countRes] = await Promise.all([
        favoriteApi.list({ page, pageSize: PAGE_SIZE }),
        favoriteApi.count()
      ])
      
      setFavorites(listRes.data || [])
      setTotal(Number(countRes.data) || 0)
      setCurrentPage(page)
    } catch (error) {
      message.error('获取收藏列表失败')
      console.error('Fetch favorites error:', error)
    } finally {
      setLoading(false)
    }
  }, [userId, navigate])

  /**
   * 初始加载
   */
  useEffect(() => {
    fetchFavorites(1)
  }, [fetchFavorites])

  /**
   * 筛选和排序后的收藏列表
   * 使用useMemo避免不必要的重新计算
   */
  const filteredFavorites = useMemo(() => {
    let result = [...favorites]
    
    // 按状态筛选
    if (activeTab !== 'all') {
      result = result.filter(item => item.taskStatus === activeTab)
    }
    
    // 排序
    switch (sortBy) {
      case 'newest':
        result.sort((a, b) => new Date(b.createTime).getTime() - new Date(a.createTime).getTime())
        break
      case 'price_asc':
        result.sort((a, b) => a.rewardAmount - b.rewardAmount)
        break
      case 'price_desc':
        result.sort((a, b) => b.rewardAmount - a.rewardAmount)
        break
      case 'hot':
        result.sort((a, b) => (b.viewCount || 0) - (a.viewCount || 0))
        break
    }
    
    return result
  }, [favorites, activeTab, sortBy])

  /**
   * 统计信息
   */
  const stats = useMemo(() => {
    const all = favorites
    return {
      total: all.length,
      recruiting: all.filter(i => i.taskStatus === 'recruiting').length,
      ongoing: all.filter(i => i.taskStatus === 'ongoing').length,
      completed: all.filter(i => i.taskStatus === 'completed').length,
    }
  }, [favorites])

  /**
   * 取消收藏
   * 使用函数式更新避免依赖旧状态
   */
  const handleRemoveFavorite = useCallback(async (taskId: number) => {
    try {
      await favoriteApi.remove(taskId)
      setFavorites(prev => prev.filter(item => item.taskId !== taskId))
      setTotal(prev => prev - 1)
      message.success('已取消收藏')
    } catch (error) {
      message.error('取消收藏失败')
      console.error('Remove favorite error:', error)
    }
  }, [])

  /**
   * 查看任务详情
   */
  const handleViewTask = useCallback((taskId: number) => {
    navigate(`/task/${taskId}`)
  }, [navigate])

  /**
   * 获取状态标签
   */
  const getStatusTag = useCallback((status: string) => {
    const config = TASK_STATUS_MAP[status] || { color: 'default', text: status }
    return <Tag color={config.color}>{config.text}</Tag>
  }, [])

  /**
   * 获取分类颜色
   */
  const getCategoryColor = useCallback((categoryId: number) => {
    return CATEGORY_COLOR_MAP[categoryId] || '#78909c'
  }, [])

  /**
   * 处理页码变化
   */
  const handlePageChange = useCallback((page: number) => {
    fetchFavorites(page)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [fetchFavorites])

  /**
   * 刷新数据
   */
  const handleRefresh = useCallback(() => {
    fetchFavorites(currentPage)
    message.success('刷新成功')
  }, [fetchFavorites, currentPage])

  // 加载状态
  if (loading && favorites.length === 0) {
    return (
      <div className="favorites-page" style={{ padding: '24px 0' }}>
        <Skeleton active paragraph={{ rows: 10 }} />
      </div>
    )
  }

  return (
    <div className="favorites-page" style={{ padding: '24px 0' }}>
      {/* 页面标题 */}
      <div className="favorites-header" style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 style={{ fontSize: 28, fontWeight: 600, marginBottom: 8 }}>
              <HeartFilled style={{ color: '#ff4d4f', marginRight: 12 }} />
              我的收藏
            </h1>
            <p style={{ color: '#666', fontSize: 14 }}>
              共收藏 {stats.total} 个任务，其中 {stats.recruiting} 个招募中
            </p>
          </div>
          
          <div style={{ display: 'flex', gap: 12 }}>
            {/* 刷新按钮 */}
            <Tooltip title="刷新">
              <Button 
                icon={<ReloadOutlined />} 
                onClick={handleRefresh}
                loading={loading}
              />
            </Tooltip>
            
            {/* 排序下拉菜单 */}
            <Dropdown 
              menu={{ 
                items: sortOptions.map(opt => ({
                  key: opt.key,
                  icon: opt.icon,
                  label: opt.label,
                  onClick: () => setSortBy(opt.key)
                }))
              }}
              placement="bottomRight"
            >
              <Button icon={<FilterOutlined />}>
                {sortOptions.find(o => o.key === sortBy)?.label || '排序'}
              </Button>
            </Dropdown>
          </div>
        </div>
      </div>

      {/* 标签页 */}
      <Tabs 
        activeKey={activeTab} 
        onChange={setActiveTab}
        style={{ marginBottom: 24 }}
        items={[
          { 
            key: 'all', 
            label: (
              <span>
                全部
                <Badge count={stats.total} style={{ marginLeft: 8 }} />
              </span>
            ) 
          },
          { 
            key: 'recruiting', 
            label: (
              <span>
                招募中
                <Badge count={stats.recruiting} style={{ marginLeft: 8 }} color="#52c41a" />
              </span>
            ) 
          },
          { 
            key: 'ongoing', 
            label: (
              <span>
                进行中
                <Badge count={stats.ongoing} style={{ marginLeft: 8 }} color="#1890ff" />
              </span>
            ) 
          },
          { 
            key: 'completed', 
            label: (
              <span>
                已完成
                <Badge count={stats.completed} style={{ marginLeft: 8 }} color="#999" />
              </span>
            ) 
          },
        ]}
      />

      {/* 收藏列表 */}
      {filteredFavorites.length === 0 ? (
        <Empty
          image={<HeartOutlined style={{ fontSize: 64, color: '#d9d9d9' }} />}
          description={
            <div style={{ textAlign: 'center' }}>
              <p style={{ fontSize: 16, color: '#666', marginBottom: 16 }}>
                {activeTab === 'all' ? '暂无收藏任务' : '该分类下暂无收藏'}
              </p>
              <Button type="primary" icon={<ShoppingOutlined />} onClick={() => navigate('/task/list')}>
                去浏览任务
              </Button>
            </div>
          }
        />
      ) : (
        <>
          <List
            grid={{ 
              gutter: [24, 24], 
              xs: 1, 
              sm: 1, 
              md: 2, 
              lg: 2, 
              xl: 3,
              xxl: 3
            }}
            dataSource={filteredFavorites}
            renderItem={(item) => (
              <List.Item>
                <Card
                  className="favorite-card"
                  hoverable
                  cover={
                    <div className="favorite-cover-wrapper">
                      <div 
                        className="favorite-cover"
                        style={{
                          background: `linear-gradient(135deg, ${getCategoryColor(item.categoryId)}22, ${getCategoryColor(item.categoryId)}44)`,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: 48,
                          color: getCategoryColor(item.categoryId)
                        }}
                      >
                        {item.categoryName?.charAt(0) || '任务'}
                      </div>
                      {(item.viewCount || 0) > 1000 && (
                        <div className="hot-badge">
                          <FireOutlined /> HOT
                        </div>
                      )}
                      <div className="favorite-actions-overlay">
                        <Tooltip title="查看详情">
                          <Button 
                            shape="circle" 
                            icon={<EyeOutlined />} 
                            onClick={() => handleViewTask(item.taskId)}
                          />
                        </Tooltip>
                        <Tooltip title="取消收藏">
                          <Button 
                            shape="circle" 
                            icon={<HeartFilled style={{ color: '#ff4d4f' }} />}
                            onClick={() => handleRemoveFavorite(item.taskId)}
                          />
                        </Tooltip>
                      </div>
                      <div 
                        className="favorite-category" 
                        style={{ background: getCategoryColor(item.categoryId) }}
                      >
                        {item.categoryName || '未分类'}
                      </div>
                    </div>
                  }
                  actions={[
                    <Button 
                      type="primary" 
                      block 
                      onClick={() => handleViewTask(item.taskId)}
                    >
                      查看任务
                    </Button>
                  ]}
                >
                  <div className="favorite-content">
                    {/* 状态标签 */}
                    <div className="favorite-status">
                      {getStatusTag(item.taskStatus)}
                      <span className="favorite-date">
                        <ClockCircleOutlined /> {new Date(item.createTime).toLocaleDateString()} 收藏
                      </span>
                    </div>

                    {/* 标题 */}
                    <h3 className="favorite-title" onClick={() => handleViewTask(item.taskId)}>
                      {item.taskTitle}
                    </h3>

                    {/* 描述 */}
                    <p className="favorite-desc">{item.taskDescription}</p>

                    {/* 价格和统计 */}
                    <div className="favorite-meta">
                      <div className="favorite-price">
                        <span className="price-symbol">¥</span>
                        <span className="price-value">{item.rewardAmount}</span>
                      </div>
                      <div className="favorite-stats">
                        <span><EyeOutlined /> {item.viewCount || 0}</span>
                      </div>
                    </div>

                    {/* 发布者信息 */}
                    <div className="favorite-publisher">
                      <div className="publisher-info">
                        <div className="publisher-avatar">
                          {item.publisherAvatar ? (
                            <img src={item.publisherAvatar} alt={item.publisherNickname} />
                          ) : (
                            item.publisherNickname?.charAt(0) || 'U'
                          )}
                        </div>
                        <span className="publisher-name">{item.publisherNickname || '未知用户'}</span>
                      </div>
                    </div>
                  </div>
                </Card>
              </List.Item>
            )}
          />
          
          {/* 分页 */}
          {total > PAGE_SIZE && (
            <div style={{ display: 'flex', justifyContent: 'center', marginTop: 32 }}>
              <Pagination
                current={currentPage}
                total={total}
                pageSize={PAGE_SIZE}
                onChange={handlePageChange}
                showSizeChanger={false}
                showQuickJumper
                showTotal={(total) => `共 ${total} 条`}
              />
            </div>
          )}
        </>
      )}
    </div>
  )
}
