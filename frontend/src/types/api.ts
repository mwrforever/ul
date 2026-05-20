export interface IApiResponse<T> {
  code: number;
  message: string;
  data: T;
}

export interface IPageResult<T> {
  pageNo: number;
  pageSize: number;
  total: number;
  records: T[];
}

export interface IUserToken {
  accessToken: string;
  refreshToken: string;
  userId: number;
  roles: string[];
  permissions: string[];
}

export interface IUserTradeHistoryItem {
  paymentId: number;
  orderId: number;
  paymentType: string;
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
  completedOrderCount: number;
  appealCount: number;
  evaluationSummary: string;
  tradeHistory: IUserTradeHistoryItem[];
}

export interface IAdminUserListItem {
  userId: number;
  username: string;
  email: string | null;
  phone: string | null;
  creditScore: number;
  createTime: string;
  updateTime: string;
}

export interface ITask {
  id: number;
  publisherUserId: number;
  title: string;
  description: string;
  category: string;
  rewardAmount: string;
  depositAmount: string;
  deadline: string;
  maxApplyCount: number;
  currentApplyCount: number;
  status: string;
  createTime?: string;
  updateTime?: string;
}

export interface IOrder {
  id: number;
  taskId: number;
  publisherUserId: number;
  workerUserId: number;
  amount: string;
  status: string;
  applyTime: string;
  approveTime: string | null;
  submitTime: string | null;
  completeTime: string | null;
}

export interface IAppeal {
  id: number;
  orderId: number;
  applicantUserId: number;
  appealType: string;
  reason: string;
  evidenceUrls: string | null;
  status: string;
  assignedStaffUserId: number | null;
  requirementAmount: string | null;
  actualPaidAmount: string | null;
  processResult: string | null;
  processNote: string | null;
  createTime: string;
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
  readTime: string | null;
  dismissedFlag?: number;
  dismissedTime?: string | null;
  createTime: string;
}

export interface IDepartmentTree {
  id: number;
  parentId: number;
  departmentName: string;
  leaderUserId: number | null;
  sortNo: number | null;
  children: IDepartmentTree[];
}

export interface IFileUploadPolicy {
  uploadHost: string;
  objectKey: string;
  policyToken: string;
  expireAt: string;
}

export interface IFileDownloadUrl {
  downloadUrl: string;
  expireAt: string;
}

export interface IAvatarUploadResult {
  avatarUrl: string;
  fileName: string;
  uploadTime: string;
}

export interface IUserStats {
  userId: number;
  publishedTaskCount: number;
  participatedOrderCount: number;
  completedOrderCount: number;
  appealCount: number;
  notificationCount: number;
  unreadNotificationCount: number;
  successPaymentAmount: string;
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

export interface IOrderExecution {
  id: number;
  orderId: number;
  operatorUserId: number;
  executionType: string;
  content: string;
  attachmentUrl: string | null;
  createTime: string;
}

export interface IChatSession {
  sessionId: string;
  userId: number;
  topFlag: number;
  muteFlag: number;
  lastReadSeq: number;
  unreadCount: number;
  lastMessage: string | null;
  lastMessageTime: string | null;
  customName?: string;
}

export interface IChatMessage {
  id: number;
  sessionId: string;
  senderId: number;
  content: string;
  seq: number;
  createTime: string;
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
