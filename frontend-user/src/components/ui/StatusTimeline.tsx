import { Steps, Tag } from 'antd';
import { getOrderStatusMeta, getOrderTimelineStep } from '../../utils/orderStatus';

interface IStatusTimelineProps {
  status: string;
}

const statusSteps = ['待审批', '进行中', '待确认', '待结算', '已完成'];

const StatusTimeline = ({ status }: IStatusTimelineProps) => {
  const meta = getOrderStatusMeta(status);
  const current = getOrderTimelineStep(status);
  const isException = meta.stage === 'closed';

  return (
    <div className="status-timeline">
      <Steps
        size="small"
        current={current}
        items={statusSteps.map((item) => ({ title: item }))}
      />
      <Tag color={isException ? 'red' : 'blue'}>{meta.label}</Tag>
    </div>
  );
};

export default StatusTimeline;
