import { useState } from 'react'
import { Card, Form, Input, Select, DatePicker, InputNumber, Button, Steps, message, Divider, Alert } from 'antd'
import { CheckCircleOutlined, DollarOutlined, FileTextOutlined, SafetyOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import { taskApi } from '@/api/task'
import type { TaskCreateParams } from '@/api/task'

const { Option } = Select
const { TextArea } = Input
const { Step } = Steps

const categories = [
  { value: 1, label: '校园服务' },
  { value: 2, label: '设计创意' },
  { value: 3, label: '生活服务' },
  { value: 4, label: '技术开发' },
  { value: 5, label: '文案写作' },
  { value: 6, label: '推广营销' },
  { value: 7, label: '影音游戏' },
]

export default function TaskPublish() {
  const navigate = useNavigate()
  const [form] = Form.useForm()
  const [currentStep, setCurrentStep] = useState(0)
  const [submitting, setSubmitting] = useState(false)
  const [rewardAmount, setRewardAmount] = useState(0)

  // 计算保证金
  const calculateDeposit = (amount: number) => {
    return Math.max(amount * 0.1, 10) // 最低10元，赏金的10%
  }

  const handleNext = async () => {
    try {
      await form.validateFields()
      setCurrentStep(currentStep + 1)
    } catch (error) {
      // 验证失败
    }
  }

  const handlePrev = () => {
    setCurrentStep(currentStep - 1)
  }

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields()
      setSubmitting(true)

      const params: TaskCreateParams = {
        title: values.title,
        description: values.description,
        categoryId: values.categoryId,
        rewardAmount: values.rewardAmount,
        maxAcceptors: values.maxAcceptors || 1,
        deadline: values.deadline?.format('YYYY-MM-DD HH:mm:ss'),
      }

      const res = await taskApi.create(params)
      if (res.data.code === 200) {
        message.success('任务发布成功！')
        navigate(`/task/${res.data.data.id}`)
      } else {
        message.error(res.data.message || '发布失败')
      }
    } catch (error) {
      message.error('发布失败，请检查表单信息')
    } finally {
      setSubmitting(false)
    }
  }

  const steps = [
    {
      title: '填写任务',
      icon: <FileTextOutlined />,
      content: (
        <Form
          form={form}
          layout="vertical"
          style={{ maxWidth: 600, margin: '0 auto' }}
        >
          <Form.Item
            name="title"
            label="任务标题"
            rules={[
              { required: true, message: '请输入任务标题' },
              { min: 5, message: '标题至少5个字符' },
              { max: 100, message: '标题最多100个字符' },
            ]}
          >
            <Input placeholder="请简要描述您的任务需求，如：Python数据分析代写" />
          </Form.Item>

          <Form.Item
            name="categoryId"
            label="任务分类"
            rules={[{ required: true, message: '请选择任务分类' }]}
          >
            <Select placeholder="请选择任务分类">
              {categories.map(cat => (
                <Option key={cat.value} value={cat.value}>{cat.label}</Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            name="description"
            label="任务描述"
            rules={[
              { required: true, message: '请输入任务描述' },
              { min: 20, message: '描述至少20个字符' },
            ]}
          >
            <TextArea
              rows={6}
              placeholder="请详细描述您的任务需求，包括：&#10;1. 具体要求和期望结果&#10;2. 交付时间和格式&#10;3. 其他特殊说明"
            />
          </Form.Item>

          <Form.Item
            name="deadline"
            label="截止时间"
            rules={[{ required: true, message: '请选择截止时间' }]}
          >
            <DatePicker
              showTime
              style={{ width: '100%' }}
              placeholder="选择任务截止时间"
              disabledDate={(current) => current ? current.valueOf() < Date.now() : false}
            />
          </Form.Item>
        </Form>
      ),
    },
    {
      title: '设置赏金',
      icon: <DollarOutlined />,
      content: (
        <Form
          form={form}
          layout="vertical"
          style={{ maxWidth: 600, margin: '0 auto' }}
        >
          <Form.Item
            name="rewardAmount"
            label="任务赏金"
            rules={[
              { required: true, message: '请输入任务赏金' },
              { type: 'number', min: 1, message: '赏金至少1元' },
            ]}
          >
            <InputNumber
              style={{ width: '100%' }}
              min={1}
              precision={2}
              prefix="¥"
              placeholder="请输入您愿意支付的赏金金额"
              onChange={(value) => setRewardAmount(Number(value) || 0)}
            />
          </Form.Item>

          <Form.Item
            name="maxAcceptors"
            label="最大接单人数"
            rules={[{ required: true, message: '请选择最大接单人数' }]}
            initialValue={1}
          >
            <Select placeholder="请选择最大接单人数">
              <Option value={1}>1人（单人任务）</Option>
              <Option value={3}>3人（小团队）</Option>
              <Option value={5}>5人（中等团队）</Option>
              <Option value={10}>10人（大团队）</Option>
            </Select>
          </Form.Item>

          <Divider />

          <Alert
            message="保证金说明"
            description={
              <div>
                <p>为保障交易安全，发布任务需要支付保证金：</p>
                <p>• 保证金金额：¥{calculateDeposit(rewardAmount).toFixed(2)}（赏金的10%，最低10元）</p>
                <p>• 保证金将在任务完成后全额退还</p>
                <p>• 如任务取消，保证金将在审核后退还</p>
              </div>
            }
            type="info"
            showIcon
            icon={<SafetyOutlined />}
          />
        </Form>
      ),
    },
    {
      title: '确认发布',
      icon: <CheckCircleOutlined />,
      content: (
        <div style={{ maxWidth: 600, margin: '0 auto' }}>
          <Alert
            message="发布前请确认"
            description="任务发布后，平台将进行审核，审核通过后开始招募接单者。请确保您的任务描述清晰、赏金合理。"
            type="warning"
            showIcon
            style={{ marginBottom: 24 }}
          />
          <Card title="任务预览">
            <Form form={form} layout="vertical">
              <Form.Item label="任务标题">
                <span style={{ fontWeight: 500 }}>{form.getFieldValue('title')}</span>
              </Form.Item>
              <Form.Item label="任务分类">
                <span>{categories.find(c => c.value === form.getFieldValue('categoryId'))?.label}</span>
              </Form.Item>
              <Form.Item label="任务赏金">
                <span style={{ color: '#ff5000', fontSize: 18, fontWeight: 'bold' }}>
                  ¥{form.getFieldValue('rewardAmount')}
                </span>
              </Form.Item>
              <Form.Item label="保证金">
                <span>¥{calculateDeposit(form.getFieldValue('rewardAmount') || 0).toFixed(2)}</span>
              </Form.Item>
              <Form.Item label="截止时间">
                <span>{form.getFieldValue('deadline')?.format('YYYY-MM-DD HH:mm:ss')}</span>
              </Form.Item>
              <Form.Item label="最大接单人数">
                <span>{form.getFieldValue('maxAcceptors')}人</span>
              </Form.Item>
            </Form>
          </Card>
        </div>
      ),
    },
  ]

  return (
    <div style={{ padding: '24px 0' }}>
      <Card title="发布任务" style={{ maxWidth: 900, margin: '0 auto' }}>
        <Steps current={currentStep} style={{ marginBottom: 40 }}>
          {steps.map(step => (
            <Step key={step.title} title={step.title} icon={step.icon} />
          ))}
        </Steps>

        <div className="steps-content" style={{ minHeight: 300 }}>
          {steps[currentStep].content}
        </div>

        <div className="steps-action" style={{ textAlign: 'center', marginTop: 40 }}>
          {currentStep > 0 && (
            <Button style={{ marginRight: 8 }} onClick={handlePrev}>
              上一步
            </Button>
          )}
          {currentStep < steps.length - 1 && (
            <Button type="primary" onClick={handleNext}>
              下一步
            </Button>
          )}
          {currentStep === steps.length - 1 && (
            <Button type="primary" loading={submitting} onClick={handleSubmit}>
              确认发布
            </Button>
          )}
        </div>
      </Card>
    </div>
  )
}
