// 诗词方言 - 头部导航组件

import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Layout, Menu, Button, Input, Avatar, Dropdown, Modal, Form, App, Segmented, Typography, Space } from 'antd';
import {
  MenuOutlined,
  SearchOutlined,
  UserOutlined,
  LogoutOutlined,
  SettingOutlined,
  HeartOutlined,
  BookOutlined,
  LoginOutlined,
  EnvironmentOutlined,
  LockOutlined,
  SoundOutlined,
  EyeOutlined,
} from '@ant-design/icons';
import { useUserStore } from '@/store';
import type { MenuProps } from 'antd';

const { Header } = Layout;
const { Text } = Typography;

const HeaderComponent: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, user, logout, login } = useUserStore();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [loginForm] = Form.useForm();
  const { message } = App.useApp();

  const menuItems: MenuProps['items'] = [
    {
      key: '/',
      label: <Link to="/">首页</Link>,
    },
    {
      key: '/poems',
      label: <Link to="/poems">诗词典藏</Link>,
    },
    {
      key: '/poetry-map',
      label: <Link to="/poetry-map">诗词地图</Link>,
    },
    {
      key: '/research',
      label: <Link to="/research">数据分析</Link>,
    },
    // 权限管控入口（始终显示，点击时检查权限）
    {
      key: '/admin',
      label: <Link to="/admin">权限管控</Link>,
    },
    {
      key: '/about',
      label: <Link to="/about">关于我们</Link>,
    },
    {
      key: '/spring-festival',
      label: (
        <Link to="/spring-festival" style={{ color: '#FF6B6B', fontWeight: 600 }}>
          🧧 春节活动
        </Link>
      ),
    },
  ];

  const userMenuItems: MenuProps['items'] = [
    {
      key: 'profile',
      icon: <UserOutlined />,
      label: <Link to="/profile">个人中心</Link>,
    },
    {
      key: 'favorites',
      icon: <HeartOutlined />,
      label: <Link to="/favorites">我的收藏</Link>,
    },
    {
      key: 'cards',
      icon: <BookOutlined />,
      label: <Link to="/my-cards">我的卡片</Link>,
    },
    {
      type: 'divider',
    },
    {
      key: 'settings',
      icon: <SettingOutlined />,
      label: '设置',
    },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: '退出登录',
      onClick: async () => {
        await logout();
        message.success('已退出登录');
        navigate('/');
      },
    },
  ];

  const handleLogin = async (values: { email: string; password: string }) => {
    try {
      await login(values.email, values.password);
      message.success('登录成功');
      setIsLoginModalOpen(false);
      loginForm.resetFields();
    } catch (error) {
      message.error('登录失败，请检查邮箱和密码');
    }
  };

  const handleSearch = (value: string) => {
    if (value.trim()) {
      navigate(`/poems?keyword=${encodeURIComponent(value)}`);
    }
  };

  return (
    <Header
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 1000,
        background: 'rgba(245, 240, 230, 0.95)',
        backdropFilter: 'blur(10px)',
        boxShadow: '0 2px 8px rgba(139, 0, 0, 0.1)',
        padding: '0 24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}
    >
      {/* Logo */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 28, color: '#8B0000' }}>诗</span>
          <span
            style={{
              fontSize: 20,
              fontWeight: 600,
              color: '#1A1A1A',
              fontFamily: 'var(--font-title)',
            }}
          >
            诗词方言
          </span>
        </Link>
      </div>

      {/* 桌面端导航 */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
        <Menu
          mode="horizontal"
          selectedKeys={[location.pathname]}
          items={menuItems}
          style={{
            background: 'transparent',
            borderBottom: 'none',
            minWidth: 400,
            justifyContent: 'center',
          }}
          className="desktop-menu"
        />

        {/* 搜索框 */}
        <Input
          placeholder="搜索诗名、作者、诗句..."
          prefix={<SearchOutlined style={{ color: '#8B0000' }} />}
          style={{ width: 220, borderRadius: 20 }}
          onPressEnter={(e) => handleSearch((e.target as HTMLInputElement).value)}
        />

        {/* 用户区域 */}
        {isAuthenticated && user ? (
          <Dropdown menu={{ items: userMenuItems }} placement="bottomRight" trigger={['click']}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
              <Avatar
                src={user.avatarUrl}
                icon={<UserOutlined />}
                size="small"
                style={{ backgroundColor: '#8B0000' }}
              />
              <span style={{ maxWidth: 100, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {user.nickname || user.username}
              </span>
            </div>
          </Dropdown>
        ) : (
          <Button
            type="primary"
            icon={<LoginOutlined />}
            onClick={() => navigate('/profile')}
            style={{ background: '#8B0000', borderColor: '#8B0000' }}
          >
            登录 / 注册
          </Button>
        )}
      </div>

      {/* 移动端菜单按钮 */}
      <Button
        className="mobile-menu-btn"
        icon={<MenuOutlined />}
        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        style={{ display: 'none', border: 'none', fontSize: 20 }}
      />

      {/* 登录弹窗 */}
      <Modal
        title="登录 / 注册"
        open={isLoginModalOpen}
        onCancel={() => setIsLoginModalOpen(false)}
        footer={null}
        destroyOnHidden
      >
        <Form form={loginForm} layout="vertical" onFinish={handleLogin}>
          <Form.Item
            name="email"
            label="邮箱"
            rules={[
              { required: true, message: '请输入邮箱' },
              { type: 'email', message: '请输入有效的邮箱地址' },
            ]}
          >
            <Input placeholder="请输入邮箱" />
          </Form.Item>
          <Form.Item
            name="password"
            label="密码"
            rules={[{ required: true, message: '请输入密码' }]}
          >
            <Input.Password placeholder="请输入密码" />
          </Form.Item>
          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              block
              style={{ background: '#8B0000', borderColor: '#8B0000' }}
            >
              登录
            </Button>
          </Form.Item>
        </Form>
        <div style={{ textAlign: 'center' }}>
          <span style={{ color: '#999' }}>还没有账号？</span>
          <a href="/profile" style={{ color: '#8B0000' }}>
            立即注册
          </a>
        </div>
      </Modal>

      <style>{`
        @media (max-width: 768px) {
          .desktop-menu {
            display: none !important;
          }
          .mobile-menu-btn {
            display: block !important;
          }
        }
      `}</style>
    </Header>
  );
};

export default HeaderComponent;
