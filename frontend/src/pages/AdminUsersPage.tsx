import { useMemo, useState } from 'react';
import {
  Button,
  Card,
  Descriptions,
  Form,
  Input,
  InputNumber,
  Modal,
  Popconfirm,
  Space,
  Table,
  Tag,
  Typography,
  message,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useMutation, useQuery } from '@tanstack/react-query';
import { apiDelete, apiGet, apiPut } from '../services/http';
import RefreshButton from '../components/RefreshButton';
import type { IAdminUserListItem, IPageResult, IUserDetail } from '../types/api';

interface IUserUpdateForm {
  email?: string;
  phone?: string;
  creditScore?: number;
}

const formatDateTime = (value?: string): string => {
  if (!value) {
    return '-';
  }
  return value.replace('T', ' ').slice(0, 19);
};

const AdminUsersPage = () => {
  const [messageApi, contextHolder] = message.useMessage();
  const [keyword, setKeyword] = useState('');
  const [queryKeyword, setQueryKeyword] = useState('');
  const [pageNo, setPageNo] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [detailUserId, setDetailUserId] = useState<number | null>(null);
  const [editingUser, setEditingUser] = useState<IAdminUserListItem | null>(null);
  const [editForm] = Form.useForm<IUserUpdateForm>();

  const userPageQuery = useQuery({
    queryKey: ['admin-users-page', pageNo, pageSize, queryKeyword],
    queryFn: async (): Promise<IPageResult<IAdminUserListItem>> =>
      apiGet<IPageResult<IAdminUserListItem>>('/api/admin/users', {
        params: {
          pageNo,
          pageSize,
          keyword: queryKeyword || undefined,
        },
      }),
  });

  const detailQuery = useQuery({
    queryKey: ['admin-user-detail', detailUserId],
    enabled: detailUserId !== null,
    queryFn: async (): Promise<IUserDetail> => apiGet<IUserDetail>(`/api/admin/users/${detailUserId}/detail`, { params: { tradeLimit: 20 } }),
  });

  const updateMutation = useMutation({
    mutationFn: async (payload: { userId: number; values: IUserUpdateForm }): Promise<void> => {
      await apiPut<string>(`/api/admin/users/${payload.userId}`, payload.values);
    },
    onSuccess: async () => {
      messageApi.success('用户信息已更新');
      setEditingUser(null);
      await userPageQuery.refetch();
    },
    onError: (error: unknown) => {
      const text = error instanceof Error ? error.message : '更新失败';
      messageApi.error(text);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (userId: number): Promise<void> => {
      await apiDelete<string>(`/api/admin/users/${userId}`);
    },
    onSuccess: async () => {
      messageApi.success('用户已删除');
      if ((userPageQuery.data?.records.length ?? 0) <= 1 && pageNo > 1) {
        setPageNo((prev) => prev - 1);
        return;
      }
      await userPageQuery.refetch();
    },
    onError: (error: unknown) => {
      const text = error instanceof Error ? error.message : '删除失败';
      messageApi.error(text);
    },
  });

  const columns: ColumnsType<IAdminUserListItem> = useMemo(
    () => [
      {
        title: '用户ID',
        dataIndex: 'userId',
        width: 100,
      },
      {
        title: '用户名',
        dataIndex: 'username',
        width: 160,
        render: (value: string) => <Typography.Text strong>{value}</Typography.Text>,
      },
      {
        title: '邮箱',
        dataIndex: 'email',
        render: (value: string | null) => value || '-',
      },
      {
        title: '手机号',
        dataIndex: 'phone',
        width: 140,
        render: (value: string | null) => value || '-',
      },
      {
        title: '信用分',
        dataIndex: 'creditScore',
        width: 100,
        render: (value: number) => <Tag color={value >= 100 ? 'green' : 'orange'}>{value}</Tag>,
      },
      {
        title: '创建时间',
        dataIndex: 'createTime',
        width: 180,
        render: formatDateTime,
      },
      {
        title: '操作',
        key: 'actions',
        width: 220,
        fixed: 'right',
        render: (_, record) => (
          <Space>
            <Button size="small" onClick={() => setDetailUserId(record.userId)}>
              查看
            </Button>
            <Button
              size="small"
              onClick={() => {
                setEditingUser(record);
                editForm.setFieldsValue({
                  email: record.email ?? undefined,
                  phone: record.phone ?? undefined,
                  creditScore: record.creditScore,
                });
              }}
            >
              编辑
            </Button>
            <Popconfirm title="确认删除该用户？" onConfirm={() => deleteMutation.mutate(record.userId)} okText="删除" cancelText="取消">
              <Button size="small" danger loading={deleteMutation.isPending}>
                删除
              </Button>
            </Popconfirm>
          </Space>
        ),
      },
    ],
    [deleteMutation, editForm],
  );

  return (
    <div className="admin-page-stack">
      {contextHolder}
      <Card
        className="admin-data-card"
        title="用户管理"
        extra={<RefreshButton onRefresh={() => userPageQuery.refetch()} />}
      >
        <Space style={{ marginBottom: 16 }}>
          <Input
            placeholder="按用户名/邮箱/手机号搜索"
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
            allowClear
            style={{ width: 280 }}
            onPressEnter={() => {
              setPageNo(1);
              setQueryKeyword(keyword.trim());
            }}
          />
          <Button
            type="primary"
            onClick={() => {
              setPageNo(1);
              setQueryKeyword(keyword.trim());
            }}
          >
            查询
          </Button>
          <Button
            onClick={() => {
              setKeyword('');
              setQueryKeyword('');
              setPageNo(1);
            }}
          >
            重置
          </Button>
        </Space>

        <Table<IAdminUserListItem>
          rowKey="userId"
          columns={columns}
          dataSource={userPageQuery.data?.records ?? []}
          loading={userPageQuery.isLoading}
          scroll={{ x: 1100 }}
          pagination={{
            current: pageNo,
            pageSize,
            total: userPageQuery.data?.total ?? 0,
            showSizeChanger: true,
            showTotal: (total) => `共 ${total} 条`,
            onChange: (nextPage, nextPageSize) => {
              setPageNo(nextPage);
              setPageSize(nextPageSize);
            },
          }}
        />
      </Card>

      <Modal
        title={detailQuery.data ? `用户详情 - ${detailQuery.data.username}` : '用户详情'}
        open={detailUserId !== null}
        onCancel={() => setDetailUserId(null)}
        footer={null}
        width={860}
      >
        {detailQuery.data ? (
          <Descriptions bordered column={2} size="small">
            <Descriptions.Item label="用户ID">{detailQuery.data.userId}</Descriptions.Item>
            <Descriptions.Item label="用户名">{detailQuery.data.username}</Descriptions.Item>
            <Descriptions.Item label="邮箱">{detailQuery.data.email || '-'}</Descriptions.Item>
            <Descriptions.Item label="手机号">{detailQuery.data.phone || '-'}</Descriptions.Item>
            <Descriptions.Item label="信用分">{detailQuery.data.creditScore}</Descriptions.Item>
            <Descriptions.Item label="完成订单">{detailQuery.data.completedOrderCount}</Descriptions.Item>
            <Descriptions.Item label="申诉次数">{detailQuery.data.appealCount}</Descriptions.Item>
            <Descriptions.Item label="评价摘要" span={2}>
              {detailQuery.data.evaluationSummary}
            </Descriptions.Item>
          </Descriptions>
        ) : (
          <Typography.Text type="secondary">暂无数据</Typography.Text>
        )}
      </Modal>

      <Modal
        title={editingUser ? `编辑用户 - ${editingUser.username}` : '编辑用户'}
        open={editingUser !== null}
        onCancel={() => setEditingUser(null)}
        confirmLoading={updateMutation.isPending}
        onOk={async () => {
          if (!editingUser) {
            return;
          }
          const values = await editForm.validateFields();
          updateMutation.mutate({ userId: editingUser.userId, values });
        }}
      >
        <Form<IUserUpdateForm> form={editForm} layout="vertical">
          <Form.Item name="email" label="邮箱" rules={[{ type: 'email', message: '邮箱格式不正确' }]}>
            <Input placeholder="请输入邮箱" />
          </Form.Item>
          <Form.Item name="phone" label="手机号" rules={[{ max: 32, message: '手机号长度不能超过32' }]}>
            <Input placeholder="请输入手机号" />
          </Form.Item>
          <Form.Item name="creditScore" label="信用分" rules={[{ type: 'number', min: 0, max: 1000, message: '信用分范围应在0-1000' }]}>
            <InputNumber min={0} max={1000} style={{ width: '100%' }} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default AdminUsersPage;
