import { useState, useEffect, useCallback } from 'react'
import { Card, Table, Tag, Button, Space, Modal, Form, Radio, Input, message, Descriptions } from 'antd'
import { CheckOutlined, CloseOutlined, EyeOutlined, SafetyOutlined } from '@ant-design/icons'
import { taskApi } from '@/api/task'
import type { TaskEntity } from '@/api/task'

const { TextArea } = Input

export default function TaskAudit() {
  const [tasks, setTasks] = useState<TaskEntity[]>([])
  const [loading, setLoading] = useState(false)
  const [detailModalVisible, setDetailModalVisible] = useState(false)
  const [auditModalVisible, setAuditModalVisible] = useState(false)
  const [selectedTask, setSelectedTask] = useState<TaskEntity | null>(null)
  const [form] = Form.useForm()

  const fetchPendingTasks = useCallback(async () => {
    setLoading(true)
    try {
      const res = await taskApi.list({ status: 'PENDING_AUDIT' })
      if (res.data.code === 200) {
        setTasks(res.data.data || [])
      }
    } catch (error) {
      message.error('获取待审核任务失败')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchPendingTasks()
  }, [fetchPendingTasks])

  const handleAudit = async () => {
    if (!selectedTask) return
    try {
      const values = await form.validateFields()
      const res = await taskApi.audit(selectedTask.id, values.approved, values.reason)
      if (res.data.code === 200) {
        message.success(values.approved ? '审核通过' : '审核已拒绝')
        setAuditModalVisible(false)
        form.resetFields()
        fetchPendingTasks()
      }
    } catch (error) {
      message.error('审核操作失败')
    }
  }

  const getStatusTag = (status: string) => {
    const statusMap: Record<string, { color: string; text: string }> = {
      PENDING_PAYMENT: { color: 'orange', text: '待支付' },
      PENDING_AUDIT: { color: 'gold', text: '待审核' },
      AUDITING: { color: 'blue', text: '审核中' },
      RECRUITING: { color: 'green', text: '招募中' },
      IN_PROGRESS: { color: 'cyan', text: '进行中' },
      COMPLETED: { color: 'purple', text: '已完成' },
      CANCELLED: { color: 'red', text: '已取消' },
    }
    const config = statusMap[status] || { color: 'default', text: status }
    return <Tag color={config.color}>{config.text}</Tag>
  }

  const columns = [
    { title: '任务ID', dataIndex: 'id', key: 'id', width: 80 },
    { title: '任务标题', dataIndex: 'title', key: 'title', ellipsis: true },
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
      render: (amount: number) => `¥${amount || 0}`,
    },
    {
      title: '分类ID',
      dataIndex: 'categoryId',
      key: 'categoryId',
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => getStatusTag(status),
    },
    {
      title: '发布者ID',
      dataIndex: 'publisherId',
      key: 'publisherId',
    },
    {
      title: '提交时间',
      dataIndex: 'createTime',
      key: 'createTime',
      render: (time: string) => new Date(time).toLocaleString(),
    },
    {
      title: '操作',
      key: 'action',
      width: 200,
      render: (_: unknown, record: TaskEntity) => (
        <Space>
          <Button
            type="link"
            icon={<EyeOutlined />}
            onClick={() => {
              setSelectedTask(record)
              setDetailModalVisible(true)
            }}
          >
            查看
          </Button>
          {record.status === 'PENDING_AUDIT' && (
            <>
              <Button
                type="link"
                icon={<CheckOutlined />}
                style={{ color: '#52c41a' }}
                onClick={() => {
                  setSelectedTask(record)
                  form.setFieldsValue({ approved: true, reason: '' })
                  setAuditModalVisible(true)
                }}
              >
                通过
              </Button>
              <Button
                type="link"
                danger
                icon={<CloseOutlined />}
                onClick={() => {
                  setSelectedTask(record)
                  form.setFieldsValue({ approved: false, reason: '' })
                  setAuditModalVisible(true)
                }}
              >
                拒绝
              </Button>
            </>
          )}
        </Space>
      ),
    },
  ]

  return (
    <div>
      <Card title={<><SafetyOutlined /> 任务审核</>}>
        <Table
          columns={columns}
          dataSource={tasks}
          rowKey="id"
          loading={loading}
          pagination={{ pageSize: 10 }}
        />
      </Card>

      {/* 任务详情弹窗 */}
      <Modal
        title="任务详情"
        open={detailModalVisible}
        onCancel={() => setDetailModalVisible(false)}
        footer={[
          <Button key="close" onClick={() => setDetailModalVisible(false)}>
            关闭
          </Button>,
        ]}
        width={700}
      >
        {selectedTask && (
          <Descriptions column={2} bordered>
            <Descriptions.Item label="任务ID">{selectedTask.id}</Descriptions.Item>
            <Descriptions.Item label="任务标题">{selectedTask.title}</Descriptions.Item>
            <Descriptions.Item label="任务状态">{getStatusTag(selectedTask.status)}</Descriptions.Item>
            <Descriptions.Item label="任务分类">分类{selectedTask.categoryId}</Descriptions.Item>
            <Descriptions.Item label="任务赏金">
              <span style={{ color: '#ff5000', fontWeight: 'bold' }}>¥{selectedTask.rewardAmount}</span>
            </Descriptions.Item>
            <Descriptions.Item label="保证金">¥{selectedTask.depositAmount || 0}</Descriptions.Item>
            <Descriptions.Item label="发布者ID">{selectedTask.publisherId}</Descriptions.Item>
            <Descriptions.Item label="最大接单人数">{selectedTask.maxAcceptors || 1}人</Descriptions.Item>
            <Descriptions.Item label="截止时间">
              {selectedTask.deadline ? new Date(selectedTask.deadline).toLocaleString() : '暂无'}
            </Descriptions.Item>
            <Descriptions.Item label="创建时间">
              {new Date(selectedTask.createTime).toLocaleString()}
            </Descriptions.Item>
            <Descriptions.Item label="任务描述" span={2}>
              {selectedTask.description}
            </Descriptions.Item>
          </Descriptions>
        )}
      </Modal>

      {/* 审核弹窗 */}
      <Modal
        title="任务审核"
        open={auditModalVisible}
        onOk={handleAudit}
        onCancel={() => {
          setAuditModalVisible(false)
          form.resetFields()
        }}
      >
        {selectedTask && (
          <Form form={form} layout="vertical">
            <p>任务标题: {selectedTask.title}</p>
            <p>任务赏金: ¥{selectedTask.rewardAmount}</p>
            <Form.Item
              name="approved"
              label="审核结果"
              rules={[{ required: true, message: '请选择审核结果' }]}
            >
              <Radio.Group>
                <Radio value={true}>通过</Radio>
                <Radio value={false}>拒绝</Radio>
              </Radio.Group>
            </Form.Item>
            <Form.Item
              name="reason"
              label="审核意见"
              rules={[{ required: true, message: '请输入审核意见' }]}
            >
              <TextArea rows={4} placeholder="请输入审核意见..." />
            </Form.Item>
          </Form>
        )}
      </Modal>
    </div>
  )
}
