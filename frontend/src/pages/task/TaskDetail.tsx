import { useState, useEffect, useCallback } from 'react'
import { Card, Tag, Button, Space, Avatar, Divider, Steps, Timeline, message, Modal, Input, Skeleton, Breadcrumb } from 'antd'
import { UserOutlined, ClockCircleOutlined, EyeOutlined, TeamOutlined, SafetyOutlined, MessageOutlined, CheckCircleOutlined } from '@ant-design/icons'
import { useParams, useNavigate } from 'react-router-dom'
import { taskApi } from '@/api/task'
import type { TaskEntity } from '@/api/task'

const { TextArea } = Input
const { Step } = Steps

export default function TaskDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [task, setTask] = useState<TaskEntity | null>(null)
  const [loading, setLoading] = useState(false)
  const [applyModalVisible, setApplyModalVisible] = useState(false)
  const [applyReason, setApplyReason] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const fetchTaskDetail = useCallback(async () => {
    if (!id) return
    setLoading(true)
    try {
      const res = await taskApi.getById(Number(id))
      if (res.data.code === 200) {
        setTask(res.data.data)
      }
    } catch (error) {
      message.error('获取任务详情失败')
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    fetchTaskDetail()
  }, [fetchTaskDetail])

  const handleApply = async () => {
    if (!id) return
    setSubmitting(true)
    try {
      const res = await taskApi.apply(Number(id))
      if (res.data.code === 200) {
        message.success('申请成功，请等待发布者审核')
        setApplyModalVisible(false)
        fetchTaskDetail()
      } else {
        message.error(res.data.message || '申请失败')
      }
    } catch (error) {
      message.error('申请失败，请稍后重试')
    } finally {
      setSubmitting(false)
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
      CANCELLED: { color: 'default', text: '已取消' },
    }
    const config = statusMap[status] || { color: 'default', text: status }
    return <Tag color={config.color}>{config.text}</Tag>
  }

  const getCurrentStep = (status: string) => {
    const stepMap: Record<string, number> = {
      PENDING_PAYMENT: 0,
      PENDING_AUDIT: 1,
      AUDITING: 1,
      RECRUITING: 2,
      IN_PROGRESS: 3,
      COMPLETED: 4,
    }
    return stepMap[status] || 0
  }

  if (loading) {
    return (
      <div style={{ padding: '24px 0' }}>
        <Skeleton active paragraph={{ rows: 10 }} />
      </div>
    )
  }

  if (!task) {
    return (
      <div style={{ padding: '24px 0', textAlign: 'center' }}>
        <p>任务不存在或已被删除</p>
        <Button type="primary" onClick={() => navigate('/category')}>
          返回任务列表
        </Button>
      </div>
    )
  }

  return (
    <div style={{ padding: '24px 0' }}>
      <Breadcrumb style={{ marginBottom: 16 }}>
        <Breadcrumb.Item>首页</Breadcrumb.Item>
        <Breadcrumb.Item>任务列表</Breadcrumb.Item>
        <Breadcrumb.Item>任务详情</Breadcrumb.Item>
      </Breadcrumb>

      <div style={{ display: 'flex', gap: 24 }}>
        {/* 左侧主要内容 */}
        <div style={{ flex: 1 }}>
          <Card>
            <div style={{ marginBottom: 16 }}>
              <Space>
                {getStatusTag(task.status)}
                <span style={{ fontSize: 12, color: '#999' }}>
                  任务编号: {task.id}
                </span>
              </Space>
            </div>
            <h1 style={{ fontSize: 24, fontWeight: 600, marginBottom: 16 }}>
              {task.title}
            </h1>
            <div style={{ marginBottom: 24 }}>
              <Space size="large">
                <span><EyeOutlined /> {task.viewCount || 0} 浏览</span>
                <span><TeamOutlined /> {task.applyCount || 0} 人申请</span>
                <span><ClockCircleOutlined /> {new Date(task.createTime).toLocaleDateString()} 发布</span>
              </Space>
            </div>
            <Divider />
            <div style={{ fontSize: 14, lineHeight: 2, color: '#333' }}>
              {task.description}
            </div>
          </Card>

          {/* 任务进度 */}
          <Card style={{ marginTop: 24 }} title="任务进度">
            <Steps current={getCurrentStep(task.status)}>
              <Step title="发布任务" description="提交任务信息" />
              <Step title="平台审核" description="等待审核通过" />
              <Step title="招募接单" description="等待接单者申请" />
              <Step title="任务执行" description="开始执行任务" />
              <Step title="任务完成" description="确认任务完成" />
            </Steps>
          </Card>

          {/* 申请列表 */}
          <Card style={{ marginTop: 24 }} title="申请记录">
            <Timeline>
              <Timeline.Item>
                <p>任务发布成功</p>
                <p style={{ color: '#999', fontSize: 12 }}>{new Date(task.createTime).toLocaleString()}</p>
              </Timeline.Item>
              {task.status !== 'PENDING_PAYMENT' && task.status !== 'PENDING_AUDIT' && (
                <Timeline.Item>
                  <p>任务审核通过</p>
                  <p style={{ color: '#999', fontSize: 12 }}>平台审核通过，开始招募</p>
                </Timeline.Item>
              )}
            </Timeline>
          </Card>
        </div>

        {/* 右侧信息栏 */}
        <div style={{ width: 320 }}>
          <Card>
            <div style={{ textAlign: 'center', marginBottom: 24 }}>
              <div style={{ fontSize: 32, color: '#ff5000', fontWeight: 'bold' }}>
                ¥{task.rewardAmount}
              </div>
              <div style={{ color: '#999', marginTop: 8 }}>
                保证金: ¥{task.depositAmount || 0}
              </div>
            </div>
            <Space direction="vertical" style={{ width: '100%' }}>
              {task.status === 'RECRUITING' && (
                <Button 
                  type="primary" 
                  size="large" 
                  block
                  onClick={() => setApplyModalVisible(true)}
                >
                  立即申请接单
                </Button>
              )}
              {task.status === 'IN_PROGRESS' && (
                <Button type="primary" size="large" block disabled>
                  任务进行中
                </Button>
              )}
              {task.status === 'COMPLETED' && (
                <Button type="default" size="large" block disabled icon={<CheckCircleOutlined />}>
                  任务已完成
                </Button>
              )}
              <Button size="large" block icon={<MessageOutlined />} onClick={() => navigate('/messages')}>
                联系发布者
              </Button>
            </Space>
            <Divider />
            <div style={{ fontSize: 12, color: '#666' }}>
              <p><SafetyOutlined /> 平台担保交易，资金安全有保障</p>
              <p>• 任务完成后赏金自动结算</p>
              <p>• 未完成任务保证金全额退还</p>
              <p>• 争议可申请平台介入</p>
            </div>
          </Card>

          <Card style={{ marginTop: 16 }} title="发布者信息">
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <Avatar size={48} icon={<UserOutlined />} />
              <div>
                <div style={{ fontWeight: 500 }}>用户{task.publisherId}</div>
                <div style={{ fontSize: 12, color: '#999' }}>发布者ID: {task.publisherId}</div>
              </div>
            </div>
          </Card>

          <Card style={{ marginTop: 16 }} title="任务信息">
            <div style={{ fontSize: 13, color: '#666', lineHeight: 2 }}>
              <p>任务分类: 分类{task.categoryId}</p>
              <p>最大接单人数: {task.maxAcceptors || 1}人</p>
              <p>截止时间: {task.deadline ? new Date(task.deadline).toLocaleDateString() : '暂无'}</p>
              <p>任务地点: {task.location || '不限'}</p>
            </div>
          </Card>
        </div>
      </div>

      {/* 申请弹窗 */}
      <Modal
        title="申请接单"
        open={applyModalVisible}
        onOk={handleApply}
        onCancel={() => setApplyModalVisible(false)}
        confirmLoading={submitting}
        okText="确认申请"
        cancelText="取消"
      >
        <p>您正在申请任务：{task.title}</p>
        <p>任务赏金：¥{task.rewardAmount}</p>
        <Divider />
        <p>申请理由（选填）：</p>
        <TextArea
          rows={4}
          value={applyReason}
          onChange={(e) => setApplyReason(e.target.value)}
          placeholder="请简要说明您的优势和完成计划..."
        />
      </Modal>
    </div>
  )
}
