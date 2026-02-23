export type StatusTagColor =
  | 'success'
  | 'processing'
  | 'warning'
  | 'error'
  | 'default'
  | 'blue'
  | 'gold'
  | 'purple'
  | 'cyan'
  | 'orange'
  | 'green'
  | 'red';

const ORDER_STATUS_LABEL_MAP: Record<string, string> = {
  WAIT_APPROVE: '待审核',
  WAIT_PAY: '待支付',
  IN_PROGRESS: '进行中',
  WAIT_RECEIVE: '待验收',
  DISPUTING: '争议中',
  COMPLETED: '已完成',
  CANCELED: '已取消',
};

const ORDER_STATUS_COLOR_MAP: Record<string, StatusTagColor> = {
  WAIT_APPROVE: 'orange',
  WAIT_PAY: 'gold',
  IN_PROGRESS: 'processing',
  WAIT_RECEIVE: 'cyan',
  DISPUTING: 'red',
  COMPLETED: 'success',
  CANCELED: 'default',
};

const APPEAL_STATUS_LABEL_MAP: Record<string, string> = {
  WAIT_PROCESSING: '待处理',
  PROCESSING: '处理中',
  COMPLETED: '已完成',
};

const APPEAL_STATUS_COLOR_MAP: Record<string, StatusTagColor> = {
  WAIT_PROCESSING: 'warning',
  PROCESSING: 'processing',
  COMPLETED: 'success',
};

const PAYMENT_STATUS_LABEL_MAP: Record<string, string> = {
  PENDING: '待处理',
  PROCESSING: '处理中',
  SUCCESS: '成功',
  FAILED: '失败',
  REFUND_PENDING: '退款中',
  REFUNDED: '已退款',
  CANCELED: '已取消',
};

const PAYMENT_STATUS_COLOR_MAP: Record<string, StatusTagColor> = {
  PENDING: 'gold',
  PROCESSING: 'processing',
  SUCCESS: 'success',
  FAILED: 'error',
  REFUND_PENDING: 'purple',
  REFUNDED: 'green',
  CANCELED: 'default',
};

export const orderStatusLabel = (status?: string): string => {
  if (!status) return '-';
  return ORDER_STATUS_LABEL_MAP[status] ?? status;
};

export const orderStatusColor = (status?: string): StatusTagColor => {
  if (!status) return 'default';
  return ORDER_STATUS_COLOR_MAP[status] ?? 'default';
};

export const appealStatusLabel = (status?: string): string => {
  if (!status) return '-';
  return APPEAL_STATUS_LABEL_MAP[status] ?? status;
};

export const appealStatusColor = (status?: string): StatusTagColor => {
  if (!status) return 'default';
  return APPEAL_STATUS_COLOR_MAP[status] ?? 'default';
};

export const paymentStatusLabel = (status?: string): string => {
  if (!status) return '-';
  return PAYMENT_STATUS_LABEL_MAP[status] ?? status;
};

export const paymentStatusColor = (status?: string): StatusTagColor => {
  if (!status) return 'default';
  return PAYMENT_STATUS_COLOR_MAP[status] ?? 'default';
};
