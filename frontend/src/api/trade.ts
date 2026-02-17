import axiosInstance from '@/utils/request'

export interface OrderInfo {
  id: number
  orderNo: string
  taskId: number
  publisherId: number
  acceptorId: number
  rewardAmount: number
  depositAmount: number
  status: string
  createTime: string
  updateTime: string
}

export interface ComplaintInfo {
  id: number
  orderId: number
  complainantId: number
  respondentId: number
  type: string
  reason: string
  status: string
  result?: string
  supportComplainant?: boolean
  createTime: string
  handleTime?: string
}

export const tradeApi = {
  // 获取订单详情
  getOrderById: (id: number) =>
    axiosInstance.get<{ code: number; data: OrderInfo }>(`/trade/order/${id}`),

  // 获取我的订单列表
  getMyOrders: () =>
    axiosInstance.get<{ code: number; data: OrderInfo[] }>('/trade/order/my'),

  // 审批订单
  approveOrder: (id: number, approved: boolean) =>
    axiosInstance.post<{ code: number }>(`/trade/order/${id}/approve`, null, {
      params: { approved }
    }),

  // 提交订单成果
  submitOrder: (id: number) =>
    axiosInstance.post<{ code: number }>(`/trade/order/${id}/submit`),

  // 确认订单完成
  confirmOrder: (id: number) =>
    axiosInstance.post<{ code: number }>(`/trade/order/${id}/confirm`),

  // 创建申诉
  createComplaint: (orderId: number, type: string, reason: string) =>
    axiosInstance.post<{ code: number; data: ComplaintInfo }>('/trade/complaint', null, {
      params: { orderId, type, reason }
    }),

  // 获取待处理申诉列表
  getPendingComplaints: () =>
    axiosInstance.get<{ code: number; data: ComplaintInfo[] }>('/trade/complaint/pending'),

  // 处理申诉
  handleComplaint: (id: number, result: string, supportComplainant: boolean) =>
    axiosInstance.post<{ code: number }>(`/trade/complaint/${id}/handle`, null, {
      params: { result, supportComplainant }
    }),
}
