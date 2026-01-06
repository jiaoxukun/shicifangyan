// 诗词方言 - 我的卡片页面

import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Card,
  Typography,
  Button,
  Row,
  Col,
  Empty,
  Space,
  Tag,
  Dropdown,
  Modal,
  QRCode,
  App,
  Spin,
} from 'antd';
import {
  DeleteOutlined,
  ShareAltOutlined,
  DownloadOutlined,
  MoreOutlined,
  HeartOutlined,
  RocketOutlined,
  SyncOutlined,
  EyeOutlined,
} from '@ant-design/icons';
import { useCardStore, useFavoriteStore, useUserStore } from '@/store';
import { type GeneratedCard } from '@/types';
import { getPoemData } from '@/data/poems';

const { Title, Text } = Typography;

const MyCardsPage: React.FC = () => {
  const { message } = App.useApp();
  const navigate = useNavigate();
  const { cards: localCards, deleteCard, addCard } = useCardStore();
  const { favoriteIds } = useFavoriteStore();
  const { isAuthenticated, token } = useUserStore();
  const [shareModalVisible, setShareModalVisible] = useState(false);
  const [selectedCard, setSelectedCard] = useState<GeneratedCard | null>(null);
  const [previewCard, setPreviewCard] = useState<GeneratedCard | null>(null);
  const [previewModalVisible, setPreviewModalVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [serverCards, setServerCards] = useState<GeneratedCard[]>([]);

  // 从服务器获取卡片
  const fetchServerCards = async () => {
    if (!isAuthenticated || !token) return;

    setLoading(true);
    try {
      const response = await fetch('/api/v1/cards/my?size=100', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      const data = await response.json();
      if (data.code === 0 && data.data) {
        // 转换服务器数据格式
        const cards: GeneratedCard[] = data.data.list.map((c: any) => ({
          id: c.id,
          userId: c.user_id || null,
          poemId: c.poem_id,
          poemTitle: c.poem_title || '',
          poemAuthor: c.poem_author || '',
          poemDynasty: c.poem_dynasty || '',
          poemGenre: c.poem_genre || '',
          dialectCode: c.dialect_code,
          style: c.style,
          templateData: c.template_data || {},
          imageUrl: c.image_url || '',
          audioUrl: c.audio_url || null,
          isAiAudio: c.is_ai_audio || false,
          shareCount: c.share_count || 0,
          createdAt: c.created_at || new Date().toISOString(),
        }));
        setServerCards(cards);
      }
    } catch (error) {
      console.error('获取服务器卡片失败:', error);
    } finally {
      setLoading(false);
    }
  };

  // 页面加载时获取服务器卡片
  useEffect(() => {
    fetchServerCards();
  }, [isAuthenticated, token]);

  // 合并本地和服务器卡片，去重
  const allCards = [...serverCards];
  const localCardIds = new Set(allCards.map(c => c.id));
  for (const card of localCards) {
    if (!localCardIds.has(card.id)) {
      allCards.push(card);
    }
  }

  // 排序：服务器卡片在前，按创建时间倒序
  allCards.sort((a, b) => {
    const dateA = new Date(a.createdAt || 0).getTime();
    const dateB = new Date(b.createdAt || 0).getTime();
    return dateB - dateA;
  });

  const handleShare = (card: GeneratedCard) => {
    setSelectedCard(card);
    setShareModalVisible(true);
  };

  const handlePreview = (card: GeneratedCard) => {
    setPreviewCard(card);
    setPreviewModalVisible(true);
  };

  const handleDelete = (cardId: number, isServerCard: boolean = false) => {
    Modal.confirm({
      title: '确认删除',
      content: '确定要删除这张卡片吗？此操作不可恢复。',
      okText: '确认',
      cancelText: '取消',
      onOk: async () => {
        // 如果是服务器卡片，先从服务器删除
        if (isServerCard && isAuthenticated && token) {
          try {
            const response = await fetch(`/api/v1/cards/${cardId}`, {
              method: 'DELETE',
              headers: {
                'Authorization': `Bearer ${token}`,
              },
            });
            const data = await response.json();
            if (data.code !== 0) {
              message.warning('服务器删除失败，但仍将删除本地记录');
            }
          } catch (error) {
            console.error('删除服务器卡片失败:', error);
          }
        }

        // 从本地删除
        deleteCard(cardId);
        // 从服务器卡片列表中移除
        setServerCards(prev => prev.filter(c => c.id !== cardId));
        message.success('卡片已删除');
      },
    });
  };

  const getMenuItems = (card: GeneratedCard, isServerCard: boolean = false) => ({
    items: [
      {
        key: 'preview',
        label: '查看海报',
        icon: <EyeOutlined />,
        onClick: () => handlePreview(card),
      },
      {
        key: 'share',
        label: '分享卡片',
        icon: <ShareAltOutlined />,
        onClick: () => handleShare(card),
      },
      {
        key: 'download',
        label: '下载保存',
        icon: <DownloadOutlined />,
        onClick: () => handleDownload(card),
      },
      {
        type: 'divider' as const,
      },
      {
        key: 'delete',
        label: '删除卡片',
        icon: <DeleteOutlined />,
        danger: true,
        onClick: () => handleDelete(card.id, isServerCard),
      },
    ],
  });

  const handleDownload = (card: GeneratedCard) => {
    if (card.imageUrl) {
      const link = document.createElement('a');
      link.href = card.imageUrl;
      link.download = `诗词卡片_${card.poemId}_${Date.now()}.png`;
      link.click();
    } else {
      message.warning('暂无图片可下载');
    }
  };

  if (allCards.length === 0) {
    return (
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '60px 24px' }}>
        <Title level={2} style={{ fontFamily: 'var(--font-title)', marginBottom: 32 }}>
          我的卡片
        </Title>
        <Empty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description={
            <div>
              <Text style={{ color: '#999', display: 'block', marginBottom: 16 }}>
                暂无生成的卡片
              </Text>
              <Link to="/workshop">
                <Button type="primary" icon={<RocketOutlined />} style={{ background: '#8B0000', borderColor: '#8B0000' }}>
                  去互动工坊生成卡片
                </Button>
              </Link>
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
          我的卡片
        </Title>
        <Space>
          <Button icon={<SyncOutlined spin={loading} />} onClick={fetchServerCards} loading={loading}>
            刷新
          </Button>
          <Text type="secondary">共 {allCards.length} 张卡片</Text>
        </Space>
      </div>

      {/* 卡片网格 */}
      <Row gutter={[24, 24]}>
        {allCards.map((card) => {
          // 判断是否服务器卡片
          const isServerCard = serverCards.some(c => c.id === card.id);
          // 从 API 或 poem 或 templateData 获取诗歌信息
          const poemData = card.poem ? getPoemData(card.poem.title) : null;
          const templateData = card.templateData as Record<string, any> || {};
          const isFavorite = favoriteIds.includes(card.poemId);
          // 优先使用API返回的诗词标题
          const poemTitle = card.poemTitle || templateData.poemTitle || card.poem?.title || '诗词卡片';
          const poemAuthor = card.poemAuthor || card.poem?.author?.name || templateData.poemAuthor || '未知作者';
          const poemDynasty = card.poemDynasty || templateData.poemDynasty || '';
          const blessingText = templateData.blessingText;
          const voiceName = templateData.voiceName;
          const dialectName = templateData.dialectName;
          const isSpringCard = !!templateData.poemContent; // 春节活动卡片
          // 判断是否有真实诗词ID（非春节活动模板卡片）
          const hasRealPoem = card.poemId && card.poemId > 0 && !isSpringCard;

          return (
            <Col xs={24} sm={12} md={8} lg={6} key={card.id}>
              <Card
                hoverable
                onClick={(e) => {
                  e.stopPropagation();
                  handlePreview(card);
                }}
                style={{ borderRadius: 12, overflow: 'hidden' }}
                styles={{ body: { padding: 12 } }}
                cover={
                  <div
                    style={{
                      height: 110,
                      background: isSpringCard
                        ? card.style === 'red'
                          ? 'linear-gradient(135deg, #fff1f0 0%, #ffccc7 100%)'
                          : card.style === 'gold'
                          ? 'linear-gradient(135deg, #fffbe6 0%, #ffe7ba 100%)'
                          : 'linear-gradient(135deg, #f6ffed 0%, #b7eb8f 100%)'
                        : 'linear-gradient(180deg, #f8f8f8 0%, #ffffff 100%)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      position: 'relative',
                      borderRadius: '12px 12px 0 0',
                    }}
                  >
                    {isSpringCard ? (
                      <>
                        <span style={{ fontSize: 32 }}>
                          {card.style === 'red' ? '🧧' : card.style === 'gold' ? '🐉' : '🌸'}
                        </span>
                        <Tag color="red" style={{ position: 'absolute', top: 8, left: 8, margin: 0 }}>
                          春节
                        </Tag>
                      </>
                    ) : (
                      <>
                        <span style={{ fontSize: 24, color: '#8B0000' }}>📇</span>
                        <Tag color="default" style={{ position: 'absolute', top: 8, left: 8, margin: 0 }}>
                          诗词
                        </Tag>
                      </>
                    )}
                    {card.imageUrl && (
                      <Tag color="green" style={{ position: 'absolute', top: 8, right: 8, margin: 0 }}>
                        有海报
                      </Tag>
                    )}
                  </div>
                }
              >
                <Card.Meta
                  title={
                    <Space direction="vertical" size={0}>
                      <Text
                        style={{
                          fontFamily: 'var(--font-title)',
                          fontSize: 16,
                          color: isSpringCard
                            ? card.style === 'red'
                              ? '#cf1322'
                              : card.style === 'gold'
                              ? '#ad6800'
                              : '#135200'
                            : '#8B0000',
                        }}
                      >
                        {poemTitle}
                      </Text>
                      <Text type="secondary" style={{ fontSize: 12 }}>
                        {poemDynasty ? `【${poemDynasty}】` : ''}{poemAuthor || poemData?.poem.author?.name}
                      </Text>
                    </Space>
                  }
                  description={
                    <Space direction="vertical" size={4}>
                      {blessingText && (
                        <Text
                          style={{
                            fontSize: 13,
                            fontWeight: 'bold',
                            color: card.style === 'red' ? '#cf1322' : card.style === 'gold' ? '#ad6800' : '#135200',
                          }}
                        >
                          {blessingText}
                        </Text>
                      )}
                      <Space wrap size={4}>
                        <Tag color="blue">{dialectName || card.dialectCode}</Tag>
                        {isSpringCard && <Tag color="red">春节活动</Tag>}
                      </Space>
                      <Text type="secondary" style={{ fontSize: 11 }}>
                        {new Date(card.createdAt).toLocaleDateString()}
                      </Text>
                    </Space>
                  }
                />
                actions={[
                  <Button
                    type="text"
                    icon={<EyeOutlined />}
                    onClick={() => {
                      if (hasRealPoem && poemTitle !== '诗词卡片') {
                        navigate(`/poems/${encodeURIComponent(poemTitle)}`);
                      } else {
                        handlePreview(card);
                      }
                    }}
                    key="preview"
                  >
                    查看
                  </Button>,
                  <Button
                    type="text"
                    icon={<ShareAltOutlined />}
                    onClick={() => handleShare(card)}
                    key="share"
                  >
                    分享
                  </Button>,
                  <Button
                    type="text"
                    icon={<DownloadOutlined />}
                    onClick={() => handleDownload(card)}
                    key="download"
                  >
                    下载
                  </Button>,
                  <Dropdown menu={getMenuItems(card, isServerCard)} key="more">
                    <Button type="text" icon={<MoreOutlined />}>
                      更多
                    </Button>
                  </Dropdown>,
                ]}
              </Card>
            </Col>
          );
        })}
      </Row>

      {/* 分享弹窗 */}
      <Modal
        title="分享卡片"
        open={shareModalVisible}
        onCancel={() => setShareModalVisible(false)}
        footer={null}
        width={400}
      >
        {selectedCard && (
          <div style={{ textAlign: 'center' }}>
            <QRCode
              value={`https://shicitangshi.com/card/${selectedCard.id}`}
              size={200}
              style={{ marginBottom: 16 }}
            />
            <Text type="secondary">
              扫描二维码分享此卡片
            </Text>
            <div style={{ marginTop: 16 }}>
              <Space>
                <Button icon={<ShareAltOutlined />}>分享到社交媒体</Button>
                <Button icon={<DownloadOutlined />}>下载二维码</Button>
              </Space>
            </div>
          </div>
        )}
      </Modal>

      {/* 海报预览弹窗 */}
      <Modal
        title="卡片海报预览"
        open={previewModalVisible}
        onCancel={() => setPreviewModalVisible(false)}
        footer={[
          <Button key="download" type="primary" icon={<DownloadOutlined />} onClick={() => previewCard && handleDownload(previewCard)}>
            下载海报
          </Button>,
          <Button key="close" onClick={() => setPreviewModalVisible(false)}>
            关闭
          </Button>,
        ]}
        width={500}
      >
        {previewCard && (
          <div style={{ textAlign: 'center' }}>
            {/* 如果有真实图片URL，显示图片 */}
            {previewCard.imageUrl ? (
              <img
                src={previewCard.imageUrl}
                alt="卡片海报"
                style={{
                  maxWidth: '100%',
                  maxHeight: 500,
                  borderRadius: 8,
                  boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                }}
              />
            ) : (
              /* 否则显示模板渲染的卡片 */
              (() => {
                const templateData = previewCard.templateData as Record<string, any> || {};
                const isSpringCard = !!templateData.poemContent;
                const blessingText = templateData.blessingText;
                const poemTitle = templateData.poemTitle || '诗词卡片';
                const poemAuthor = templateData.poemAuthor || '未知作者';
                const poemDynasty = templateData.poemDynasty || '';
                const poemContent = templateData.poemContent || '';
                const voiceName = templateData.voiceName;
                const dialectName = templateData.dialectName;
                const style = previewCard.style as 'red' | 'gold' | 'green';

                return (
                  <div
                    style={{
                      width: 320,
                      minHeight: 500,
                      margin: '0 auto',
                      padding: '32px 24px',
                      background: style === 'red'
                        ? 'linear-gradient(135deg, #fff1f0 0%, #ffccc7 50%, #ffa39e 100%)'
                        : style === 'gold'
                        ? 'linear-gradient(135deg, #fffbe6 0%, #ffe7ba 50%, #ffd591 100%)'
                        : 'linear-gradient(135deg, #f6ffed 0%, #b7eb8f 50%, #95de64 100%)',
                      color: '#333',
                      fontFamily: 'Kaiti, STKaiti, KaiTi, serif',
                      textAlign: 'center',
                      borderRadius: 12,
                      boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                    }}
                  >
                    {/* 春节装饰 */}
                    <div style={{ fontSize: 36, marginBottom: 12 }}>
                      {style === 'red' ? '🧧✨' : style === 'gold' ? '🐉💰' : '🌸🎋'}
                    </div>

                    {/* 标题 */}
                    <h1
                      style={{
                        fontSize: 24,
                        fontWeight: 'bold',
                        margin: '0 0 6px 0',
                        color: style === 'red' ? '#cf1322' : style === 'gold' ? '#ad6800' : '#135200',
                        fontFamily: 'Kaiti, STKaiti, KaiTi, serif',
                      }}
                    >
                      {poemTitle}
                    </h1>
                    <div style={{ fontSize: 12, color: '#666', marginBottom: 16 }}>
                      {poemDynasty && `【${poemDynasty}】`}{poemAuthor}
                    </div>

                    {/* 诗词内容 */}
                    {poemContent && (
                      <div
                        style={{
                          background: 'rgba(255, 255, 255, 0.7)',
                          borderRadius: 8,
                          padding: 12,
                          marginBottom: 12,
                        }}
                      >
                        {poemContent.split('\n').map((line: string, i: number) => (
                          <p key={i} style={{ margin: '4px 0', lineHeight: 1.6, fontSize: 14 }}>
                            {line}
                          </p>
                        ))}
                      </div>
                    )}

                    {/* 祝福语 */}
                    {blessingText && (
                      <div
                        style={{
                          background: 'rgba(255, 255, 255, 0.6)',
                          borderRadius: 8,
                          padding: '8px 12px',
                          marginBottom: 12,
                          fontSize: 15,
                          fontWeight: 'bold',
                          color: style === 'red' ? '#cf1322' : style === 'gold' ? '#ad6800' : '#135200',
                        }}
                      >
                        {blessingText}
                      </div>
                    )}

                    {/* 朗读人和方言标签 */}
                    <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
                      {voiceName && <Tag color={style === 'red' ? 'red' : style === 'gold' ? 'gold' : 'green'}>👤 {voiceName}</Tag>}
                      <Tag color={style === 'red' ? 'red' : style === 'gold' ? 'gold' : 'green'}>🎵 {dialectName}</Tag>
                    </div>

                    {/* 水印 */}
                    <div style={{ fontSize: 10, color: '#999' }}>
                      诗词方言 · 春节特别活动
                    </div>
                  </div>
                );
              })()
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default MyCardsPage;
