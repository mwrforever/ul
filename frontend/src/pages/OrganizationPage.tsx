import { Button, Card, Form, Input, InputNumber, List, Select, Space, Tree, Typography, message } from 'antd';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import { apiGet, apiPost } from '../services/http';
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

const OrganizationPage = () => {
  const [selectedDepartmentId, setSelectedDepartmentId] = useState<number | null>(null);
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
      await treeQuery.refetch();
    },
  });

  const bindUserMutation = useMutation({
    mutationFn: async (values: IUserBindForm): Promise<void> => {
      await apiPost<string>(`/api/admin/org/departments/${values.departmentId}/users/${values.userId}`);
    },
    onSuccess: async () => {
      messageApi.success('成员绑定成功');
      await usersQuery.refetch();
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
  });

  const treeData = useMemo<ITreeNode[]>(() => {
    const convert = (nodes: IDepartmentTree[]): ITreeNode[] => nodes.map((node) => ({
      key: String(node.id),
      title: `${node.departmentName} (ID:${node.id})`,
      children: convert(node.children ?? []),
    }));
    return convert(treeQuery.data ?? []);
  }, [treeQuery.data]);

  return (
    <Space direction="vertical" style={{ width: '100%' }} size={16}>
      {contextHolder}
      <Card title="新增部门">
        <Form<IDeptCreateForm> layout="inline" onFinish={(values) => createMutation.mutate(values)} initialValues={{ parentId: 0, sortNo: 0 }}>
          <Form.Item name="parentId" label="父部门ID" rules={[{ required: true, message: '请输入父部门ID' }]}>
            <InputNumber min={0} />
          </Form.Item>
          <Form.Item name="departmentName" label="部门名称" rules={[{ required: true, message: '请输入部门名称' }]}>
            <Input style={{ width: 160 }} />
          </Form.Item>
          <Form.Item name="leaderUserId" label="负责人ID">
            <InputNumber min={1} />
          </Form.Item>
          <Form.Item name="sortNo" label="排序">
            <InputNumber min={0} />
          </Form.Item>
          <Button htmlType="submit" type="primary">创建</Button>
        </Form>
      </Card>

      <Card title="部门树" loading={treeQuery.isLoading}>
        <Tree
          treeData={treeData}
          defaultExpandAll
          onSelect={(keys) => setSelectedDepartmentId(keys.length > 0 ? Number(keys[0]) : null)}
        />
      </Card>

      <Card title="部门成员与角色" extra={selectedDepartmentId ? `当前部门ID: ${selectedDepartmentId}` : '请先选择部门'}>
        <Space direction="vertical" style={{ width: '100%' }}>
          <Form<IUserBindForm>
            layout="inline"
            onFinish={(values) => bindUserMutation.mutate(values)}
            initialValues={{ departmentId: selectedDepartmentId ?? undefined }}
          >
            <Form.Item name="departmentId" label="部门ID" rules={[{ required: true, message: '请输入部门ID' }]}>
              <InputNumber min={1} />
            </Form.Item>
            <Form.Item name="userId" label="用户ID" rules={[{ required: true, message: '请输入用户ID' }]}>
              <InputNumber min={1} />
            </Form.Item>
            <Button htmlType="submit">绑定成员</Button>
          </Form>

          <Form<IRoleBindForm>
            layout="inline"
            onFinish={(values) => bindRoleMutation.mutate(values)}
            initialValues={{ departmentId: selectedDepartmentId ?? undefined, roleCode: 'USER' }}
          >
            <Form.Item name="departmentId" label="部门ID" rules={[{ required: true, message: '请输入部门ID' }]}>
              <InputNumber min={1} />
            </Form.Item>
            <Form.Item name="roleCode" label="角色" rules={[{ required: true, message: '请选择角色' }]}>
              <Select
                style={{ width: 180 }}
                options={[
                  { label: '系统管理员', value: 'ADMIN' },
                  { label: '审核员', value: 'AUDITOR' },
                  { label: '普通用户', value: 'USER' },
                ]}
              />
            </Form.Item>
            <Button htmlType="submit">绑定角色</Button>
          </Form>

          <Space align="start" size={32}>
            <div>
              <Typography.Text strong>成员列表</Typography.Text>
              <List size="small" dataSource={usersQuery.data ?? []} renderItem={(item) => <List.Item>用户ID: {item}</List.Item>} />
            </div>
            <div>
              <Typography.Text strong>角色列表</Typography.Text>
              <List size="small" dataSource={rolesQuery.data ?? []} renderItem={(item) => <List.Item>{item}</List.Item>} />
            </div>
          </Space>
        </Space>
      </Card>
    </Space>
  );
};

export default OrganizationPage;
