import { useState, useEffect, useCallback } from 'react'
import { Card, Table, Tag, Button, Space, Modal, Form, Input, Tree, message, Popconfirm } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined, SafetyOutlined } from '@ant-design/icons'

interface Role {
  id: number
  name: string
  code: string
  description: string
  status: string
  createTime: string
  permissions: string[]
}

const mockRoles: Role[] = [
  { id: 1, name: '超级管理员', code: 'SUPER_ADMIN', description: '拥有所有权限', status: 'ACTIVE', createTime: '2026-01-01T00:00:00', permissions: ['*'] },
  { id: 2, name: '普通用户', code: 'USER', description: '普通用户权限', status: 'ACTIVE', createTime: '2026-01-01T00:00:00', permissions: ['user:read', 'task:read', 'task:create'] },
  { id: 3, name: 'VIP用户', code: 'VIP', description: 'VIP用户权限', status: 'ACTIVE', createTime: '2026-01-01T00:00:00', permissions: ['user:read', 'task:*', 'order:*'] },
]

const permissionTreeData = [
  {
    title: '用户管理',
    key: 'user',
    children: [
      { title: '查看用户', key: 'user:read' },
      { title: '创建用户', key: 'user:create' },
      { title: '编辑用户', key: 'user:update' },
      { title: '删除用户', key: 'user:delete' },
    ],
  },
  {
    title: '任务管理',
    key: 'task',
    children: [
      { title: '查看任务', key: 'task:read' },
      { title: '创建任务', key: 'task:create' },
      { title: '编辑任务', key: 'task:update' },
      { title: '删除任务', key: 'task:delete' },
      { title: '审核任务', key: 'task:audit' },
    ],
  },
  {
    title: '订单管理',
    key: 'order',
    children: [
      { title: '查看订单', key: 'order:read' },
      { title: '处理订单', key: 'order:handle' },
    ],
  },
  {
    title: '财务管理',
    key: 'finance',
    children: [
      { title: '查看流水', key: 'finance:read' },
      { title: '处理提现', key: 'finance:withdraw' },
    ],
  },
  {
    title: '系统管理',
    key: 'system',
    children: [
      { title: '角色管理', key: 'system:role' },
      { title: '配置管理', key: 'system:config' },
      { title: '日志查看', key: 'system:log' },
    ],
  },
]

export default function RoleList() {
  const [roles, setRoles] = useState<Role[]>(mockRoles)
  const [loading, setLoading] = useState(false)
  const [modalVisible, setModalVisible] = useState(false)
  const [permissionModalVisible, setPermissionModalVisible] = useState(false)
  const [editingRole, setEditingRole] = useState<Role | null>(null)
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([])
  const [form] = Form.useForm()

  const fetchRoles = useCallback(async () => {
    setLoading(true)
    try {
      // TODO: 调用API获取角色列表
      setRoles(mockRoles)
    } catch (error) {
      message.error('获取角色列表失败')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchRoles()
  }, [fetchRoles])

  const handleSave = async () => {
    try {
      const values = await form.validateFields()
      if (editingRole) {
        setRoles(roles.map(r => r.id === editingRole.id ? { ...r, ...values } : r))
        message.success('角色更新成功')
      } else {
        const newRole: Role = {
          id: roles.length + 1,
          ...values,
          status: 'ACTIVE',
          createTime: new Date().toISOString(),
          permissions: [],
        }
        setRoles([...roles, newRole])
        message.success('角色创建成功')
      }
      setModalVisible(false)
      form.resetFields()
      setEditingRole(null)
    } catch (error) {
      message.error('保存失败')
    }
  }

  const handleDelete = async (id: number) => {
    try {
      setRoles(roles.filter(r => r.id !== id))
      message.success('删除成功')
    } catch (error) {
      message.error('删除失败')
    }
  }

  const handlePermissionSave = async () => {
    if (!editingRole) return
    try {
      setRoles(roles.map(r => r.id === editingRole.id ? { ...r, permissions: selectedPermissions } : r))
      message.success('权限设置成功')
      setPermissionModalVisible(false)
      setEditingRole(null)
      setSelectedPermissions([])
    } catch (error) {
      message.error('权限设置失败')
    }
  }

  const getStatusTag = (status: string) => {
    const statusMap: Record<string, { color: string; text: string }> = {
      ACTIVE: { color: 'green', text: '启用' },
      DISABLED: { color: 'red', text: '禁用' },
    }
    const config = statusMap[status] || { color: 'default', text: status }
    return <Tag color={config.color}>{config.text}</Tag>
  }

  const columns = [
    { title: 'ID', dataIndex: 'id', key: 'id', width: 80 },
    { title: '角色名称', dataIndex: 'name', key: 'name' },
    { title: '角色编码', dataIndex: 'code', key: 'code' },
    { title: '描述', dataIndex: 'description', key: 'description' },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => getStatusTag(status),
    },
    {
      title: '权限数量',
      key: 'permissionCount',
      render: (_: unknown, record: Role) => (
        <Tag color="blue">{record.permissions.length} 项</Tag>
      ),
    },
    {
      title: '创建时间',
      dataIndex: 'createTime',
      key: 'createTime',
      render: (time: string) => new Date(time).toLocaleDateString(),
    },
    {
      title: '操作',
      key: 'action',
      width: 250,
      render: (_: unknown, record: Role) => (
        <Space>
          <Button
            type="link"
            icon={<SafetyOutlined />}
            onClick={() => {
              setEditingRole(record)
              setSelectedPermissions(record.permissions)
              setPermissionModalVisible(true)
            }}
          >
            权限
          </Button>
          <Button
            type="link"
            icon={<EditOutlined />}
            onClick={() => {
              setEditingRole(record)
              form.setFieldsValue(record)
              setModalVisible(true)
            }}
          >
            编辑
          </Button>
          {record.code !== 'SUPER_ADMIN' && (
            <Popconfirm
              title="确认删除"
              description="确定要删除该角色吗？"
              onConfirm={() => handleDelete(record.id)}
              okText="确认"
              cancelText="取消"
            >
              <Button type="link" danger icon={<DeleteOutlined />}>
                删除
              </Button>
            </Popconfirm>
          )}
        </Space>
      ),
    },
  ]

  return (
    <div>
      <Card
        title="角色管理"
        extra={
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => {
              setEditingRole(null)
              form.resetFields()
              setModalVisible(true)
            }}
          >
            新增角色
          </Button>
        }
      >
        <Table
          columns={columns}
          dataSource={roles}
          rowKey="id"
          loading={loading}
          pagination={{ pageSize: 10 }}
        />
      </Card>

      {/* 编辑/新增弹窗 */}
      <Modal
        title={editingRole ? '编辑角色' : '新增角色'}
        open={modalVisible}
        onOk={handleSave}
        onCancel={() => {
          setModalVisible(false)
          form.resetFields()
          setEditingRole(null)
        }}
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="name"
            label="角色名称"
            rules={[{ required: true, message: '请输入角色名称' }]}
          >
            <Input placeholder="如：普通用户" />
          </Form.Item>
          <Form.Item
            name="code"
            label="角色编码"
            rules={[{ required: true, message: '请输入角色编码' }]}
          >
            <Input placeholder="如：USER" disabled={!!editingRole} />
          </Form.Item>
          <Form.Item
            name="description"
            label="描述"
          >
            <Input.TextArea rows={3} placeholder="角色描述..." />
          </Form.Item>
        </Form>
      </Modal>

      {/* 权限设置弹窗 */}
      <Modal
        title="权限设置"
        open={permissionModalVisible}
        onOk={handlePermissionSave}
        onCancel={() => {
          setPermissionModalVisible(false)
          setEditingRole(null)
          setSelectedPermissions([])
        }}
        width={600}
      >
        <Tree
          checkable
          treeData={permissionTreeData}
          checkedKeys={selectedPermissions}
          onCheck={(checkedKeys) => setSelectedPermissions(checkedKeys as string[])}
        />
      </Modal>
    </div>
  )
}
