import { useState, useEffect, useCallback } from 'react'
import { Card, Table, Tag, Button, Space, Modal, message, Form, Input, Select, Empty, Skeleton } from 'antd'
import { EyeOutlined, CheckCircleOutlined } from '@ant-design/icons'
import { tradeApi } from '@/api/trade'
import type { ComplaintInfo } from '@/api/trade'

const { TextArea } = Input
const { Option } = Select

export default function ComplaintList() {
  const [form] = Form.useForm()
  const [complaints, setComplaints] = useState<ComplaintInfo[]>([])
  const [loading, setLoading] = useState(false)
  const [isAdmin] = useState(false) // TODO: 从用户状态获取
  const [selectedComplaint, setSelectedComplaint] = useState<ComplaintInfo | null>(null)
  const [detailModalVisible, setDetailModalVisible] = useState(false)
  const [handleModalVisible, setHandleModalVisible] = useState(false)

  const fetchComplaints = useCallback(async () => {
    setLoading(true)
    try {
      const res = await tradeApi.getPendingComplaints()
      if (res.data.code === 200) {
        setComplaints(res.data.data || [])
      }
    } catch (error) {
      message.error('获取申诉列表失败')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchComplaints()
  }, [fetchComplaints])



  const handleComplaint = async (values: { result: string; supportComplainant: boolean }) => {
    if (!selectedComplaint) return
    try {
      const res = await tradeApi.handleComplaint(
        selectedComplaint.id,
        values.result,
        values.supportComplainant
      )
      if (res.data.code === 200) {
        message.success('申诉处理成功')
        setHandleModalVisible(false)
        fetchComplaints()
      }
    } catch (error) {
      message.error('处理申诉失败')
    }
  }

  const getStatusTag = (status: string) => {
    const statusMap: Record<string, { color: string; text: string }> = {
      PENDING: { color: 'orange', text: '待处理' },
      PROCESSING: { color: 'blue', text: '处理中' },
      RESOLVED: { color: 'green', text: '已解决' },
      REJECTED: { color: 'red', text: '已驳回' },
    }
    const config = statusMap[status] || { color: 'default', text: status }
    return <Tag color={config.color}>{config.text}</Tag>
  }

  const getTypeTag = (type: string) => {
    const typeMap: Record<string, { color: string; text: string }> = {
      QUALITY: { color: 'red', text: '质量问题' },
      DELAY: { color: 'orange', text: '延期交付' },
      PAYMENT: { color: 'gold', text: '支付纠纷' },
      OTHER: { color: 'default', text: '其他' },
    }
    const config = typeMap[type] || { color: 'default', text: type }
    return <Tag color={config.color}>{config.text}</Tag>
  }

  const columns = [
    {
      title: '申诉ID',
      dataIndex: 'id',
      key: 'id',
    },
    {
      title: '订单ID',
      dataIndex: 'orderId',
      key: 'orderId',
    },
    {
      title: '申诉类型',
      dataIndex: 'type',
      key: 'type',
      render: (type: string) => getTypeTag(type),
    },
    {
      title: '申诉原因',
      dataIndex: 'reason',
      key: 'reason',
      ellipsis: true,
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
      render: (_: unknown, record: ComplaintInfo) => (
        <Space>
          <Button
            type="link"
            icon={<EyeOutlined />}
            onClick={() => {
              setSelectedComplaint(record)
              setDetailModalVisible(true)
            }}
          >
            查看详情
          </Button>
          {isAdmin && record.status === 'PENDING' && (
            <Button
              type="primary"
              size="small"
              icon={<CheckCircleOutlined />}
              onClick={() => {
                setSelectedComplaint(record)
                setHandleModalVisible(true)
              }}
            >
              处理
            </Button>
          )}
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
      <Card title="申诉管理">
        {complaints.length === 0 ? (
          <Empty description="暂无申诉记录" />
        ) : (
          <Table
            columns={columns}
            dataSource={complaints}
            rowKey="id"
            pagination={{ pageSize: 10 }}
          />
        )}
      </Card>

      {/* 申诉详情弹窗 */}
      <Modal
        title="申诉详情"
        open={detailModalVisible}
        onCancel={() => setDetailModalVisible(false)}
        footer={[
          <Button key="close" onClick={() => setDetailModalVisible(false)}>
            关闭
          </Button>,
        ]}
      >
        {selectedComplaint && (
          <div>
            <p><strong>申诉ID:</strong> {selectedComplaint.id}</p>
            <p><strong>订单ID:</strong> {selectedComplaint.orderId}</p>
            <p><strong>申诉类型:</strong> {getTypeTag(selectedComplaint.type)}</p>
            <p><strong>申诉状态:</strong> {getStatusTag(selectedComplaint.status)}</p>
            <p><strong>申诉原因:</strong></p>
            <p style={{ background: '#f5f5f5', padding: 12, borderRadius: 4 }}>
              {selectedComplaint.reason}
            </p>
            <p><strong>创建时间:</strong> {new Date(selectedComplaint.createTime).toLocaleString()}</p>
            {selectedComplaint.handleTime && (
              <>
                <p><strong>处理时间:</strong> {new Date(selectedComplaint.handleTime).toLocaleString()}</p>
                <p><strong>处理结果:</strong> {selectedComplaint.result}</p>
                <p><strong>支持方:</strong> {selectedComplaint.supportComplainant ? '申诉方' : '被申诉方'}</p>
              </>
            )}
          </div>
        )}
      </Modal>

      {/* 处理申诉弹窗 */}
      <Modal
        title="处理申诉"
        open={handleModalVisible}
        onCancel={() => setHandleModalVisible(false)}
        footer={null}
      >
        <Form form={form} layout="vertical" onFinish={handleComplaint}>
          <Form.Item
            name="supportComplainant"
            label="处理决定"
            rules={[{ required: true, message: '请选择处理决定' }]}
          >
            <Select placeholder="请选择支持方">
              <Option value={true}>支持申诉方</Option>
              <Option value={false}>支持被申诉方</Option>
            </Select>
          </Form.Item>
          <Form.Item
            name="result"
            label="处理说明"
            rules={[{ required: true, message: '请输入处理说明' }]}
          >
            <TextArea
              rows={4}
              placeholder="请输入处理说明..."
            />
          </Form.Item>
          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">
                提交处理
              </Button>
              <Button onClick={() => setHandleModalVisible(false)}>
                取消
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
