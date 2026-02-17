import { useState, useEffect, useCallback } from 'react'
import { Card, Table, Tag, Button, Space, Modal, message, Tabs, Empty, Skeleton } from 'antd'
import { EyeOutlined, CheckCircleOutlined, MessageOutlined, FileTextOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import { tradeApi } from '@/api/trade'
import type { OrderInfo } from '@/api/trade'

const { TabPane } = Tabs

export default function OrderList() {
  const navigate = useNavigate()
  const [orders, setOrders] = useState<OrderInfo[]>([])
  const [loading, setLoading] = useState(false)
  const [activeTab, setActiveTab] = useState('all')
  const [selectedOrder, setSelectedOrder] = useState<OrderInfo | null>(null)
  const [actionModalVisible, setActionModalVisible] = useState(false)
  const [actionType, setActionType] = useState<'confirm' | 'cancel' | null>(null)

  const fetchOrders = useCallback(async () => {
    setLoading(true)
    try {
      const res = await tradeApi.getMyOrders()
      if (res.data.code === 200) {
        setOrders(res.data.data || [])
      }
    } catch (error) {
      message.error('获取订单列表失败')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchOrders()
  }, [fetchOrders])

  const handleAction = async () => {
    if (!selectedOrder || !actionType) return
    try {
      if (actionType === 'confirm') {
        await tradeApi.confirmOrder(selectedOrder.id)
        message.success('订单确认成功')
      } else if (actionType === 'cancel') {
        // TODO: 取消订单API
        message.success('订单已取消')
      }
      setActionModalVisible(false)
      fetchOrders()
    } catch (error) {
      message.error('操作失败')
    }
  }

  const getStatusTag = (status: string) => {
    const statusMap: Record<string, { color: string; text: string }> = {
      PENDING_ACCEPT: { color: 'orange', text: '待接单' },
      PENDING_DEPOSIT: { color: 'gold', text: '待支付保证金' },
      IN_PROGRESS: { color: 'blue', text: '进行中' },
      PENDING_CONFIRM: { color: 'cyan', text: '待确认' },
      COMPLETED: { color: 'green', text: '已完成' },
      CANCELLED: { color: 'red', text: '已取消' },
      DISPUTE: { color: 'purple', text: '争议中' },
    }
    const config = statusMap[status] || { color: 'default', text: status }
    return <Tag color={config.color}>{config.text}</Tag>
  }

  const filteredOrders = orders.filter(order => {
    if (activeTab === 'all') return true
    if (activeTab === 'pending') return ['PENDING_ACCEPT', 'PENDING_DEPOSIT'].includes(order.status)
    if (activeTab === 'progress') return order.status === 'IN_PROGRESS'
    if (activeTab === 'completed') return order.status === 'COMPLETED'
    if (activeTab === 'cancelled') return order.status === 'CANCELLED'
    return true
  })

  const columns = [
    {
      title: '订单编号',
      dataIndex: 'orderNo',
      key: 'orderNo',
      render: (text: string) => <span style={{ fontFamily: 'monospace' }}>{text}</span>,
    },
    {
      title: '任务ID',
      dataIndex: 'taskId',
      key: 'taskId',
    },
    {
      title: '赏金',
      dataIndex: 'rewardAmount',
      key: 'rewardAmount',
      render: (amount: number) => <span style={{ color: '#ff5000', fontWeight: 'bold' }}>¥{amount}</span>,
    },
    {
      title: '保证金',
      dataIndex: 'depositAmount',
      key: 'depositAmount',
      render: (amount: number) => `¥${amount}`,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => getStatusTag(status),
    },
    {
      title: '创建时间',
      dataIndex: 'createTime',
      key: 'createTime',
      render: (time: string) => new Date(time).toLocaleString(),
    },
    {
      title: '操作',
      key: 'action',
      render: (_: unknown, record: OrderInfo) => (
        <Space>
          <Button 
            type="link" 
            icon={<EyeOutlined />}
            onClick={() => navigate(`/task/${record.taskId}`)}
          >
            查看任务
          </Button>
          {record.status === 'PENDING_CONFIRM' && (
            <Button
              type="primary"
              size="small"
              icon={<CheckCircleOutlined />}
              onClick={() => {
                setSelectedOrder(record)
                setActionType('confirm')
                setActionModalVisible(true)
              }}
            >
              确认完成
            </Button>
          )}
          {record.status === 'IN_PROGRESS' && (
            <Button
              type="primary"
              size="small"
              icon={<FileTextOutlined />}
              onClick={() => {
                // TODO: 提交成果
                message.info('提交成果功能开发中')
              }}
            >
              提交成果
            </Button>
          )}
          <Button
            type="link"
            icon={<MessageOutlined />}
            onClick={() => navigate('/messages')}
          >
            联系对方
          </Button>
        </Space>
      ),
    },
  ]

  if (loading) {
    return (
      <div style={{ padding: '24px 0' }}>
        <Skeleton active paragraph={{ rows: 10 }} />
      </div>
    )
  }

  return (
    <div style={{ padding: '24px 0' }}>
      <Card title="我的订单">
        <Tabs activeKey={activeTab} onChange={setActiveTab}>
          <TabPane tab="全部订单" key="all" />
          <TabPane tab="待处理" key="pending" />
          <TabPane tab="进行中" key="progress" />
          <TabPane tab="已完成" key="completed" />
          <TabPane tab="已取消" key="cancelled" />
        </Tabs>

        {filteredOrders.length === 0 ? (
          <Empty description="暂无订单" />
        ) : (
          <Table
            columns={columns}
            dataSource={filteredOrders}
            rowKey="id"
            pagination={{ pageSize: 10 }}
          />
        )}
      </Card>

      {/* 操作确认弹窗 */}
      <Modal
        title={actionType === 'confirm' ? '确认完成' : '取消订单'}
        open={actionModalVisible}
        onOk={handleAction}
        onCancel={() => setActionModalVisible(false)}
        okText="确认"
        cancelText="取消"
      >
        <p>
          {actionType === 'confirm' 
            ? '确认任务已完成并支付赏金给接单者？' 
            : '确定要取消该订单吗？'}
        </p>
        {selectedOrder && (
          <p>订单编号: {selectedOrder.orderNo}</p>
        )}
      </Modal>
    </div>
  )
}
