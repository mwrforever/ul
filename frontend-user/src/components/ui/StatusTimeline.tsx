import { Steps, Tag } from 'antd';

interface IStatusTimelineProps {
  status: string;
}

const statusSteps = ['WAIT_APPROVAL', 'IN_PROGRESS', 'WAIT_CONFIRM', 'WAIT_RECEIVE', 'COMPLETED'];

const resolveCurrent = (status: string): number => {
  const normalized = status.toUpperCase();
  if (normalized.includes('CANCEL') || normalized.includes('REJECT') || normalized.includes('ABANDON')) {
    return 0;
  }
  const index = statusSteps.findIndex((item) => item === normalized);
  return index >= 0 ? index : 0;
};

const StatusTimeline = ({ status }: IStatusTimelineProps) => {
  const current = resolveCurrent(status);
  const isException = ['CANCELED', 'REJECTED', 'ABANDONED', 'DISPUTING'].includes(status.toUpperCase());

  return (
    <div className="status-timeline">
      <Steps
        size="small"
        current={current}
        items={statusSteps.map((item) => ({ title: item.replace('_', ' ') }))}
      />
      <Tag color={isException ? 'red' : 'blue'}>{status}</Tag>
    </div>
  );
};

export default StatusTimeline;
