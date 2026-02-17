import axiosInstance from '@/utils/request'

export interface AccountInfo {
  id: number
  userId: number
  balance: number
  frozenAmount: number
  totalRecharge: number
  totalWithdraw: number
  createTime: string
  updateTime: string
}

export interface TransactionInfo {
  id: number
  userId: number
  transactionNo: string
  type: string
  amount: number
  balance: number
  remark: string
  createTime: string
}

export interface PaymentInfo {
  id: number
  userId: number
  paymentNo: string
  type: string
  amount: number
  paymentMethod: string
  status: string
  createTime: string
}

export const paymentApi = {
  // 获取账户信息
  getAccount: () =>
    axiosInstance.get<{ code: number; data: AccountInfo }>('/payment/account'),

  // 创建充值订单
  createRecharge: (amount: number, paymentMethod: string) =>
    axiosInstance.post<{ code: number; data: PaymentInfo }>('/payment/recharge', null, {
      params: { amount, paymentMethod }
    }),

  // 创建提现申请
  createWithdraw: (amount: number, paymentMethod: string, accountNo: string) =>
    axiosInstance.post<{ code: number; data: PaymentInfo }>('/payment/withdraw', null, {
      params: { amount, paymentMethod, accountNo }
    }),

  // 获取交易流水
  getTransactions: () =>
    axiosInstance.get<{ code: number; data: TransactionInfo[] }>('/payment/transaction'),
}
