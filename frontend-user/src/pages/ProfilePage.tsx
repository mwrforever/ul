import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Alert, Card, Empty, Space, Tag, message } from 'antd';
import ProfileEditorPanel, { type IProfileEditorValues } from '../components/ui/ProfileEditorPanel';
import { apiGet, apiPut, parseApiError } from '../services/http';
import type { IUserDetail } from '../types';

const ProfilePage = () => {
  const [messageApi, contextHolder] = message.useMessage();
  const queryClient = useQueryClient();

  const detailQuery = useQuery({
    queryKey: ['app-profile'],
    queryFn: async () => apiGet<IUserDetail>('/api/app/profile', { params: { tradeLimit: 10 } }),
    staleTime: 60_000,
  });

  const updateMutation = useMutation({
    mutationFn: async (values: IProfileEditorValues) => apiPut<string>('/api/app/profile', values),
    onSuccess: async () => {
      messageApi.success('个人资料已更新');
      await queryClient.invalidateQueries({ queryKey: ['app-profile'] });
    },
    onError: (error) => {
      messageApi.error(parseApiError(error, '更新失败，请稍后重试。'));
    },
  });

  const profile = detailQuery.data;

  return (
    <>
      {contextHolder}
      <Space direction="vertical" size={16} style={{ display: 'flex' }}>
        <Card title="个人中心" loading={detailQuery.isLoading}>
          {detailQuery.isError ? <Alert showIcon type="error" message="个人信息加载失败" /> : null}
          {!detailQuery.isError && !profile ? <Empty description="暂无用户信息" /> : null}
          {!detailQuery.isError && profile ? (
            <>
              <Tag color="gold" style={{ marginBottom: 16 }}>信用分 {profile.creditScore}</Tag>
              <ProfileEditorPanel
                profile={profile}
                loading={updateMutation.isPending}
                onSubmit={(values) => updateMutation.mutate(values)}
              />
            </>
          ) : null}
        </Card>
      </Space>
    </>
  );
};

export default ProfilePage;
