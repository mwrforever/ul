import { Button, Checkbox, Modal, Space, Typography } from 'antd';
import { useEffect, useMemo, useState } from 'react';
import { apiGet, apiPost } from '../services/http';
import type { INotification } from '../types/api';

interface ISystemAnnouncementModalProps {
  userId: number | null;
}

const SystemAnnouncementModal = ({ userId }: ISystemAnnouncementModalProps) => {
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [dontShowAgain, setDontShowAgain] = useState(false);
  const [announcement, setAnnouncement] = useState<INotification | null>(null);
  const sessionKey = useMemo(() => `admin:announcement:shown:${userId ?? 'unknown'}`, [userId]);

  useEffect(() => {
    const loadPopupAnnouncement = async () => {
      if (!userId || userId <= 0) {
        return;
      }
      if (sessionStorage.getItem(sessionKey) === '1') {
        return;
      }
      try {
        const list = await apiGet<INotification[]>('/api/admin/notifications/popup');
        if (list.length > 0) {
          setAnnouncement(list[0]);
          setOpen(true);
          sessionStorage.setItem(sessionKey, '1');
        }
      } catch {
        // 不阻塞页面
      }
    };
    void loadPopupAnnouncement();
  }, [sessionKey, userId]);

  const closeModal = async () => {
    if (!announcement || !dontShowAgain) {
      setOpen(false);
      return;
    }
    setSaving(true);
    try {
      await apiPost(`/api/admin/notifications/${announcement.id}/dismiss`);
      setOpen(false);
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
      title={<span style={{ fontWeight: 700 }}>管理端系统公告</span>}
      rootClassName="announcement-modal announcement-modal-admin"
      onCancel={() => {
        if (!saving) {
          setOpen(false);
        }
      }}
      width={580}
      destroyOnClose
      maskClosable={!saving}
      footer={(
        <Space style={{ width: '100%', justifyContent: 'space-between' }}>
          <Checkbox checked={dontShowAgain} onChange={(event) => setDontShowAgain(event.target.checked)}>
            本账号不再显示该公告
          </Checkbox>
          <Button type="primary" loading={saving} onClick={() => void closeModal()}>
            确认
          </Button>
        </Space>
      )}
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

export default SystemAnnouncementModal;
