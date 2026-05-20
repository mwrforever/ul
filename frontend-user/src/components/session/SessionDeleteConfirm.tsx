import { useState } from 'react';
import { Modal, Button, Typography, Space, Checkbox } from 'antd';
import { DeleteOutlined, WarningOutlined, CloseOutlined, ExclamationCircleOutlined } from '@ant-design/icons';
import type { IChatSession } from '../../types';

interface SessionDeleteConfirmProps {
  session: IChatSession | null;
  open: boolean;
  loading?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

/**
 * 会话删除确认对话框
 * 设计特点：
 * - 警告色视觉层次
 * - 二次确认机制
 * - 摇晃警示动画
 * - 清晰的风险提示
 */
export function SessionDeleteConfirm({
  session,
  open,
  loading = false,
  onCancel,
  onConfirm,
}: SessionDeleteConfirmProps) {
  const [confirmed, setConfirmed] = useState(false);
  const [isShaking, setIsShaking] = useState(false);

  const handleConfirmClick = () => {
    if (!confirmed) {
      setIsShaking(true);
      setTimeout(() => setIsShaking(false), 500);
      return;
    }
    onConfirm();
  };

  const handleCancel = () => {
    setConfirmed(false);
    onCancel();
  };

  return (
    <Modal
      open={open}
      onCancel={handleCancel}
      footer={null}
      centered
      width={440}
      closable={false}
      maskClosable={!loading}
      keyboard={!loading}
      destroyOnClose={true}
      className="session-delete-modal"
      afterClose={() => setConfirmed(false)}
    >
      <div className={`session-delete-content ${isShaking ? 'shake' : ''}`}>
        {/* 警告图标区域 */}
        <div className="session-delete-warning-zone">
          <div className="session-delete-icon-wrapper">
            <WarningOutlined className="session-delete-icon" />
          </div>
          <div className="session-delete-pulse-ring" />
        </div>

        {/* 标题 */}
        <Typography.Title level={5} className="session-delete-title">
          删除会话
        </Typography.Title>

        {/* 风险提示 */}
        <div className="session-delete-risk-box">
          <Space direction="vertical" size="small" style={{ width: '100%' }}>
            <Typography.Text className="session-delete-risk-title">
              <ExclamationCircleOutlined style={{ marginRight: 6 }} />
              此操作不可恢复
            </Typography.Text>
            <Typography.Paragraph className="session-delete-description">
              删除后，该会话将从您的会话列表中移除。会话中的消息记录仍然保留，您可以通过相同的会话 ID 重新加入。
            </Typography.Paragraph>
          </Space>
        </div>

        {/* 会话信息 */}
        {session && (
          <div className="session-delete-session-info">
            <Typography.Text type="secondary" className="session-delete-label">
              待删除会话
            </Typography.Text>
            <Typography.Text className="session-delete-name" ellipsis>
              {session.customName || session.sessionId}
            </Typography.Text>
          </div>
        )}

        {/* 二次确认 */}
        <div className="session-delete-confirm-section">
          <Checkbox
            checked={confirmed}
            onChange={(e) => setConfirmed(e.target.checked)}
            className="session-delete-checkbox"
          >
            <Typography.Text className={confirmed ? 'confirmed-text' : ''}>
              我已了解删除操作的后果，确认删除此会话
            </Typography.Text>
          </Checkbox>
        </div>

        {/* 操作按钮 */}
        <Space className="session-delete-actions" size="middle">
          <Button
            onClick={handleCancel}
            disabled={loading}
            className="session-delete-btn session-delete-btn-cancel"
            icon={<CloseOutlined />}
          >
            取消
          </Button>
          <Button
            type="primary"
            danger
            onClick={handleConfirmClick}
            loading={loading}
            className={`session-delete-btn session-delete-btn-confirm ${confirmed ? 'confirmed' : ''}`}
            icon={<DeleteOutlined />}
          >
            {confirmed ? '确认删除' : '请先确认'}
          </Button>
        </Space>
      </div>

      <style>{`
        .session-delete-modal .ant-modal-content {
          border-radius: 20px;
          overflow: hidden;
          box-shadow: 0 25px 50px -12px rgba(239, 68, 68, 0.2);
          background: #ffffff;
        }

        .session-delete-modal .ant-modal-body {
          padding: 32px 28px 28px;
        }

        .session-delete-content {
          text-align: center;
        }

        .session-delete-content.shake {
          animation: shake 0.5s cubic-bezier(.36,.07,.19,.97) both;
        }

        @keyframes shake {
          10%, 90% { transform: translate3d(-1px, 0, 0); }
          20%, 80% { transform: translate3d(2px, 0, 0); }
          30%, 50%, 70% { transform: translate3d(-4px, 0, 0); }
          40%, 60% { transform: translate3d(4px, 0, 0); }
        }

        .session-delete-warning-zone {
          position: relative;
          width: 80px;
          height: 80px;
          margin: 0 auto 20px;
        }

        .session-delete-icon-wrapper {
          position: relative;
          z-index: 2;
          width: 64px;
          height: 64px;
          margin: 8px auto;
          border-radius: 50%;
          background: linear-gradient(135deg, #ef4444 0%, #f97316 100%);
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 
            0 10px 25px -5px rgba(239, 68, 68, 0.4),
            0 0 0 4px rgba(239, 68, 68, 0.1);
          animation: warningPulse 2s ease-in-out infinite;
        }

        @keyframes warningPulse {
          0%, 100% { 
            transform: scale(1);
            box-shadow: 0 10px 25px -5px rgba(239, 68, 68, 0.4), 0 0 0 4px rgba(239, 68, 68, 0.1);
          }
          50% { 
            transform: scale(1.05);
            box-shadow: 0 15px 35px -5px rgba(239, 68, 68, 0.5), 0 0 0 6px rgba(239, 68, 68, 0.15);
          }
        }

        .session-delete-icon {
          font-size: 32px;
          color: #ffffff;
        }

        .session-delete-pulse-ring {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          width: 80px;
          height: 80px;
          border-radius: 50%;
          background: rgba(239, 68, 68, 0.1);
          animation: ringPulse 2s ease-out infinite;
        }

        @keyframes ringPulse {
          0% { transform: translate(-50%, -50%) scale(0.8); opacity: 1; }
          100% { transform: translate(-50%, -50%) scale(1.4); opacity: 0; }
        }

        .session-delete-title {
          margin: 0 0 20px !important;
          color: #7f1d1d !important;
          font-weight: 600 !important;
          font-size: 20px !important;
        }

        .session-delete-risk-box {
          background: linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%);
          border: 1px solid #fecaca;
          border-radius: 12px;
          padding: 16px 20px;
          margin-bottom: 20px;
          text-align: left;
        }

        .session-delete-risk-title {
          color: #dc2626;
          font-weight: 600;
          font-size: 14px;
          display: flex;
          align-items: center;
        }

        .session-delete-description {
          color: #7f1d1d;
          font-size: 13px;
          line-height: 1.6;
          margin: 0;
        }

        .session-delete-session-info {
          background: linear-gradient(135deg, #f5f3ff 0%, #ede9fe 100%);
          border: 1px solid #ddd6fe;
          border-radius: 12px;
          padding: 12px 16px;
          margin-bottom: 20px;
        }

        .session-delete-label {
          display: block;
          font-size: 12px;
          margin-bottom: 4px;
          color: #8b5cf6;
        }

        .session-delete-name {
          display: block;
          font-size: 14px;
          color: #4c1d95;
          font-weight: 500;
        }

        .session-delete-confirm-section {
          background: #ffffff;
          border: 1px dashed #e5e7eb;
          border-radius: 10px;
          padding: 14px 16px;
          margin-bottom: 24px;
          text-align: left;
          transition: all 0.3s ease;
        }

        .session-delete-confirm-section:hover {
          border-color: #d1d5db;
          background: #fafafa;
        }

        .session-delete-checkbox {
          align-items: flex-start;
        }

        .session-delete-checkbox .ant-checkbox {
          margin-top: 2px;
        }

        .session-delete-checkbox .ant-checkbox-checked .ant-checkbox-inner {
          background: linear-gradient(135deg, #10b981 0%, #059669 100%);
          border-color: #10b981;
        }

        .confirmed-text {
          color: #059669;
          font-weight: 500;
        }

        .session-delete-actions {
          width: 100%;
          justify-content: center;
        }

        .session-delete-btn {
          min-width: 110px;
          height: 42px;
          border-radius: 10px;
          font-weight: 500;
          transition: all 0.3s ease;
        }

        .session-delete-btn:hover {
          transform: translateY(-2px);
        }

        .session-delete-btn-cancel {
          border-color: #e5e7eb;
          color: #6b7280;
        }

        .session-delete-btn-cancel:hover {
          border-color: #d1d5db;
          color: #374151;
          background: #f9fafb;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
        }

        .session-delete-btn-confirm {
          background: #d1d5db;
          border: none;
          color: #9ca3af;
          cursor: not-allowed;
        }

        .session-delete-btn-confirm.confirmed {
          background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
          color: #ffffff;
          cursor: pointer;
          box-shadow: 0 4px 15px -3px rgba(239, 68, 68, 0.3);
        }

        .session-delete-btn-confirm.confirmed:hover {
          background: linear-gradient(135deg, #dc2626 0%, #b91c1c 100%);
          box-shadow: 0 6px 20px -3px rgba(239, 68, 68, 0.4);
          transform: translateY(-2px);
        }
      `}</style>
    </Modal>
  );
}

export default SessionDeleteConfirm;
