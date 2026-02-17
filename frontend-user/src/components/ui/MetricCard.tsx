import { Card, Typography } from 'antd';

interface IMetricCardProps {
  title: string;
  value: string | number;
  delayClassName?: string;
}

const MetricCard = ({ title, value, delayClassName }: IMetricCardProps) => (
  <Card className={`dashboard-stat-card card-appear ${delayClassName ?? ''}`.trim()}>
    <Typography.Text type="secondary">{title}</Typography.Text>
    <Typography.Title level={2} style={{ marginBottom: 0 }}>{value}</Typography.Title>
  </Card>
);

export default MetricCard;
