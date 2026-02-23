import { Button, Space, Tag, Typography } from 'antd';
import type { ITask } from '../../types';
import { taskStatusLabel } from '../../utils/taskStatus';

interface ITaskCardV2Props {
  task: ITask;
  onViewDetail: (taskId: number) => void;
  onApply?: (taskId: number) => void;
  applyLoading?: boolean;
}

const TaskCardV2 = ({
  task,
  onViewDetail,
  onApply,
  applyLoading = false,
}: ITaskCardV2Props) => (
  <div className="task-card-v2">
    <Space direction="vertical" size={8} style={{ width: '100%' }}>
      <Space wrap size={8}>
        <Typography.Text strong>{task.title}</Typography.Text>
        <Tag color="blue">{task.category}</Tag>
        <Tag>{taskStatusLabel(task.status)}</Tag>
        <Tag color="gold">¥{task.rewardAmount}</Tag>
      </Space>
      <Typography.Paragraph className="task-card-v2-desc" type="secondary">
        {task.description}
      </Typography.Paragraph>
      <Space wrap size={8}>
        <Typography.Text type="secondary">截止时间 {task.deadline}</Typography.Text>
      </Space>
      <Space wrap>
        <Button onClick={() => onViewDetail(task.id)}>查看详情</Button>
        {onApply ? (
          <Button type="primary" loading={applyLoading} onClick={() => onApply(task.id)}>
            立即接单
          </Button>
        ) : null}
      </Space>
    </Space>
  </div>
);

export default TaskCardV2;
