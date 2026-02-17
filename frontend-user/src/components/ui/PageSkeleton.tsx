import { Skeleton, Space } from 'antd';

interface PageSkeletonProps {
  rows?: number;
}

const PageSkeleton = ({ rows = 3 }: PageSkeletonProps) => (
  <Space direction="vertical" style={{ width: '100%' }} size={12}>
    {Array.from({ length: rows }).map((_, index) => (
      <Skeleton
        // Stable enough for static length placeholder rendering.
        key={`skeleton-row-${index}`}
        active
        title={{ width: `${Math.max(40, 80 - index * 10)}%` }}
        paragraph={{ rows: 2 }}
      />
    ))}
  </Space>
);

export default PageSkeleton;
