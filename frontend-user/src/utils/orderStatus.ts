export type OrderStage = 'all' | 'todo' | 'progress' | 'dispute' | 'settlement' | 'done' | 'closed';

export interface OrderStatusMeta {
  label: string;
  stage: Exclude<OrderStage, 'all'>;
  color: 'default' | 'processing' | 'warning' | 'success' | 'error';
  timelineStep: number;
}

const statusAliasMap: Record<string, string> = {
  WAIT_APPROVAL: 'PENDING',
  WAIT_CONFIRM: 'SUBMIT',
  WAIT_RECEIVE: 'PAYMENT',
  DISPUTING: 'DISPUTE',
  CANCELED: 'CANCELLED',
};

const orderStatusMetaMap: Record<string, OrderStatusMeta> = {
  PENDING: { label: '待审批', stage: 'todo', color: 'warning', timelineStep: 0 },
  WAIT_PAY: { label: '待支付', stage: 'todo', color: 'warning', timelineStep: 0 },
  PAYING: { label: '支付中', stage: 'settlement', color: 'processing', timelineStep: 3 },
  PAY_FAIL: { label: '支付失败', stage: 'closed', color: 'error', timelineStep: 0 },
  REJECTED: { label: '已拒绝', stage: 'closed', color: 'error', timelineStep: 0 },
  PROGRESS: { label: '进行中', stage: 'progress', color: 'processing', timelineStep: 1 },
  IN_PROGRESS: { label: '进行中', stage: 'progress', color: 'processing', timelineStep: 1 },
  SUBMIT: { label: '待确认', stage: 'progress', color: 'processing', timelineStep: 2 },
  PAYMENT: { label: '待结算', stage: 'settlement', color: 'processing', timelineStep: 3 },
  DISPUTE: { label: '争议中', stage: 'dispute', color: 'warning', timelineStep: 2 },
  COMPLETED: { label: '已完成', stage: 'done', color: 'success', timelineStep: 4 },
  RATE: { label: '待评价', stage: 'settlement', color: 'processing', timelineStep: 4 },
  ABANDONED: { label: '已放弃', stage: 'closed', color: 'default', timelineStep: 1 },
  CANCELLED: { label: '已取消', stage: 'closed', color: 'default', timelineStep: 0 },
  OFFLINE: { label: '已下架', stage: 'closed', color: 'default', timelineStep: 0 },
  AWAIT_REFUND: { label: '待退款', stage: 'settlement', color: 'warning', timelineStep: 3 },
  REFUNDING: { label: '退款中', stage: 'settlement', color: 'processing', timelineStep: 3 },
  REFUND_FAIL: { label: '退款失败', stage: 'closed', color: 'error', timelineStep: 3 },
};

const stageLabelMap: Record<OrderStage, string> = {
  all: '全部',
  todo: '待处理',
  progress: '执行中',
  dispute: '争议中',
  settlement: '结算中',
  done: '已完成',
  closed: '异常/关闭',
};

const normalize = (status?: string): string => {
  const raw = String(status ?? '').trim().toUpperCase();
  if (!raw) {
    return 'UNKNOWN';
  }
  return statusAliasMap[raw] ?? raw;
};

export const getOrderStatusMeta = (status?: string): OrderStatusMeta => {
  const normalized = normalize(status);
  if (orderStatusMetaMap[normalized]) {
    return orderStatusMetaMap[normalized];
  }
  return {
    label: status || '未知状态',
    stage: 'closed',
    color: 'default',
    timelineStep: 0,
  };
};

export const getOrderStage = (status?: string): Exclude<OrderStage, 'all'> => getOrderStatusMeta(status).stage;

export const getOrderStageLabel = (stage: OrderStage): string => stageLabelMap[stage];

export const getOrderTimelineStep = (status?: string): number => getOrderStatusMeta(status).timelineStep;
