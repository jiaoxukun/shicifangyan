// 诗词方言 - 布局组件

import React from 'react';
import { Layout as AntLayout } from 'antd';
import HeaderComponent from './Header';
import FooterComponent from './Footer';

const { Content } = AntLayout;

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <AntLayout
      style={{
        minHeight: '100vh',
        background: 'var(--color-paper)',
      }}
    >
      <HeaderComponent />
      <Content
        style={{
          marginTop: 64,
          minHeight: 'calc(100vh - 64px)',
        }}
      >
        {children}
      </Content>
      <FooterComponent />
    </AntLayout>
  );
};

export default Layout;
