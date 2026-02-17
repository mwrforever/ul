import { useState, useEffect, useCallback } from 'react'
import { Card, List, Tag, Button, Input, Select, Space, Empty, Skeleton, Pagination, Breadcrumb } from 'antd'
import { SearchOutlined, FilterOutlined, FireOutlined, UserOutlined, EyeOutlined } from '@ant-design/icons'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { taskApi } from '@/api/task'
import type { TaskEntity } from '@/api/task'



const categories = [
  { value: '', label: '全部分类' },
  { value: '1', label: '校园服务' },
  { value: '2', label: '设计创意' },
  { value: '3', label: '生活服务' },
  { value: '4', label: '技术开发' },
  { value: '5', label: '文案写作' },
  { value: '6', label: '推广营销' },
  { value: '7', label: '影音游戏' },
]

const statusOptions = [
  { value: '', label: '全部状态' },
  { value: 'PENDING_PAYMENT', label: '待支付' },
  { value: 'PENDING_AUDIT', label: '待审核' },
  { value: 'AUDITING', label: '审核中' },
  { value: 'RECRUITING', label: '招募中' },
  { value: 'IN_PROGRESS', label: '进行中' },
  { value: 'COMPLETED', label: '已完成' },
]

const sortOptions = [
  { value: 'default', label: '默认排序' },
  { value: 'reward_desc', label: '赏金最高' },
  { value: 'reward_asc', label: '赏金最低' },
  { value: 'newest', label: '最新发布' },
  { value: 'hot', label: '最热任务' },
]

export default function TaskList() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  
  const [tasks, setTasks] = useState<TaskEntity[]>([])
  const [loading, setLoading] = useState(false)
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  
  const [keyword, setKeyword] = useState(searchParams.get('keyword') || '')
  const [categoryId, setCategoryId] = useState(searchParams.get('category') || '')
  const [status, setStatus] = useState('')
  const [sort, setSort] = useState('default')

  const fetchTasks = useCallback(async () => {
    setLoading(true)
    try {
      const res = await taskApi.list({
        categoryId: categoryId ? Number(categoryId) : undefined,
        status: status || undefined,
        keyword: keyword || undefined,
        page,
        pageSize,
      })
      if (res.data.code === 200) {
        setTasks(res.data.data || [])
        setTotal(res.data.data?.length || 0)
      }
    } catch (error) {
      console.error('获取任务列表失败:', error)
    } finally {
      setLoading(false)
    }
  }, [categoryId, status, keyword, page, pageSize])

  useEffect(() => {
    fetchTasks()
  }, [fetchTasks])

  const handleSearch = () => {
    setPage(1)
    const params: Record<string, string> = {}
    if (keyword) params.keyword = keyword
    if (categoryId) params.category = categoryId
    setSearchParams(params)
    fetchTasks()
  }

  const getStatusTag = (status: string) => {
    const statusMap: Record<string, { color: string; text: string }> = {
      PENDING_PAYMENT: { color: 'orange', text: '待支付' },
      PENDING_AUDIT: { color: 'gold', text: '待审核' },
      AUDITING: { color: 'blue', text: '审核中' },
      RECRUITING: { color: 'green', text: '招募中' },
      IN_PROGRESS: { color: 'cyan', text: '进行中' },
      COMPLETED: { color: 'purple', text: '已完成' },
      CANCELLED: { color: 'default', text: '已取消' },
    }
    const config = statusMap[status] || { color: 'default', text: status }
    return <Tag color={config.color}>{config.text}</Tag>
  }

  return (
    <div className="task-list-page" style={{ padding: '24px 0' }}>
      <Breadcrumb style={{ marginBottom: 16 }}>
        <Breadcrumb.Item>首页</Breadcrumb.Item>
        <Breadcrumb.Item>任务列表</Breadcrumb.Item>
      </Breadcrumb>

      {/* 搜索筛选区 */}
      <Card style={{ marginBottom: 24 }}>
        <Space direction="vertical" style={{ width: '100%' }} size="middle">
          <Input.Search
            placeholder="搜索任务标题、描述..."
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            onSearch={handleSearch}
            enterButton={<><SearchOutlined /> 搜索</>}
            size="large"
          />
          <Space wrap>
            <span style={{ color: '#666' }}><FilterOutlined /> 筛选：</span>
            <Select
              placeholder="任务分类"
              value={categoryId}
              onChange={setCategoryId}
              style={{ width: 140 }}
              options={categories}
            />
            <Select
              placeholder="任务状态"
              value={status}
              onChange={setStatus}
              style={{ width: 140 }}
              options={statusOptions}
            />
            <Select
              placeholder="排序方式"
              value={sort}
              onChange={setSort}
              style={{ width: 140 }}
              options={sortOptions}
            />
            <Button type="primary" onClick={handleSearch}>应用筛选</Button>
            <Button onClick={() => {
              setKeyword('')
              setCategoryId('')
              setStatus('')
              setSort('default')
              setSearchParams({})
            }}>重置</Button>
          </Space>
        </Space>
      </Card>

      {/* 任务列表 */}
      <Card>
        {loading ? (
          <Skeleton active paragraph={{ rows: 5 }} />
        ) : tasks.length === 0 ? (
          <Empty description="暂无任务" />
        ) : (
          <>
            <List
              itemLayout="vertical"
              dataSource={tasks}
              renderItem={(task) => (
                <List.Item
                  key={task.id}
                  actions={[
                    <Button 
                      type="primary" 
                      onClick={() => navigate(`/task/${task.id}`)}
                      icon={<EyeOutlined />}
                    >
                      查看详情
                    </Button>,
                    task.status === 'RECRUITING' && (
                      <Button onClick={() => navigate(`/task/${task.id}`)}>
                        立即接单
                      </Button>
                    ),
                  ].filter(Boolean)}
                >
                  <List.Item.Meta
                    title={
                      <Space>
                        <a onClick={() => navigate(`/task/${task.id}`)} style={{ fontSize: 16, fontWeight: 500 }}>
                          {task.title}
                        </a>
                        {getStatusTag(task.status)}
                        {(task.viewCount || 0) > 100 && <Tag icon={<FireOutlined />} color="red">热门</Tag>}
                      </Space>
                    }
                    description={
                      <Space direction="vertical" style={{ width: '100%' }} size="small">
                        <span style={{ color: '#666' }}>
                          {task.description?.substring(0, 200)}...
                        </span>
                        <Space>
                          <Tag>分类ID: {task.categoryId}</Tag>
                          <Tag icon={<UserOutlined />}>申请人数: {task.applyCount || 0}</Tag>
                          <Tag>浏览: {task.viewCount || 0}</Tag>
                        </Space>
                      </Space>
                    }
                  />
                  <div style={{ marginTop: 12 }}>
                    <Space>
                      <span style={{ fontSize: 20, color: '#ff5000', fontWeight: 'bold' }}>
                        ¥{task.rewardAmount}
                      </span>
                      <span style={{ color: '#999' }}>
                        保证金: ¥{task.depositAmount || 0}
                      </span>
                      <span style={{ color: '#999' }}>
                        截止时间: {task.deadline ? new Date(task.deadline).toLocaleDateString() : '暂无'}
                      </span>
                    </Space>
                  </div>
                </List.Item>
              )}
            />
            <div style={{ textAlign: 'center', marginTop: 24 }}>
              <Pagination
                current={page}
                pageSize={pageSize}
                total={total}
                onChange={(p, ps) => {
                  setPage(p)
                  setPageSize(ps)
                }}
                showSizeChanger
                showTotal={(total) => `共 ${total} 条`}
              />
            </div>
          </>
        )}
      </Card>
    </div>
  )
}
