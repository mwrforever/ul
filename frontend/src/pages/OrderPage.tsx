import { Button, Card, Form, InputNumber, Popconfirm, Space, Table, Tag, message } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import RefreshButton from '../components/RefreshButton';
import { apiGet, apiPost } from '../services/http';
import type { IOrder } from '../types/api';
import { orderStatusColor, orderStatusLabel } from '../utils/statusLabel';

interface IFilterForm {
  userId?: number;
}

const orderActions = [
  { key: 'approve', label: '同意接单' },
  { key: 'reject', label: '拒绝接单' },
  { key: 'resolve-dispute/receive', label: '争议判定收货' },
  { key: 'resolve-dispute/cancel', label: '争议判定取消' },
] as const;

const OrderPage = () => {
  const [messageApi, contextHolder] = message.useMessage();
  const [form] = Form.useForm<IFilterForm>();
  const queryClient = useQueryClient();
  const [queryUserId, setQueryUserId] = useState<number | undefined>(undefined);
  const [pageNo, setPageNo] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const orderQuery = useQuery({
    queryKey: ['admin-orders', queryUserId],
    enabled: typeof queryUserId === 'number' && queryUserId > 0,
    queryFn: async (): Promise<IOrder[]> => apiGet<IOrder[]>('/api/admin/orders', { params: { userId: queryUserId } }),
  });

  const actionMutation = useMutation({
    mutationFn: async (params: { orderId: number; action: (typeof orderActions)[number]['key'] }): Promise<void> => {
      await apiPost<IOrder>(`/api/admin/orders/${params.orderId}/${params.action}`);
    },
    onSuccess: async () => {
      messageApi.success('订单状态已更新');
      await queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
    },
    onError: (error: unknown) => {
      messageApi.error(error instanceof Error ? error.message : '订单操作失败');
    },
  });

  const dataSource = useMemo(() => orderQuery.data ?? [], [orderQuery.data]);

  const columns: ColumnsType<IOrder> = [
    { title: '订单ID', dataIndex: 'id', width: 90 },
    { title: '任务ID', dataIndex: 'taskId', width: 90 },
    { title: '发布方', dataIndex: 'publisherUserId', width: 90 },
    { title: '接单方', dataIndex: 'workerUserId', width: 90 },
    { title: '金额', dataIndex: 'amount', width: 110 },
    { title: '状态', dataIndex: 'status', width: 120, render: (v: string) => <Tag color={orderStatusColor(v)}>{orderStatusLabel(v)}</Tag> },
    {
      title: '申请时间',
      dataIndex: 'applyTime',
      width: 170,
      render: (value: string) => value?.replace('T', ' ').slice(0, 19) || '-',
    },
    {
      title: '操作',
      key: 'actions',
      width: 360,
      fixed: 'right',
      render: (_, row) => (
        <Space size={4}>
          {orderActions.map((action) => (
            action.key === 'approve' ? (
              <Popconfirm
                key={`${row.id}-${action.key}`}
                title="确认同意接单？"
                description="同意后将进入待支付阶段，并需要发布需求方完成50%保证金支付流程。"
                okText="确认同意"
                cancelText="取消"
                onConfirm={() => actionMutation.mutate({ orderId: row.id, action: action.key })}
              >
                <Button size="small" loading={actionMutation.isPending}>
                  {action.label}
                </Button>
              </Popconfirm>
            ) : (
              <Button
                key={`${row.id}-${action.key}`}
                size="small"
                onClick={() => actionMutation.mutate({ orderId: row.id, action: action.key })}
                loading={actionMutation.isPending}
              >
                {action.label}
              </Button>
            )
          ))}
        </Space>
      ),
    },
  ];

  return (
    <div className="admin-page-stack">
      {contextHolder}

      <Card title="订单查询" className="admin-data-card">
        <Form
          form={form}
          layout="inline"
          onFinish={(values) => {
            setPageNo(1);
            setQueryUserId(values.userId);
          }}
        >
          <Form.Item name="userId" label="用户ID" rules={[{ required: true, message: '请输入用户ID' }]}>
            <InputNumber min={1} />
          </Form.Item>
          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">查询</Button>
              <Button onClick={() => {
                form.resetFields();
                setQueryUserId(undefined);
                setPageNo(1);
              }}>重置</Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>

      <Card
        title="订单列表"
        loading={orderQuery.isLoading}
        className="admin-data-card"
        extra={<RefreshButton onRefresh={() => orderQuery.refetch()} />}
      >
        <Table<IOrder>
          rowKey="id"
          columns={columns}
          dataSource={dataSource}
          scroll={{ x: 1300 }}
          pagination={{
            current: pageNo,
            pageSize,
            total: dataSource.length,
            showSizeChanger: true,
            showTotal: (total) => `共 ${total} 条`,
            onChange: (nextPage, nextPageSize) => {
              setPageNo(nextPage);
              setPageSize(nextPageSize);
            },
          }}
        />
      </Card>
    </div>
  );
};

export default OrderPage;
