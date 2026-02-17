import { useState, useEffect } from 'react'
import { Card, Form, Input, Button, Avatar, Upload, message, Descriptions, Tag } from 'antd'
import { UserOutlined, CameraOutlined, EditOutlined, MailOutlined, PhoneOutlined } from '@ant-design/icons'
import { useAppSelector } from '@/hooks/store'
import { commonApi } from '@/api/common'
import type { UploadFile } from 'antd/es/upload/interface'

export default function Info() {
  const [form] = Form.useForm()
  const { user } = useAppSelector((state) => state.auth)
  const [editing, setEditing] = useState(false)
  const [loading, setLoading] = useState(false)
  const [avatarUrl, setAvatarUrl] = useState(user?.avatar || '')

  useEffect(() => {
    if (user) {
      form.setFieldsValue({
        nickname: user.nickname || user.username,
        email: user.email,
        phone: user.phone,
        bio: user.bio,
      })
      setAvatarUrl(user.avatar || '')
    }
  }, [user, form])

  const handleAvatarChange = async (info: { file: UploadFile }) => {
    if (info.file.status === 'uploading') {
      return
    }
    if (info.file.status === 'done') {
      setAvatarUrl(info.file.response?.data?.url || '')
      message.success('头像上传成功')
    }
  }

  const handleSave = async () => {
    try {
      await form.validateFields()
      setLoading(true)
      // TODO: 调用更新用户信息API
      message.success('保存成功')
      setEditing(false)
    } catch (error) {
      message.error('保存失败')
    } finally {
      setLoading(false)
    }
  }

  const beforeUpload = (file: File) => {
    const isJpgOrPng = file.type === 'image/jpeg' || file.type === 'image/png'
    if (!isJpgOrPng) {
      message.error('只支持 JPG/PNG 格式的图片!')
    }
    const isLt2M = file.size / 1024 / 1024 < 2
    if (!isLt2M) {
      message.error('图片大小不能超过 2MB!')
    }
    return isJpgOrPng && isLt2M
  }

  const customRequest = async ({ file, onSuccess, onError }: any) => {
    try {
      const res = await commonApi.upload(file)
      if (res.data.code === 200) {
        onSuccess?.(res.data)
      } else {
        onError?.(new Error('上传失败'))
      }
    } catch (error) {
      onError?.(error)
    }
  }

  return (
    <div style={{ padding: '24px 0' }}>
      <Card title="个人资料" extra={
        <Button 
          type={editing ? 'default' : 'primary'} 
          icon={<EditOutlined />}
          onClick={() => editing ? setEditing(false) : setEditing(true)}
        >
          {editing ? '取消编辑' : '编辑资料'}
        </Button>
      }>
        <div style={{ display: 'flex', gap: 48 }}>
          {/* 左侧头像区 */}
          <div style={{ textAlign: 'center' }}>
            <Upload
              name="avatar"
              showUploadList={false}
              beforeUpload={beforeUpload}
              customRequest={customRequest}
              onChange={handleAvatarChange}
              disabled={!editing}
            >
              <div style={{ position: 'relative', cursor: editing ? 'pointer' : 'default' }}>
                <Avatar 
                  size={120} 
                  src={avatarUrl} 
                  icon={!avatarUrl && <UserOutlined />}
                />
                {editing && (
                  <div style={{
                    position: 'absolute',
                    bottom: 0,
                    right: 0,
                    background: '#1890ff',
                    borderRadius: '50%',
                    padding: 8,
                    color: '#fff',
                  }}>
                    <CameraOutlined />
                  </div>
                )}
              </div>
            </Upload>
            <p style={{ marginTop: 16, color: '#666' }}>
              {editing ? '点击更换头像' : '我的头像'}
            </p>
          </div>

          {/* 右侧表单区 */}
          <div style={{ flex: 1 }}>
            {editing ? (
              <Form
                form={form}
                layout="vertical"
                style={{ maxWidth: 500 }}
              >
                <Form.Item
                  name="nickname"
                  label="昵称"
                  rules={[{ required: true, message: '请输入昵称' }]}
                >
                  <Input placeholder="请输入昵称" />
                </Form.Item>

                <Form.Item
                  name="email"
                  label="邮箱"
                  rules={[
                    { type: 'email', message: '请输入有效的邮箱地址' }
                  ]}
                >
                  <Input prefix={<MailOutlined />} placeholder="请输入邮箱" />
                </Form.Item>

                <Form.Item
                  name="phone"
                  label="手机号"
                  rules={[
                    { pattern: /^1[3-9]\d{9}$/, message: '请输入有效的手机号' }
                  ]}
                >
                  <Input prefix={<PhoneOutlined />} placeholder="请输入手机号" />
                </Form.Item>

                <Form.Item
                  name="bio"
                  label="个人简介"
                >
                  <Input.TextArea 
                    rows={4} 
                    placeholder="介绍一下你自己..."
                    maxLength={200}
                    showCount
                  />
                </Form.Item>

                <Form.Item>
                  <Button type="primary" loading={loading} onClick={handleSave}>
                    保存修改
                  </Button>
                </Form.Item>
              </Form>
            ) : (
              <Descriptions column={1} bordered>
                <Descriptions.Item label="用户名">
                  {user?.username}
                </Descriptions.Item>
                <Descriptions.Item label="昵称">
                  {user?.nickname || user?.username}
                </Descriptions.Item>
                <Descriptions.Item label="邮箱">
                  {user?.email || <Tag color="default">未设置</Tag>}
                </Descriptions.Item>
                <Descriptions.Item label="手机号">
                  {user?.phone || <Tag color="default">未设置</Tag>}
                </Descriptions.Item>
                <Descriptions.Item label="个人简介">
                  {user?.bio || '这个人很懒，什么都没有写~'}
                </Descriptions.Item>
                <Descriptions.Item label="注册时间">
                  {user?.createTime ? new Date(user.createTime).toLocaleDateString() : '-'}
                </Descriptions.Item>
              </Descriptions>
            )}
          </div>
        </div>
      </Card>
    </div>
  )
}
