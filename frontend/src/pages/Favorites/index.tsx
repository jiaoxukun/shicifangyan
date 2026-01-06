// 诗词方言 - 收藏页面

import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Card,
  Typography,
  Button,
  Empty,
  Space,
  Tag,
  List,
  App,
} from 'antd';
import {
  HeartOutlined,
  BookOutlined,
  AudioOutlined,
  DeleteOutlined,
  RightOutlined,
} from '@ant-design/icons';
import { useFavoriteStore } from '@/store';
import { type Poem } from '@/types';
import { getAvailablePoems, getPoemData } from '@/data/poems';

const { Title, Text } = Typography;

const FavoritesPage: React.FC = () => {
  const navigate = useNavigate();
  const { message } = App.useApp();
  const { favoriteIds, removeFavorite } = useFavoriteStore();
  const [favoritePoems, setFavoritePoems] = useState<Poem[]>([]);

  useEffect(() => {
    // 加载收藏的诗歌
    const availablePoems = getAvailablePoems();
    const poems: Poem[] = [];

    favoriteIds.forEach((id) => {
      const title = availablePoems[id - 1];
      if (title) {
        const poemData = getPoemData(title);
        if (poemData) {
          poems.push({
            id: id,
            title: poemData.poem.title,
            originalContent: poemData.poem.originalContent,
            simplifiedContent: poemData.poem.simplifiedContent,
            contentWithPunctuation: poemData.poem.contentWithPunctuation,
            authorId: poemData.poem.authorId,
            author: poemData.poem.author,
            dynasty: poemData.poem.dynasty,
            genre: poemData.poem.genre,
            genreDetail: poemData.poem.genreDetail,
            background: poemData.poem.background,
            appreciation: poemData.poem.appreciation,
            keywords: poemData.poem.keywords,
            writingLocation: poemData.poem.writingLocation,
            difficultyLevel: poemData.poem.difficultyLevel,
            isFeatured: poemData.poem.isFeatured,
            viewCount: poemData.poem.viewCount,
            likeCount: poemData.poem.likeCount,
            createdAt: poemData.poem.createdAt,
            updatedAt: poemData.poem.updatedAt,
          });
        }
      }
    });

    setFavoritePoems(poems);
  }, [favoriteIds]);

  const handleRemoveFavorite = (poemId: number, e: React.MouseEvent) => {
    e.stopPropagation();
    removeFavorite(poemId);
    message.success('已取消收藏');
  };

  const handlePoemClick = (poem: Poem) => {
    navigate(`/poems/${poem.id}`);
  };

  if (favoritePoems.length === 0) {
    return (
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '60px 24px' }}>
        <Title level={2} style={{ fontFamily: 'var(--font-title)', marginBottom: 32 }}>
          <HeartOutlined style={{ color: '#ff4d4f' }} /> 我的收藏
        </Title>
        <Empty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description={
            <div>
              <Text style={{ color: '#999', display: 'block', marginBottom: 16 }}>
                暂无收藏的诗作
              </Text>
              <Button
                type="primary"
                icon={<BookOutlined />}
                onClick={() => navigate('/poems')}
                style={{ background: '#8B0000', borderColor: '#8B0000' }}
              >
                去诗库浏览
              </Button>
            </div>
          }
        />
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '24px 24px 60px' }}>
      {/* 页面标题 */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }}>
        <Title level={2} style={{ fontFamily: 'var(--font-title)', margin: 0 }}>
          <HeartOutlined style={{ color: '#ff4d4f' }} /> 我的收藏
        </Title>
        <Text type="secondary">共 {favoritePoems.length} 首诗歌</Text>
      </div>

      {/* 收藏列表 */}
      <List
        grid={{ gutter: 24, xs: 1, sm: 2, md: 3, lg: 3, xl: 3, xxl: 4 }}
        dataSource={favoritePoems}
        renderItem={(poem) => (
          <List.Item>
            <Card
              hoverable
              onClick={() => handlePoemClick(poem)}
              style={{ borderRadius: 12 }}
              cover={
                <div
                  style={{
                    height: 120,
                    background: 'linear-gradient(135deg, #F5F0E6 0%, #E8E0D0 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    position: 'relative',
                  }}
                >
                  <BookOutlined style={{ fontSize: 36, color: '#8B0000', opacity: 0.4 }} />
                  <Button
                    type="text"
                    danger
                    icon={<DeleteOutlined />}
                    onClick={(e) => handleRemoveFavorite(poem.id, e)}
                    style={{
                      position: 'absolute',
                      top: 8,
                      right: 8,
                    }}
                  />
                  <Tag
                    color="#8B0000"
                    style={{
                      position: 'absolute',
                      top: 8,
                      left: 8,
                    }}
                  >
                    精选
                  </Tag>
                </div>
              }
            >
              <Card.Meta
                title={
                  <Space direction="vertical" size={0}>
                    <span style={{ fontFamily: 'var(--font-title)', fontSize: 16 }}>
                      {poem.title}
                    </span>
                    <Text type="secondary" style={{ fontSize: 12 }}>
                      {poem.author?.name} · {poem.dynasty}
                    </Text>
                  </Space>
                }
                description={
                  <Space direction="vertical" size={4}>
                    <Text
                      style={{
                        fontFamily: 'var(--font-title)',
                        fontSize: 14,
                        lineHeight: 1.8,
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                      }}
                    >
                      {poem.simplifiedContent}
                    </Text>
                    <Space size={12}>
                      <Text type="secondary" style={{ fontSize: 12 }}>
                        <BookOutlined /> {poem.viewCount}
                      </Text>
                      <Text type="secondary" style={{ fontSize: 12 }}>
                        <HeartOutlined /> {poem.likeCount}
                      </Text>
                      <Text type="secondary" style={{ fontSize: 12 }}>
                        <AudioOutlined /> 6种方言
                      </Text>
                    </Space>
                  </Space>
                }
              />
            </Card>
          </List.Item>
        )}
      />

      {/* 推荐更多 */}
      {favoritePoems.length > 0 && (
        <div style={{ marginTop: 48, textAlign: 'center' }}>
          <Button
            type="link"
            size="large"
            onClick={() => navigate('/poems')}
            icon={<RightOutlined />}
            style={{ color: '#8B0000' }}
          >
            浏览更多诗作
          </Button>
        </div>
      )}
    </div>
  );
};

export default FavoritesPage;
