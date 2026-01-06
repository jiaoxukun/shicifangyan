// 诗词方言 - 首页

import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Row,
  Col,
  Card,
  Typography,
  Button,
  Space,
  Tag,
  Input,
  Spin,
  Divider,
  List,
  Segmented,
} from 'antd';
import {
  SearchOutlined,
  BookOutlined,
  AudioOutlined,
  HeartOutlined,
  RocketOutlined,
  ExperimentOutlined,
  RightOutlined,
  EyeOutlined,
  SoundOutlined,
  GiftOutlined,
  FireOutlined,
} from '@ant-design/icons';
import { useDialectStore, useHistoryStore } from '@/store';
import { type Poem } from '@/types';
import { getAvailablePoems, getPoemData } from '@/data/poems';

const { Title, Text } = Typography;
const { Search } = Input;

// 方言分组接口
interface DialectGroupData {
  code: string;
  name: string;
  color: string;
  region: string;
  dialects: Array<{
    code: string;
    name: string;
    sub_name?: string;
    province?: string;
    city?: string;
    color?: string;
  }>;
}

const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const { dialects, fetchDialects } = useDialectStore();
  const { addRecentPoem } = useHistoryStore();
  const [loading, setLoading] = useState(true);
  const [poems, setPoems] = useState<Poem[]>([]);
  const [topType, setTopType] = useState<'recitation' | 'click'>('recitation');
  const [dialectGroups, setDialectGroups] = useState<DialectGroupData[]>([]);

  useEffect(() => {
    // 从API加载方言列表
    fetchDialects();

    // 从API加载方言分组
    const fetchDialectGroups = async () => {
      try {
        const response = await fetch('/api/v1/dialect-groups');
        const data = await response.json();
        if (data.code === 0 && data.data) {
          setDialectGroups(data.data);
        }
      } catch (error) {
        console.error('获取方言分组失败:', error);
      }
    };
    fetchDialectGroups();

    // 从API加载诗作
    const fetchPoems = async () => {
      try {
        const response = await fetch('/api/v1/poems?size=100');
        const data = await response.json();
        if (data.code === 0 && data.data.list) {
          const poemList: Poem[] = data.data.list.map((p: any) => ({
            id: p.id,
            title: p.title,
            originalContent: p.content,
            simplifiedContent: p.content,
            contentWithPunctuation: p.content,
            authorId: 0,
            author: {
              id: 0,
              name: p.author,
              alias: '',
              dynasty: p.dynasty,
              birthYear: '',
              deathYear: '',
              birthplace: '',
              bio: '',
              styleIntroduction: '',
              representativeWorks: '',
              portraitUrl: '',
              poemCount: 0,
            },
            dynasty: p.dynasty,
            genre: p.genre,
            genreDetail: p.genre,
            background: '',
            appreciation: '',
            keywords: p.tags || [],
            writingLocation: p.location ? {
              province: p.location.province || '',
              city: p.location.city || '',
              specificLocation: p.location.detail || undefined
            } : null,
            difficultyLevel: 1,
            isFeatured: p.is_featured || false,
            viewCount: 0,
            likeCount: 0,
            createdAt: '',
            updatedAt: '',
          }));
          setPoems(poemList);
        }
      } catch (error) {
        console.error('获取诗作失败:', error);
        // 降级使用静态数据
        const availablePoems = getAvailablePoems();
        const poemList: Poem[] = availablePoems.map((title, index) => {
          const poemData = getPoemData(title);
          return {
            id: index + 1,
            title: poemData!.poem.title,
            originalContent: poemData!.poem.originalContent,
            simplifiedContent: poemData!.poem.simplifiedContent,
            contentWithPunctuation: poemData!.poem.contentWithPunctuation,
            authorId: poemData!.poem.authorId,
            author: poemData!.poem.author,
            dynasty: poemData!.poem.dynasty,
            genre: poemData!.poem.genre,
            genreDetail: poemData!.poem.genreDetail,
            background: poemData!.poem.background,
            appreciation: poemData!.poem.appreciation,
            keywords: poemData!.poem.keywords,
            writingLocation: poemData!.poem.writingLocation,
            difficultyLevel: poemData!.poem.difficultyLevel,
            isFeatured: poemData!.poem.isFeatured,
            viewCount: poemData!.poem.viewCount,
            likeCount: poemData!.poem.likeCount,
            createdAt: poemData!.poem.createdAt,
            updatedAt: poemData!.poem.updatedAt,
          };
        });
        setPoems(poemList);
      } finally {
        setLoading(false);
      }
    };
    fetchPoems();
  }, []);

  const handleSearch = (value: string) => {
    if (value.trim()) {
      navigate(`/poems?keyword=${encodeURIComponent(value)}`);
    }
  };

  const handlePoemClick = (poem: Poem) => {
    addRecentPoem(poem);
    // 使用诗歌标题作为路由参数
    navigate(`/poems/${encodeURIComponent(poem.title)}`);
  };

  const handleDialectSelect = (code: string) => {
    navigate(`/poems?dialect=${code}`);
  };

  return (
    <div className="home-page">
      {/* Hero 区域 - 左右分栏 */}
      <div
        style={{
          background: 'linear-gradient(135deg, #F5F0E6 0%, #E8E0D0 50%, #F5F0E6 100%)',
          padding: '60px 24px',
          minHeight: '70vh',
        }}
      >
        <Row gutter={[48, 48]} style={{ maxWidth: 1400, margin: '0 auto' }} align="middle">
          {/* 左侧：搜索区域 */}
          <Col xs={24} lg={17}>
            <div style={{ textAlign: 'center', padding: '20px 0' }}>
              <Title
                level={1}
                style={{
                  fontSize: 48,
                  fontFamily: 'var(--font-title)',
                  color: '#1A1A1A',
                  marginBottom: 16,
                }}
              >
                诗词方言
              </Title>
              <Text
                style={{
                  fontSize: 20,
                  color: '#666',
                  display: 'block',
                  marginBottom: 40,
                }}
              >
                连接千年诗韵与地方乡音
              </Text>

              {/* 搜索框 */}
              <Search
                placeholder="搜索诗名、作者、诗句..."
                allowClear
                enterButton={
                  <Button
                    type="primary"
                    icon={<SearchOutlined />}
                    size="large"
                    style={{ background: '#8B0000', borderColor: '#8B0000' }}
                  >
                    搜索
                  </Button>
                }
                size="large"
                onSearch={handleSearch}
                style={{ maxWidth: 500, margin: '0 auto' }}
              />

              {/* 快捷方言选择 */}
              <div style={{ marginTop: 40 }}>
                <Text style={{ color: '#999', marginBottom: 16, display: 'block' }}>
                  快捷选择方言
                </Text>
                <Space size={8} wrap style={{ justifyContent: 'center' }}>
                  {dialectGroups.map((group) => (
                    <Tag
                      key={group.code}
                      color={group.color}
                      style={{
                        padding: '4px 12px',
                        fontSize: 13,
                        cursor: 'pointer',
                        borderRadius: 16,
                      }}
                      onClick={() => {
                        // 点击方言大类时，导航到诗库页面
                        navigate(`/poems?dialect_group=${group.code}`);
                      }}
                    >
                      {group.name}
                    </Tag>
                  ))}
                </Space>
              </div>
            </div>
          </Col>

          {/* 右侧：TOP10 热点诗词排名 */}
          <Col xs={24} lg={7}>
            <div style={{ background: 'rgba(255,255,255,0.6)', borderRadius: 12, padding: 24 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                <Title level={2} style={{ fontFamily: 'var(--font-title)', margin: 0, fontSize: 24 }}>
                  热点诗词
                </Title>
                <Segmented
                  options={[
                    { label: '朗诵', value: 'recitation' },
                    { label: '点击', value: 'click' },
                  ]}
                  value={topType}
                  onChange={(val) => setTopType(val as 'recitation' | 'click')}
                  size="small"
                />
              </div>

              {loading ? (
                <div style={{ textAlign: 'center', padding: 40 }}>
                  <Spin size="large" />
                </div>
              ) : (
                <List
                  itemLayout="horizontal"
                  dataSource={[...poems].sort((a, b) => {
                    if (topType === 'recitation') {
                      return ((b as any).recitationCount || 0) - ((a as any).recitationCount || 0);
                    } else {
                      return b.viewCount - a.viewCount;
                    }
                  }).slice(0, 10)}
                  renderItem={(poem, index) => (
                    <List.Item
                      onClick={() => handlePoemClick(poem)}
                      style={{
                        cursor: 'pointer',
                        padding: '10px 12px',
                        background: '#fff',
                        borderRadius: 8,
                        marginBottom: 6,
                        boxShadow: '0 1px 4px rgba(0,0,0,0.05)',
                        transition: 'all 0.3s',
                      }}
                    >
                      <List.Item.Meta
                        avatar={
                          <div
                            style={{
                              width: 28,
                              height: 28,
                              borderRadius: '50%',
                              background: index < 3 ? '#8B0000' : '#f0f0f0',
                              color: index < 3 ? '#fff' : '#666',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: 14,
                              fontWeight: 'bold',
                              fontFamily: 'var(--font-title)',
                              flexShrink: 0,
                            }}
                          >
                            {index + 1}
                          </div>
                        }
                        title={
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'nowrap' }}>
                            <span style={{ fontFamily: 'var(--font-title)', fontSize: 14, fontWeight: 500, whiteSpace: 'nowrap' }}>
                              {poem.title}
                            </span>
                            <span style={{ color: '#8B0000', fontSize: 12, whiteSpace: 'nowrap' }}>{poem.dynasty}</span>
                            <span style={{ color: '#999', fontSize: 12, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              {poem.author?.name || '未知作者'}
                            </span>
                          </div>
                        }
                      />
                      <div style={{ color: '#8B0000', flexShrink: 0, marginLeft: 8 }}>
                        <RightOutlined />
                      </div>
                    </List.Item>
                  )}
                />
              )}
            </div>
          </Col>
        </Row>
      </div>

      {/* 互动体验 */}
      <section
        style={{
          background: 'linear-gradient(135deg, #8B0000 0%, #C41E3A 100%)',
          padding: '24px 24px',
          marginBottom: 0,
        }}
      >
        <div style={{ maxWidth: 1200, margin: '0 auto', textAlign: 'center' }}>
          <Title level={3} style={{ color: '#fff', fontFamily: 'var(--font-title)', marginBottom: 24 }}>
            互动体验
          </Title>
          <Row gutter={[16, 16]} justify="center">
            <Col xs={24} sm={8}>
              <Link to="/my-cards">
                <Card
                  hoverable
                  style={{
                    background: 'rgba(255,255,255,0.1)',
                    border: '1px solid rgba(255,255,255,0.2)',
                    backdropFilter: 'blur(10px)',
                    textAlign: 'center',
                    padding: '16px 12px',
                  }}
                >
                  <div style={{ marginBottom: 8 }}>
                    <RocketOutlined style={{ fontSize: 28, color: '#fff' }} />
                  </div>
                  <Title level={5} style={{ color: '#fff', marginBottom: 4 }}>
                    我的乡音诗
                  </Title>
                  <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 12 }}>
                    生成专属方言诗词卡片
                  </Text>
                </Card>
              </Link>
            </Col>
            <Col xs={24} sm={8}>
              <Link to="/poems">
                <Card
                  hoverable
                  style={{
                    background: 'rgba(255,255,255,0.1)',
                    border: '1px solid rgba(255,255,255,0.2)',
                    backdropFilter: 'blur(10px)',
                    textAlign: 'center',
                    padding: '16px 12px',
                  }}
                >
                  <div style={{ marginBottom: 8 }}>
                    <AudioOutlined style={{ fontSize: 28, color: '#fff' }} />
                  </div>
                  <Title level={5} style={{ color: '#fff', marginBottom: 4 }}>
                    吟诵挑战
                  </Title>
                  <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 12 }}>
                    用家乡话朗读唐诗
                  </Text>
                </Card>
              </Link>
            </Col>
            <Col xs={24} sm={12} md={6}>
              <Link to="/spring-festival">
                <Card
                  hoverable
                  style={{
                    background: 'linear-gradient(135deg, rgba(207, 19, 34, 0.9) 0%, rgba(230, 57, 70, 0.9) 100%)',
                    border: '1px solid rgba(255,215,0,0.3)',
                    backdropFilter: 'blur(10px)',
                    textAlign: 'center',
                    padding: '16px 12px',
                  }}
                >
                  <div style={{ marginBottom: 8 }}>
                    <GiftOutlined style={{ fontSize: 28, color: '#fff' }} />
                    <FireOutlined style={{ fontSize: 28, color: '#ffd700', marginLeft: 4 }} />
                  </div>
                  <Title level={5} style={{ color: '#fff', marginBottom: 4 }}>
                    春节活动
                  </Title>
                  <Text style={{ color: 'rgba(255,255,255,0.9)', fontSize: 12 }}>
                    方言朗诵，新春祝福
                  </Text>
                </Card>
              </Link>
            </Col>
            <Col xs={24} sm={8}>
              <Link to="/research">
                <Card
                  hoverable
                  style={{
                    background: 'rgba(255,255,255,0.1)',
                    border: '1px solid rgba(255,255,255,0.2)',
                    backdropFilter: 'blur(10px)',
                    textAlign: 'center',
                    padding: '16px 12px',
                  }}
                >
                  <div style={{ marginBottom: 8 }}>
                    <ExperimentOutlined style={{ fontSize: 28, color: '#fff' }} />
                  </div>
                  <Title level={5} style={{ color: '#fff', marginBottom: 4 }}>
                    研究工具
                  </Title>
                  <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 12 }}>
                    数据导出与词汇分析
                  </Text>
                </Card>
              </Link>
            </Col>
          </Row>
        </div>
      </section>

      <style>{`
        .poem-card {
          transition: all 0.3s ease;
        }
        .poem-card:hover {
          transform: translateY(-8px);
          box-shadow: 0 12px 32px rgba(139, 0, 0, 0.15);
        }
      `}</style>
    </div>
  );
};

export default HomePage;
