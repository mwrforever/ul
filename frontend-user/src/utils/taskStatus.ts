const taskStatusAliasMap: Record<string, string> = {
  PENDING_AUDIT: 'PENDING',
  IN_PROGRESS: 'PROGRESS',
  CANCELED: 'CANCELLED',
};

const taskStatusLabelMap: Record<string, string> = {
  PENDING: '待审核',
  REJECTED: '已拒绝',
  RECRUITING: '招募中',
  WAIT_PAY: '待支付',
  PAYING: '支付中',
  PAY_FAIL: '支付失败',
  PROGRESS: '进行中',
  WAIT_CONFIRM: '待确认',
  COMPLETED: '已完成',
  CANCELLED: '已取消',
  OFFLINE: '已下架',
  AWAIT_REFUND: '待退款',
  REFUNDING: '退款中',
  REFUND_FAIL: '退款失败',
};

const normalizeTaskStatus = (status?: string): string => {
  const raw = String(status ?? '').trim().toUpperCase();
  if (!raw) {
    return '';
  }
  return taskStatusAliasMap[raw] ?? raw;
};

export const taskStatusLabel = (status?: string): string => {
  const normalized = normalizeTaskStatus(status);
  if (!normalized) {
    return '-';
  }
  return taskStatusLabelMap[normalized] ?? status ?? '-';
};
