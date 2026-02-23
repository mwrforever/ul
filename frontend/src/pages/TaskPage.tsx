import { Button, Card, Descriptions, Modal, Table, Tag, Typography, message } from 'antd';
import type { DescriptionsProps } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import RefreshButton from '../components/RefreshButton';
import { apiGet, apiPost } from '../services/http';
import type { ITask } from '../types/api';
import { taskStatusLabel } from '../utils/taskStatus';

const statusColorMap: Record<string, string> = {
  PENDING_AUDIT: 'orange',
  WAIT_PAY: 'gold',
  RECRUITING: 'blue',
  IN_PROGRESS: 'processing',
  WAIT_CONFIRM: 'purple',
  COMPLETED: 'success',
  CANCELED: 'default',
  REJECTED: 'red',
};

const formatDateTime = (value?: string): string => {
  if (!value) {
    return '-';
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }
  return date.toLocaleString('zh-CN', { hour12: false });
};

const TaskPage = () => {
  const queryClient = useQueryClient();
  const [messageApi, contextHolder] = message.useMessage();
  const [reviewingTask, setReviewingTask] = useState<ITask | null>(null);

  const taskQuery = useQuery({
    queryKey: ['admin-task-review'],
    queryFn: async (): Promise<ITask[]> => apiGet<ITask[]>('/api/admin/tasks/review'),
  });

  const actionMutation = useMutation({
    mutationFn: async (params: { taskId: number; action: 'approve' | 'reject' }): Promise<void> => {
      await apiPost<ITask>(`/api/admin/tasks/review/${params.taskId}/${params.action}`);
    },
    onSuccess: async () => {
      messageApi.success('任务状态已更新');
      setReviewingTask(null);
      await queryClient.invalidateQueries({ queryKey: ['admin-task-review'] });
    },
    onError: () => {
      messageApi.error('任务操作失败');
    },
  });

  const columns: ColumnsType<ITask> = [
    {
      title: '任务ID',
      dataIndex: 'id',
      key: 'id',
      width: 96,
      fixed: 'left',
      render: (id: number) => <Typography.Text strong>#{id}</Typography.Text>,
    },
    {
      title: '标题',
      dataIndex: 'title',
      key: 'title',
      ellipsis: true,
      render: (title: string) => <Typography.Text>{title}</Typography.Text>,
    },
    {
      title: '分类',
      dataIndex: 'category',
      key: 'category',
      width: 120,
      render: (category: string) => <Tag color="blue">{category || '-'}</Tag>,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 120,
      render: (status: string) => <Tag color={statusColorMap[status] ?? 'default'}>{taskStatusLabel(status)}</Tag>,
    },
    {
      title: '赏金',
      dataIndex: 'rewardAmount',
      key: 'rewardAmount',
      width: 120,
      render: (rewardAmount: string) => `¥${rewardAmount}`,
    },
    {
      title: '报名进度',
      key: 'applyProgress',
      width: 120,
      render: (_, record) => `${record.currentApplyCount}/${record.maxApplyCount}`,
    },
    {
      title: '发布时间',
      dataIndex: 'createTime',
      key: 'createTime',
      width: 180,
      render: (createTime?: string) => formatDateTime(createTime),
    },
    {
      title: '操作',
      key: 'actions',
      width: 130,
      fixed: 'right',
      render: (_, record) => (
        <Button type="link" onClick={() => setReviewingTask(record)}>
          审核
        </Button>
      ),
    },
  ];

  const reviewDescriptionItems = useMemo<DescriptionsProps['items']>(() => {
    if (!reviewingTask) {
      return [];
    }
    return [
      { key: 'id', label: '任务ID', children: `#${reviewingTask.id}` },
      { key: 'status', label: '当前状态', children: taskStatusLabel(reviewingTask.status) },
      { key: 'publisher', label: '需求方用户ID', children: reviewingTask.publisherUserId },
      { key: 'category', label: '任务分类', children: reviewingTask.category || '-' },
      { key: 'title', label: '任务标题', children: reviewingTask.title || '-' },
      { key: 'desc', label: '任务说明', children: reviewingTask.description || '-' },
      { key: 'reward', label: '赏金', children: `¥${reviewingTask.rewardAmount}` },
      { key: 'deposit', label: '保证金', children: `¥${reviewingTask.depositAmount}` },
      { key: 'apply', label: '报名进度', children: `${reviewingTask.currentApplyCount}/${reviewingTask.maxApplyCount}` },
      { key: 'deadline', label: '截止时间', children: formatDateTime(reviewingTask.deadline) },
      { key: 'createTime', label: '发布时间', children: formatDateTime(reviewingTask.createTime) },
    ];
  }, [reviewingTask]);

  const canReview = reviewingTask?.status === 'PENDING_AUDIT';

  return (
    <div className="admin-page-stack">
      {contextHolder}
      <Card
        title="任务审核"
        loading={taskQuery.isLoading}
        className="admin-data-card"
        extra={<RefreshButton onRefresh={() => taskQuery.refetch()} />}
      >
        <Table<ITask>
          rowKey="id"
          columns={columns}
          dataSource={taskQuery.data ?? []}
          size="middle"
          pagination={{ pageSize: 10, showSizeChanger: false }}
          scroll={{ x: 1100 }}
        />
      </Card>

      <Modal
        open={reviewingTask !== null}
        title={reviewingTask ? `任务审核 #${reviewingTask.id}` : '任务审核'}
        onCancel={() => setReviewingTask(null)}
        destroyOnClose
        width={760}
        footer={canReview ? [
          <Button
            key="reject"
            danger
            loading={actionMutation.isPending}
            onClick={() => reviewingTask && actionMutation.mutate({ taskId: reviewingTask.id, action: 'reject' })}
          >
            拒绝
          </Button>,
          <Button
            key="approve"
            type="primary"
            loading={actionMutation.isPending}
            onClick={() => reviewingTask && actionMutation.mutate({ taskId: reviewingTask.id, action: 'approve' })}
          >
            同意并发布招募
          </Button>,
        ] : [
          <Button key="close" onClick={() => setReviewingTask(null)}>关闭</Button>,
        ]}
      >
        <Descriptions column={2} size="small" bordered items={reviewDescriptionItems} />
        {!canReview ? (
          <Typography.Text type="secondary" style={{ display: 'block', marginTop: 12 }}>
            当前任务状态不是“待审核”，仅可查看详情。
          </Typography.Text>
        ) : null}
      </Modal>
    </div>
  );
};

export default TaskPage;
