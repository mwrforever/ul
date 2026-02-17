import { Space, Tag, Typography } from 'antd';
import type { ReactNode } from 'react';

interface IHeroPanelProps {
  title: string;
  description: string;
  tag?: string;
  icon?: ReactNode;
  actions?: ReactNode;
}

const HeroPanel = ({
  title,
  description,
  tag,
  icon,
  actions,
}: IHeroPanelProps) => (
  <div className="hero-panel">
    <Space direction="vertical" size={10} style={{ width: '100%' }}>
      {tag ? <Tag className="dashboard-tag" icon={icon}>{tag}</Tag> : null}
      <Typography.Title level={3} style={{ margin: 0 }}>{title}</Typography.Title>
      <Typography.Paragraph style={{ margin: 0 }} type="secondary">{description}</Typography.Paragraph>
      {actions}
    </Space>
  </div>
);

export default HeroPanel;
