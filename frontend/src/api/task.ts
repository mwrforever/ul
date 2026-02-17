import axiosInstance from '@/utils/request'

export interface TaskEntity {
  id: number
  title: string
  description: string
  categoryId: number
  publisherId: number
  rewardAmount: number
  depositAmount?: number
  maxAcceptors?: number
  deadline?: string
  location?: string
  status: string
  viewCount?: number
  applyCount?: number
  createTime: string
  updateTime: string
}

export interface TaskCreateParams {
  title: string
  description: string
  categoryId: number
  rewardAmount: number
  maxAcceptors: number
  deadline: string
}

export const taskApi = {
  create: (data: TaskCreateParams) =>
    axiosInstance.post('/task', data),

  list: (params?: { categoryId?: number; status?: string; keyword?: string; page?: number; pageSize?: number }) =>
    axiosInstance.get('/task', { params }),

  getById: (id: number) =>
    axiosInstance.get(`/task/${id}`),

  update: (id: number, data: Partial<TaskCreateParams>) =>
    axiosInstance.put(`/task/${id}`, data),

  delete: (id: number) =>
    axiosInstance.delete(`/task/${id}`),

  apply: (taskId: number) =>
    axiosInstance.post(`/task/${taskId}/apply`),

  approveApply: (taskId: number, applicantId: number, approved: boolean, reason?: string) =>
    axiosInstance.post(`/task/${taskId}/apply/approve`, { applicantId, approved, reason }),

  submitProgress: (taskId: number, content: string, attachments?: string[]) =>
    axiosInstance.post(`/task/${taskId}/progress`, { content, attachments }),

  confirm: (taskId: number) =>
    axiosInstance.post(`/task/${taskId}/confirm`),

  audit: (taskId: number, approved: boolean, reason?: string) =>
    axiosInstance.post(`/task/${taskId}/audit`, { approved, reason }),

  getApplyList: (taskId: number) =>
    axiosInstance.get(`/task/${taskId}/apply`),

  getCategories: () =>
    axiosInstance.get('/task/category'),
}
