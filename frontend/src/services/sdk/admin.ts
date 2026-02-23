import { apiGet, apiPost } from '../http';
import type { IAppeal, INotification, IOrder, IPageResult, ITask, IUserDetail, IUserStats } from '../../types/api';

export const adminApi = {
  dashboardByUser: (userId: number) => apiGet<IUserStats>('/api/admin/dashboard/user', { params: { userId } }),
  reviewTaskList: () => apiGet<ITask[]>('/api/admin/tasks/review'),
  approveTask: (taskId: number) => apiPost<ITask>(`/api/admin/tasks/review/${taskId}/approve`),
  rejectTask: (taskId: number) => apiPost<ITask>(`/api/admin/tasks/review/${taskId}/reject`),
  ordersByUser: (userId: number) => apiGet<IOrder[]>('/api/admin/orders', { params: { userId } }),
  appeals: (params?: { pageNo?: number; pageSize?: number; userId?: number; orderId?: number }) =>
    apiGet<IPageResult<IAppeal>>('/api/admin/appeals', { params }),
  userDetail: (userId: number, tradeLimit = 20) => apiGet<IUserDetail>(`/api/admin/users/${userId}/detail`, { params: { tradeLimit } }),
  notifications: (userId: number) => apiGet<INotification[]>('/api/admin/notifications', { params: { userId } }),
};
