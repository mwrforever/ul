import { Badge, Button, Card, DatePicker, Form, Input, InputNumber, Modal, Select, Space, Table, Tag, message } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useMemo, useState } from 'react';
import dayjs from 'dayjs';
import { apiGet, apiPost } from '../services/http';
import RefreshButton from '../components/RefreshButton';
import type { INotification } from '../types/api';

type TargetType = 'USER' | 'STAFF' | 'DEPARTMENT_STAFF' | 'USER_ANNOUNCEMENT' | 'ADMIN_ANNOUNCEMENT';
type ClientType = 'USER' | 'ADMIN';

interface ICreateForm {
  targetType: TargetType;
  targetId?: number;
  title: string;
  content: string;
  popupFlag?: 0 | 1;
  expireTime?: dayjs.Dayjs;
  clientType?: ClientType;
}

interface IQueryForm {
  userId?: number;
}

const targetTypeOptions = [
  { label: '通知某个用户', value: 'USER' },
  { label: '通知某个员工', value: 'STAFF' },
  { label: '通知某个部门下员工', value: 'DEPARTMENT_STAFF' },
  { label: '用户端系统公告', value: 'USER_ANNOUNCEMENT' },
  { label: '管理端系统公告', value: 'ADMIN_ANNOUNCEMENT' },
];

const clientTypeOptions = [
  { label: '用户端', value: 'USER' },
  { label: '管理端', value: 'ADMIN' },
];

const popupFlagOptions = [
  { label: '是', value: 1 },
  { label: '否', value: 0 },
];

const NotificationPage = () => {
  const [queryForm] = Form.useForm<IQueryForm>();
  const [createForm] = Form.useForm<ICreateForm>();
  const queryClient = useQueryClient();
  const [messageApi, contextHolder] = message.useMessage();

  const [queryUserId, setQueryUserId] = useState<number | undefined>(undefined);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [viewRecord, setViewRecord] = useState<INotification | null>(null);

  const notificationQuery = useQuery({
    queryKey: ['admin-notifications', queryUserId],
    enabled: typeof queryUserId === 'number' && queryUserId > 0,
    queryFn: async (): Promise<INotification[]> =>
      apiGet<INotification[]>('/api/admin/notifications', { params: { userId: queryUserId } }),
  });

  const createMutation = useMutation({
    mutationFn: async (values: ICreateForm): Promise<void> => {
      await apiPost<number>('/api/admin/notifications', {
        targetType: values.targetType,
        targetId: values.targetId,
        clientType: values.clientType,
        title: values.title,
        content: values.content,
        popupFlag: values.popupFlag ?? 0,
        expireTime: values.expireTime ? values.expireTime.format('YYYY-MM-DDTHH:mm:ss') : undefined,
      });
    },
    onSuccess: async () => {
      messageApi.success('通知创建成功');
      setCreateModalOpen(false);
      createForm.resetFields();
      await queryClient.invalidateQueries({ queryKey: ['admin-notifications'] });
    },
    onError: (error: unknown) => {
      messageApi.error(error instanceof Error ? error.message : '通知创建失败');
    },
  });

  const readMutation = useMutation({
    mutationFn: async (notificationId: number): Promise<void> => {
      await apiPost(`/api/admin/notifications/${notificationId}/read`);
    },
    onSuccess: async () => {
      messageApi.success('已标记已读');
      await queryClient.invalidateQueries({ queryKey: ['admin-notifications'] });
    },
  });

  const dataSource = useMemo(() => notificationQuery.data ?? [], [notificationQuery.data]);
  const unreadCount = dataSource.filter((item) => item.readFlag === 0).length;

  const columns: ColumnsType<INotification> = [
    { title: '通知ID', dataIndex: 'id', width: 90 },
    { title: '用户ID', dataIndex: 'userId', width: 90 },
    { title: '目标类型', dataIndex: 'targetType', width: 150, render: (value: string) => <Tag>{value || 'USER'}</Tag> },
    { title: '目标ID', dataIndex: 'targetId', width: 100, render: (value?: number) => value ?? '-' },
    { title: '客户端', dataIndex: 'clientType', width: 100, render: (value?: string) => value ?? 'USER' },
    { title: '标题', dataIndex: 'title', ellipsis: true, width: 220 },
    {
      title: '状态',
      dataIndex: 'readFlag',
      width: 100,
      render: (value: number) => (value === 0 ? <Tag color="red">未读</Tag> : <Tag color="green">已读</Tag>),
    },
    {
      title: '公告弹窗',
      dataIndex: 'popupFlag',
      width: 110,
      render: (value?: number) => (value === 1 ? <Tag color="blue">是</Tag> : <Tag>否</Tag>),
    },
    {
      title: '有效期',
      dataIndex: 'expireTime',
      width: 170,
      render: (value?: string | null) => (value ? value.replace('T', ' ').slice(0, 19) : '-'),
    },
    {
      title: '创建时间',
      dataIndex: 'createTime',
      width: 170,
      render: (value: string) => value?.replace('T', ' ').slice(0, 19) || '-',
    },
    {
      title: '操作',
      key: 'actions',
      width: 160,
      render: (_, row) => (
        <Space size={4}>
          <Button size="small" onClick={() => setViewRecord(row)}>查看</Button>
          {row.readFlag === 0 ? (
            <Button size="small" type="primary" ghost onClick={() => readMutation.mutate(row.id)}>
              标记已读
            </Button>
          ) : null}
        </Space>
      ),
    },
  ];

  const targetType = Form.useWatch('targetType', createForm);
  const isAnnouncement = targetType === 'USER_ANNOUNCEMENT' || targetType === 'ADMIN_ANNOUNCEMENT';
  const needTargetId = targetType === 'USER' || targetType === 'STAFF' || targetType === 'DEPARTMENT_STAFF';

  useEffect(() => {
    if (targetType === 'USER_ANNOUNCEMENT') {
      createForm.setFieldsValue({ clientType: 'USER', popupFlag: 1 });
      return;
    }
    if (targetType === 'ADMIN_ANNOUNCEMENT') {
      createForm.setFieldsValue({ clientType: 'ADMIN', popupFlag: 1 });
      return;
    }
    createForm.setFieldsValue({ popupFlag: 0 });
  }, [createForm, targetType]);

  return (
    <div className="admin-page-stack">
      {contextHolder}

      <Card
        className="admin-data-card"
        title="通知管理"
        extra={(
          <Space>
            <RefreshButton onRefresh={() => notificationQuery.refetch()} />
            <Button type="primary" onClick={() => setCreateModalOpen(true)}>新建通知</Button>
          </Space>
        )}
      >
        <Form
          form={queryForm}
          layout="inline"
          onFinish={(values) => setQueryUserId(values.userId)}
        >
          <Form.Item name="userId" label="用户ID" rules={[{ required: true, message: '请输入用户ID' }]}>
            <InputNumber min={1} />
          </Form.Item>
          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">查询</Button>
              <Button onClick={() => {
                queryForm.resetFields();
                setQueryUserId(undefined);
              }}
              >
                重置
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>

      <Card className="admin-data-card" title={<Space><span>通知列表</span><Badge count={unreadCount} /></Space>} loading={notificationQuery.isLoading}>
        <Table<INotification>
          rowKey="id"
          columns={columns}
          dataSource={dataSource}
          pagination={{
            pageSize: 10,
            showSizeChanger: false,
            showTotal: (total) => `共 ${total} 条`,
          }}
          scroll={{ x: 1650 }}
        />
      </Card>

      <Modal
        title="新建通知"
        open={createModalOpen}
        onCancel={() => setCreateModalOpen(false)}
        confirmLoading={createMutation.isPending}
        onOk={async () => {
          const values = await createForm.validateFields();
          createMutation.mutate(values);
        }}
      >
        <Form<ICreateForm>
          form={createForm}
          layout="vertical"
          initialValues={{ targetType: 'USER', popupFlag: 0, clientType: 'USER' }}
        >
          <Form.Item name="targetType" label="通知类型" rules={[{ required: true, message: '请选择通知类型' }]}>
            <Select options={targetTypeOptions} />
          </Form.Item>
          {needTargetId ? (
            <Form.Item
              name="targetId"
              label={targetType === 'DEPARTMENT_STAFF' ? '部门ID' : '目标用户ID'}
              rules={[{ required: true, message: '请输入目标ID' }]}
            >
              <InputNumber min={1} style={{ width: '100%' }} />
            </Form.Item>
          ) : null}
          {isAnnouncement ? (
            <>
              <Form.Item name="clientType" label="公告端">
                <Select options={clientTypeOptions} />
              </Form.Item>
              <Form.Item name="popupFlag" label="是否弹窗显示">
                <Select options={popupFlagOptions} />
              </Form.Item>
              <Form.Item name="expireTime" label="有效期截止">
                <DatePicker showTime style={{ width: '100%' }} />
              </Form.Item>
            </>
          ) : null}
          <Form.Item name="title" label="通知标题" rules={[{ required: true, message: '请输入通知标题' }]}>
            <Input />
          </Form.Item>
          <Form.Item name="content" label="通知内容" rules={[{ required: true, message: '请输入通知内容' }]}>
            <Input.TextArea rows={5} />
          </Form.Item>
        </Form>
      </Modal>

      <Modal title={viewRecord?.title || '通知详情'} open={viewRecord !== null} onCancel={() => setViewRecord(null)} footer={null}>
        <p>用户ID：{viewRecord?.userId}</p>
        <p>目标类型：{viewRecord?.targetType || 'USER'}</p>
        <p>目标ID：{viewRecord?.targetId ?? '-'}</p>
        <p>客户端：{viewRecord?.clientType || 'USER'}</p>
        <p>状态：{viewRecord?.readFlag === 0 ? '未读' : '已读'}</p>
        <p>弹窗：{viewRecord?.popupFlag === 1 ? '是' : '否'}</p>
        <p>有效期：{viewRecord?.expireTime ? viewRecord.expireTime.replace('T', ' ').slice(0, 19) : '-'}</p>
        <p>创建时间：{viewRecord?.createTime?.replace('T', ' ').slice(0, 19)}</p>
        <div style={{ border: '1px solid rgba(12,48,40,0.08)', borderRadius: 8, padding: 10, whiteSpace: 'pre-wrap' }}>{viewRecord?.content}</div>
      </Modal>
    </div>
  );
};

export default NotificationPage;
