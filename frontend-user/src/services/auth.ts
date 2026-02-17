import { apiGet, apiPost } from './http';
import type { IUserToken } from '../types';

export interface ILoginRequest {
  username: string;
  password: string;
}

export interface IEmailRegisterRequest {
  username: string;
  email: string;
  password: string;
  captchaCode: string;
}

export interface IWechatBindRequest {
  bindTicket: string;
  email: string;
  captchaCode: string;
}

export interface IWechatLoginRequest {
  wechatAuthCode: string;
  state: string;
}

export interface IWechatLoginResult {
  linked: boolean;
  bindTicket: string | null;
  token: IUserToken | null;
}

export interface IWechatOauthUrlResult {
  authorizeUrl: string;
  state: string;
}

export interface ISendCaptchaRequest {
  email: string;
  scene?: 'GENERAL' | 'REGISTER' | 'RESET_PASSWORD';
}

export interface IResetPasswordRequest {
  email: string;
  code: string;
  newPassword: string;
}

export const authApi = {
  login: (payload: ILoginRequest) => apiPost<IUserToken>('/api/auth/login', payload),
  registerByEmail: (payload: IEmailRegisterRequest) => apiPost<number>('/api/auth/register/email', payload),
  getWechatOauthUrl: (redirectUri: string) => apiGet<IWechatOauthUrlResult>(`/api/auth/wechat/oauth-url?redirectUri=${encodeURIComponent(redirectUri)}`),
  wechatLogin: (payload: IWechatLoginRequest) => apiPost<IWechatLoginResult>('/api/auth/wechat/login', payload),
  bindWechatByEmail: (payload: IWechatBindRequest) => apiPost<IUserToken>('/api/auth/wechat/bind-email', payload),
  sendEmailCaptcha: (payload: ISendCaptchaRequest) => apiPost<string>('/api/auth/captchas/email/send', payload),
  resetPassword: (payload: IResetPasswordRequest) => apiPost<string>('/api/auth/password/reset', payload),
};
