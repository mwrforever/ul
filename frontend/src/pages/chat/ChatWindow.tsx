import { useState, useEffect, useCallback, useRef } from 'react'
import { Card, Input, Button, Avatar, Empty, Skeleton, message } from 'antd'
import { SendOutlined, UserOutlined, ArrowLeftOutlined } from '@ant-design/icons'
import { useParams, useNavigate } from 'react-router-dom'
import { chatApi } from '@/api/chat'
import type { ChatMessage } from '@/api/chat'

interface Message {
  id: number
  content: string
  senderId: number
  messageType: string
  createTime: string
  isSelf: boolean
}

export default function ChatWindow() {
  const { sessionId } = useParams<{ sessionId: string }>()
  const navigate = useNavigate()
  const [messages, setMessages] = useState<Message[]>([])
  const [inputValue, setInputValue] = useState('')
  const [loading, setLoading] = useState(false)
  const [sending, setSending] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const currentUserId = 1 // TODO: 从全局状态获取当前用户ID

  const fetchMessages = useCallback(async () => {
    if (!sessionId) return
    setLoading(true)
    try {
      const res = await chatApi.getMessages(Number(sessionId))
      if (res.data.code === 200) {
        const formattedMessages = res.data.data.map((msg: ChatMessage) => ({
          ...msg,
          isSelf: msg.senderId === currentUserId
        }))
        setMessages(formattedMessages)
      }
    } catch (error) {
      message.error('获取消息失败')
    } finally {
      setLoading(false)
    }
  }, [sessionId, currentUserId])

  useEffect(() => {
    fetchMessages()
  }, [fetchMessages])

  useEffect(() => {
    // 滚动到底部
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = async () => {
    if (!inputValue.trim() || !sessionId) return
    
    setSending(true)
    try {
      const res = await chatApi.sendMessage(Number(sessionId), 'TEXT', inputValue.trim())
      if (res.data.code === 200) {
        setInputValue('')
        // 添加新消息到列表
        const newMessage: Message = {
          ...res.data.data,
          isSelf: true
        }
        setMessages(prev => [...prev, newMessage])
      }
    } catch (error) {
      message.error('发送失败')
    } finally {
      setSending(false)
    }
  }

  const formatTime = (time: string) => {
    const date = new Date(time)
    return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
  }

  if (loading) {
    return (
      <div style={{ padding: '24px 0' }}>
        <Skeleton active paragraph={{ rows: 10 }} />
      </div>
    )
  }

  return (
    <div style={{ padding: '24px 0', height: 'calc(100vh - 200px)' }}>
      <Card 
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <Button 
              type="text" 
              icon={<ArrowLeftOutlined />}
              onClick={() => navigate('/messages')}
            />
            <span>聊天窗口</span>
          </div>
        }
        style={{ height: '100%', display: 'flex', flexDirection: 'column' }}
        bodyStyle={{ flex: 1, display: 'flex', flexDirection: 'column', padding: 0 }}
      >
        {/* 消息列表 */}
        <div style={{ 
          flex: 1, 
          overflowY: 'auto', 
          padding: '16px',
          background: '#f5f5f5'
        }}>
          {messages.length === 0 ? (
            <Empty description="暂无消息，开始聊天吧" />
          ) : (
            <div>
              {messages.map((msg, index) => {
                const showTime = index === 0 || 
                  new Date(msg.createTime).getTime() - new Date(messages[index - 1].createTime).getTime() > 5 * 60 * 1000
                
                return (
                  <div key={msg.id}>
                    {showTime && (
                      <div style={{ 
                        textAlign: 'center', 
                        margin: '16px 0',
                        color: '#999',
                        fontSize: 12
                      }}>
                        {formatTime(msg.createTime)}
                      </div>
                    )}
                    <div style={{
                      display: 'flex',
                      justifyContent: msg.isSelf ? 'flex-end' : 'flex-start',
                      marginBottom: 16,
                      gap: 8
                    }}>
                      {!msg.isSelf && (
                        <Avatar size={36} icon={<UserOutlined />} />
                      )}
                      <div style={{
                        maxWidth: '70%',
                        padding: '10px 14px',
                        borderRadius: msg.isSelf ? '12px 12px 2px 12px' : '12px 12px 12px 2px',
                        background: msg.isSelf ? '#1890ff' : '#fff',
                        color: msg.isSelf ? '#fff' : '#333',
                        wordBreak: 'break-word',
                        boxShadow: '0 1px 2px rgba(0,0,0,0.1)'
                      }}>
                        {msg.content}
                      </div>
                      {msg.isSelf && (
                        <Avatar size={36} icon={<UserOutlined />} />
                      )}
                    </div>
                  </div>
                )
              })}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* 输入框 */}
        <div style={{ 
          padding: '12px 16px', 
          borderTop: '1px solid #e8e8e8',
          background: '#fff'
        }}>
          <div style={{ display: 'flex', gap: 12 }}>
            <Input.TextArea
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="输入消息..."
              autoSize={{ minRows: 1, maxRows: 4 }}
              onPressEnter={(e) => {
                if (!e.shiftKey) {
                  e.preventDefault()
                  handleSend()
                }
              }}
              style={{ flex: 1 }}
            />
            <Button
              type="primary"
              icon={<SendOutlined />}
              onClick={handleSend}
              loading={sending}
              disabled={!inputValue.trim()}
            >
              发送
            </Button>
          </div>
        </div>
      </Card>
    </div>
  )
}
