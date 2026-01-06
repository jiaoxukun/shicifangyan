// 诗词方言 - 关于页面

import React from 'react';
import {
  Card,
  Typography,
  Row,
  Col,
  Space,
  Tag,
  Divider,
  List,
} from 'antd';
import {
  TeamOutlined,
  GlobalOutlined,
  RocketOutlined,
  HeartOutlined,
  MailOutlined,
  GithubOutlined,
  SafetyOutlined,
  AudioOutlined,
  BookOutlined,
} from '@ant-design/icons';

const { Title, Text, Paragraph } = Typography;

// 功能特性
const features = [
  {
    icon: <AudioOutlined style={{ fontSize: 32, color: '#8B0000' }} />,
    title: '方言吟诵',
    description: '支持普通话、粤语、吴语、闽南语、四川话等10+种方言版本',
  },
  {
    icon: <BookOutlined style={{ fontSize: 32, color: '#8B0000' }} />,
    title: '诗词典藏',
    description: '收录千首唐诗，包含创作背景、诗文赏析等详细内容',
  },
  {
    icon: <RocketOutlined style={{ fontSize: 32, color: '#8B0000' }} />,
    title: 'AI生成',
    description: '利用阿里云百炼CosyVoice技术，生成自然流畅的方言语音',
  },
  {
    icon: <HeartOutlined style={{ fontSize: 32, color: '#8B0000' }} />,
    title: '互动分享',
    description: '生成个性化诗词卡片，分享到社交媒体与朋友交流',
  },
];

// 技术栈
const techStack = [
  { name: 'React 18', desc: '前端框架' },
  { name: 'TypeScript', desc: '类型安全' },
  { name: 'Ant Design', desc: 'UI组件库' },
  { name: 'Vite', desc: '构建工具' },
  { name: 'CosyVoice', desc: 'AI语音合成' },
  { name: 'FastAPI', desc: '后端框架' },
];

const AboutPage: React.FC = () => {
  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '24px 24px 60px' }}>
      {/* 页面标题 */}
      <div style={{ textAlign: 'center', marginBottom: 48 }}>
        <Title level={2} style={{ fontFamily: 'var(--font-title)', marginBottom: 16 }}>
          关于诗词方言
        </Title>
        <Paragraph type="secondary" style={{ fontSize: 16, maxWidth: 600, margin: '0 auto' }}>
          诗词方言是一个致力于连接千年诗韵与地方乡音的传统文化平台，
          让古典诗词在现代技术与方言传承中焕发新的生命力。
        </Paragraph>
      </div>

      {/* 功能特性 */}
      <Title level={3} style={{ textAlign: 'center', marginBottom: 32 }}>
        <RocketOutlined style={{ marginRight: 8 }} /> 核心功能
      </Title>
      <Row gutter={[24, 24]} style={{ marginBottom: 48 }}>
        {features.map((feature, index) => (
          <Col xs={24} sm={12} md={6} key={index}>
            <Card
              style={{
                borderRadius: 12,
                textAlign: 'center',
                height: '100%',
              }}
              styles={{ body: { padding: 24 } }}
            >
              <div style={{ marginBottom: 16 }}>{feature.icon}</div>
              <Title level={4} style={{ marginBottom: 8 }}>{feature.title}</Title>
              <Text type="secondary">{feature.description}</Text>
            </Card>
          </Col>
        ))}
      </Row>

      <Divider />

      {/* 支持的方言 */}
      <div style={{ marginBottom: 48 }}>
        <Title level={3} style={{ textAlign: 'center', marginBottom: 32 }}>
          <GlobalOutlined style={{ marginRight: 8 }} /> 支持的方言
        </Title>
        <div style={{ textAlign: 'center' }}>
          <Space size={16} wrap style={{ justifyContent: 'center' }}>
            <Tag color="#8B0000" style={{ padding: '8px 16px', fontSize: 14 }}>普通话</Tag>
            <Tag color="#C41E3A" style={{ padding: '8px 16px', fontSize: 14 }}>粤语</Tag>
            <Tag color="#D4A574" style={{ padding: '8px 16px', fontSize: 14 }}>吴语</Tag>
            <Tag color="#4A90D9" style={{ padding: '8px 16px', fontSize: 14 }}>闽南语</Tag>
            <Tag color="#E8B86D" style={{ padding: '8px 16px', fontSize: 14 }}>四川话</Tag>
            <Tag color="#6B8E23" style={{ padding: '8px 16px', fontSize: 14 }}>东北话</Tag>
            <Tag color="#9370DB" style={{ padding: '8px 16px', fontSize: 14 }}>陕西话</Tag>
            <Tag color="#20B2AA" style={{ padding: '8px 16px', fontSize: 14 }}>上海话</Tag>
          </Space>
        </div>
      </div>

      <Divider />

      {/* 技术栈 */}
      <div style={{ marginBottom: 48 }}>
        <Title level={3} style={{ textAlign: 'center', marginBottom: 32 }}>
          <SafetyOutlined style={{ marginRight: 8 }} /> 技术支持
        </Title>
        <Card style={{ borderRadius: 12 }}>
          <Row gutter={[24, 24]}>
            {techStack.map((tech, index) => (
              <Col xs={12} sm={8} md={4} key={index}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 24, marginBottom: 8 }}>⚙️</div>
                  <Text strong>{tech.name}</Text>
                  <div style={{ fontSize: 12, color: '#999' }}>{tech.desc}</div>
                </div>
              </Col>
            ))}
          </Row>
        </Card>
      </div>

      <Divider />

      {/* 联系我们 */}
      <Row gutter={[24, 24]}>
        <Col xs={24} md={12}>
          <Card title="联系我们" style={{ borderRadius: 12, height: '100%' }}>
            <List>
              <List.Item>
                <Space>
                  <MailOutlined style={{ color: '#8B0000' }} />
                  <Text>contact@shicitangshi.com</Text>
                </Space>
              </List.Item>
              <List.Item>
                <Space>
                  <GithubOutlined style={{ color: '#8B0000' }} />
                  <Text>GitHub: github.com/shicitangshi</Text>
                </Space>
              </List.Item>
              <List.Item>
                <Space>
                  <TeamOutlined style={{ color: '#8B0000' }} />
                  <Text>合作咨询: partnership@shicitangshi.com</Text>
                </Space>
              </List.Item>
            </List>
          </Card>
        </Col>
        <Col xs={24} md={12}>
          <Card title="项目历程" style={{ borderRadius: 12, height: '100%' }}>
            <List size="small">
              <List.Item>
                <Space direction="vertical" size={0}>
                  <Text strong>2024年12月</Text>
                  <Text type="secondary">诗词方言平台正式上线</Text>
                </Space>
              </List.Item>
              <List.Item>
                <Space direction="vertical" size={0}>
                  <Text strong>2024年10月</Text>
                  <Text type="secondary">完成AI语音合成功能</Text>
                </Space>
              </List.Item>
              <List.Item>
                <Space direction="vertical" size={0}>
                  <Text strong>2024年8月</Text>
                  <Text type="secondary">完成方言数据库建设</Text>
                </Space>
              </List.Item>
              <List.Item>
                <Space direction="vertical" size={0}>
                  <Text strong>2024年6月</Text>
                  <Text type="secondary">项目启动，开始开发</Text>
                </Space>
              </List.Item>
            </List>
          </Card>
        </Col>
      </Row>

      {/* 版权声明 */}
      <div style={{ textAlign: 'center', marginTop: 48, padding: '24px 0', borderTop: '1px solid #f0f0f0' }}>
        <Text type="secondary">
          © 2024 诗词方言 | 连接千年诗韵与地方乡音
        </Text>
        <div style={{ marginTop: 8 }}>
          <Text type="secondary" style={{ fontSize: 12 }}>
            技术支持: 阿里云百炼 CosyVoice | 数据来源: 中华诗词数据库
          </Text>
        </div>
      </div>
    </div>
  );
};

export default AboutPage;
