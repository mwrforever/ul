import { Dropdown, Button, Badge, type MenuProps } from 'antd';
import {
  MoreOutlined,
  CheckCircleOutlined,
  EditOutlined,
  PushpinOutlined,
  PushpinFilled,
  BellOutlined,
  DeleteOutlined,
} from '@ant-design/icons';
import type { IChatSession } from '../../types';

// Extended session type that includes resolved fields from IResolvedSession
type ExtendedSession = IChatSession & { resolvedTitle: string; lastMessageLower: string };

interface SessionActionsMenuProps {
  session: ExtendedSession;
  onRename: (session: ExtendedSession) => void;
  onDelete: (session: ExtendedSession) => void;
  onMarkRead: (session: ExtendedSession) => void;
  onToggleTop: (session: ExtendedSession) => void;
  onToggleMute: (session: ExtendedSession) => void;
  loading?: boolean;
  placement?: 'bottomLeft' | 'bottomRight' | 'topLeft' | 'topRight';
  size?: 'small' | 'middle' | 'large';
  showBadge?: boolean;
}

/**
 * 会话操作菜单组件
 * 设计特点：
 * - 精致的下拉菜单设计
 * - 图标化操作项
 * - 状态感知（置顶、免打扰状态）
 * - 悬停动效
 */
export function SessionActionsMenu({
  session,
  onRename,
  onDelete,
  onMarkRead,
  onToggleTop,
  onToggleMute,
  loading = false,
  placement = 'bottomRight',
  size = 'small',
  showBadge = false,
}: SessionActionsMenuProps) {
  const handleMenuClick: MenuProps['onClick'] = ({ key }) => {
    switch (key) {
      case 'read':
        onMarkRead(session);
        break;
      case 'rename':
        onRename(session);
        break;
      case 'top':
        onToggleTop(session);
        break;
      case 'mute':
        onToggleMute(session);
        break;
      case 'delete':
        onDelete(session);
        break;
    }
  };

  const menuItems: MenuProps['items'] = [
    {
      key: 'read',
      icon: <CheckCircleOutlined style={{ color: '#10b981' }} />,
      label: (
        <span className="session-menu-item">
          <span className="session-menu-label">标记已读</span>
          {session.unreadCount > 0 && (
            <Badge count={session.unreadCount} style={{ marginLeft: 8 }} size="small" />
          )}
        </span>
      ),
      disabled: session.unreadCount === 0,
    },
    {
      key: 'rename',
      icon: <EditOutlined style={{ color: '#8b5cf6' }} />,
      label: <span className="session-menu-label">重命名</span>,
    },
    {
      type: 'divider',
    },
    {
      key: 'top',
      icon: session.topFlag === 1 
        ? <PushpinFilled style={{ color: '#f59e0b' }} />
        : <PushpinOutlined style={{ color: '#6b7280' }} />,
      label: (
        <span className="session-menu-item">
          <span className="session-menu-label">{session.topFlag === 1 ? '取消置顶' : '置顶'}</span>
          {session.topFlag === 1 && (
            <span className="session-menu-status active">已置顶</span>
          )}
        </span>
      ),
    },
    {
      key: 'mute',
      icon: session.muteFlag === 1
        ? <BellOutlined style={{ color: '#ef4444' }} />
        : <BellOutlined style={{ color: '#6b7280' }} />,
      label: (
        <span className="session-menu-item">
          <span className="session-menu-label">{session.muteFlag === 1 ? '取消免打扰' : '免打扰'}</span>
          {session.muteFlag === 1 && (
            <span className="session-menu-status muted">已静音</span>
          )}
        </span>
      ),
    },
    {
      type: 'divider',
    },
    {
      key: 'delete',
      icon: <DeleteOutlined style={{ color: '#ef4444' }} />,
      label: <span className="session-menu-label danger">删除会话</span>,
      danger: true,
    },
  ];

  return (
    <>
      <Dropdown
        menu={{ items: menuItems, onClick: handleMenuClick }}
        placement={placement}
        trigger={['click']}
        disabled={loading}
        overlayClassName="session-actions-dropdown"
        getPopupContainer={(trigger) => trigger.parentElement || document.body}
      >
        <Button
          type="text"
          size={size}
          icon={<MoreOutlined />}
          loading={loading}
          className="session-actions-trigger"
          onClick={(e) => e.stopPropagation()}
        />
      </Dropdown>

      <style>{`
        .session-actions-dropdown .ant-dropdown-menu {
          min-width: 180px;
          padding: 8px;
          border-radius: 12px;
          box-shadow: 
            0 20px 25px -5px rgba(0, 0, 0, 0.1),
            0 10px 10px -5px rgba(0, 0, 0, 0.04),
            0 0 0 1px rgba(0, 0, 0, 0.02);
          background: #ffffff;
        }

        .session-actions-dropdown .ant-dropdown-menu-item {
          padding: 10px 12px;
          border-radius: 8px;
          margin-bottom: 2px;
          transition: all 0.2s ease;
        }

        .session-actions-dropdown .ant-dropdown-menu-item:last-child {
          margin-bottom: 0;
        }

        .session-actions-dropdown .ant-dropdown-menu-item:hover {
          background: linear-gradient(135deg, #f5f3ff 0%, #ede9fe 100%);
        }

        .session-actions-dropdown .ant-dropdown-menu-item-danger:hover {
          background: linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%);
        }

        .session-actions-dropdown .ant-dropdown-menu-item-disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .session-actions-dropdown .ant-dropdown-menu-item-disabled:hover {
          background: transparent;
        }

        .session-actions-dropdown .ant-dropdown-menu-divider {
          margin: 8px 0;
          background: #e5e7eb;
        }

        .session-actions-dropdown .ant-dropdown-menu-item-icon {
          font-size: 16px;
          margin-right: 10px;
        }

        .session-menu-item {
          display: flex;
          align-items: center;
          justify-content: space-between;
          width: 100%;
        }

        .session-menu-label {
          font-size: 14px;
          color: #374151;
          font-weight: 500;
        }

        .session-menu-label.danger {
          color: #dc2626;
          font-weight: 600;
        }

        .session-menu-status {
          font-size: 11px;
          padding: 2px 8px;
          border-radius: 12px;
          font-weight: 500;
        }

        .session-menu-status.active {
          background: #fef3c7;
          color: #d97706;
        }

        .session-menu-status.muted {
          background: #fee2e2;
          color: #dc2626;
        }

        .session-actions-trigger {
          color: #9ca3af;
          transition: all 0.2s ease;
        }

        .session-actions-trigger:hover {
          color: #6b7280;
          background: #f3f4f6;
          transform: scale(1.1);
        }

        .session-actions-trigger:active {
          transform: scale(0.95);
        }
      `}</style>
    </>
  );
}

export default SessionActionsMenu;
