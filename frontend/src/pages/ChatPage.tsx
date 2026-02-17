import { Button, Card, Form, Input, List, Space, Tag, Typography, message } from 'antd';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { apiGet, apiPost } from '../services/http';
import { createChatClient } from '../services/ws';
import type { TRootState } from '../store';
import type { IChatMessage, IChatSession } from '../types/api';

interface IJoinSessionForm {
  sessionId: string;
}

const ChatPage = () => {
  const userId = useSelector((state: TRootState) => state.auth.userId);
  const [selectedSessionId, setSelectedSessionId] = useState<string>('session_123');
  const [content, setContent] = useState<string>('');
  const [messageApi, contextHolder] = message.useMessage();
  const queryClient = useQueryClient();
  const token = localStorage.getItem('accessToken') ?? '';

  const client = useMemo(() => createChatClient(token), [token]);

  const sessionQuery = useQuery({
    queryKey: ['chat-sessions', userId],
    enabled: userId !== null,
    queryFn: async (): Promise<IChatSession[]> => apiGet<IChatSession[]>('/api/admin/chat/sessions', { params: { userId } }),
  });

  const historyQuery = useQuery({
    queryKey: ['chat-history', selectedSessionId],
    enabled: selectedSessionId.length > 0,
    queryFn: async (): Promise<IChatMessage[]> => apiGet<IChatMessage[]>('/api/admin/chat/history', {
      params: { sessionId: selectedSessionId, pageNo: 1, pageSize: 50 },
    }),
  });

  useEffect(() => {
    client.onConnect = () => {
      client.subscribe(`/topic/session.${selectedSessionId}`, (msg) => {
        const body = JSON.parse(msg.body) as IChatMessage;
        void queryClient.invalidateQueries({ queryKey: ['chat-history', selectedSessionId] });
        void queryClient.invalidateQueries({ queryKey: ['chat-sessions'] });
        if (userId !== null) {
          void apiPost('/api/admin/chat/sessions/' + selectedSessionId + '/read', { userId, lastReadSeq: body.seq });
        }
      });
    };
    client.onStompError = () => {
      messageApi.error('WebSocket 连接失败');
    };
    client.activate();
    return () => {
      client.deactivate();
    };
  }, [client, messageApi, queryClient, selectedSessionId, userId]);

  const joinMutation = useMutation({
    mutationFn: async (values: IJoinSessionForm): Promise<void> => {
      if (userId === null) {
        throw new Error('NO_USER_ID');
      }
      await apiPost('/api/admin/chat/sessions/join', { sessionId: values.sessionId, userId });
    },
    onSuccess: async (_, variables) => {
      setSelectedSessionId(variables.sessionId);
      messageApi.success('会话加入成功');
      await queryClient.invalidateQueries({ queryKey: ['chat-sessions'] });
      await queryClient.invalidateQueries({ queryKey: ['chat-history', variables.sessionId] });
    },
  });

  const markReadMutation = useMutation({
    mutationFn: async (sessionId: string): Promise<void> => {
      if (userId === null) {
        throw new Error('NO_USER_ID');
      }
      await apiPost(`/api/admin/chat/sessions/${sessionId}/read`, { userId });
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['chat-sessions'] });
    },
  });

  const topMutation = useMutation({
    mutationFn: async (params: { sessionId: string; topFlag: number }): Promise<void> => {
      if (userId === null) {
        throw new Error('NO_USER_ID');
      }
      await apiPost(`/api/admin/chat/sessions/${params.sessionId}/top`, undefined, {
        params: { userId, topFlag: params.topFlag },
      });
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['chat-sessions'] });
    },
  });

  const muteMutation = useMutation({
    mutationFn: async (params: { sessionId: string; muteFlag: number }): Promise<void> => {
      if (userId === null) {
        throw new Error('NO_USER_ID');
      }
      await apiPost(`/api/admin/chat/sessions/${params.sessionId}/mute`, undefined, {
        params: { userId, muteFlag: params.muteFlag },
      });
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['chat-sessions'] });
    },
  });

  const deleteViewMutation = useMutation({
    mutationFn: async (sessionId: string): Promise<void> => {
      if (userId === null) {
        throw new Error('NO_USER_ID');
      }
      await apiPost(`/api/admin/chat/sessions/${sessionId}/delete-view`, undefined, { params: { userId } });
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['chat-sessions'] });
    },
  });

  const sendMessage = (): void => {
    if (!content.trim() || userId === null || !selectedSessionId) {
      return;
    }
    client.publish({
      destination: '/app/chat.send',
      body: JSON.stringify({ sessionId: selectedSessionId, senderId: userId, content }),
    });
    setContent('');
  };

  const sessions = sessionQuery.data ?? [];
  const messages = historyQuery.data ?? [];

  return (
    <>
      {contextHolder}
      <Space direction="vertical" style={{ width: '100%' }} size={16}>
        <Card title="会话管理">
          <Form<IJoinSessionForm> layout="inline" onFinish={(values) => joinMutation.mutate(values)} initialValues={{ sessionId: selectedSessionId }}>
            <Form.Item name="sessionId" label="会话ID" rules={[{ required: true, message: '请输入会话ID' }]}>
              <Input style={{ width: 260 }} />
            </Form.Item>
            <Button htmlType="submit" type="primary" loading={joinMutation.isPending}>加入会话</Button>
          </Form>
          <List
            style={{ marginTop: 12 }}
            dataSource={sessions}
            renderItem={(item) => (
              <List.Item
                actions={[
                  <Button key="open" type="link" onClick={() => setSelectedSessionId(item.sessionId)}>打开</Button>,
                  <Button key="read" type="link" onClick={() => markReadMutation.mutate(item.sessionId)}>已读</Button>,
                  <Button key="top" type="link" onClick={() => topMutation.mutate({ sessionId: item.sessionId, topFlag: item.topFlag === 1 ? 0 : 1 })}>
                    {item.topFlag === 1 ? '取消置顶' : '置顶'}
                  </Button>,
                  <Button key="mute" type="link" onClick={() => muteMutation.mutate({ sessionId: item.sessionId, muteFlag: item.muteFlag === 1 ? 0 : 1 })}>
                    {item.muteFlag === 1 ? '取消免打扰' : '免打扰'}
                  </Button>,
                  <Button key="delete" type="link" danger onClick={() => deleteViewMutation.mutate(item.sessionId)}>删除视图</Button>,
                ]}
              >
                <Space direction="vertical" size={2}>
                  <Space>
                    <Typography.Text strong>{item.sessionId}</Typography.Text>
                    {item.topFlag === 1 ? <Tag color="gold">置顶</Tag> : null}
                    {item.muteFlag === 1 ? <Tag color="default">免打扰</Tag> : null}
                    <Tag color={item.unreadCount > 0 ? 'red' : 'green'}>未读 {item.unreadCount}</Tag>
                  </Space>
                  <Typography.Text type="secondary">{item.lastMessage ?? '-'}</Typography.Text>
                </Space>
              </List.Item>
            )}
          />
        </Card>

        <Card title={`会话聊天：${selectedSessionId}`}>
          <Space direction="vertical" style={{ width: '100%' }} size={12}>
            <List
              bordered
              style={{ maxHeight: 360, overflow: 'auto' }}
              dataSource={messages}
              renderItem={(item) => (
                <List.Item>
                  <Typography.Text>#{item.seq} 用户{item.senderId}: {item.content}</Typography.Text>
                </List.Item>
              )}
            />
            <Input.TextArea
              value={content}
              onChange={(event) => setContent(event.target.value)}
              rows={3}
              placeholder="输入消息内容"
            />
            <Button type="primary" onClick={sendMessage}>发送消息</Button>
          </Space>
        </Card>
      </Space>
    </>
  );
};

export default ChatPage;
