import React from 'react';
import ReactDOM from 'react-dom/client';
import zhCN from 'antd/locale/zh_CN';
import { Provider } from 'react-redux';
import { ConfigProvider, theme } from 'antd';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import App from './App';
import { store } from './store';
import './styles/global.css';

const queryClient = new QueryClient();

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <Provider store={store}>
      <ConfigProvider
        locale={zhCN}
        theme={{
          algorithm: theme.defaultAlgorithm,
          token: {
            colorPrimary: '#0b8f7a',
            borderRadius: 14,
            fontFamily: '"Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif',
            colorBgLayout: '#f4f6f3',
          },
          components: {
            Layout: {
              headerBg: '#f4f6f3',
              siderBg: '#10231f',
            },
            Menu: {
              darkItemBg: '#10231f',
              darkItemSelectedBg: '#164d43',
              darkItemHoverBg: '#143f37',
              darkItemSelectedColor: '#daf7ee',
            },
            Card: {
              borderRadiusLG: 18,
            },
            Button: {
              borderRadius: 10,
            },
          },
        }}
      >
        <QueryClientProvider client={queryClient}>
          <App />
        </QueryClientProvider>
      </ConfigProvider>
    </Provider>
  </React.StrictMode>,
);
