import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Alert, Card, Empty, List, Space, Tag, Typography, message } from 'antd';
import MessageComposer, { type IMessageComposerValues } from '../components/ui/MessageComposer';
import PageSkeleton from '../components/ui/PageSkeleton';
import { apiGet, apiPost, parseApiError } from '../services/http';
import type { IChatMessage } from '../types';

interface IMessageMutationContext {
  previousMessages?: IChatMessage[];
}

const defaultSessionId = 'task_2001';

const MessagesPage = () => {
  const [activeSessionId, setActiveSessionId] = useState(defaultSessionId);
  const [messageApi, contextHolder] = message.useMessage();
  const queryClient = useQueryClient();
  const userId = Number(localStorage.getItem('userId') ?? 0);

  const messageQuery = useQuery({
    queryKey: ['app-chat-history', activeSessionId],
    enabled: activeSessionId.trim().length > 0,
    queryFn: async () => apiGet<IChatMessage[]>('/api/app/chat/history', { params: { sessionId: activeSessionId, pageNo: 1, pageSize: 30 } }),
  });

  const sendMutation = useMutation<unknown, unknown, IMessageComposerValues, IMessageMutationContext>({
    mutationFn: async (values) => apiPost('/api/app/chat/send', values),
    onMutate: async (values) => {
      const queryKey = ['app-chat-history', values.sessionId] as const;
      await queryClient.cancelQueries({ queryKey });
      const previousMessages = queryClient.getQueryData<IChatMessage[]>(queryKey);

      const optimisticMessage: IChatMessage = {
        id: -Date.now(),
        sessionId: values.sessionId,
        senderId: userId || 0,
        content: values.content,
        createTime: new Date().toISOString().slice(0, 19).replace('T', ' '),
      };

      queryClient.setQueryData<IChatMessage[]>(queryKey, (old = []) => [...old, optimisticMessage]);
      return { previousMessages };
    },
    onSuccess: async (_, values) => {
      messageApi.success('消息已发送');
      await queryClient.invalidateQueries({ queryKey: ['app-chat-history', values.sessionId] });
      setActiveSessionId(values.sessionId);
    },
    onError: (error, values, context) => {
      queryClient.setQueryData(['app-chat-history', values.sessionId], context?.previousMessages ?? []);
      messageApi.error(parseApiError(error, '发送失败，请稍后重试'));
    },
  });

  const messages = messageQuery.data ?? [];

  return (
    <>
      {contextHolder}
      <Space direction="vertical" size={16} style={{ display: 'flex' }}>
        <Card title="消息中心" className="market-header-card card-appear">
          <MessageComposer
            defaultSessionId={defaultSessionId}
            loading={sendMutation.isPending}
            onSessionIdChange={setActiveSessionId}
            onSubmit={(values) => sendMutation.mutate(values)}
          />
        </Card>

        <Card title="消息记录" className="card-appear delay-2">
          {messageQuery.isLoading ? <PageSkeleton rows={4} /> : null}
          {messageQuery.isError ? <Alert showIcon type="error" message="消息记录加载失败" /> : null}
          {!messageQuery.isLoading && !messageQuery.isError && messages.length === 0 ? <Empty description="暂无消息记录" /> : null}
          {!messageQuery.isLoading && !messageQuery.isError && messages.length > 0 ? (
            <List
              className="market-task-list"
              dataSource={messages}
              renderItem={(item) => (
                <List.Item className="market-task-item">
                  <Space direction="vertical" size={4} style={{ width: '100%' }}>
                    <Space>
                      <Tag color="blue">发送方 {item.senderId}</Tag>
                      <Typography.Text type="secondary">{item.createTime}</Typography.Text>
                    </Space>
                    <Typography.Text type={item.id < 0 ? 'secondary' : undefined}>{item.content}</Typography.Text>
                  </Space>
                </List.Item>
              )}
            />
          ) : null}
        </Card>
      </Space>
    </>
  );
};

export default MessagesPage;
