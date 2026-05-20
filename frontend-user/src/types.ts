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

export interface INotification {
  id: number;
  userId: number;
  targetType?: string;
  targetId?: number | null;
  clientType?: string;
  title: string;
  content: string;
  popupFlag?: number;
  expireTime?: string | null;
  readFlag: number;
  readTime?: string | null;
  dismissedFlag?: number;
  dismissedTime?: string | null;
  createTime: string;
}

export interface ITask {
  id: number;
  publisherUserId?: number;
  title: string;
  description: string;
  category: string;
  rewardAmount: string;
  depositAmount?: string;
  deadline: string;
  status: string;
}

export interface IOrder {
  id: number;
  taskId: number;
  publisherUserId?: number;
  workerUserId?: number;
  amount: string;
  status: string;
}

export interface IAppeal {
  id: number;
  orderId: number;
  applicantUserId: number;
  appealType: string;
  reason: string;
  status: 'WAIT_PROCESSING' | 'PROCESSING' | 'COMPLETED' | string;
  processResult?: string;
  processNote?: string;
  evidenceUrls?: string;
  updateTime?: string;
  createTime?: string;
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

export interface IPaymentCheckoutResult {
  paymentId: number;
  paymentStatus: string;
  channelType: string;
  channelOrderNo: string;
  channelPayUrl: string;
  channelRawResponse: string;
}

export interface IUserDetail {
  userId: number;
  username: string;
  email: string;
  phone: string;
  avatarUrl: string | null;
  creditScore: number;
  balanceAmount?: string;
  hasPayPassword?: boolean;
}

export interface IChatMessage {
  id: number;
  sessionId: string;
  senderId: number;
  content: string;
  seq?: number;
  createTime: string;
}

export interface IChatSession {
  sessionId: string;
  userId: number;
  topFlag: number;
  muteFlag: number;
  lastReadSeq: number;
  unreadCount: number;
  lastMessage: string;
  lastMessageTime: string;
  customName?: string;
}

export interface IAvatarUploadResult {
  avatarUrl: string;
  fileName: string;
  uploadTime: string;
}

export interface IChatFileUploadResult {
  objectKey: string;
  fileUrl: string;
  fileName: string;
  originalFileName: string;
  fileSize: number;
  contentType: string;
  uploadTime: string;
}

export interface IChatUploadCredential {
  tempBucket: string;
  region: string;
  tempObjectKey: string;
  tmpSecretId: string;
  tmpSecretKey: string;
  sessionToken: string;
  startTime: number;
  expiredTime: number;
  expireAt: string;
  credentialCacheTtlSeconds: number;
}
