import { useState, useEffect, useCallback } from 'react'
import { Card, Table, Tag, Button, Space, Input, Modal, Form, Select, message, Popconfirm } from 'antd'
import { PlusOutlined, SearchOutlined, EditOutlined, DeleteOutlined, LockOutlined, UnlockOutlined } from '@ant-design/icons'

interface User {
  id: number
  username: string
  nickname: string
  email: string
  phone: string
  status: string
  role: string
  createTime: string
  lastLoginTime?: string
}

export default function UserList() {
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(false)
  const [modalVisible, setModalVisible] = useState(false)
  const [editingUser, setEditingUser] = useState<User | null>(null)
  const [form] = Form.useForm()
  const [searchKeyword, setSearchKeyword] = useState('')

  // 模拟数据
  const mockUsers: User[] = [
    { id: 1, username: 'admin', nickname: '管理员', email: 'admin@example.com', phone: '13800138000', status: 'ACTIVE', role: 'ADMIN', createTime: '2026-01-01T00:00:00', lastLoginTime: '2026-02-15T10:30:00' },
    { id: 2, username: 'user1', nickname: '张三', email: 'user1@example.com', phone: '13800138001', status: 'ACTIVE', role: 'USER', createTime: '2026-01-15T00:00:00', lastLoginTime: '2026-02-14T15:20:00' },
    { id: 3, username: 'user2', nickname: '李四', email: 'user2@example.com', phone: '13800138002', status: 'LOCKED', role: 'USER', createTime: '2026-01-20T00:00:00' },
    { id: 4, username: 'user3', nickname: '王五', email: 'user3@example.com', phone: '13800138003', status: 'ACTIVE', role: 'USER', createTime: '2026-02-01T00:00:00', lastLoginTime: '2026-02-15T09:00:00' },
  ]

  const fetchUsers = useCallback(async () => {
    setLoading(true)
    try {
      // TODO: 调用API获取用户列表
      setUsers(mockUsers)
    } catch (error) {
      message.error('获取用户列表失败')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchUsers()
  }, [fetchUsers])

  const handleSave = async () => {
    try {
      const values = await form.validateFields()
      if (editingUser) {
        // 更新用户
        setUsers(users.map(u => u.id === editingUser.id ? { ...u, ...values } : u))
        message.success('用户更新成功')
      } else {
        // 新增用户
        const newUser: User = {
          id: users.length + 1,
          ...values,
          createTime: new Date().toISOString(),
        }
        setUsers([...users, newUser])
        message.success('用户创建成功')
      }
      setModalVisible(false)
      form.resetFields()
      setEditingUser(null)
    } catch (error) {
      message.error('保存失败')
    }
  }

  const handleDelete = async (id: number) => {
    try {
      setUsers(users.filter(u => u.id !== id))
      message.success('删除成功')
    } catch (error) {
      message.error('删除失败')
    }
  }

  const handleToggleStatus = async (user: User) => {
    const newStatus = user.status === 'ACTIVE' ? 'LOCKED' : 'ACTIVE'
    setUsers(users.map(u => u.id === user.id ? { ...u, status: newStatus } : u))
    message.success(`用户已${newStatus === 'ACTIVE' ? '启用' : '禁用'}`)
  }

  const getStatusTag = (status: string) => {
    const statusMap: Record<string, { color: string; text: string }> = {
      ACTIVE: { color: 'green', text: '正常' },
      LOCKED: { color: 'red', text: '禁用' },
      INACTIVE: { color: 'orange', text: '未激活' },
    }
    const config = statusMap[status] || { color: 'default', text: status }
    return <Tag color={config.color}>{config.text}</Tag>
  }

  const getRoleTag = (role: string) => {
    const roleMap: Record<string, { color: string; text: string }> = {
      ADMIN: { color: 'red', text: '管理员' },
      USER: { color: 'blue', text: '普通用户' },
      VIP: { color: 'gold', text: 'VIP用户' },
    }
    const config = roleMap[role] || { color: 'default', text: role }
    return <Tag color={config.color}>{config.text}</Tag>
  }

  const filteredUsers = users.filter(user =>
    user.username.toLowerCase().includes(searchKeyword.toLowerCase()) ||
    user.nickname.toLowerCase().includes(searchKeyword.toLowerCase()) ||
    user.email.toLowerCase().includes(searchKeyword.toLowerCase())
  )

  const columns = [
    { title: 'ID', dataIndex: 'id', key: 'id', width: 80 },
    { title: '用户名', dataIndex: 'username', key: 'username' },
    { title: '昵称', dataIndex: 'nickname', key: 'nickname' },
    { title: '邮箱', dataIndex: 'email', key: 'email' },
    { title: '手机号', dataIndex: 'phone', key: 'phone' },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => getStatusTag(status),
    },
    {
      title: '角色',
      dataIndex: 'role',
      key: 'role',
      render: (role: string) => getRoleTag(role),
    },
    {
      title: '注册时间',
      dataIndex: 'createTime',
      key: 'createTime',
      render: (time: string) => new Date(time).toLocaleDateString(),
    },
    {
      title: '最后登录',
      dataIndex: 'lastLoginTime',
      key: 'lastLoginTime',
      render: (time?: string) => time ? new Date(time).toLocaleString() : '-',
    },
    {
      title: '操作',
      key: 'action',
      width: 200,
      render: (_: unknown, record: User) => (
        <Space>
          <Button
            type="link"
            icon={<EditOutlined />}
            onClick={() => {
              setEditingUser(record)
              form.setFieldsValue(record)
              setModalVisible(true)
            }}
          >
            编辑
          </Button>
          <Button
            type="link"
            icon={record.status === 'ACTIVE' ? <LockOutlined /> : <UnlockOutlined />}
            onClick={() => handleToggleStatus(record)}
          >
            {record.status === 'ACTIVE' ? '禁用' : '启用'}
          </Button>
          <Popconfirm
            title="确认删除"
            description="确定要删除该用户吗？此操作不可恢复。"
            onConfirm={() => handleDelete(record.id)}
            okText="确认"
            cancelText="取消"
          >
            <Button type="link" danger icon={<DeleteOutlined />}>
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ]

  return (
    <div>
      <Card
        title="用户管理"
        extra={
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => {
              setEditingUser(null)
              form.resetFields()
              setModalVisible(true)
            }}
          >
            新增用户
          </Button>
        }
      >
        <div style={{ marginBottom: 16 }}>
          <Input.Search
            placeholder="搜索用户名、昵称或邮箱..."
            value={searchKeyword}
            onChange={(e) => setSearchKeyword(e.target.value)}
            style={{ width: 300 }}
            prefix={<SearchOutlined />}
          />
        </div>
        <Table
          columns={columns}
          dataSource={filteredUsers}
          rowKey="id"
          loading={loading}
          pagination={{ pageSize: 10 }}
        />
      </Card>

      {/* 编辑/新增弹窗 */}
      <Modal
        title={editingUser ? '编辑用户' : '新增用户'}
        open={modalVisible}
        onOk={handleSave}
        onCancel={() => {
          setModalVisible(false)
          form.resetFields()
          setEditingUser(null)
        }}
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="username"
            label="用户名"
            rules={[{ required: true, message: '请输入用户名' }]}
          >
            <Input disabled={!!editingUser} />
          </Form.Item>
          <Form.Item
            name="nickname"
            label="昵称"
            rules={[{ required: true, message: '请输入昵称' }]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="email"
            label="邮箱"
            rules={[
              { required: true, message: '请输入邮箱' },
              { type: 'email', message: '请输入有效的邮箱地址' },
            ]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="phone"
            label="手机号"
            rules={[
              { required: true, message: '请输入手机号' },
              { pattern: /^1[3-9]\d{9}$/, message: '请输入有效的手机号' },
            ]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="role"
            label="角色"
            rules={[{ required: true, message: '请选择角色' }]}
          >
            <Select>
              <Select.Option value="USER">普通用户</Select.Option>
              <Select.Option value="VIP">VIP用户</Select.Option>
              <Select.Option value="ADMIN">管理员</Select.Option>
            </Select>
          </Form.Item>
          {!editingUser && (
            <Form.Item
              name="password"
              label="初始密码"
              rules={[{ required: true, message: '请输入初始密码' }]}
            >
              <Input.Password />
            </Form.Item>
          )}
        </Form>
      </Modal>
    </div>
  )
}
