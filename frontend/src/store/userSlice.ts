import { createSlice, PayloadAction } from '@reduxjs/toolkit'

interface UserInfo {
  id: number
  username: string
  nickname: string
  email: string
  phone: string
  avatar: string
  creditScore: number
}

interface UserState {
  currentUser: UserInfo | null
}

const initialState: UserState = {
  currentUser: null,
}

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    setUser: (state, action: PayloadAction<UserInfo>) => {
      state.currentUser = action.payload
    },
    clearUser: (state) => {
      state.currentUser = null
    },
    updateUser: (state, action: PayloadAction<Partial<UserInfo>>) => {
      if (state.currentUser) {
        state.currentUser = { ...state.currentUser, ...action.payload }
      }
    },
  },
})

export const { setUser, clearUser, updateUser } = userSlice.actions
export default userSlice.reducer
