import { Button, Card, Descriptions, Form, Input, InputNumber, Modal, Space, Table, Tag, Typography, message } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import { apiGet, apiPost } from '../services/http';
import RefreshButton from '../components/RefreshButton';
import type { IAppeal, IPageResult } from '../types/api';
import { formatYuan, normalizeYuanInput, yuanToFenString } from '../utils/money';
import { appealStatusColor, appealStatusLabel } from '../utils/statusLabel';

interface IFilterForm {
  userId?: number;
  orderId?: number;
}

interface ICoordinationForm {
  processNote: string;
}

interface ISettlementForm {
  actualPaidAmount: string;
  processNote: string;
}

interface ITransferForm {
  toStaffUserId: number;
  transferNote: string;
}

type ActionType = 'mediate' | 'settle' | 'transfer' | null;

const appealTypeLabel = (type?: string): string => {
  if (!type) {
    return '-';
  }
  const map: Record<string, string> = {
    PRICE_DISPUTE: '价格争议',
    QUALITY_DISPUTE: '质量争议',
    PROGRESS_DISPUTE: '进度争议',
    DELIVERY_DISPUTE: '交付争议',
    OTHER: '其他',
  };
  return map[type] ?? type;
};

const formatDateTime = (value?: string): string => {
  if (!value) {
    return '-';
  }
  return value.replace('T', ' ').slice(0, 19);
};

const AppealPage = () => {
  const [filterForm] = Form.useForm<IFilterForm>();
  const [coordinationForm] = Form.useForm<ICoordinationForm>();
  const [settlementForm] = Form.useForm<ISettlementForm>();
  const [transferForm] = Form.useForm<ITransferForm>();
  const [messageApi, contextHolder] = message.useMessage();
  const queryClient = useQueryClient();

  const [queryUserId, setQueryUserId] = useState<number | undefined>(undefined);
  const [queryOrderId, setQueryOrderId] = useState<number | undefined>(undefined);
  const [actionType, setActionType] = useState<ActionType>(null);
  const [activeAppeal, setActiveAppeal] = useState<IAppeal | null>(null);
  const [pageNo, setPageNo] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const currentStaffUserId = Number(localStorage.getItem('userId') ?? 0) || undefined;

  const appealQuery = useQuery({
    queryKey: ['admin-appeals', pageNo, pageSize, queryUserId, queryOrderId],
    queryFn: async (): Promise<IPageResult<IAppeal>> =>
      apiGet<IPageResult<IAppeal>>('/api/admin/appeals', {
        params: { pageNo, pageSize, userId: queryUserId, orderId: queryOrderId },
      }),
  });

  const refreshAppeals = async () => {
    await queryClient.invalidateQueries({ queryKey: ['admin-appeals'] });
  };

  const coordinationMutation = useMutation({
    mutationFn: async (values: { processResult: 'ACCEPT' | 'REJECT'; processNote: string }): Promise<void> => {
      if (!activeAppeal) {
        throw new Error('请选择申诉记录');
      }
      if (!currentStaffUserId) {
        throw new Error('未获取到当前员工身份，请重新登录');
      }
      await apiPost(`/api/admin/appeals/${activeAppeal.id}/process`, {
        appealId: activeAppeal.id,
        staffUserId: currentStaffUserId,
        processResult: values.processResult,
        processNote: values.processNote,
      });
    },
    onSuccess: async (_, variables) => {
      messageApi.success(variables.processResult === 'ACCEPT' ? '已同意协调并建立会话' : '已拒绝该申诉');
      setActionType(null);
      setActiveAppeal(null);
      coordinationForm.resetFields();
      await refreshAppeals();
    },
    onError: (error: unknown) => messageApi.error(error instanceof Error ? error.message : '协调处理失败'),
  });

  const settlementMutation = useMutation({
    mutationFn: async (values: ISettlementForm): Promise<void> => {
      if (!activeAppeal) {
        throw new Error('请选择申诉记录');
      }
      const assignedStaffUserId = activeAppeal.assignedStaffUserId ?? currentStaffUserId;
      if (!assignedStaffUserId) {
        throw new Error('该申诉尚未分配客服，无法判定实付金额');
      }
      await apiPost(`/api/admin/appeals/${activeAppeal.id}/mediate`, {
        appealId: activeAppeal.id,
        staffUserId: assignedStaffUserId,
        processNote: values.processNote,
        actualPaidAmountFen: Number(yuanToFenString(values.actualPaidAmount)),
      });
    },
    onSuccess: async () => {
      messageApi.success('已完成实付金额判定');
      setActionType(null);
      setActiveAppeal(null);
      settlementForm.resetFields();
      await refreshAppeals();
    },
    onError: (error: unknown) => messageApi.error(error instanceof Error ? error.message : '实付判定失败'),
  });

  const transferMutation = useMutation({
    mutationFn: async (values: ITransferForm): Promise<void> => {
      if (!activeAppeal) {
        throw new Error('请选择申诉记录');
      }
      await apiPost(`/api/admin/appeals/${activeAppeal.id}/transfer`, {
        appealId: activeAppeal.id,
        toStaffUserId: values.toStaffUserId,
        transferNote: values.transferNote,
      });
    },
    onSuccess: async () => {
      messageApi.success('客服转接成功');
      setActionType(null);
      setActiveAppeal(null);
      transferForm.resetFields();
      await refreshAppeals();
    },
    onError: (error: unknown) => messageApi.error(error instanceof Error ? error.message : '客服转接失败'),
  });

  const openActionModal = (appeal: IAppeal, type: Exclude<ActionType, null>) => {
    setActiveAppeal(appeal);
    setActionType(type);
    if (type === 'mediate') {
      coordinationForm.setFieldsValue({ processNote: '' });
    }
    if (type === 'settle') {
      settlementForm.setFieldsValue({
        actualPaidAmount: formatYuan(appeal.requirementAmount || 0),
        processNote: '',
      });
    }
  };

  const handleCoordinate = async (processResult: 'ACCEPT' | 'REJECT') => {
    const values = await coordinationForm.validateFields();
    coordinationMutation.mutate({ processResult, processNote: values.processNote });
  };

  const dataSource = useMemo(() => appealQuery.data?.records ?? [], [appealQuery.data]);
  const total = appealQuery.data?.total ?? 0;

  const columns: ColumnsType<IAppeal> = [
    { title: '申诉ID', dataIndex: 'id', width: 90 },
    { title: '订单ID', dataIndex: 'orderId', width: 90 },
    { title: '申诉人', dataIndex: 'applicantUserId', width: 90 },
    { title: '状态', dataIndex: 'status', width: 110, render: (v: string) => <Tag color={appealStatusColor(v)}>{appealStatusLabel(v)}</Tag> },
    {
      title: '金额',
      width: 220,
      render: (_, row) => `创建: ${row.requirementAmount ? `￥${formatYuan(row.requirementAmount)}` : '-'} / 实付: ${row.actualPaidAmount ? `￥${formatYuan(row.actualPaidAmount)}` : '-'}`,
    },
    { title: '原因', dataIndex: 'reason', ellipsis: true },
    {
      title: '操作',
      key: 'actions',
      width: 260,
      fixed: 'right',
      render: (_, row) => (
        <Space size={4}>
          {row.status === 'WAIT_PROCESSING' ? (
            <Button size="small" onClick={() => openActionModal(row, 'mediate')}>协调</Button>
          ) : null}
          {row.status === 'PROCESSING' ? (
            <Button size="small" type="primary" onClick={() => openActionModal(row, 'settle')}>判定实付</Button>
          ) : null}
          {row.status === 'PROCESSING' ? (
            <Button size="small" onClick={() => openActionModal(row, 'transfer')}>转接</Button>
          ) : null}
        </Space>
      ),
    },
  ];

  return (
    <div className="admin-page-stack">
      {contextHolder}
      <Card className="admin-data-card" title="申诉管理">
        <Form form={filterForm} layout="inline" onFinish={(values) => {
          setPageNo(1);
          setQueryUserId(values.userId || undefined);
          setQueryOrderId(values.orderId || undefined);
        }}>
          <Form.Item name="userId" label="申诉人ID">
            <InputNumber min={1} />
          </Form.Item>
          <Form.Item name="orderId" label="订单ID">
            <InputNumber min={1} />
          </Form.Item>
          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">查询</Button>
              <Button onClick={() => {
                filterForm.resetFields();
                setQueryUserId(undefined);
                setQueryOrderId(undefined);
                setPageNo(1);
              }}>重置</Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>

      <Card
        className="admin-data-card"
        title="申诉列表"
        loading={appealQuery.isLoading}
        extra={<RefreshButton onRefresh={refreshAppeals} />}
      >
        <Table<IAppeal>
          rowKey="id"
          columns={columns}
          dataSource={dataSource}
          scroll={{ x: 1200 }}
          pagination={{
            current: pageNo,
            pageSize,
            total,
            showSizeChanger: true,
            showTotal: (all) => `共 ${all} 条`,
            onChange: (nextPage, nextPageSize) => {
              setPageNo(nextPage);
              setPageSize(nextPageSize);
            },
          }}
        />
      </Card>

      <Modal
        title={activeAppeal ? `协调申诉 #${activeAppeal.id}` : '协调申诉'}
        open={actionType === 'mediate'}
        onCancel={() => setActionType(null)}
        footer={null}
        width={760}
      >
        {activeAppeal ? (
          <Space direction="vertical" size={12} style={{ width: '100%' }}>
            <Descriptions column={2} size="small" bordered>
              <Descriptions.Item label="申诉ID">{activeAppeal.id}</Descriptions.Item>
              <Descriptions.Item label="订单ID">{activeAppeal.orderId}</Descriptions.Item>
              <Descriptions.Item label="申诉人ID">{activeAppeal.applicantUserId}</Descriptions.Item>
              <Descriptions.Item label="申诉类型">{appealTypeLabel(activeAppeal.appealType)}</Descriptions.Item>
              <Descriptions.Item label="当前状态">
                <Tag color={appealStatusColor(activeAppeal.status)}>{appealStatusLabel(activeAppeal.status)}</Tag>
              </Descriptions.Item>
              <Descriptions.Item label="处理结果">{activeAppeal.processResult || '-'}</Descriptions.Item>
              <Descriptions.Item label="创建金额">{activeAppeal.requirementAmount ? `￥${formatYuan(activeAppeal.requirementAmount)}` : '-'}</Descriptions.Item>
              <Descriptions.Item label="实付金额">{activeAppeal.actualPaidAmount ? `￥${formatYuan(activeAppeal.actualPaidAmount)}` : '-'}</Descriptions.Item>
              <Descriptions.Item label="创建时间">{formatDateTime(activeAppeal.createTime)}</Descriptions.Item>
              <Descriptions.Item label="客服备注">{activeAppeal.processNote || '-'}</Descriptions.Item>
              <Descriptions.Item label="申诉原因" span={2}>{activeAppeal.reason || '-'}</Descriptions.Item>
            </Descriptions>

            <Form<ICoordinationForm> form={coordinationForm} layout="vertical">
              <Form.Item
                name="processNote"
                label="协调说明"
                rules={[{ required: true, message: '请输入协调说明' }]}
              >
                <Input.TextArea rows={3} placeholder="请输入同意或拒绝原因" maxLength={300} showCount />
              </Form.Item>
            </Form>

            <Space style={{ width: '100%', justifyContent: 'space-between' }}>
              <Typography.Text type="secondary">当前客服员工ID：{currentStaffUserId ?? '-'}</Typography.Text>
              <Space>
                <Button
                  danger
                  onClick={() => void handleCoordinate('REJECT')}
                  loading={coordinationMutation.isPending}
                  disabled={!currentStaffUserId}
                >
                  拒绝
                </Button>
                <Button
                  type="primary"
                  onClick={() => void handleCoordinate('ACCEPT')}
                  loading={coordinationMutation.isPending}
                  disabled={!currentStaffUserId}
                >
                  同意
                </Button>
              </Space>
            </Space>
          </Space>
        ) : null}
      </Modal>

      <Modal
        title={activeAppeal ? `判定实付 #${activeAppeal.id}` : '判定实付'}
        open={actionType === 'settle'}
        onCancel={() => setActionType(null)}
        confirmLoading={settlementMutation.isPending}
        onOk={async () => {
          const values = await settlementForm.validateFields();
          settlementMutation.mutate(values);
        }}
      >
        <Form<ISettlementForm> form={settlementForm} layout="vertical">
          <Form.Item label="订单ID">
            <Input value={activeAppeal?.orderId} readOnly />
          </Form.Item>
          <Form.Item
            name="actualPaidAmount"
            label="实付金额（元）"
            rules={[{ required: true, message: '请输入实付金额' }]}
          >
            <InputNumber
              stringMode
              min="0"
              style={{ width: '100%' }}
              parser={(value) => normalizeYuanInput(value ?? '')}
              formatter={(value) => normalizeYuanInput(value ?? '')}
            />
          </Form.Item>
          <Form.Item
            name="processNote"
            label="判定说明"
            rules={[{ required: true, message: '请输入判定说明' }]}
          >
            <Input.TextArea rows={3} maxLength={300} showCount />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title={activeAppeal ? `转接申诉 #${activeAppeal.id}` : '转接申诉'}
        open={actionType === 'transfer'}
        onCancel={() => setActionType(null)}
        confirmLoading={transferMutation.isPending}
        onOk={async () => {
          const values = await transferForm.validateFields();
          transferMutation.mutate(values);
        }}
      >
        <Form<ITransferForm> form={transferForm} layout="vertical">
          <Form.Item name="toStaffUserId" label="转接客服员工ID" rules={[{ required: true, message: '请输入新客服员工ID' }]}>
            <InputNumber min={1} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="transferNote" label="转接备注" rules={[{ required: true, message: '请输入转接备注' }]}>
            <Input.TextArea rows={3} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default AppealPage;
