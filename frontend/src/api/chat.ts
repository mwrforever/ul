import axiosInstance from '@/utils/request'

export interface ChatSession {
  id: number
  user1Id: number
  user2Id: number
  lastMessageId?: number
  lastMessageContent?: string
  lastMessageTime?: string
  unreadCount: number
  createTime: string
}

export interface ChatMessage {
  id: number
  sessionId: number
  senderId: number
  messageType: string
  content: string
  status: string
  createTime: string
}

export const chatApi = {
  // 获取会话列表
  getSessions: () =>
    axiosInstance.get<{ code: number; data: ChatSession[] }>('/chat/session'),

  // 获取消息列表
  getMessages: (sessionId: number, page?: number, pageSize?: number) =>
    axiosInstance.get<{ code: number; data: ChatMessage[] }>(`/chat/message/${sessionId}`, {
      params: { page, pageSize }
    }),

  // 发送消息
  sendMessage: (sessionId: number, messageType: string, content: string) =>
    axiosInstance.post<{ code: number; data: ChatMessage }>('/chat/message', null, {
      params: { sessionId, messageType, content }
    }),
}
