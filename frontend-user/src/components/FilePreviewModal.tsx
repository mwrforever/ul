import { useEffect, useState, useCallback } from 'react';
import { Modal, Spin, Empty, Button, Typography, message } from 'antd';
import { DownloadOutlined, FileOutlined, FilePdfOutlined, FileWordOutlined, FileTextOutlined, FileImageOutlined } from '@ant-design/icons';
import { Document, Page, pdfjs } from 'react-pdf';
import mammoth from 'mammoth';
import { apiPost } from '../services/http';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';

// 设置PDF.js worker - 使用本地文件
pdfjs.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';

export type PreviewFileType = 'image' | 'pdf' | 'doc' | 'txt' | 'unknown';

export interface IPreviewFile {
  url: string;
  name: string;
  type: PreviewFileType;
  objectKey?: string;
}

interface IFilePreviewModalProps {
  open: boolean;
  file: IPreviewFile | null;
  onClose: () => void;
}

interface IChatFileSignedItem {
  objectKey: string;
  signedUrl: string;
  expireAt: string;
}

interface IChatFileBatchSignResult {
  items: IChatFileSignedItem[];
}

const getFileIcon = (type: PreviewFileType) => {
  switch (type) {
    case 'pdf':
      return <FilePdfOutlined />;
    case 'doc':
      return <FileWordOutlined />;
    case 'txt':
      return <FileTextOutlined />;
    case 'image':
      return <FileImageOutlined />;
    default:
      return <FileOutlined />;
  }
};

const FilePreviewModal = ({ open, file, onClose }: IFilePreviewModalProps) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');
  const [signedUrl, setSignedUrl] = useState<string>('');
  const [pdfNumPages, setPdfNumPages] = useState<number>(0);
  const [pdfPageNumber, setPdfPageNumber] = useState<number>(1);
  const [docHtml, setDocHtml] = useState<string>('');
  const [messageApi, contextHolder] = message.useMessage();

  // 提取objectKey from URL
  const extractObjectKey = useCallback((url: string): string | null => {
    if (!url) return null;
    try {
      const parsed = url.startsWith('http://') || url.startsWith('https://')
        ? new URL(url)
        : new URL(url, window.location.origin);
      const path = parsed.pathname || '';
      const publicPrefix = '/api/files/chat/public/';
      if (path.startsWith(publicPrefix)) {
        return decodeURIComponent(path.slice(publicPrefix.length));
      }
      return decodeURIComponent(path.replace(/^\/+/, ''));
    } catch {
      return null;
    }
  }, []);

  // 获取签名URL
  const fetchSignedUrl = useCallback(async (fileUrl: string): Promise<string> => {
    const objectKey = extractObjectKey(fileUrl);
    if (!objectKey) {
      // 如果不是内部存储的文件，直接返回原URL
      return fileUrl;
    }
    try {
      const result = await apiPost<IChatFileBatchSignResult>('/api/files/chat/sign-urls', {
        objectKeys: [objectKey],
      });
      if (result.items && result.items.length > 0) {
        return result.items[0].signedUrl;
      }
      return fileUrl;
    } catch (error) {
      console.error('获取签名URL失败:', error);
      return fileUrl;
    }
  }, [extractObjectKey]);

  // 加载文件
  useEffect(() => {
    if (!open || !file) {
      setSignedUrl('');
      setDocHtml('');
      setPdfNumPages(0);
      setPdfPageNumber(1);
      setError('');
      return;
    }

    setLoading(true);
    setError('');

    const loadFile = async () => {
      try {
        // 重新获取签名URL
        const freshUrl = await fetchSignedUrl(file.url);
        setSignedUrl(freshUrl);

        // 加载Word文档 - 使用更宽松的CORS模式
        if (file.type === 'doc') {
          try {
            const response = await fetch(freshUrl, {
              method: 'GET',
              mode: 'cors',
              credentials: 'omit',
            });
            if (!response.ok) {
              throw new Error(`HTTP ${response.status}`);
            }
            const arrayBuffer = await response.arrayBuffer();
            const result = await mammoth.convertToHtml({ arrayBuffer });
            setDocHtml(result.value);
          } catch (err) {
            console.error('Word文档加载失败:', err);
            setDocHtml('');
            // 不设置错误状态，允许显示下载选项
          }
        }

        setLoading(false);
      } catch (err) {
        setError('文件加载失败');
        setLoading(false);
      }
    };

    loadFile();
  }, [open, file, fetchSignedUrl]);

  const handleDownload = useCallback(() => {
    if (!file) return;
    const url = signedUrl || file.url;
    const link = document.createElement('a');
    link.href = url;
    link.download = file.name;
    link.target = '_blank';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    messageApi.success('开始下载');
  }, [file, signedUrl, messageApi]);

  const onDocumentLoadSuccess = useCallback(({ numPages }: { numPages: number }) => {
    setPdfNumPages(numPages);
    setLoading(false);
  }, []);

  const onDocumentLoadError = useCallback((error: Error) => {
    console.error('PDF加载失败:', error);
    setError('PDF加载失败，请尝试下载后查看');
    setLoading(false);
  }, []);

  const renderPreviewContent = () => {
    if (!file || !signedUrl) return null;

    switch (file.type) {
      case 'image':
        return (
          <div className="file-preview-image-container">
            <img
              src={signedUrl}
              alt={file.name}
              className="file-preview-image"
              style={{ maxWidth: '100%', maxHeight: '65vh', objectFit: 'contain' }}
              onLoad={() => setLoading(false)}
              onError={() => {
                setError('图片加载失败');
                setLoading(false);
              }}
            />
          </div>
        );

      case 'pdf':
        return (
          <div className="file-preview-pdf-container">
            <Document
              file={signedUrl}
              onLoadSuccess={onDocumentLoadSuccess}
              onLoadError={onDocumentLoadError}
              loading={
                <div className="file-preview-loading">
                  <Spin size="large" tip="加载PDF中..." />
                </div>
              }
            >
              <Page
                pageNumber={pdfPageNumber}
                width={Math.min(800, window.innerWidth - 100)}
                renderTextLayer
                renderAnnotationLayer
              />
            </Document>
            {pdfNumPages > 1 && (
              <div className="file-preview-pdf-pagination">
                <Button
                  size="small"
                  disabled={pdfPageNumber <= 1}
                  onClick={() => setPdfPageNumber((p) => Math.max(1, p - 1))}
                >
                  上一页
                </Button>
                <span className="file-preview-page-info">
                  第 {pdfPageNumber} / {pdfNumPages} 页
                </span>
                <Button
                  size="small"
                  disabled={pdfPageNumber >= pdfNumPages}
                  onClick={() => setPdfPageNumber((p) => Math.min(pdfNumPages, p + 1))}
                >
                  下一页
                </Button>
              </div>
            )}
          </div>
        );

      case 'doc':
        if (docHtml) {
          return (
            <div className="file-preview-doc-container">
              <div
                className="file-preview-doc-content"
                dangerouslySetInnerHTML={{ __html: docHtml }}
              />
            </div>
          );
        }
        // 如果转换失败，显示下载提示
        return (
          <div className="file-preview-unsupported">
            <Empty
              image={Empty.PRESENTED_IMAGE_SIMPLE}
              description={
                <div className="file-preview-unsupported-content">
                  <div className="file-preview-icon-large"><FileWordOutlined /></div>
                  <Typography.Text type="secondary" className="file-preview-name">
                    {file.name}
                  </Typography.Text>
                  <Typography.Text type="secondary">
                    Word文档在线预览需要转换为HTML格式，建议下载后查看以获得最佳体验
                  </Typography.Text>
                  <Button
                    type="primary"
                    icon={<DownloadOutlined />}
                    onClick={handleDownload}
                    className="file-preview-download-btn"
                  >
                    下载文档
                  </Button>
                </div>
              }
            />
          </div>
        );

      case 'txt':
        return (
          <div className="file-preview-text-container">
            <iframe
              src={signedUrl}
              className="file-preview-iframe"
              title={file.name}
              sandbox="allow-same-origin"
              onLoad={() => setLoading(false)}
              onError={() => {
                setError('文本文件加载失败');
                setLoading(false);
              }}
            />
          </div>
        );

      case 'unknown':
      default:
        return (
          <div className="file-preview-unsupported">
            <Empty
              image={Empty.PRESENTED_IMAGE_SIMPLE}
              description={
                <div className="file-preview-unsupported-content">
                  <div className="file-preview-icon-large">{getFileIcon(file.type)}</div>
                  <Typography.Text type="secondary" className="file-preview-name">
                    {file.name}
                  </Typography.Text>
                  <Typography.Text type="secondary">
                    该文件类型暂不支持在线预览，请下载后查看
                  </Typography.Text>
                  <Button
                    type="primary"
                    icon={<DownloadOutlined />}
                    onClick={handleDownload}
                    className="file-preview-download-btn"
                  >
                    下载文件
                  </Button>
                </div>
              }
            />
          </div>
        );
    }
  };

  return (
    <>
      {contextHolder}
      <Modal
        open={open}
        onCancel={onClose}
        footer={null}
        width="min(90vw, 900px)"
        centered
        className="file-preview-modal"
        title={
          <div className="file-preview-header">
            <span className="file-preview-title-icon">{file ? getFileIcon(file.type) : <FileOutlined />}</span>
            <span className="file-preview-title-text" title={file?.name}>
              {file?.name || '文件预览'}
            </span>
          </div>
        }
      >
        <div className="file-preview-body">
          {loading && (
            <div className="file-preview-loading-overlay">
              <Spin size="large" tip="加载中..." />
            </div>
          )}
          {error ? (
            <div className="file-preview-error">
              <Empty
                image={Empty.PRESENTED_IMAGE_SIMPLE}
                description={
                  <div>
                    <Typography.Text type="danger">{error}</Typography.Text>
                    <br />
                    <Button
                      type="primary"
                      icon={<DownloadOutlined />}
                      onClick={handleDownload}
                      style={{ marginTop: 16 }}
                    >
                      下载文件
                    </Button>
                  </div>
                }
              />
            </div>
          ) : (
            renderPreviewContent()
          )}
        </div>
        {file && (file.type === 'image' || file.type === 'pdf' || file.type === 'txt' || file.type === 'doc') && (
          <div className="file-preview-footer">
            <Button icon={<DownloadOutlined />} onClick={handleDownload}>
              下载
            </Button>
          </div>
        )}
      </Modal>
    </>
  );
};

export default FilePreviewModal;
