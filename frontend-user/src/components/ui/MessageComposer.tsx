import { Button, Form, Input } from 'antd';

export interface IMessageComposerValues {
  sessionId: string;
  content: string;
}

interface IMessageComposerProps {
  loading: boolean;
  defaultSessionId: string;
  onSessionIdChange?: (sessionId: string) => void;
  onSubmit: (values: IMessageComposerValues) => void;
}

const MessageComposer = ({ loading, defaultSessionId, onSessionIdChange, onSubmit }: IMessageComposerProps) => (
  <Form
    layout="vertical"
    onFinish={onSubmit}
    initialValues={{ sessionId: defaultSessionId }}
  >
    <Form.Item name="sessionId" label="会话 ID" rules={[{ required: true, message: '请输入会话 ID' }]}>
      <Input placeholder="例如：task_2001" onChange={(event) => onSessionIdChange?.(event.target.value)} />
    </Form.Item>
    <Form.Item name="content" label="消息内容" rules={[{ required: true, message: '请输入消息内容' }]}>
      <Input.TextArea rows={3} placeholder="输入要发送的文本内容" />
    </Form.Item>
    <Button type="primary" htmlType="submit" loading={loading}>发送消息</Button>
  </Form>
);

export default MessageComposer;
