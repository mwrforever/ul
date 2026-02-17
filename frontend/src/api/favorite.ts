import axiosInstance from '@/utils/request'

/**
 * 收藏项接口定义
 * 对应后端 FavoriteDTO
 */
export interface FavoriteItem {
  id: number
  userId: number
  taskId: number
  taskTitle: string
  taskDescription: string
  categoryId: number
  categoryName: string
  rewardAmount: number
  taskStatus: string
  viewCount: number
  publisherId: number
  publisherNickname: string
  publisherAvatar: string
  createTime: string
}

/**
 * 收藏列表响应
 */
export interface FavoriteListResponse {
  list: FavoriteItem[]
  total: number
}

/**
 * 收藏列表查询参数
 */
export interface FavoriteListParams {
  page?: number
  pageSize?: number
}

/**
 * 收藏API
 * 遵循React最佳实践：
 * 1. 使用TypeScript严格类型定义
 * 2. 统一的错误处理
 * 3. 清晰的API命名
 */
export const favoriteApi = {
  /**
   * 添加收藏
   * @param taskId 任务ID
   */
  add: (taskId: number) =>
    axiosInstance.post<FavoriteItem>(`/favorite/${taskId}`),

  /**
   * 取消收藏
   * @param taskId 任务ID
   */
  remove: (taskId: number) =>
    axiosInstance.delete(`/favorite/${taskId}`),

  /**
   * 获取收藏列表
   * @param params 分页参数
   */
  list: (params?: FavoriteListParams) =>
    axiosInstance.get<FavoriteItem[]>('/favorite/list', { params }),

  /**
   * 获取收藏总数
   */
  count: () =>
    axiosInstance.get<number>('/favorite/count'),

  /**
   * 检查是否已收藏
   * @param taskId 任务ID
   */
  check: (taskId: number) =>
    axiosInstance.get<boolean>(`/favorite/check/${taskId}`),
}

export default favoriteApi
