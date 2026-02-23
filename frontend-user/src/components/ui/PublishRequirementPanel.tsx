import { useMemo, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Alert, Button, Form, Input, InputNumber, Modal, Select, Space, Typography, message } from 'antd';
import { PlusCircleOutlined } from '@ant-design/icons';
import { apiPost, parseApiError } from '../../services/http';

interface PublishPayload {
  title: string;
  description: string;
  category: string;
  rewardAmount: number;
  deadline: string;
  maxApplyCount: number;
}

interface PublishRequirementPanelProps {
  onPublished?: () => void;
}

const TASK_CATEGORY_OPTIONS = [
  { label: '设计', value: 'design' },
  { label: '校园', value: 'campus' },
  { label: '企业服务', value: 'enterprise' },
  { label: '文案', value: 'copywriting' },
  { label: '开发', value: 'development' },
  { label: '运营', value: 'operations' },
];

const normalizeDeadline = (value: string): string => {
  if (value.length === 16) {
    return `${value}:00`;
  }
  return value;
};

const PublishRequirementPanel = ({ onPublished }: PublishRequirementPanelProps) => {
  const [open, setOpen] = useState(false);
  const [form] = Form.useForm<PublishPayload>();
  const [messageApi, contextHolder] = message.useMessage();
  const queryClient = useQueryClient();

  const minDateTime = useMemo(() => {
    const now = new Date();
    now.setMinutes(now.getMinutes() + 30);
    return now.toISOString().slice(0, 16);
  }, []);

  const publishMutation = useMutation({
    mutationFn: async (payload: PublishPayload) =>
      apiPost<number>('/api/app/tasks', {
        ...payload,
        deadline: normalizeDeadline(payload.deadline),
      }),
    onSuccess: async (taskId) => {
      messageApi.success(`需求发布成功，任务 #${taskId} 已进入待审核。`);
      setOpen(false);
      form.resetFields();
      await queryClient.invalidateQueries({ queryKey: ['app-tasks'] });
      onPublished?.();
    },
    onError: (error) => {
      messageApi.error(parseApiError(error, '发布需求失败，请稍后重试。'));
    },
  });

  return (
    <>
      {contextHolder}
      <Button type="primary" icon={<PlusCircleOutlined />} onClick={() => setOpen(true)}>
        发布需求
      </Button>
      <Modal
        title="发布需求"
        open={open}
        onCancel={() => setOpen(false)}
        onOk={() => form.submit()}
        confirmLoading={publishMutation.isPending}
        okText="确认发布"
        cancelText="取消"
        width={760}
        className="publish-requirement-modal"
      >
        <Space direction="vertical" size={12} style={{ width: '100%' }}>
          <Alert
            showIcon
            type="info"
            message="确认接单申请时需支付 50% 定金，建议先明确交付标准和验收节点。"
          />
          <Typography.Text type="secondary">
            需求发布后会先进入待审核，通过后进入招募中，接单审批通过后进入履约流程。
          </Typography.Text>
          <Form
            form={form}
            layout="vertical"
            className="publish-requirement-form"
            onFinish={(values) => publishMutation.mutate(values)}
            initialValues={{ maxApplyCount: 1 }}
          >
            <Form.Item
              name="title"
              label="需求标题"
              rules={[{ required: true, message: '请输入需求标题' }]}
            >
              <Input placeholder="例如：小程序首页视觉改版" maxLength={64} />
            </Form.Item>
            <Form.Item
              name="description"
              label="需求描述"
              rules={[{ required: true, message: '请输入需求描述' }]}
            >
              <Input.TextArea
                rows={4}
                placeholder="描述目标、交付内容与验收标准"
                maxLength={600}
                showCount
              />
            </Form.Item>
            <Space size={12} wrap style={{ width: '100%' }}>
              <Form.Item
                name="category"
                label="分类"
                rules={[{ required: true, message: '请选择分类' }]}
                style={{ minWidth: 180, flex: 1 }}
              >
                <Select placeholder="请选择任务分类" options={TASK_CATEGORY_OPTIONS} />
              </Form.Item>
              <Form.Item
                name="rewardAmount"
                label="任务赏金"
                rules={[{ required: true, message: '请输入赏金' }]}
                style={{ minWidth: 180, flex: 1 }}
              >
                <InputNumber min={0.01} step={1} precision={2} style={{ width: '100%' }} addonBefore="￥" />
              </Form.Item>
              <Form.Item
                name="maxApplyCount"
                label="最多接单人数"
                rules={[{ required: true, message: '请输入人数' }]}
                style={{ minWidth: 180, flex: 1 }}
              >
                <InputNumber min={1} max={100} style={{ width: '100%' }} />
              </Form.Item>
              <Form.Item
                name="deadline"
                label="截止时间"
                rules={[{ required: true, message: '请选择截止时间' }]}
                style={{ minWidth: 220, flex: 1.2 }}
              >
                <Input type="datetime-local" min={minDateTime} />
              </Form.Item>
            </Space>
          </Form>
        </Space>
      </Modal>
    </>
  );
};

export default PublishRequirementPanel;
