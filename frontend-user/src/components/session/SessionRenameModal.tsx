import { useState, useEffect } from 'react';
import { Modal, Input, Button, Typography, Space } from 'antd';
import { EditOutlined, CheckOutlined, CloseOutlined } from '@ant-design/icons';
import type { IChatSession } from '../../types';

interface SessionRenameModalProps {
  session: IChatSession | null;
  currentName: string;
  open: boolean;
  loading?: boolean;
  onCancel: () => void;
  onConfirm: (newName: string) => void;
}

/**
 * 会话重命名对话框
 * 设计特点：
 * - 玻璃拟态效果背景
 * - 流畅的入场动画
 * - 实时输入验证
 * - 优雅的色彩层次
 */
export function SessionRenameModal({
  session,
  currentName,
  open,
  loading = false,
  onCancel,
  onConfirm,
}: SessionRenameModalProps) {
  const [inputValue, setInputValue] = useState(currentName);
  const [error, setError] = useState<string | null>(null);

  // 重置输入当对话框打开
  useEffect(() => {
    if (open) {
      setInputValue(currentName);
      setError(null);
    }
  }, [open, currentName]);

  const handleSubmit = () => {
    const trimmed = inputValue.trim();
    
    if (!trimmed) {
      setError('会话名称不能为空');
      return;
    }
    
    if (trimmed.length > 50) {
      setError('会话名称不能超过50个字符');
      return;
    }
    
    if (trimmed === currentName) {
      onCancel();
      return;
    }
    
    onConfirm(trimmed);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
    if (e.key === 'Escape') {
      onCancel();
    }
  };

  return (
    <Modal
      open={open}
      onCancel={onCancel}
      footer={null}
      centered
      width={420}
      closable={false}
      maskClosable={!loading}
      keyboard={!loading}
      destroyOnClose={true}
      className="session-rename-modal"
    >
      <div className="session-modal-header">
          <div className="session-modal-icon-wrapper">
            <EditOutlined className="session-modal-icon" />
          </div>
          <Typography.Title level={5} className="session-modal-title">
            重命名会话
          </Typography.Title>
        </div>

        <div className="session-modal-info">
          <Typography.Text type="secondary" className="session-modal-label">
            当前名称
          </Typography.Text>
          <Typography.Text className="session-modal-current-name" ellipsis>
            {currentName}
          </Typography.Text>
        </div>

        <div className="session-modal-input-wrapper">
          <Input
            value={inputValue}
            onChange={(e) => {
              setInputValue(e.target.value);
              setError(null);
            }}
            onKeyDown={handleKeyDown}
            placeholder="输入新的会话名称"
            maxLength={50}
            showCount
            status={error ? 'error' : undefined}
            className="session-modal-input"
            autoFocus
          />
          {error && (
            <Typography.Text type="danger" className="session-modal-error">
              {error}
            </Typography.Text>
          )}
        </div>

        <Space className="session-modal-actions" size="middle">
          <Button
            onClick={onCancel}
            disabled={loading}
            className="session-modal-btn session-modal-btn-cancel"
            icon={<CloseOutlined />}
          >
            取消
          </Button>
          <Button
            type="primary"
            onClick={handleSubmit}
            loading={loading}
            disabled={!inputValue.trim() || inputValue.trim() === currentName}
            className="session-modal-btn session-modal-btn-confirm"
            icon={<CheckOutlined />}
          >
            确认
          </Button>
        </Space>

      <style>{`
        .session-rename-modal .ant-modal-content {
          border-radius: 20px;
          overflow: hidden;
          box-shadow: 0 25px 50px -12px rgba(99, 102, 241, 0.25);
          background: #ffffff;
        }

        .session-rename-modal .ant-modal-body {
          padding: 32px 28px 28px;
        }

        .session-modal-header {
          margin-bottom: 24px;
          text-align: center;
        }

        .session-modal-icon-wrapper {
          width: 64px;
          height: 64px;
          margin: 0 auto 16px;
          border-radius: 50%;
          background: linear-gradient(135deg, #6366f1 0%, #a855f7 100%);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .session-modal-icon {
          font-size: 28px;
          color: #ffffff;
        }

        .session-modal-title {
          margin: 0 !important;
          color: #1e1b4b !important;
          font-weight: 600 !important;
          font-size: 18px !important;
        }

        .session-modal-info {
          background: #f5f3ff;
          border-radius: 12px;
          padding: 12px 16px;
          margin-bottom: 20px;
          border: 1px solid #ddd6fe;
          text-align: center;
        }

        .session-modal-label {
          display: block;
          font-size: 12px;
          margin-bottom: 4px;
          color: #8b5cf6;
        }

        .session-modal-current-name {
          display: block;
          font-size: 14px;
          color: #4c1d95;
          font-weight: 500;
        }

        .session-modal-input-wrapper {
          margin-bottom: 24px;
        }

        .session-modal-input {
          border-radius: 12px;
        }

        .session-modal-error {
          display: block;
          margin-top: 8px;
          font-size: 12px;
        }

        .session-modal-actions {
          width: 100%;
          justify-content: center;
        }

        .session-modal-btn {
          min-width: 100px;
          height: 40px;
          border-radius: 10px;
          font-weight: 500;
        }

        .session-modal-btn-confirm {
          background: linear-gradient(135deg, #6366f1 0%, #a855f7 100%);
          border: none;
        }
      `}</style>
    </Modal>
  );
}

export default SessionRenameModal;
