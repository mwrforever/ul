import { useState } from 'react'
import { Card, Form, Input, Button, Switch, Divider, message, Alert, Tabs } from 'antd'
import { LockOutlined, SafetyOutlined, NotificationOutlined } from '@ant-design/icons'
import { useAppSelector } from '@/hooks/store'

export default function Setting() {
  const [passwordForm] = Form.useForm()
  const [notificationForm] = Form.useForm()
  const [privacyForm] = Form.useForm()
  const [loading, setLoading] = useState(false)
  useAppSelector((state) => state.auth)

  const handlePasswordChange = async () => {
    try {
      const values = await passwordForm.validateFields()
      if (values.newPassword !== values.confirmPassword) {
        message.error('两次输入的新密码不一致')
        return
      }
      setLoading(true)
      // TODO: 调用修改密码API
      message.success('密码修改成功')
      passwordForm.resetFields()
    } catch (error) {
      message.error('修改失败')
    } finally {
      setLoading(false)
    }
  }

  const handleNotificationSave = async () => {
    try {
      await notificationForm.validateFields()
      setLoading(true)
      // TODO: 调用保存通知设置API
      message.success('设置保存成功')
    } catch (error) {
      message.error('保存失败')
    } finally {
      setLoading(false)
    }
  }

  const items = [
    {
      key: 'password',
      label: '密码安全',
      icon: <LockOutlined />,
      children: (
        <div>
          <Alert
            message="密码安全提示"
            description="建议定期更换密码，使用包含字母、数字和特殊字符的复杂密码"
            type="info"
            showIcon
            style={{ marginBottom: 24 }}
          />
          <Form
            form={passwordForm}
            layout="vertical"
            style={{ maxWidth: 400 }}
          >
            <Form.Item
              name="oldPassword"
              label="当前密码"
              rules={[{ required: true, message: '请输入当前密码' }]}
            >
              <Input.Password placeholder="请输入当前密码" />
            </Form.Item>

            <Form.Item
              name="newPassword"
              label="新密码"
              rules={[
                { required: true, message: '请输入新密码' },
                { min: 6, message: '密码至少6位' },
              ]}
            >
              <Input.Password placeholder="请输入新密码" />
            </Form.Item>

            <Form.Item
              name="confirmPassword"
              label="确认新密码"
              rules={[{ required: true, message: '请确认新密码' }]}
            >
              <Input.Password placeholder="请再次输入新密码" />
            </Form.Item>

            <Form.Item>
              <Button type="primary" loading={loading} onClick={handlePasswordChange}>
                修改密码
              </Button>
            </Form.Item>
          </Form>
        </div>
      ),
    },
    {
      key: 'notification',
      label: '消息通知',
      icon: <NotificationOutlined />,
      children: (
        <div>
          <Form
            form={notificationForm}
            layout="vertical"
            initialValues={{
              taskNotification: true,
              orderNotification: true,
              messageNotification: true,
              systemNotification: true,
              emailNotification: false,
              smsNotification: true,
            }}
          >
            <h4 style={{ marginBottom: 16 }}>站内消息</h4>
            <Form.Item
              name="taskNotification"
              valuePropName="checked"
            >
              <Switch checkedChildren="开启" unCheckedChildren="关闭" />
              <span style={{ marginLeft: 12 }}>任务相关通知（新申请、状态变更等）</span>
            </Form.Item>

            <Form.Item
              name="orderNotification"
              valuePropName="checked"
            >
              <Switch checkedChildren="开启" unCheckedChildren="关闭" />
              <span style={{ marginLeft: 12 }}>订单相关通知（新订单、订单状态变更等）</span>
            </Form.Item>

            <Form.Item
              name="messageNotification"
              valuePropName="checked"
            >
              <Switch checkedChildren="开启" unCheckedChildren="关闭" />
              <span style={{ marginLeft: 12 }}>私信消息通知</span>
            </Form.Item>

            <Form.Item
              name="systemNotification"
              valuePropName="checked"
            >
              <Switch checkedChildren="开启" unCheckedChildren="关闭" />
              <span style={{ marginLeft: 12 }}>系统公告通知</span>
            </Form.Item>

            <Divider />

            <h4 style={{ marginBottom: 16 }}>站外通知</h4>
            <Form.Item
              name="emailNotification"
              valuePropName="checked"
            >
              <Switch checkedChildren="开启" unCheckedChildren="关闭" />
              <span style={{ marginLeft: 12 }}>邮件通知</span>
            </Form.Item>

            <Form.Item
              name="smsNotification"
              valuePropName="checked"
            >
              <Switch checkedChildren="开启" unCheckedChildren="关闭" />
              <span style={{ marginLeft: 12 }}>短信通知</span>
            </Form.Item>

            <Form.Item>
              <Button type="primary" loading={loading} onClick={handleNotificationSave}>
                保存设置
              </Button>
            </Form.Item>
          </Form>
        </div>
      ),
    },
    {
      key: 'privacy',
      label: '隐私设置',
      icon: <SafetyOutlined />,
      children: (
        <div>
          <Form
            form={privacyForm}
            layout="vertical"
            initialValues={{
              showPhone: false,
              showEmail: false,
              showTaskHistory: true,
              allowSearch: true,
            }}
          >
            <h4 style={{ marginBottom: 16 }}>个人信息可见性</h4>
            <Form.Item
              name="showPhone"
              valuePropName="checked"
            >
              <Switch checkedChildren="公开" unCheckedChildren="隐藏" />
              <span style={{ marginLeft: 12 }}>允许其他用户查看我的手机号</span>
            </Form.Item>

            <Form.Item
              name="showEmail"
              valuePropName="checked"
            >
              <Switch checkedChildren="公开" unCheckedChildren="隐藏" />
              <span style={{ marginLeft: 12 }}>允许其他用户查看我的邮箱</span>
            </Form.Item>

            <Divider />

            <h4 style={{ marginBottom: 16 }}>任务相关</h4>
            <Form.Item
              name="showTaskHistory"
              valuePropName="checked"
            >
              <Switch checkedChildren="公开" unCheckedChildren="隐藏" />
              <span style={{ marginLeft: 12 }}>公开我的任务历史记录</span>
            </Form.Item>

            <Form.Item
              name="allowSearch"
              valuePropName="checked"
            >
              <Switch checkedChildren="允许" unCheckedChildren="禁止" />
              <span style={{ marginLeft: 12 }}>允许通过用户名搜索到我</span>
            </Form.Item>

            <Form.Item>
              <Button type="primary" loading={loading} onClick={handleNotificationSave}>
                保存设置
              </Button>
            </Form.Item>
          </Form>
        </div>
      ),
    },
  ]

  return (
    <div style={{ padding: '24px 0' }}>
      <Card title="账号设置">
        <Tabs items={items} />
      </Card>
    </div>
  )
}
