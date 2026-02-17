import { configureStore, createSlice, type PayloadAction } from '@reduxjs/toolkit';

interface IAuthState {
  token: string;
  refreshToken: string;
  userId: number | null;
  roles: string[];
  permissions: string[];
}

const initialState: IAuthState = {
  token: localStorage.getItem('accessToken') ?? '',
  refreshToken: localStorage.getItem('refreshToken') ?? '',
  userId: localStorage.getItem('userId') ? Number(localStorage.getItem('userId')) : null,
  roles: JSON.parse(localStorage.getItem('roles') ?? '[]') as string[],
  permissions: JSON.parse(localStorage.getItem('permissions') ?? '[]') as string[],
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setAuth(state, action: PayloadAction<IAuthState>) {
      state.token = action.payload.token;
      state.refreshToken = action.payload.refreshToken;
      state.userId = action.payload.userId;
      state.roles = action.payload.roles;
      state.permissions = action.payload.permissions;
      localStorage.setItem('accessToken', action.payload.token);
      localStorage.setItem('refreshToken', action.payload.refreshToken);
      localStorage.setItem('userId', String(action.payload.userId));
      localStorage.setItem('roles', JSON.stringify(action.payload.roles));
      localStorage.setItem('permissions', JSON.stringify(action.payload.permissions));
    },
    clearAuth(state) {
      state.token = '';
      state.refreshToken = '';
      state.userId = null;
      state.roles = [];
      state.permissions = [];
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('userId');
      localStorage.removeItem('roles');
      localStorage.removeItem('permissions');
    },
  },
});

export const { setAuth, clearAuth } = authSlice.actions;

export const store = configureStore({
  reducer: {
    auth: authSlice.reducer,
  },
});

export type TRootState = ReturnType<typeof store.getState>;
