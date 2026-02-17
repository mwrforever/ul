import { useState, useEffect, useCallback } from 'react'
import { Card, List, Avatar, Badge, Input, Button, Empty, Skeleton, message } from 'antd'
import { SearchOutlined, UserOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import { chatApi } from '@/api/chat'
import type { ChatSession } from '@/api/chat'

export default function ChatList() {
  const navigate = useNavigate()
  const [sessions, setSessions] = useState<ChatSession[]>([])
  const [loading, setLoading] = useState(false)
  const [searchKeyword, setSearchKeyword] = useState('')

  const fetchSessions = useCallback(async () => {
    setLoading(true)
    try {
      const res = await chatApi.getSessions()
      if (res.data.code === 200) {
        setSessions(res.data.data || [])
      }
    } catch (error) {
      message.error('获取会话列表失败')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchSessions()
  }, [fetchSessions])

  const filteredSessions = sessions.filter(session => 
    session.lastMessageContent?.toLowerCase().includes(searchKeyword.toLowerCase())
  )

  const formatTime = (time?: string) => {
    if (!time) return ''
    const date = new Date(time)
    const now = new Date()
    const diff = now.getTime() - date.getTime()
    
    // 小于1小时显示分钟
    if (diff < 60 * 60 * 1000) {
      const minutes = Math.floor(diff / (60 * 1000))
      return minutes < 1 ? '刚刚' : `${minutes}分钟前`
    }
    // 小于24小时显示小时
    if (diff < 24 * 60 * 60 * 1000) {
      return `${Math.floor(diff / (60 * 60 * 1000))}小时前`
    }
    // 小于7天显示星期几
    if (diff < 7 * 24 * 60 * 60 * 1000) {
      const days = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
      return days[date.getDay()]
    }
    // 否则显示日期
    return date.toLocaleDateString()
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
      <Card title="消息中心">
        <Input.Search
          placeholder="搜索聊天记录..."
          value={searchKeyword}
          onChange={(e) => setSearchKeyword(e.target.value)}
          style={{ marginBottom: 16 }}
          prefix={<SearchOutlined />}
        />

        {filteredSessions.length === 0 ? (
          <Empty 
            description={
              <div>
                <p>暂无消息</p>
                <Button type="primary" onClick={() => navigate('/category')}>
                  去浏览任务
                </Button>
              </div>
            }
          />
        ) : (
          <List
            itemLayout="horizontal"
            dataSource={filteredSessions}
            renderItem={(session) => (
              <List.Item
                style={{ cursor: 'pointer', padding: '16px' }}
                onClick={() => navigate(`/chat/${session.id}`)}
                className="chat-session-item"
              >
                <List.Item.Meta
                  avatar={
                    <Badge count={session.unreadCount} size="small">
                      <Avatar size={48} icon={<UserOutlined />} />
                    </Badge>
                  }
                  title={
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontWeight: session.unreadCount > 0 ? 600 : 400 }}>
                        用户{session.user1Id === session.user2Id ? session.user2Id : session.user1Id}
                      </span>
                      <span style={{ fontSize: 12, color: '#999' }}>
                        {formatTime(session.lastMessageTime)}
                      </span>
                    </div>
                  }
                  description={
                    <div style={{ 
                      color: session.unreadCount > 0 ? '#333' : '#999',
                      fontWeight: session.unreadCount > 0 ? 500 : 400,
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis'
                    }}>
                      {session.lastMessageContent || '暂无消息'}
                    </div>
                  }
                />
              </List.Item>
            )}
          />
        )}
      </Card>
    </div>
  )
}
