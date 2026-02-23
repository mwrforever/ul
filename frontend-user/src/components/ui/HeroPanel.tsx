import { Space, Tag, Typography } from 'antd';
import type { ReactNode } from 'react';

interface IHeroPanelProps {
  title: string;
  description: string;
  tag?: string;
  icon?: ReactNode;
  actions?: ReactNode;
  highlights?: string[];
}

const HeroPanel = ({
  title,
  description,
  tag,
  icon,
  actions,
  highlights = [],
}: IHeroPanelProps) => (
  <div className="hero-panel">
    <Space direction="vertical" size={12} style={{ width: '100%' }}>
      {tag ? <Tag className="dashboard-tag" icon={icon}>{tag}</Tag> : null}
      <Typography.Title level={2} style={{ margin: 0 }} className="hero-panel-title">{title}</Typography.Title>
      <Typography.Paragraph style={{ margin: 0 }} className="hero-panel-desc">{description}</Typography.Paragraph>
      {highlights.length > 0 ? (
        <Space wrap size={8}>
          {highlights.map((highlight) => (
            <Tag key={highlight} className="hero-highlight-tag">{highlight}</Tag>
          ))}
        </Space>
      ) : null}
      {actions}
    </Space>
  </div>
);

export default HeroPanel;

