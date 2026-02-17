import { Button, Card, Descriptions, Form, Input, Space, Typography } from 'antd';
import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { apiGet, apiPost } from '../services/http';
import type { IFileDownloadUrl, IFileUploadPolicy } from '../types/api';

interface IUploadPolicyForm {
  fileName: string;
}

interface IDownloadUrlForm {
  objectKey: string;
}

const FilePage = () => {
  const [uploadPolicy, setUploadPolicy] = useState<IFileUploadPolicy | null>(null);
  const [downloadInfo, setDownloadInfo] = useState<IFileDownloadUrl | null>(null);

  const uploadPolicyMutation = useMutation({
    mutationFn: async (values: IUploadPolicyForm): Promise<IFileUploadPolicy> => apiPost<IFileUploadPolicy>('/api/admin/files/upload-policy', values),
    onSuccess: (data) => setUploadPolicy(data),
  });

  const downloadUrlMutation = useMutation({
    mutationFn: async (values: IDownloadUrlForm): Promise<IFileDownloadUrl> => apiGet<IFileDownloadUrl>('/api/admin/files/download-url', {
      params: { objectKey: values.objectKey },
    }),
    onSuccess: (data) => setDownloadInfo(data),
  });

  return (
    <Space direction="vertical" style={{ width: '100%' }} size={16}>
      <Card title="获取上传策略（COS直传占位）">
        <Form<IUploadPolicyForm> layout="inline" onFinish={(values) => uploadPolicyMutation.mutate(values)}>
          <Form.Item name="fileName" label="文件名" rules={[{ required: true, message: '请输入文件名' }]}>
            <Input style={{ width: 280 }} placeholder="avatar.png" />
          </Form.Item>
          <Button htmlType="submit" type="primary">获取策略</Button>
        </Form>
        {uploadPolicy && (
          <Descriptions bordered column={1} size="small" style={{ marginTop: 16 }}>
            <Descriptions.Item label="上传地址">{uploadPolicy.uploadHost}</Descriptions.Item>
            <Descriptions.Item label="对象键">{uploadPolicy.objectKey}</Descriptions.Item>
            <Descriptions.Item label="策略Token">{uploadPolicy.policyToken}</Descriptions.Item>
            <Descriptions.Item label="过期时间">{uploadPolicy.expireAt}</Descriptions.Item>
          </Descriptions>
        )}
      </Card>

      <Card title="生成下载链接（15分钟有效）">
        <Form<IDownloadUrlForm> layout="inline" onFinish={(values) => downloadUrlMutation.mutate(values)}>
          <Form.Item name="objectKey" label="对象键" rules={[{ required: true, message: '请输入对象键' }]}>
            <Input style={{ width: 320 }} placeholder="uploads/2026/02/file-demo.txt" />
          </Form.Item>
          <Button htmlType="submit">获取下载URL</Button>
        </Form>
        {downloadInfo && (
          <Space direction="vertical" style={{ marginTop: 16 }}>
            <Typography.Text>下载链接：{downloadInfo.downloadUrl}</Typography.Text>
            <Typography.Text type="secondary">过期时间：{downloadInfo.expireAt}</Typography.Text>
          </Space>
        )}
      </Card>
    </Space>
  );
};

export default FilePage;
