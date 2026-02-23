import { Button, Card, DatePicker, Form, InputNumber, Select, Space, Table, Tag, Typography, message } from 'antd';
import { useMutation, useQuery } from '@tanstack/react-query';
import type { Dayjs } from 'dayjs';
import type { ColumnsType } from 'antd/es/table';
import { apiGet, apiPost } from '../services/http';
import RefreshButton from '../components/RefreshButton';
import type { IPaymentCheckoutResult, IPaymentRecord } from '../types/api';
import { formatYuan, normalizeYuanInput, yuanToFenString } from '../utils/money';
import { paymentStatusColor, paymentStatusLabel } from '../utils/statusLabel';

interface ICreatePaymentForm {
  userId: number;
  orderId: number;
  paymentType: string;
  amount: string;
}

interface IFlowFilterForm {
  userId: number;
  orderId?: number;
  bizType?: string;
  status?: string;
  startDate?: Dayjs;
  endDate?: Dayjs;
}

interface ICallbackForm {
  paymentId: number;
  paymentStatus: string;
}

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim() ?? '';

const paymentColumns: ColumnsType<IPaymentRecord> = [
  { title: '支付ID', dataIndex: 'id', width: 90 },
  { title: '用户ID', dataIndex: 'userId', width: 90 },
  { title: '接单记录ID', dataIndex: 'orderId', width: 110 },
  {
    title: '支付方式',
    dataIndex: 'paymentType',
    width: 120,
    render: (value: string) => <Tag color="blue">{value}</Tag>,
  },
  {
    title: '状态',
    dataIndex: 'status',
    width: 120,
    render: (value: string) => <Tag color={paymentStatusColor(value)}>{paymentStatusLabel(value)}</Tag>,
  },
  {
    title: '金额',
    dataIndex: 'amount',
    width: 140,
    render: (value: string) => formatYuan(value),
  },
  { title: '业务类型', dataIndex: 'bizType', width: 180 },
  { title: '创建时间', dataIndex: 'createTime', width: 200 },
];

const PaymentPage = () => {
  const [messageApi, contextHolder] = message.useMessage();
  const [filterForm] = Form.useForm<IFlowFilterForm>();

  const userId = Form.useWatch('userId', filterForm);
  const orderId = Form.useWatch('orderId', filterForm);
  const bizType = Form.useWatch('bizType', filterForm);
  const status = Form.useWatch('status', filterForm);
  const startDate = Form.useWatch('startDate', filterForm);
  const endDate = Form.useWatch('endDate', filterForm);

  const canQuery = typeof userId === 'number' && userId > 0;

  const paymentListQuery = useQuery({
    queryKey: ['admin-payments', userId, orderId],
    enabled: canQuery,
    queryFn: async (): Promise<IPaymentRecord[]> =>
      apiGet<IPaymentRecord[]>('/api/admin/payments', {
        params: {
          userId,
          orderId: typeof orderId === 'number' && orderId > 0 ? orderId : undefined,
        },
      }),
  });

  const flowQuery = useQuery({
    queryKey: ['admin-payment-flows', userId, orderId, bizType, status, startDate?.valueOf(), endDate?.valueOf()],
    enabled: canQuery,
    queryFn: async (): Promise<IPaymentRecord[]> =>
      apiGet<IPaymentRecord[]>('/api/admin/payments/flows', {
        params: {
          userId,
          orderId: typeof orderId === 'number' && orderId > 0 ? orderId : undefined,
          bizType: bizType || undefined,
          status: status || undefined,
          startDate: startDate ? startDate.format('YYYY-MM-DD') : undefined,
          endDate: endDate ? endDate.format('YYYY-MM-DD') : undefined,
        },
      }),
  });

  const createMutation = useMutation({
    mutationFn: async (values: ICreatePaymentForm): Promise<IPaymentCheckoutResult> =>
      apiPost<IPaymentCheckoutResult>('/api/admin/payments/checkout', {
        userId: values.userId,
        orderId: values.orderId,
        paymentType: values.paymentType,
        amountFen: yuanToFenString(values.amount),
      }),
    onSuccess: async (result) => {
      messageApi.success(`支付单创建成功：#${result.paymentId}`);
      await paymentListQuery.refetch();
      await flowQuery.refetch();
    },
    onError: (error: unknown) => {
      messageApi.error(error instanceof Error ? error.message : '支付单创建失败');
    },
  });

  const callbackMutation = useMutation({
    mutationFn: async (values: ICallbackForm): Promise<void> => {
      await apiPost('/api/admin/payments/callback', values);
    },
    onSuccess: async () => {
      messageApi.success('回调处理成功');
      await paymentListQuery.refetch();
      await flowQuery.refetch();
    },
    onError: (error: unknown) => {
      messageApi.error(error instanceof Error ? error.message : '回调处理失败');
    },
  });

  const exportCsv = (): void => {
    if (!canQuery) {
      return;
    }
    const params = new URLSearchParams({ userId: String(userId) });
    if (typeof orderId === 'number' && orderId > 0) {
      params.set('orderId', String(orderId));
    }
    if (bizType) {
      params.set('bizType', bizType);
    }
    if (status) {
      params.set('status', status);
    }
    if (startDate) {
      params.set('startDate', startDate.format('YYYY-MM-DD'));
    }
    if (endDate) {
      params.set('endDate', endDate.format('YYYY-MM-DD'));
    }
    const base = API_BASE_URL || window.location.origin;
    window.open(`${base}/api/admin/payments/flows/export?${params.toString()}`, '_blank');
  };

  return (
    <div className="admin-page-stack">
      {contextHolder}
      <section className="admin-hero">
        <h2 className="admin-hero-title">支付管理</h2>
        <p className="admin-hero-text">支持按用户ID、接单记录ID查询支付记录与资金流水，并可导出明细。</p>
      </section>

      <Card title="创建支付记录（管理端）" className="admin-data-card">
        <Form<ICreatePaymentForm> layout="inline" onFinish={(values) => createMutation.mutate(values)}>
          <Form.Item name="userId" label="用户ID" rules={[{ required: true, message: '请输入用户ID' }]}>
            <InputNumber min={1} />
          </Form.Item>
          <Form.Item name="orderId" label="接单记录ID" rules={[{ required: true, message: '请输入接单记录ID' }]}>
            <InputNumber min={1} />
          </Form.Item>
          <Form.Item name="paymentType" label="支付方式" rules={[{ required: true, message: '请选择支付方式' }]}>
            <Select
              style={{ width: 160 }}
              options={[
                { label: '微信支付', value: 'WECHAT' },
                { label: '支付宝', value: 'ALIPAY' },
                { label: '银行卡', value: 'BANK_CARD' },
              ]}
            />
          </Form.Item>
          <Form.Item name="amount" label="金额（元）" rules={[{ required: true, message: '请输入金额' }]}>
            <InputNumber
              stringMode
              min="0.01"
              parser={(value) => normalizeYuanInput(value ?? '')}
              formatter={(value) => normalizeYuanInput(value ?? '')}
            />
          </Form.Item>
          <Button type="primary" htmlType="submit" loading={createMutation.isPending}>创建支付单</Button>
        </Form>
      </Card>

      <Card title="支付回调模拟" className="admin-data-card">
        <Form<ICallbackForm> layout="inline" onFinish={(values) => callbackMutation.mutate(values)}>
          <Form.Item name="paymentId" label="支付ID" rules={[{ required: true, message: '请输入支付ID' }]}>
            <InputNumber min={1} />
          </Form.Item>
          <Form.Item name="paymentStatus" label="状态" rules={[{ required: true, message: '请选择状态' }]}>
            <Select style={{ width: 160 }} options={[{ label: '成功', value: 'SUCCESS' }, { label: '失败', value: 'FAILED' }]} />
          </Form.Item>
          <Button htmlType="submit" loading={callbackMutation.isPending}>提交回调</Button>
        </Form>
      </Card>

      <Card
        title="查询条件"
        extra={(
          <Space>
            <RefreshButton onRefresh={async () => {
              await paymentListQuery.refetch();
              await flowQuery.refetch();
            }}
            />
            <Button onClick={exportCsv}>导出流水 CSV</Button>
          </Space>
        )}
        className="admin-data-card"
      >
        <Form form={filterForm} layout="inline" initialValues={{ userId: undefined, orderId: undefined }}>
          <Form.Item name="userId" label="用户ID" rules={[{ required: true, message: '请输入用户ID' }]}>
            <InputNumber min={1} />
          </Form.Item>
          <Form.Item name="orderId" label="接单记录ID">
            <InputNumber min={1} />
          </Form.Item>
          <Form.Item name="bizType" label="业务类型">
            <Select
              allowClear
              style={{ width: 220 }}
              options={[
                { label: '保证金或余额', value: 'DEPOSIT_OR_BALANCE' },
                { label: '钱包充值', value: 'WALLET_RECHARGE' },
                { label: '钱包提现', value: 'WALLET_WITHDRAW' },
              ]}
            />
          </Form.Item>
          <Form.Item name="status" label="状态">
            <Select
              allowClear
              style={{ width: 160 }}
              options={[
                { label: '处理中', value: 'PROCESSING' },
                { label: '成功', value: 'SUCCESS' },
                { label: '失败', value: 'FAILED' },
              ]}
            />
          </Form.Item>
          <Form.Item name="startDate" label="开始日期"><DatePicker /></Form.Item>
          <Form.Item name="endDate" label="结束日期"><DatePicker /></Form.Item>
        </Form>
      </Card>

      <Card title="支付记录（数据表）" loading={paymentListQuery.isLoading} className="admin-data-card">
        <Table<IPaymentRecord>
          rowKey="id"
          columns={paymentColumns}
          dataSource={paymentListQuery.data ?? []}
          pagination={{ pageSize: 10, showSizeChanger: false }}
          scroll={{ x: 1200 }}
        />
      </Card>

      <Card title="资金流水（数据表）" loading={flowQuery.isLoading} className="admin-data-card">
        <Table<IPaymentRecord>
          rowKey="id"
          columns={paymentColumns}
          dataSource={flowQuery.data ?? []}
          pagination={{ pageSize: 10, showSizeChanger: false }}
          scroll={{ x: 1200 }}
        />
        {createMutation.data ? (
          <Card size="small" style={{ marginTop: 12 }} title="最近一次下单结果">
            <Space direction="vertical" size={4}>
              <Typography.Text>支付ID：{createMutation.data.paymentId}</Typography.Text>
              <Typography.Text>支付渠道：{createMutation.data.channelType}</Typography.Text>
              <Typography.Text>渠道单号：{createMutation.data.channelOrderNo}</Typography.Text>
              <Typography.Text copyable={{ text: createMutation.data.channelPayUrl }}>
                支付链接：{createMutation.data.channelPayUrl}
              </Typography.Text>
            </Space>
          </Card>
        ) : null}
      </Card>
    </div>
  );
};

export default PaymentPage;
