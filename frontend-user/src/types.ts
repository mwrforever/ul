export interface IApiResponse<T> {
  code: number;
  message: string;
  data: T;
}

export interface IUserToken {
  accessToken: string;
  refreshToken: string;
  userId: number;
  roles: string[];
  permissions: string[];
}

export interface ITask {
  id: number;
  title: string;
  description: string;
  category: string;
  rewardAmount: string;
  deadline: string;
  status: string;
}

export interface IOrder {
  id: number;
  taskId: number;
  amount: string;
  status: string;
}

export interface IPaymentRecord {
  id: number;
  userId: number;
  orderId: number;
  paymentType: string;
  bizType: string;
  amount: string;
  status: string;
  createTime: string;
}

export interface IUserDetail {
  userId: number;
  username: string;
  email: string;
  phone: string;
  avatarUrl: string | null;
  creditScore: number;
}

export interface IChatMessage {
  id: number;
  sessionId: string;
  senderId: number;
  content: string;
  createTime: string;
}
