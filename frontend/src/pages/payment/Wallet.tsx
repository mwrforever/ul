import { useState, useEffect, useCallback } from 'react'
import { Card, Button, List, Tag, Space, Statistic, Row, Col, Empty, Skeleton, message } from 'antd'
import { 
  ArrowUpOutlined, 
  ArrowDownOutlined, 
  PlusOutlined, 
  MinusOutlined,
  HistoryOutlined,
  SafetyOutlined
} from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import { paymentApi } from '@/api/payment'
import type { AccountInfo, TransactionInfo } from '@/api/payment'

export default function Wallet() {
  const navigate = useNavigate()
  const [account, setAccount] = useState<AccountInfo | null>(null)
  const [transactions, setTransactions] = useState<TransactionInfo[]>([])
  const [loading, setLoading] = useState(false)

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const [accountRes, transactionRes] = await Promise.all([
        paymentApi.getAccount(),
        paymentApi.getTransactions(),
      ])
      if (accountRes.data.code === 200) {
        setAccount(accountRes.data.data)
      }
      if (transactionRes.data.code === 200) {
        setTransactions(transactionRes.data.data || [])
      }
    } catch (error) {
      message.error('获取钱包信息失败')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const getTransactionTag = (type: string) => {
    const typeMap: Record<string, { color: string; text: string; icon: React.ReactNode }> = {
      RECHARGE: { color: 'green', text: '充值', icon: <PlusOutlined /> },
      WITHDRAW: { color: 'red', text: '提现', icon: <MinusOutlined /> },
      REWARD: { color: 'blue', text: '赏金', icon: <ArrowDownOutlined /> },
      PAYMENT: { color: 'orange', text: '支付', icon: <ArrowUpOutlined /> },
      REFUND: { color: 'cyan', text: '退款', icon: <ArrowDownOutlined /> },
      DEPOSIT: { color: 'purple', text: '保证金', icon: <SafetyOutlined /> },
    }
    const config = typeMap[type] || { color: 'default', text: type, icon: null }
    return <Tag color={config.color} icon={config.icon}>{config.text}</Tag>
  }

  if (loading) {
    return (
      <div style={{ padding: '24px 0' }}>
        <Skeleton active paragraph={{ rows: 10 }} />
      </div>
    )
  }

  return (
    <div style={{ padding: '24px 0' }}>
      {/* 账户概览 */}
      <Row gutter={[16, 16]}>
        <Col xs={24} md={8}>
          <Card>
            <Statistic
              title="账户余额"
              value={account?.balance || 0}
              precision={2}
              prefix="¥"
              valueStyle={{ color: '#ff5000', fontSize: 32 }}
            />
            <div style={{ marginTop: 16 }}>
              <Space>
                <Button type="primary" icon={<PlusOutlined />} onClick={() => navigate('/wallet/recharge')}>
                  充值
                </Button>
                <Button icon={<MinusOutlined />} onClick={() => navigate('/wallet/withdraw')}>
                  提现
                </Button>
              </Space>
            </div>
          </Card>
        </Col>
        <Col xs={24} md={8}>
          <Card>
            <Statistic
              title="冻结金额"
              value={account?.frozenAmount || 0}
              precision={2}
              prefix="¥"
              valueStyle={{ color: '#faad14' }}
            />
            <p style={{ marginTop: 8, color: '#999', fontSize: 12 }}>
              包含任务保证金和待结算金额
            </p>
          </Card>
        </Col>
        <Col xs={24} md={8}>
          <Card>
            <Statistic
              title="累计充值"
              value={account?.totalRecharge || 0}
              precision={2}
              prefix="¥"
              valueStyle={{ color: '#52c41a' }}
            />
            <p style={{ marginTop: 8, color: '#999', fontSize: 12 }}>
              累计提现: ¥{account?.totalWithdraw || 0}
            </p>
          </Card>
        </Col>
      </Row>

      {/* 交易记录 */}
      <Card 
        title={<><HistoryOutlined /> 交易记录</>} 
        style={{ marginTop: 24 }}
      >
        {transactions.length === 0 ? (
          <Empty description="暂无交易记录" />
        ) : (
          <List
            itemLayout="horizontal"
            dataSource={transactions}
            renderItem={(item) => (
              <List.Item>
                <List.Item.Meta
                  avatar={getTransactionTag(item.type)}
                  title={
                    <Space>
                      <span>{item.remark || '交易'}</span>
                      <span style={{ 
                        color: item.amount > 0 ? '#52c41a' : '#ff4d4f',
                        fontWeight: 'bold'
                      }}>
                        {item.amount > 0 ? '+' : ''}{item.amount}
                      </span>
                    </Space>
                  }
                  description={
                    <Space direction="vertical" size="small">
                      <span style={{ fontSize: 12, color: '#999' }}>
                        流水号: {item.transactionNo}
                      </span>
                      <span style={{ fontSize: 12, color: '#999' }}>
                        余额: ¥{item.balance} | {new Date(item.createTime).toLocaleString()}
                      </span>
                    </Space>
                  }
                />
              </List.Item>
            )}
          />
        )}
      </Card>

      {/* 安全提示 */}
      <Card style={{ marginTop: 24 }}>
        <Space>
          <SafetyOutlined style={{ color: '#52c41a', fontSize: 24 }} />
          <div>
            <p style={{ margin: 0, fontWeight: 500 }}>资金安全提示</p>
            <p style={{ margin: 0, color: '#999', fontSize: 12 }}>
              平台采用银行级加密技术保护您的资金安全，所有交易均经过严格审核
            </p>
          </div>
        </Space>
      </Card>
    </div>
  )
}
