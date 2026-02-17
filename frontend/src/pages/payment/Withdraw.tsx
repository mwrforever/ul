import { useState, useCallback, useMemo, useEffect } from 'react'
import { Card, Form, InputNumber, Input, Button, Radio, message, Divider, Alert, Space, Descriptions } from 'antd'
import { 
  WalletOutlined, 
  CheckCircleOutlined,
  BankOutlined,
  WechatOutlined,
  AlipayOutlined,
  InfoCircleOutlined
} from '@ant-design/icons'
import { paymentApi } from '@/api/payment'
import type { RadioChangeEvent } from 'antd'

const presetAmounts = [100, 200, 500, 1000, 2000, 5000]

interface WithdrawFormValues {
  amount: number
  paymentMethod: string
  accountNo: string
  accountName: string
}

function Withdraw() {
  const [loading, setLoading] = useState(false)
  const [form] = Form.useForm<WithdrawFormValues>()
  const [selectedAmount, setSelectedAmount] = useState<number | null>(null)
  const [paymentMethod, setPaymentMethod] = useState('bank')
  const [accountInfo, setAccountInfo] = useState<{ balance: number } | null>(null)

  // 获取账户信息
  useEffect(() => {
    const fetchAccount = async () => {
      try {
        const res = await paymentApi.getAccount()
        if (res.data.code === 200) {
          setAccountInfo(res.data.data)
        }
      } catch (error) {
        console.error('获取账户信息失败:', error)
      }
    }
    fetchAccount()
  }, [])

  const handleAmountSelect = useCallback((amount: number) => {
    setSelectedAmount(amount)
    form.setFieldsValue({ amount })
  }, [form])

  const handlePaymentMethodChange = useCallback((e: RadioChangeEvent) => {
    setPaymentMethod(e.target.value)
    // 清空账号输入
    form.setFieldsValue({ accountNo: '', accountName: '' })
  }, [form])

  const handleSubmit = useCallback(async (values: WithdrawFormValues) => {
    // 检查余额
    if (accountInfo && values.amount > accountInfo.balance) {
      message.error('提现金额不能超过账户余额')
      return
    }

    setLoading(true)
    try {
      const res = await paymentApi.createWithdraw(values.amount, values.paymentMethod, values.accountNo)
      if (res.data.code === 200) {
        message.success('提现申请已提交，预计1-3个工作日到账')
        form.resetFields()
        setSelectedAmount(null)
      } else {
        message.error('提现失败')
      }
    } catch (error) {
      message.error('提现失败，请稍后重试')
    } finally {
      setLoading(false)
    }
  }, [accountInfo, form])

  const handleMaxWithdraw = useCallback(() => {
    if (accountInfo) {
      const maxAmount = Math.floor(accountInfo.balance)
      setSelectedAmount(maxAmount)
      form.setFieldsValue({ amount: maxAmount })
    }
  }, [accountInfo, form])

  const paymentMethods = useMemo(() => [
    { value: 'bank', label: '银行卡', icon: <BankOutlined style={{ color: '#ff6a00', fontSize: 24 }} /> },
    { value: 'wechat', label: '微信零钱', icon: <WechatOutlined style={{ color: '#07c160', fontSize: 24 }} /> },
    { value: 'alipay', label: '支付宝', icon: <AlipayOutlined style={{ color: '#1677ff', fontSize: 24 }} /> },
  ], [])

  const currentAmount = form.getFieldValue('amount') || 0
  const fee = currentAmount * 0.005 // 0.5%手续费
  const actualAmount = currentAmount - fee

  return (
    <div style={{ maxWidth: 800, margin: '0 auto', padding: '24px 0' }}>
      <Card 
        title={<><WalletOutlined /> 账户提现</>}
        className="withdraw-card"
      >
        {/* 账户余额展示 */}
        <Alert
          message={
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>账户余额</span>
              <span style={{ fontSize: 24, fontWeight: 'bold', color: '#52c41a' }}>
                ¥{accountInfo?.balance.toFixed(2) || '0.00'}
              </span>
            </div>
          }
          type="success"
          showIcon
          icon={<WalletOutlined />}
          style={{ marginBottom: 24 }}
        />

        <Alert
          message="提现说明"
          description="提现申请将在1-3个工作日内处理完成，手续费为提现金额的0.5%，最低1元。请确保提现账号信息准确无误。"
          type="info"
          showIcon
          icon={<InfoCircleOutlined />}
          style={{ marginBottom: 24 }}
        />

        <Form 
          form={form} 
          layout="vertical" 
          onFinish={handleSubmit}
          initialValues={{ paymentMethod: 'bank' }}
        >
          {/* 快捷金额选择 */}
          <Form.Item label="选择提现金额">
            <Space wrap>
              {presetAmounts.map((amount) => (
                <Button
                  key={amount}
                  type={selectedAmount === amount ? 'primary' : 'default'}
                  size="large"
                  onClick={() => handleAmountSelect(amount)}
                  style={{ minWidth: 100 }}
                  disabled={accountInfo ? amount > accountInfo.balance : false}
                >
                  ¥{amount}
                </Button>
              ))}
              <Button
                type="link"
                size="large"
                onClick={handleMaxWithdraw}
              >
                全部提现
              </Button>
            </Space>
          </Form.Item>

          {/* 自定义金额 */}
          <Form.Item 
            label="或输入自定义金额" 
            name="amount" 
            rules={[
              { required: true, message: '请输入提现金额' },
              { type: 'number', min: 1, message: '提现金额至少1元' },
              { type: 'number', max: 50000, message: '单次提现不能超过5万元' }
            ]}
          >
            <InputNumber 
              min={1} 
              max={50000} 
              precision={2} 
              style={{ width: '100%' }} 
              placeholder="请输入提现金额"
              size="large"
              prefix="¥"
              onChange={(value) => setSelectedAmount(value as number)}
            />
          </Form.Item>

          <Divider />

          {/* 提现方式 */}
          <Form.Item 
            label="选择提现方式" 
            name="paymentMethod" 
            rules={[{ required: true, message: '请选择提现方式' }]}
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
                    </Space>
                  </Radio.Button>
                ))}
              </Space>
            </Radio.Group>
          </Form.Item>

          {/* 账号信息 */}
          {paymentMethod === 'bank' && (
            <>
              <Form.Item 
                label="开户姓名" 
                name="accountName" 
                rules={[{ required: true, message: '请输入开户姓名' }]}
              >
                <Input placeholder="请输入银行卡开户姓名" size="large" />
              </Form.Item>
              <Form.Item 
                label="银行卡号" 
                name="accountNo" 
                rules={[
                  { required: true, message: '请输入银行卡号' },
                  { pattern: /^\d{16,19}$/, message: '请输入正确的银行卡号' }
                ]}
              >
                <Input placeholder="请输入银行卡号" size="large" maxLength={19} />
              </Form.Item>
            </>
          )}

          {paymentMethod === 'wechat' && (
            <Form.Item 
              label="微信号" 
              name="accountNo" 
              rules={[{ required: true, message: '请输入微信号' }]}
            >
              <Input placeholder="请输入微信号" size="large" />
            </Form.Item>
          )}

          {paymentMethod === 'alipay' && (
            <Form.Item 
              label="支付宝账号" 
              name="accountNo" 
              rules={[
                { required: true, message: '请输入支付宝账号' },
                { pattern: /^1[3-9]\d{9}$|^[\w.-]+@[\w.-]+\.\w+$/, message: '请输入正确的手机号或邮箱' }
              ]}
            >
              <Input placeholder="请输入支付宝手机号或邮箱" size="large" />
            </Form.Item>
          )}

          <Divider />

          {/* 提现金额统计 */}
          <div style={{ background: '#f6ffed', padding: 16, borderRadius: 8, marginBottom: 24 }}>
            <Descriptions column={1} labelStyle={{ color: '#666' }}>
              <Descriptions.Item label="提现金额">
                <span style={{ fontSize: 20, fontWeight: 'bold', color: '#333' }}>¥{currentAmount.toFixed(2)}</span>
              </Descriptions.Item>
              <Descriptions.Item label="手续费 (0.5%)">
                <span style={{ color: '#ff4d4f' }}>- ¥{Math.max(fee, 1).toFixed(2)}</span>
              </Descriptions.Item>
              <Descriptions.Item label="实际到账">
                <span style={{ fontSize: 24, fontWeight: 'bold', color: '#52c41a' }}>¥{Math.max(actualAmount - 1, 0).toFixed(2)}</span>
              </Descriptions.Item>
            </Descriptions>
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
              disabled={accountInfo ? currentAmount > accountInfo.balance : false}
            >
              确认提现
            </Button>
          </Form.Item>
        </Form>

        {/* 提现说明 */}
        <Divider />
        <div style={{ color: '#666', fontSize: 14 }}>
          <h4 style={{ marginBottom: 12 }}>提现规则：</h4>
          <ul style={{ paddingLeft: 20, lineHeight: 2 }}>
            <li>提现金额将在1-3个工作日内到账</li>
            <li>手续费为提现金额的0.5%，最低1元</li>
            <li>单笔提现金额最低1元，最高5万元</li>
            <li>请确保提现账号信息准确无误，因账号错误导致的损失由用户自行承担</li>
            <li>如有疑问，请联系客服：400-xxx-xxxx</li>
          </ul>
        </div>
      </Card>
    </div>
  )
}

export default Withdraw
