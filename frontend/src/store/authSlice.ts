import { createSlice, PayloadAction } from '@reduxjs/toolkit'

interface UserInfo {
  id: number
  username: string
  nickname?: string
  email?: string
  phone?: string
  avatar?: string
  bio?: string
  createTime?: string
}

interface AuthState {
  token: string | null
  refreshToken: string | null
  userId: number | null
  username: string | null
  role: string | null
  avatar: string | null
  user: UserInfo | null
}

const loadAuthFromStorage = (): AuthState => {
  try {
    const token = localStorage.getItem('accessToken')
    const refreshToken = localStorage.getItem('refreshToken')
    const userId = localStorage.getItem('userId')
    const username = localStorage.getItem('username')
    const role = localStorage.getItem('role')
    const avatar = localStorage.getItem('avatar')
    return {
      token,
      refreshToken,
      userId: userId ? Number(userId) : null,
      username,
      role,
      avatar,
      user: null,
    }
  } catch {
    return {
      token: null,
      refreshToken: null,
      userId: null,
      username: null,
      role: null,
      avatar: null,
      user: null,
    }
  }
}

const initialState: AuthState = loadAuthFromStorage()

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setAuth: (state, action: PayloadAction<{ token: string; refreshToken: string; userId: number; username: string; role?: string; avatar?: string }>) => {
      state.token = action.payload.token
      state.refreshToken = action.payload.refreshToken
      state.userId = action.payload.userId
      state.username = action.payload.username
      state.role = action.payload.role || 'user'
      state.avatar = action.payload.avatar || null
      localStorage.setItem('accessToken', action.payload.token)
      localStorage.setItem('refreshToken', action.payload.refreshToken)
      localStorage.setItem('userId', String(action.payload.userId))
      localStorage.setItem('username', action.payload.username)
      localStorage.setItem('role', action.payload.role || 'user')
      if (action.payload.avatar) {
        localStorage.setItem('avatar', action.payload.avatar)
      }
    },
    clearAuth: (state) => {
      state.token = null
      state.refreshToken = null
      state.userId = null
      state.username = null
      state.role = null
      state.avatar = null
      state.user = null
      localStorage.removeItem('accessToken')
      localStorage.removeItem('refreshToken')
      localStorage.removeItem('userId')
      localStorage.removeItem('username')
      localStorage.removeItem('role')
      localStorage.removeItem('avatar')
    },
  },
})

export const { setAuth, clearAuth } = authSlice.actions
export default authSlice.reducer
