import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { ConfigProvider, App as AntApp } from 'antd';
import App from './App';
import './index.css';

const theme = {
  token: {
    colorPrimary: '#8B0000',
    colorPrimaryLight: '#C41E3A',
    colorPrimaryDark: '#5C0000',
    colorBgContainer: '#F5F0E6',
    colorLink: '#C41E3A',
    borderRadius: 6,
    fontFamily: '"Source Han Sans SC", "Microsoft YaHei", sans-serif',
  },
  components: {
    Layout: {
      headerBg: '#F5F0E6',
      bodyBg: '#F5F0E6',
    },
    Button: {
      primaryShadow: '0 2px 8px rgba(139, 0, 0, 0.3)',
    },
  },
};

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ConfigProvider theme={theme}>
      <AntApp>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </AntApp>
    </ConfigProvider>
  </React.StrictMode>
);
