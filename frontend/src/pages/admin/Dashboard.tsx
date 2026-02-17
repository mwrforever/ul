import { useState } from 'react'
import { Card, Row, Col, Statistic, DatePicker, Tag, List, Progress } from 'antd'
import {
  UserOutlined,
  FileTextOutlined,
  ShoppingCartOutlined,
  WalletOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined,
  CheckCircleOutlined,
  ExclamationCircleOutlined,
} from '@ant-design/icons'
import type { Dayjs } from 'dayjs'

const { RangePicker } = DatePicker

interface DashboardStats {
  totalUsers: number
  totalTasks: number
  totalOrders: number
  totalRevenue: number
  userGrowth: number
  taskGrowth: number
  orderGrowth: number
  revenueGrowth: number
}

interface RecentActivity {
  id: number
  type: string
  content: string
  time: string
}

export default function Dashboard() {
  const [, setDateRange] = useState<[Dayjs, Dayjs] | null>(null)
  const [stats] = useState<DashboardStats>({
    totalUsers: 1234,
    totalTasks: 567,
    totalOrders: 890,
    totalRevenue: 45678.90,
    userGrowth: 12.5,
    taskGrowth: 8.3,
    orderGrowth: -2.1,
    revenueGrowth: 15.7,
  })

  const recentActivities: RecentActivity[] = [
    { id: 1, type: 'user', content: '新用户注册: user123', time: '5分钟前' },
    { id: 2, type: 'task', content: '新任务发布: Python数据分析代写', time: '10分钟前' },
    { id: 3, type: 'order', content: '订单完成: #202402150001', time: '15分钟前' },
    { id: 4, type: 'payment', content: '提现申请: ¥500.00', time: '20分钟前' },
    { id: 5, type: 'task', content: '任务审核通过: #12345', time: '30分钟前' },
  ]

  const pendingTasks = [
    { id: 1, title: 'Logo设计任务审核', type: '审核', priority: 'high' },
    { id: 2, title: '用户提现申请处理', type: '财务', priority: 'high' },
    { id: 3, title: '订单纠纷调解', type: '客服', priority: 'medium' },
    { id: 4, title: '新用户认证审核', type: '审核', priority: 'low' },
  ]

  const taskStatusData = [
    { status: '待支付', count: 23, color: '#faad14' },
    { status: '待审核', count: 15, color: '#1890ff' },
    { status: '招募中', count: 45, color: '#52c41a' },
    { status: '进行中', count: 67, color: '#722ed1' },
    { status: '已完成', count: 234, color: '#13c2c2' },
  ]

  const getActivityIcon = (type: string) => {
    const iconMap: Record<string, React.ReactNode> = {
      user: <UserOutlined style={{ color: '#1890ff' }} />,
      task: <FileTextOutlined style={{ color: '#52c41a' }} />,
      order: <ShoppingCartOutlined style={{ color: '#722ed1' }} />,
      payment: <WalletOutlined style={{ color: '#faad14' }} />,
    }
    return iconMap[type] || <CheckCircleOutlined />
  }

  return (
    <div>
      {/* 日期筛选 */}
      <div style={{ marginBottom: 24, display: 'flex', justifyContent: 'flex-end' }}>
        <RangePicker onChange={(dates) => setDateRange(dates as [Dayjs, Dayjs])} />
      </div>

      {/* 统计卡片 */}
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="总用户数"
              value={stats.totalUsers}
              prefix={<UserOutlined />}
              suffix={
                <span style={{ fontSize: 14, color: stats.userGrowth >= 0 ? '#52c41a' : '#ff4d4f' }}>
                  {stats.userGrowth >= 0 ? <ArrowUpOutlined /> : <ArrowDownOutlined />}
                  {Math.abs(stats.userGrowth)}%
                </span>
              }
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="总任务数"
              value={stats.totalTasks}
              prefix={<FileTextOutlined />}
              suffix={
                <span style={{ fontSize: 14, color: stats.taskGrowth >= 0 ? '#52c41a' : '#ff4d4f' }}>
                  {stats.taskGrowth >= 0 ? <ArrowUpOutlined /> : <ArrowDownOutlined />}
                  {Math.abs(stats.taskGrowth)}%
                </span>
              }
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="总订单数"
              value={stats.totalOrders}
              prefix={<ShoppingCartOutlined />}
              suffix={
                <span style={{ fontSize: 14, color: stats.orderGrowth >= 0 ? '#52c41a' : '#ff4d4f' }}>
                  {stats.orderGrowth >= 0 ? <ArrowUpOutlined /> : <ArrowDownOutlined />}
                  {Math.abs(stats.orderGrowth)}%
                </span>
              }
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="总收入"
              value={stats.totalRevenue}
              precision={2}
              prefix={<WalletOutlined />}
              suffix={
                <span style={{ fontSize: 14, color: stats.revenueGrowth >= 0 ? '#52c41a' : '#ff4d4f' }}>
                  {stats.revenueGrowth >= 0 ? <ArrowUpOutlined /> : <ArrowDownOutlined />}
                  {Math.abs(stats.revenueGrowth)}%
                </span>
              }
            />
          </Card>
        </Col>
      </Row>

      {/* 任务状态分布 */}
      <Row gutter={[16, 16]} style={{ marginTop: 24 }}>
        <Col xs={24} lg={12}>
          <Card title="任务状态分布">
            <Row gutter={[16, 16]}>
              {taskStatusData.map((item) => (
                <Col span={12} key={item.status}>
                  <div style={{ marginBottom: 16 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                      <span>{item.status}</span>
                      <span style={{ fontWeight: 'bold' }}>{item.count}</span>
                    </div>
                    <Progress
                      percent={(item.count / 384) * 100}
                      showInfo={false}
                      strokeColor={item.color}
                    />
                  </div>
                </Col>
              ))}
            </Row>
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="待处理事项">
            <List
              dataSource={pendingTasks}
              renderItem={(item) => (
                <List.Item
                  actions={[
                    <Tag color={item.priority === 'high' ? 'red' : item.priority === 'medium' ? 'orange' : 'default'}>
                      {item.priority === 'high' ? '紧急' : item.priority === 'medium' ? '一般' : '低'}
                    </Tag>,
                  ]}
                >
                  <List.Item.Meta
                    avatar={<ExclamationCircleOutlined style={{ color: '#faad14', fontSize: 20 }} />}
                    title={item.title}
                    description={<Tag>{item.type}</Tag>}
                  />
                </List.Item>
              )}
            />
          </Card>
        </Col>
      </Row>

      {/* 最近动态 */}
      <Card title="最近动态" style={{ marginTop: 24 }}>
        <List
          itemLayout="horizontal"
          dataSource={recentActivities}
          renderItem={(item) => (
            <List.Item>
              <List.Item.Meta
                avatar={getActivityIcon(item.type)}
                title={item.content}
                description={item.time}
              />
            </List.Item>
          )}
        />
      </Card>
    </div>
  )
}
