import { useState, useCallback, useMemo } from 'react'
import { Card, Form, InputNumber, Button, Radio, message, Divider, Statistic, Alert, Space, Tag } from 'antd'
import { 
  WalletOutlined, 
  SafetyOutlined, 
  CheckCircleOutlined,
  WechatOutlined,
  AlipayOutlined,
  CreditCardOutlined
} from '@ant-design/icons'
import { paymentApi } from '@/api/payment'
import type { RadioChangeEvent } from 'antd'

const presetAmounts = [50, 100, 200, 500, 1000, 2000]

interface RechargeFormValues {
  amount: number
  paymentMethod: string
}

function Recharge() {
  const [loading, setLoading] = useState(false)
  const [form] = Form.useForm<RechargeFormValues>()
  const [selectedAmount, setSelectedAmount] = useState<number | null>(null)

  const handleAmountSelect = useCallback((amount: number) => {
    setSelectedAmount(amount)
    form.setFieldsValue({ amount })
  }, [form])

  const handlePaymentMethodChange = useCallback((e: RadioChangeEvent) => {
    // 支付方式变更处理
    console.log('Payment method changed:', e.target.value)
  }, [])

  const handleSubmit = useCallback(async (values: RechargeFormValues) => {
    setLoading(true)
    try {
      const res = await paymentApi.createRecharge(values.amount, values.paymentMethod)
      if (res.data.code === 200) {
        message.success('充值订单创建成功，请完成支付')
        form.resetFields()
        setSelectedAmount(null)
      } else {
        message.error('充值失败')
      }
    } catch (error) {
      message.error('充值失败，请稍后重试')
    } finally {
      setLoading(false)
    }
  }, [form])

  const paymentMethods = useMemo(() => [
    { value: 'wechat', label: '微信支付', icon: <WechatOutlined style={{ color: '#07c160', fontSize: 24 }} /> },
    { value: 'alipay', label: '支付宝', icon: <AlipayOutlined style={{ color: '#1677ff', fontSize: 24 }} /> },
    { value: 'bank', label: '银行卡', icon: <CreditCardOutlined style={{ color: '#ff6a00', fontSize: 24 }} /> },
  ], [])

  return (
    <div style={{ maxWidth: 800, margin: '0 auto', padding: '24px 0' }}>
      <Card 
        title={<><WalletOutlined /> 账户充值</>}
        className="recharge-card"
      >
        <Alert
          message="安全提示"
          description="充值金额将实时到账，支持微信、支付宝、银行卡等多种支付方式。充值后资金可用于发布任务、支付赏金等。"
          type="info"
          showIcon
          icon={<SafetyOutlined />}
          style={{ marginBottom: 24 }}
        />

        <Form 
          form={form} 
          layout="vertical" 
          onFinish={handleSubmit}
          initialValues={{ paymentMethod: 'wechat' }}
        >
          {/* 快捷金额选择 */}
          <Form.Item label="选择充值金额">
            <Space wrap>
              {presetAmounts.map((amount) => (
                <Button
                  key={amount}
                  type={selectedAmount === amount ? 'primary' : 'default'}
                  size="large"
                  onClick={() => handleAmountSelect(amount)}
                  style={{ minWidth: 100 }}
                >
                  ¥{amount}
                </Button>
              ))}
            </Space>
          </Form.Item>

          {/* 自定义金额 */}
          <Form.Item 
            label="或输入自定义金额" 
            name="amount" 
            rules={[
              { required: true, message: '请输入充值金额' },
              { type: 'number', min: 0.01, message: '金额必须大于0' },
              { type: 'number', max: 100000, message: '单次充值不能超过10万元' }
            ]}
          >
            <InputNumber 
              min={0.01} 
              max={100000} 
              precision={2} 
              style={{ width: '100%' }} 
              placeholder="请输入充值金额"
              size="large"
              prefix="¥"
              onChange={(value) => setSelectedAmount(value as number)}
            />
          </Form.Item>

          <Divider />

          {/* 支付方式 */}
          <Form.Item 
            label="选择支付方式" 
            name="paymentMethod" 
            rules={[{ required: true, message: '请选择支付方式' }]}
          >
            <Radio.Group onChange={handlePaymentMethodChange} style={{ width: '100%' }}>
              <Space direction="vertical" style={{ width: '100%' }}>
                {paymentMethods.map((method) => (
                  <Radio.Button 
                    key={method.value} 
                    value={method.value}
                    style={{ 
                      width: '100%', 
                      height: 60, 
                      display: 'flex', 
                      alignItems: 'center',
                      padding: '0 16px'
                    }}
                  >
                    <Space size="middle">
                      {method.icon}
                      <span style={{ fontSize: 16 }}>{method.label}</span>
                      {method.value === 'wechat' && (
                        <Tag color="green">推荐</Tag>
                      )}
                    </Space>
                  </Radio.Button>
                ))}
              </Space>
            </Radio.Group>
          </Form.Item>

          <Divider />

          {/* 充值统计 */}
          <div style={{ background: '#f6ffed', padding: 16, borderRadius: 8, marginBottom: 24 }}>
            <Statistic
              title="充值金额"
              value={form.getFieldValue('amount') || 0}
              precision={2}
              prefix="¥"
              valueStyle={{ color: '#52c41a', fontSize: 32 }}
            />
          </div>

          {/* 提交按钮 */}
          <Form.Item>
            <Button 
              type="primary" 
              htmlType="submit" 
              loading={loading}
              size="large"
              block
              icon={<CheckCircleOutlined />}
            >
              确认充值
            </Button>
          </Form.Item>
        </Form>

        {/* 充值说明 */}
        <Divider />
        <div style={{ color: '#666', fontSize: 14 }}>
          <h4 style={{ marginBottom: 12 }}>充值说明：</h4>
          <ul style={{ paddingLeft: 20, lineHeight: 2 }}>
            <li>充值金额实时到账，可用于发布任务、支付赏金等</li>
            <li>支持微信、支付宝、银行卡等多种支付方式</li>
            <li>充值后如需提现，请前往"我的钱包-提现"页面</li>
            <li>如有疑问，请联系客服：400-xxx-xxxx</li>
          </ul>
        </div>
      </Card>
    </div>
  )
}

export default Recharge
