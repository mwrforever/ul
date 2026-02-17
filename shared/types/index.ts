export type PermissionCode =
  | 'DASHBOARD_VIEW'
  | 'TASK_REVIEW'
  | 'ORDER_MANAGE'
  | 'APPEAL_PROCESS'
  | 'USER_VIEW'
  | 'NOTIFICATION_MANAGE';

export interface AuthToken {
  accessToken: string;
  refreshToken: string;
  userId: number;
  roles: string[];
  permissions: PermissionCode[];
}

export interface CurrentUser {
  userId: number;
  username?: string;
  roles: string[];
  permissions: PermissionCode[];
}

export interface AppTaskCard {
  id: number;
  title: string;
  description: string;
  category: string;
  rewardAmount: string;
  deadline: string;
  status: string;
}

export interface AppOrderTimeline {
  id: number;
  orderId: number;
  executionType: string;
  content: string;
  createTime: string;
}

export interface AdminReviewTask {
  id: number;
  publisherUserId: number;
  title: string;
  status: string;
}

export interface AdminAppealCase {
  id: number;
  orderId: number;
  applicantUserId: number;
  status: string;
  reason: string;
}
