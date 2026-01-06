// 诗词方言 - 底部组件

import React from 'react';
import { Layout, Row, Col, Typography, Space, Divider } from 'antd';
import {
  GithubOutlined,
  MailOutlined,
  WechatOutlined,
  BookOutlined,
} from '@ant-design/icons';
import { Link } from 'react-router-dom';

const { Footer } = Layout;
const { Title, Text, Link: AntLink } = Typography;

const FooterComponent: React.FC = () => {
  const currentYear = new Date().getFullYear();

  return (
    <Footer
      style={{
        background: 'linear-gradient(180deg, #1A1A1A 0%, #0D0D0D 100%)',
        color: '#F5F0E6',
        padding: '60px 24px 30px',
        marginTop: 0,
      }}
    >
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        <Row gutter={[48, 32]}>
          {/* 关于我们 */}
          <Col xs={24} sm={12} md={6}>
            <Title level={4} style={{ color: '#F5F0E6', marginBottom: 16 }}>
              关于我们
            </Title>
            <Space direction="vertical" size={8}>
              <Text style={{ color: '#999' }}>
                诗词方言致力于连接千年诗韵与地方乡音，让传统文化焕发新的生命力。
              </Text>
              <Link to="/about" style={{ color: '#C41E3A' }}>
                了解更多
              </Link>
            </Space>
          </Col>

          {/* 快速链接 */}
          <Col xs={24} sm={12} md={6}>
            <Title level={4} style={{ color: '#F5F0E6', marginBottom: 16 }}>
              快速链接
            </Title>
            <Space direction="vertical" size={8}>
              <Link to="/poems" style={{ color: '#999' }}>
                诗词典藏
              </Link>
              <Link to="/poetry-map" style={{ color: '#999' }}>
                诗词地图
              </Link>
              <Link to="/research" style={{ color: '#999' }}>
                数据分析
              </Link>
              <Link to="/about" style={{ color: '#999' }}>
                关于我们
              </Link>
            </Space>
          </Col>

          {/* 联系我们 */}
          <Col xs={24} sm={12} md={6}>
            <Title level={4} style={{ color: '#F5F0E6', marginBottom: 16 }}>
              联系我们
            </Title>
            <Space direction="vertical" size={12}>
              <Space>
                <GithubOutlined style={{ color: '#C41E3A' }} />
                <AntLink href="#" style={{ color: '#999' }}>
                  GitHub
                </AntLink>
              </Space>
              <Space>
                <MailOutlined style={{ color: '#C41E3A' }} />
                <Text style={{ color: '#999' }}>admin@poetry-app.com</Text>
              </Space>
              <Space>
                <WechatOutlined style={{ color: '#C41E3A' }} />
                <Text style={{ color: '#999' }}>方言诗词交流</Text>
              </Space>
            </Space>
          </Col>
        </Row>

        <Divider style={{ borderColor: '#333', margin: '40px 0 24px' }} />

        {/* 底部版权 */}
        <Row justify="space-between" align="middle" wrap={false}>
          <Col>
            <Space>
              <BookOutlined style={{ color: '#C41E3A', fontSize: 20 }} />
              <Text style={{ color: '#666' }}>
                © {currentYear} 诗词方言 | 连接千年诗韵与地方乡音
              </Text>
            </Space>
          </Col>
          <Col>
            <Space size={24}>
              <AntLink href="#" style={{ color: '#666', fontSize: 12 }}>
                隐私政策
              </AntLink>
              <AntLink href="#" style={{ color: '#666', fontSize: 12 }}>
                服务条款
              </AntLink>
              <AntLink href="#" style={{ color: '#666', fontSize: 12 }}>
                版权声明
              </AntLink>
            </Space>
          </Col>
        </Row>

        {/* 技术支持 */}
        <div style={{ textAlign: 'center', marginTop: 24 }}>
          <Text style={{ color: '#444', fontSize: 12 }}>
            技术支持：阿里云百炼 CosyVoice | 数据来源：中华诗词数据库
          </Text>
        </div>
      </div>
    </Footer>
  );
};

export default FooterComponent;
