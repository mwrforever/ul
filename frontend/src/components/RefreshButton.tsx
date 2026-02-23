import { ReloadOutlined } from '@ant-design/icons';
import { Button } from 'antd';
import { useRef, useState } from 'react';

interface IRefreshButtonProps {
  onRefresh: () => Promise<unknown> | unknown;
  text?: string;
}

const RefreshButton = ({ onRefresh, text = '刷新' }: IRefreshButtonProps) => {
  const [loading, setLoading] = useState(false);
  const lastClickAtRef = useRef(0);

  const handleClick = async (): Promise<void> => {
    const now = Date.now();
    if (now - lastClickAtRef.current < 1000) {
      return;
    }
    lastClickAtRef.current = now;
    setLoading(true);
    try {
      await Promise.resolve(onRefresh());
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button icon={<ReloadOutlined />} loading={loading} onClick={() => void handleClick()}>
      {text}
    </Button>
  );
};

export default RefreshButton;
