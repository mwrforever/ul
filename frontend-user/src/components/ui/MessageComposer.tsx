import { memo, useRef, useState } from 'react';
import { Button, Input, Space, Tag, Typography } from 'antd';
import { FileImageOutlined, FileOutlined, FilePdfOutlined, FileTextOutlined, FileWordOutlined, InboxOutlined, PaperClipOutlined, SendOutlined } from '@ant-design/icons';

export interface IMessageAttachment {
  id: string;
  fileName: string;
  fileSize: number;
  fileUrl: string;
  objectKey?: string;
  isImage?: boolean;
  previewUrl?: string;
}

interface IMessageComposerProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  onPickFiles: (files: File[]) => void;
  attachments: IMessageAttachment[];
  onRemoveAttachment: (id: string) => void;
  uploading?: boolean;
  loading?: boolean;
  disabled?: boolean;
  maxLength?: number;
}

const getFileExt = (fileName: string): string => {
  const source = fileName.split('?')[0];
  const index = source.lastIndexOf('.');
  if (index < 0) {
    return '';
  }
  return source.slice(index + 1).toLowerCase();
};

const renderFileIcon = (ext: string) => {
  if (ext === 'pdf') {
    return <FilePdfOutlined style={{ color: '#ff4d4f', fontSize: 24 }} />;
  }
  if (ext === 'doc' || ext === 'docx') {
    return <FileWordOutlined style={{ color: '#1890ff', fontSize: 24 }} />;
  }
  if (ext === 'txt' || ext === 'md') {
    return <FileTextOutlined style={{ color: '#52c41a', fontSize: 24 }} />;
  }
  if (['png', 'jpg', 'jpeg', 'gif', 'webp', 'bmp', 'svg'].includes(ext)) {
    return <FileImageOutlined style={{ color: '#faad14', fontSize: 24 }} />;
  }
  return <FileOutlined style={{ color: '#8c8c8c', fontSize: 24 }} />;
};

const formatFileSize = (size: number): string => {
  if (size < 1024) {
    return `${size}B`;
  }
  if (size < 1024 * 1024) {
    return `${(size / 1024).toFixed(1)}KB`;
  }
  return `${(size / (1024 * 1024)).toFixed(1)}MB`;
};

const MessageComposer = ({
  value,
  onChange,
  onSubmit,
  onPickFiles,
  attachments,
  onRemoveAttachment,
  uploading = false,
  loading = false,
  disabled = false,
  maxLength = 500,
}: IMessageComposerProps) => {
  const [dragging, setDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const trimmedValue = value.trim();
  const canSend = !disabled && !loading && !uploading && (trimmedValue.length > 0 || attachments.length > 0);

  const pickFiles = (files: FileList | null) => {
    if (!files || files.length === 0 || disabled) {
      return;
    }
    onPickFiles(Array.from(files));
  };

  return (
    <div
      className={`message-composer-shell ${dragging ? 'dragging' : ''}`}
      onDragOver={(event) => {
        event.preventDefault();
        if (!disabled) {
          setDragging(true);
        }
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(event) => {
        event.preventDefault();
        setDragging(false);
        pickFiles(event.dataTransfer.files);
      }}
    >
      <input
        ref={fileInputRef}
        type="file"
        hidden
        multiple
        onChange={(event) => {
          pickFiles(event.target.files);
          event.currentTarget.value = '';
        }}
      />

      <div className="message-composer-field-wrap">
        <Input.TextArea
          className="message-composer-field"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          autoSize={{ minRows: 2, maxRows: 5 }}
          maxLength={maxLength}
          placeholder="输入消息，支持拖拽/粘贴/选择附件（单文件<=100MB）"
          disabled={disabled}
          onPaste={(event) => {
            if (disabled) {
              return;
            }
            if (event.clipboardData.files && event.clipboardData.files.length > 0) {
              pickFiles(event.clipboardData.files);
            }
          }}
          onPressEnter={(event) => {
            if (event.shiftKey) {
              return;
            }
            event.preventDefault();
            if (canSend) {
              onSubmit();
            }
          }}
        />
      </div>

      {attachments.length > 0 ? (
        <div className="message-composer-attachment-list">
          {attachments.map((item) => (
            <div key={item.id} className="message-composer-attachment-card">
              <button
                type="button"
                className="message-composer-attachment-remove"
                onClick={() => onRemoveAttachment(item.id)}
                aria-label="删除附件"
              >
                ×
              </button>
              {(() => {
                const ext = getFileExt(item.fileName);
                if (item.isImage && item.previewUrl) {
                  return <img src={item.previewUrl} alt={item.fileName} className="message-composer-attachment-thumb" />;
                }
                return <div className="message-composer-attachment-icon">{renderFileIcon(ext)}</div>;
              })()}
              <div className="message-composer-attachment-meta">
                <Typography.Text ellipsis={{ tooltip: item.fileName }}>
                  {item.fileName}
                </Typography.Text>
                <Typography.Text type="secondary">
                  {formatFileSize(item.fileSize)}
                </Typography.Text>
              </div>
            </div>
          ))}
        </div>
      ) : null}

      <div className="message-composer-footer">
        <Space size={10}>
          <Button
            icon={<PaperClipOutlined />}
            className="message-composer-attach-btn"
            onClick={() => fileInputRef.current?.click()}
            disabled={disabled || uploading}
          >
            选择附件
          </Button>
          <Typography.Text type="secondary" className="message-composer-hint">
            <InboxOutlined /> 拖拽/粘贴/点击选择
          </Typography.Text>
        </Space>

        <Space>
          <Typography.Text type="secondary" className="message-composer-hint">
            {uploading ? '上传中...' : `${trimmedValue.length} / ${maxLength}`}
          </Typography.Text>
          <Button
            type="primary"
            icon={<SendOutlined />}
            className="message-composer-send-btn"
            onClick={onSubmit}
            loading={loading}
            disabled={!canSend}
          >
            发送
          </Button>
        </Space>
      </div>
    </div>
  );
};

export default memo(MessageComposer);
