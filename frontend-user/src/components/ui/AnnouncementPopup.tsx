import { Button, Checkbox, Modal, Space, Typography } from 'antd';
import { useEffect, useMemo, useState } from 'react';
import { apiGet, apiPost, parseApiError } from '../../services/http';
import type { INotification } from '../../types';

interface IAnnouncementPopupProps {
  userId: number | null;
}

const AnnouncementPopup = ({ userId }: IAnnouncementPopupProps) => {
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [dontShowAgain, setDontShowAgain] = useState(false);
  const [announcement, setAnnouncement] = useState<INotification | null>(null);

  const sessionKey = useMemo(() => `user:announcement:shown:${userId ?? 'unknown'}`, [userId]);

  useEffect(() => {
    const loadAnnouncement = async () => {
      if (!userId || userId <= 0) {
        return;
      }
      if (sessionStorage.getItem(sessionKey) === '1') {
        return;
      }
      setLoading(true);
      try {
        const list = await apiGet<INotification[]>('/api/app/notifications/popup');
        if (list.length > 0) {
          setAnnouncement(list[0]);
          setOpen(true);
          sessionStorage.setItem(sessionKey, '1');
        }
      } catch {
        // 不阻塞页面
      } finally {
        setLoading(false);
      }
    };
    void loadAnnouncement();
  }, [sessionKey, userId]);

  const closeModal = async () => {
    if (!announcement) {
      setOpen(false);
      return;
    }
    if (!dontShowAgain) {
      setOpen(false);
      return;
    }
    setSaving(true);
    try {
      await apiPost(`/api/app/notifications/${announcement.id}/dismiss`);
      setOpen(false);
    } catch (error) {
      Modal.error({
        title: '操作失败',
        content: parseApiError(error, '公告设置失败，请稍后重试。'),
      });
    } finally {
      setSaving(false);
    }
  };

  if (!announcement) {
    return null;
  }

  return (
    <Modal
      open={open}
      title={<span style={{ fontWeight: 700 }}>系统公告</span>}
      rootClassName="announcement-modal announcement-modal-user"
      onCancel={() => {
        if (!saving) {
          setOpen(false);
        }
      }}
      footer={(
        <Space style={{ width: '100%', justifyContent: 'space-between' }}>
          <Checkbox checked={dontShowAgain} onChange={(event) => setDontShowAgain(event.target.checked)}>
            本账号不再显示该公告
          </Checkbox>
          <Button type="primary" loading={saving || loading} onClick={() => void closeModal()}>
            我知道了
          </Button>
        </Space>
      )}
      width={560}
      destroyOnClose
      maskClosable={!saving}
    >
      <Space direction="vertical" size={12} style={{ width: '100%' }}>
        <Typography.Title level={4} style={{ margin: 0 }}>{announcement.title}</Typography.Title>
        <Typography.Paragraph style={{ margin: 0, whiteSpace: 'pre-wrap', lineHeight: 1.8 }}>
          {announcement.content}
        </Typography.Paragraph>
        {announcement.expireTime ? (
          <Typography.Text type="secondary">
            有效期至：{announcement.expireTime.replace('T', ' ').slice(0, 19)}
          </Typography.Text>
        ) : null}
      </Space>
    </Modal>
  );
};

export default AnnouncementPopup;
