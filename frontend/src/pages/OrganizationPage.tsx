import { useMemo, useState } from 'react';
import {
  Button,
  Card,
  Col,
  Form,
  Input,
  InputNumber,
  Modal,
  Row,
  Select,
  Space,
  Table,
  Tag,
  Tree,
  message,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useMutation, useQuery } from '@tanstack/react-query';
import { apiGet, apiPost } from '../services/http';
import RefreshButton from '../components/RefreshButton';
import type { IDepartmentTree } from '../types/api';

interface IDeptCreateForm {
  parentId: number;
  departmentName: string;
  leaderUserId?: number;
  sortNo?: number;
}

interface IUserBindForm {
  departmentId: number;
  userId: number;
}

interface IRoleBindForm {
  departmentId: number;
  roleCode: string;
}

interface ITreeNode {
  key: string;
  title: string;
  children: ITreeNode[];
}

interface IDepartmentFlatRow {
  id: number;
  parentId: number;
  departmentName: string;
  leaderUserId: number | null;
  sortNo: number | null;
  level: number;
}

const flattenDepartmentTree = (nodes: IDepartmentTree[], level = 0): IDepartmentFlatRow[] => {
  const rows: IDepartmentFlatRow[] = [];
  nodes.forEach((node) => {
    rows.push({
      id: node.id,
      parentId: node.parentId,
      departmentName: node.departmentName,
      leaderUserId: node.leaderUserId,
      sortNo: node.sortNo,
      level,
    });
    rows.push(...flattenDepartmentTree(node.children ?? [], level + 1));
  });
  return rows;
};

const OrganizationPage = () => {
  const [selectedDepartmentId, setSelectedDepartmentId] = useState<number | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [bindUserForm] = Form.useForm<IUserBindForm>();
  const [bindRoleForm] = Form.useForm<IRoleBindForm>();
  const [createForm] = Form.useForm<IDeptCreateForm>();
  const [userPageNo, setUserPageNo] = useState(1);
  const [rolePageNo, setRolePageNo] = useState(1);
  const pageSize = 10;
  const [messageApi, contextHolder] = message.useMessage();

  const treeQuery = useQuery({
    queryKey: ['department-tree'],
    queryFn: async (): Promise<IDepartmentTree[]> => apiGet<IDepartmentTree[]>('/api/admin/org/departments/tree'),
  });

  const usersQuery = useQuery({
    queryKey: ['department-users', selectedDepartmentId],
    enabled: selectedDepartmentId !== null,
    queryFn: async (): Promise<number[]> => apiGet<number[]>(`/api/admin/org/departments/${selectedDepartmentId}/users`),
  });

  const rolesQuery = useQuery({
    queryKey: ['department-roles', selectedDepartmentId],
    enabled: selectedDepartmentId !== null,
    queryFn: async (): Promise<string[]> => apiGet<string[]>(`/api/admin/org/departments/${selectedDepartmentId}/roles`),
  });

  const createMutation = useMutation({
    mutationFn: async (values: IDeptCreateForm): Promise<void> => {
      await apiPost<number>('/api/admin/org/departments', values);
    },
    onSuccess: async () => {
      messageApi.success('部门创建成功');
      setShowCreateModal(false);
      createForm.resetFields();
      await treeQuery.refetch();
    },
    onError: (error: unknown) => {
      const text = error instanceof Error ? error.message : '部门创建失败';
      messageApi.error(text);
    },
  });

  const bindUserMutation = useMutation({
    mutationFn: async (values: IUserBindForm): Promise<void> => {
      await apiPost<string>(`/api/admin/org/departments/${values.departmentId}/users/${values.userId}`);
    },
    onSuccess: async () => {
      messageApi.success('成员绑定成功');
      bindUserForm.resetFields(['userId']);
      await usersQuery.refetch();
    },
    onError: (error: unknown) => {
      const text = error instanceof Error ? error.message : '成员绑定失败';
      messageApi.error(text);
    },
  });

  const bindRoleMutation = useMutation({
    mutationFn: async (values: IRoleBindForm): Promise<void> => {
      await apiPost<string>(`/api/admin/org/departments/${values.departmentId}/roles`, undefined, {
        params: { roleCode: values.roleCode },
      });
    },
    onSuccess: async () => {
      messageApi.success('角色绑定成功');
      await rolesQuery.refetch();
    },
    onError: (error: unknown) => {
      const text = error instanceof Error ? error.message : '角色绑定失败';
      messageApi.error(text);
    },
  });

  const treeData = useMemo<ITreeNode[]>(() => {
    const convert = (nodes: IDepartmentTree[]): ITreeNode[] =>
      nodes.map((node) => ({
        key: String(node.id),
        title: `${node.departmentName} (ID:${node.id})`,
        children: convert(node.children ?? []),
      }));
    return convert(treeQuery.data ?? []);
  }, [treeQuery.data]);

  const flatDepartments = useMemo<IDepartmentFlatRow[]>(() => flattenDepartmentTree(treeQuery.data ?? []), [treeQuery.data]);

  const userRows = useMemo(
    () =>
      (usersQuery.data ?? []).map((userId) => ({
        userId,
      })),
    [usersQuery.data],
  );

  const roleRows = useMemo(
    () =>
      (rolesQuery.data ?? []).map((roleCode) => ({
        roleCode,
      })),
    [rolesQuery.data],
  );

  const departmentColumns: ColumnsType<IDepartmentFlatRow> = [
    {
      title: '部门ID',
      dataIndex: 'id',
      width: 100,
    },
    {
      title: '部门名称',
      dataIndex: 'departmentName',
      render: (value: string, record) => (
        <Space>
          <span style={{ paddingLeft: `${record.level * 16}px` }}>{value}</span>
          {selectedDepartmentId === record.id ? <Tag color="blue">当前</Tag> : null}
        </Space>
      ),
    },
    {
      title: '上级部门ID',
      dataIndex: 'parentId',
      width: 120,
    },
    {
      title: '负责人ID',
      dataIndex: 'leaderUserId',
      width: 120,
      render: (value: number | null) => value ?? '-',
    },
    {
      title: '排序',
      dataIndex: 'sortNo',
      width: 100,
      render: (value: number | null) => value ?? '-',
    },
    {
      title: '操作',
      key: 'actions',
      width: 120,
      render: (_, record) => (
        <Button size="small" type={selectedDepartmentId === record.id ? 'default' : 'primary'} onClick={() => setSelectedDepartmentId(record.id)}>
          选择
        </Button>
      ),
    },
  ];

  return (
    <div className="admin-page-stack">
      {contextHolder}
      <Card
        className="admin-data-card"
        title="组织架构管理"
        extra={
          <Space>
            <RefreshButton onRefresh={async () => {
              await treeQuery.refetch();
              if (selectedDepartmentId !== null) {
                await usersQuery.refetch();
                await rolesQuery.refetch();
              }
            }}
            />
            <Button type="primary" onClick={() => setShowCreateModal(true)}>
              新增部门
            </Button>
          </Space>
        }
      >
        <Row gutter={16}>
          <Col xs={24} xl={9}>
            <Card size="small" title="部门树" loading={treeQuery.isLoading}>
              <Tree
                treeData={treeData}
                defaultExpandAll
                onSelect={(keys) => {
                  setSelectedDepartmentId(keys.length > 0 ? Number(keys[0]) : null);
                }}
              />
            </Card>
          </Col>
          <Col xs={24} xl={15}>
            <Card size="small" title="部门表格视图">
              <Table<IDepartmentFlatRow>
                rowKey="id"
                columns={departmentColumns}
                dataSource={flatDepartments}
                pagination={{ pageSize: 8, showSizeChanger: false }}
                size="small"
              />
            </Card>
          </Col>
        </Row>
      </Card>

      <Card className="admin-data-card" title="部门成员与角色管理" extra={selectedDepartmentId ? `当前部门ID: ${selectedDepartmentId}` : '请先选择部门'}>
        <Space direction="vertical" style={{ width: '100%' }} size={16}>
          <Space wrap>
            <Form<IUserBindForm>
              form={bindUserForm}
              layout="inline"
              initialValues={{ departmentId: selectedDepartmentId ?? undefined }}
              onFinish={(values) => bindUserMutation.mutate(values)}
            >
              <Form.Item name="departmentId" label="部门ID" rules={[{ required: true, message: '请输入部门ID' }]}>
                <InputNumber min={1} style={{ width: 120 }} />
              </Form.Item>
              <Form.Item name="userId" label="用户ID" rules={[{ required: true, message: '请输入用户ID' }]}>
                <InputNumber min={1} style={{ width: 120 }} />
              </Form.Item>
              <Form.Item>
                <Button htmlType="submit" loading={bindUserMutation.isPending}>
                  分配部门
                </Button>
              </Form.Item>
            </Form>

            <Form<IRoleBindForm>
              form={bindRoleForm}
              layout="inline"
              initialValues={{ departmentId: selectedDepartmentId ?? undefined, roleCode: 'OPS' }}
              onFinish={(values) => bindRoleMutation.mutate(values)}
            >
              <Form.Item name="departmentId" label="部门ID" rules={[{ required: true, message: '请输入部门ID' }]}>
                <InputNumber min={1} style={{ width: 120 }} />
              </Form.Item>
              <Form.Item name="roleCode" label="角色" rules={[{ required: true, message: '请选择角色' }]}>
                <Select
                  style={{ width: 170 }}
                  options={[
                    { label: '总经理', value: 'SUPER_ADMIN' },
                    { label: '平台员工', value: 'OPS' },
                    { label: '普通用户', value: 'USER' },
                  ]}
                />
              </Form.Item>
              <Form.Item>
                <Button htmlType="submit" loading={bindRoleMutation.isPending}>
                  分配角色
                </Button>
              </Form.Item>
            </Form>
          </Space>

          <Row gutter={16}>
            <Col xs={24} xl={12}>
              <Card size="small" title="部门成员列表" loading={usersQuery.isLoading}>
                <Table<{ userId: number }>
                  rowKey="userId"
                  columns={[
                    { title: '用户ID', dataIndex: 'userId' },
                    {
                      title: '操作',
                      key: 'action',
                      render: (_, record) => (
                        <Button size="small" onClick={() => bindUserForm.setFieldsValue({ departmentId: selectedDepartmentId ?? undefined, userId: record.userId })}>
                          复制到表单
                        </Button>
                      ),
                    },
                  ]}
                  dataSource={userRows}
                  size="small"
                  pagination={{
                    current: userPageNo,
                    pageSize,
                    total: userRows.length,
                    onChange: (nextPage) => setUserPageNo(nextPage),
                    showSizeChanger: false,
                  }}
                />
              </Card>
            </Col>
            <Col xs={24} xl={12}>
              <Card size="small" title="部门角色列表" loading={rolesQuery.isLoading}>
                <Table<{ roleCode: string }>
                  rowKey="roleCode"
                  columns={[
                    { title: '角色编码', dataIndex: 'roleCode' },
                    {
                      title: '操作',
                      key: 'action',
                      render: (_, record) => (
                        <Button size="small" onClick={() => bindRoleForm.setFieldsValue({ departmentId: selectedDepartmentId ?? undefined, roleCode: record.roleCode })}>
                          复制到表单
                        </Button>
                      ),
                    },
                  ]}
                  dataSource={roleRows}
                  size="small"
                  pagination={{
                    current: rolePageNo,
                    pageSize,
                    total: roleRows.length,
                    onChange: (nextPage) => setRolePageNo(nextPage),
                    showSizeChanger: false,
                  }}
                />
              </Card>
            </Col>
          </Row>
        </Space>
      </Card>

      <Modal
        title="新增部门"
        open={showCreateModal}
        onCancel={() => setShowCreateModal(false)}
        confirmLoading={createMutation.isPending}
        onOk={async () => {
          const values = await createForm.validateFields();
          createMutation.mutate(values);
        }}
      >
        <Form<IDeptCreateForm> layout="vertical" form={createForm} initialValues={{ parentId: 0, sortNo: 0 }}>
          <Form.Item name="parentId" label="上级部门ID" rules={[{ required: true, message: '请输入上级部门ID' }]}>
            <InputNumber min={0} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="departmentName" label="部门名称" rules={[{ required: true, message: '请输入部门名称' }]}>
            <Input placeholder="例如：客服支持组" />
          </Form.Item>
          <Form.Item name="leaderUserId" label="负责人ID">
            <InputNumber min={1} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="sortNo" label="排序值">
            <InputNumber min={0} style={{ width: '100%' }} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default OrganizationPage;
