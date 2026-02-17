import { createSlice, PayloadAction } from '@reduxjs/toolkit'

export interface ChatSession {
  id: number
  sessionType: string
  name: string
  avatar: string
  lastMessage: string
  lastMessageTime: string
  unreadCount: number
}

export interface ChatMessage {
  id: number
  sessionId: number
  senderId: number
  senderName: string
  senderAvatar: string
  messageType: string
  content: string
  seq: number
  createTime: string
}

interface ChatState {
  sessions: ChatSession[]
  currentSession: ChatSession | null
  messages: ChatMessage[]
  connected: boolean
}

const initialState: ChatState = {
  sessions: [],
  currentSession: null,
  messages: [],
  connected: false,
}

const chatSlice = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    setSessions: (state, action: PayloadAction<ChatSession[]>) => {
      state.sessions = action.payload
    },
    setCurrentSession: (state, action: PayloadAction<ChatSession | null>) => {
      state.currentSession = action.payload
    },
    setMessages: (state, action: PayloadAction<ChatMessage[]>) => {
      state.messages = action.payload
    },
    addMessage: (state, action: PayloadAction<ChatMessage>) => {
      state.messages.push(action.payload)
    },
    updateSessionLastMessage: (state, action: PayloadAction<{ sessionId: number; lastMessage: string; lastMessageTime: string }>) => {
      const session = state.sessions.find(s => s.id === action.payload.sessionId)
      if (session) {
        session.lastMessage = action.payload.lastMessage
        session.lastMessageTime = action.payload.lastMessageTime
      }
    },
    incrementUnread: (state, action: PayloadAction<number>) => {
      const session = state.sessions.find(s => s.id === action.payload)
      if (session) {
        session.unreadCount += 1
      }
    },
    clearUnread: (state, action: PayloadAction<number>) => {
      const session = state.sessions.find(s => s.id === action.payload)
      if (session) {
        session.unreadCount = 0
      }
    },
    setConnected: (state, action: PayloadAction<boolean>) => {
      state.connected = action.payload
    },
  },
})

export const {
  setSessions,
  setCurrentSession,
  setMessages,
  addMessage,
  updateSessionLastMessage,
  incrementUnread,
  clearUnread,
  setConnected,
} = chatSlice.actions
export default chatSlice.reducer
