export const taskStatusLabel = (status?: string): string => {
  const map: Record<string, string> = {
    PENDING_AUDIT: '待审核',
    REJECTED: '已拒绝',
    WAIT_PAY: '待支付',
    RECRUITING: '招募中',
    IN_PROGRESS: '进行中',
    WAIT_CONFIRM: '待确认',
    COMPLETED: '已完成',
    CANCELED: '已取消',
  };
  if (!status) {
    return '-';
  }
  return map[status] ?? status;
};
