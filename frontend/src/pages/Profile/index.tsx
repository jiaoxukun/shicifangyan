// 诗词方言 - 个人中心页面

import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Card,
  Typography,
  Button,
  Row,
  Col,
  Avatar,
  Space,
  Tabs,
  List,
  Tag,
  Statistic,
  Modal,
  Form,
  Input,
  Switch,
  Divider,
  Alert,
  Empty,
  Popconfirm,
  App,
  Spin,
} from 'antd';
import {
  UserOutlined,
  MailOutlined,
  PhoneOutlined,
  HeartOutlined,
  HistoryOutlined,
  SettingOutlined,
  BellOutlined,
  SafetyOutlined,
  LogoutOutlined,
  EditOutlined,
  LockOutlined,
  GiftOutlined,
  BookOutlined,
  DeleteOutlined,
  SyncOutlined,
  EyeOutlined,
  DownloadOutlined,
  ShareAltOutlined,
} from '@ant-design/icons';
import { useUserStore, useCardStore, useFavoriteStore, useHistoryStore, useDialectStore } from '@/store';
import { type GeneratedCard } from '@/types';
import styles from './Profile.module.css';

const { Title, Text, Paragraph } = Typography;

// 诗歌数据结构（用于收藏列表）
interface FavoritePoem {
  id: number;
  poem_id: number;
  dialect_code: string;
  created_at: string;
  poem?: {
    id: number;
    title: string;
    author: string;
    dynasty: string;
    content: string;
  };
}

const ProfilePage: React.FC = () => {
  const navigate = useNavigate();
  const { message } = App.useApp();
  const { user, isAuthenticated, login, register, logout, token } = useUserStore();
  const { cards: localCards, deleteCard, addCard } = useCardStore();
  const { favoriteIds, setFavorites, removeFavorite } = useFavoriteStore();
  const { recentPoems: history, clearHistory } = useHistoryStore();
  const { dialects } = useDialectStore();

  const [loginModalVisible, setLoginModalVisible] = useState(false);
  const [registerModalVisible, setRegisterModalVisible] = useState(false);
  const [loginForm] = Form.useForm();
  const [registerForm] = Form.useForm();
  const [activeTab, setActiveTab] = useState('overview');
  const [notificationSettings, setNotificationSettings] = useState({
    pushEnabled: true,
    emailEnabled: true,
  });

  // 服务器数据状态
  const [serverFavorites, setServerFavorites] = useState<FavoritePoem[]>([]);
  const [serverCards, setServerCards] = useState<GeneratedCard[]>([]);
  const [loading, setLoading] = useState(false);

  // 卡片预览状态
  const [previewCard, setPreviewCard] = useState<GeneratedCard | null>(null);
  const [previewModalVisible, setPreviewModalVisible] = useState(false);

  // 获取服务器收藏数据
  const fetchServerFavorites = async () => {
    if (!isAuthenticated || !token) return;

    try {
      const response = await fetch('/api/v1/favorites', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      const data = await response.json();
      if (data.code === 0 && data.data) {
        setServerFavorites(data.data.list || []);
      }
    } catch (error) {
      console.error('获取收藏失败:', error);
    }
  };

  // 获取服务器卡片数据
  const fetchServerCards = async () => {
    if (!isAuthenticated || !token) return;

    try {
      const response = await fetch('/api/v1/cards/my?size=100', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      const data = await response.json();
      if (data.code === 0 && data.data) {
        const cards: GeneratedCard[] = data.data.list.map((c: any) => ({
          id: c.id,
          userId: c.user_id || null,
          poemId: c.poem_id,
          poemTitle: c.poem_title || '',  // 从API获取诗词标题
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
      console.error('获取卡片失败:', error);
    }
  };

  // 登录后获取数据
  useEffect(() => {
    if (isAuthenticated && token) {
      fetchServerFavorites();
      fetchServerCards();
    }
  }, [isAuthenticated, token]);

  // 合并本地和服务器收藏
  const allFavorites = () => {
    const favoriteSet = new Set<number>(favoriteIds);
    for (const fav of serverFavorites) {
      if (!favoriteSet.has(fav.poem_id)) {
        favoriteSet.add(fav.poem_id);
      }
    }
    return Array.from(favoriteSet);
  };

  // 合并本地和服务器卡片
  const allCards = () => {
    const cardMap = new Map<number, GeneratedCard>();
    // 先添加服务器卡片
    for (const card of serverCards) {
      cardMap.set(card.id, card);
    }
    // 再添加本地卡片（去重）
    for (const card of localCards) {
      if (!cardMap.has(card.id)) {
        cardMap.set(card.id, card);
      }
    }
    // 按创建时间排序
    return Array.from(cardMap.values()).sort(
      (a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
    );
  };

  // 取消收藏（同步到服务器）
  const handleRemoveFavorite = async (poemId: number) => {
    if (isAuthenticated && token) {
      try {
        const response = await fetch(`/api/v1/favorites/by_poem/${poemId}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });
        const data = await response.json();
        if (data.code === 0) {
          removeFavorite(poemId);
          message.success('已取消收藏');
          // 刷新服务器数据
          fetchServerFavorites();
        } else {
          message.error(data.message || '操作失败');
        }
      } catch (error) {
        console.error('取消收藏失败:', error);
        // 本地取消
        removeFavorite(poemId);
        message.success('已取消收藏');
      }
    } else {
      removeFavorite(poemId);
      message.success('已取消收藏');
    }
  };

  // 删除卡片（同步到服务器）
  const handleDeleteCard = async (cardId: number) => {
    // 检查是否是服务器卡片
    const isServerCard = serverCards.some(c => c.id === cardId);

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

    deleteCard(cardId);
    setServerCards(prev => prev.filter(c => c.id !== cardId));
    message.success('卡片已删除');
  };

  // 预览卡片海报
  const handlePreviewCard = (card: GeneratedCard) => {
    setPreviewCard(card);
    setPreviewModalVisible(true);
  };

  // 下载卡片
  const handleDownloadCard = (card: GeneratedCard) => {
    if (card.imageUrl) {
      const link = document.createElement('a');
      link.href = card.imageUrl;
      link.download = `诗词卡片_${card.poemTitle || card.id}_${Date.now()}.png`;
      link.click();
      message.success('开始下载');
    } else {
      message.warning('暂无图片可下载');
    }
  };

  // 分享卡片
  const handleShareCard = async (card: GeneratedCard) => {
    const shareUrl = `https://shicitangshi.com/card/${card.id}`;
    const shareTitle = `诗词卡片 - ${card.poemTitle || '新春祝福'}`;

    // 如果支持原生分享
    if (navigator.share) {
      try {
        await navigator.share({
          title: shareTitle,
          text: `分享一张精美的诗词卡片：${card.poemTitle || '新春祝福'}`,
          url: shareUrl,
        });
      } catch (err) {
        // 用户取消分享
      }
    } else {
      // 复制链接
      try {
        await navigator.clipboard.writeText(shareUrl);
        message.success('链接已复制到剪贴板');
      } catch {
        message.error('复制失败，请手动复制链接');
      }
    }
  };

  // 刷新数据
  const handleRefresh = () => {
    setLoading(true);
    fetchServerFavorites();
    fetchServerCards();
    setTimeout(() => setLoading(false), 500);
  };

  // 密码强度验证
  const checkPasswordStrength = (password: string): { strength: number; message: string; color: string } => {
    let strength = 0;
    let message = '弱';
    let color = '#ff4d4f';

    if (password.length >= 6) strength += 1;
    if (password.length >= 10) strength += 1;
    if (/[a-z]/.test(password)) strength += 1;
    if (/[A-Z]/.test(password)) strength += 1;
    if (/\d/.test(password)) strength += 1;
    if (/[^a-zA-Z0-9]/.test(password)) strength += 1;

    if (strength <= 2) {
      message = '弱';
      color = '#ff4d4f';
    } else if (strength <= 4) {
      message = '中';
      color = '#faad14';
    } else {
      message = '强';
      color = '#52c41a';
    }

    return { strength, message, color };
  };

  const handleLogin = async (values: { email: string; password: string }) => {
    try {
      await login(values.email, values.password);
      message.success('登录成功！');
      setLoginModalVisible(false);
      loginForm.resetFields();
    } catch (error: unknown) {
      const err = error as { response?: { data?: { detail?: string } } };
      message.error(err.response?.data?.detail || '登录失败，请检查邮箱和密码');
    }
  };

  const handleRegister = async (values: { username: string; email: string; password: string; confirmPassword: string }) => {
    try {
      await register(values.username, values.email, values.password, values.confirmPassword);
      message.success('注册成功！');
      setRegisterModalVisible(false);
      registerForm.resetFields();
    } catch (error: unknown) {
      const err = error as { response?: { data?: { detail?: string } } };
      message.error(err.response?.data?.detail || '注册失败，请稍后重试');
    }
  };

  const handleLogout = () => {
    Modal.confirm({
      title: '确认退出',
      content: '确定要退出登录吗？',
      okText: '确认',
      cancelText: '取消',
      onOk: () => {
        logout();
        message.success('已退出登录');
      },
    });
  };

  const tabItems = [
    {
      key: 'overview',
      label: (
        <span>
          <BookOutlined /> 概览
        </span>
      ),
      children: (
        <Row gutter={[24, 24]}>
          <Col xs={24} sm={8}>
            <Card hoverable className={styles.statCard} onClick={() => setActiveTab('cards')}>
              <Statistic
                title="我的卡片"
                value={allCards().length}
                prefix={<GiftOutlined style={{ color: '#8B0000' }} />}
                valueStyle={{ color: '#8B0000' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={8}>
            <Card hoverable className={styles.statCard} onClick={() => setActiveTab('favorites')}>
              <Statistic
                title="收藏诗歌"
                value={allFavorites().length}
                prefix={<HeartOutlined style={{ color: '#ff4d4f' }} />}
                valueStyle={{ color: '#ff4d4f' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={8}>
            <Card hoverable className={styles.statCard} onClick={() => setActiveTab('history')}>
              <Statistic
                title="浏览历史"
                value={history.length}
                prefix={<HistoryOutlined style={{ color: '#666' }} />}
                valueStyle={{ color: '#666' }}
              />
            </Card>
          </Col>
        </Row>
      ),
    },
    {
      key: 'cards',
      label: (
        <span>
          <GiftOutlined /> 我的卡片
        </span>
      ),
      children: (
        <div>
          <div style={{ marginBottom: 16, textAlign: 'right' }}>
            <Button icon={<SyncOutlined spin={loading} />} onClick={handleRefresh} loading={loading}>
              刷新
            </Button>
          </div>
          {allCards().length > 0 ? (
            <List
              grid={{ gutter: 16, xs: 1, sm: 2, md: 3, lg: 4 }}
              dataSource={allCards()}
              renderItem={(card) => {
                const templateData = card.templateData as Record<string, any> || {};
                // 优先使用API返回的诗词标题，其次使用模板数据
                const poemTitle = card.poemTitle || templateData.poemTitle || '诗词卡片';
                const poemAuthor = card.poemAuthor || templateData.poemAuthor || '';
                const poemDynasty = card.poemDynasty || templateData.poemDynasty || '';
                const poemGenre = card.poemGenre || '';
                const isSpringCard = !!templateData.poemContent;
                const blessingText = templateData.blessingText;
                const dialectName = templateData.dialectName;

                return (
                  <List.Item>
                    <Card
                      size="small"
                      hoverable
                      onClick={(e) => {
                        e.stopPropagation();
                        handlePreviewCard(card);
                      }}
                      className={styles.cardItem}
                      styles={{ body: { padding: 12 } }}
                      cover={
                        <div
                          onClick={(e) => e.stopPropagation()}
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
                            cursor: 'pointer',
                            borderRadius: '8px 8px 0 0',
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
                          {/* 有海报标签 */}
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
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                            <Text strong style={{ fontSize: 14, lineHeight: 1.3 }} ellipsis>
                              {poemTitle}
                            </Text>
                            <Text type="secondary" style={{ fontSize: 12 }}>
                              {poemDynasty && `【${poemDynasty}】`}{poemAuthor}
                            </Text>
                          </div>
                        }
                        description={
                          <Space direction="vertical" size={2} style={{ width: '100%' }}>
                            {poemGenre && (
                              <Text type="secondary" style={{ fontSize: 12 }}>
                                {poemGenre}
                              </Text>
                            )}
                            <Space wrap size={4}>
                              <Tag color="blue" style={{ margin: 0 }}>{dialectName || card.dialectCode}</Tag>
                            </Space>
                            <Space style={{ marginTop: 4 }}>
                              <Text
                                type="secondary"
                                style={{ fontSize: 11, cursor: 'pointer' }}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  Modal.confirm({
                                    title: '确认删除',
                                    content: '确定要删除这张卡片吗？',
                                    okText: '删除',
                                    okType: 'danger',
                                    cancelText: '取消',
                                    onOk: () => handleDeleteCard(card.id),
                                  });
                                }}
                              >
                                删除
                              </Text>
                              <Text type="secondary" style={{ fontSize: 11 }}>
                                {new Date(card.createdAt).toLocaleDateString()}
                              </Text>
                            </Space>
                          </Space>
                        }
                      />
                    </Card>
                  </List.Item>
                );
              }}
            />
          ) : (
            <Empty
              image={Empty.PRESENTED_IMAGE_SIMPLE}
              description={
                <div>
                  <Text type="secondary">暂无卡片</Text>
                  <div style={{ marginTop: 16 }}>
                    <Button type="primary" icon={<GiftOutlined />} onClick={() => navigate('/my-cards')}>
                      去生成卡片
                    </Button>
                  </div>
                </div>
              }
            />
          )}
        </div>
      ),
    },
    {
      key: 'favorites',
      label: (
        <span>
          <HeartOutlined /> 收藏诗歌
        </span>
      ),
      children: (
        <div>
          <div style={{ marginBottom: 16, textAlign: 'right' }}>
            <Button icon={<SyncOutlined spin={loading} />} onClick={handleRefresh} loading={loading}>
              刷新
            </Button>
          </div>
          {allFavorites().length > 0 ? (
            <List
              dataSource={allFavorites()}
              renderItem={(poemId) => {
                // 从服务器收藏中获取诗歌信息
                const serverFav = serverFavorites.find(f => f.poem_id === poemId);
                const poem = serverFav?.poem;

                return (
                  <List.Item
                    actions={[
                      <Button
                        type="link"
                        size="small"
                        onClick={() => navigate(`/poems/${encodeURIComponent(poem?.title || 'unknown')}`)}
                        key="view"
                      >
                        查看
                      </Button>,
                      <Button
                        type="text"
                        size="small"
                        danger
                        icon={<DeleteOutlined />}
                        onClick={() => handleRemoveFavorite(poemId)}
                        key="remove"
                      >
                        取消
                      </Button>,
                    ]}
                  >
                    <List.Item.Meta
                      title={
                        <Link to={`/poems/${encodeURIComponent(poem?.title || 'unknown')}`}>
                          {poem?.title || `诗歌#${poemId}`}
                        </Link>
                      }
                      description={poem ? `${poem.dynasty} · ${poem.author}` : '未找到诗歌信息'}
                    />
                  </List.Item>
                );
              }}
            />
          ) : (
            <Empty
              image={Empty.PRESENTED_IMAGE_SIMPLE}
              description={
                <div>
                  <Text type="secondary">暂无收藏的诗歌</Text>
                  <div style={{ marginTop: 16 }}>
                    <Button type="primary" icon={<BookOutlined />} onClick={() => navigate('/poems')}>
                      去浏览诗歌
                    </Button>
                  </div>
                </div>
              }
            />
          )}
        </div>
      ),
    },
    {
      key: 'history',
      label: (
        <span>
          <HistoryOutlined /> 浏览历史
        </span>
      ),
      children: (
        <div>
          {history.length > 0 ? (
            <>
              <div style={{ marginBottom: 16, textAlign: 'right' }}>
                <Popconfirm
                  title="清空历史"
                  description="确定要清空所有浏览历史吗？"
                  onConfirm={() => {
                    clearHistory();
                    message.success('已清空浏览历史');
                  }}
                  okText="确定"
                  cancelText="取消"
                >
                  <Button size="small" danger icon={<DeleteOutlined />}>
                    清空历史
                  </Button>
                </Popconfirm>
              </div>
              <List
                dataSource={history}
                renderItem={(poem) => (
                  <List.Item
                    actions={[
                      <Button
                        type="link"
                        size="small"
                        onClick={() => navigate(`/poems/${encodeURIComponent(poem.title)}`)}
                        key="view"
                      >
                        查看
                      </Button>,
                    ]}
                  >
                    <List.Item.Meta
                      title={
                        <Link to={`/poems/${encodeURIComponent(poem.title)}`}>
                          {poem.title}
                        </Link>
                      }
                      description={`${poem.dynasty} · ${poem.author?.name || '未知作者'}`}
                    />
                  </List.Item>
                )}
              />
            </>
          ) : (
            <Empty
              image={Empty.PRESENTED_IMAGE_SIMPLE}
              description="暂无浏览历史"
            />
          )}
        </div>
      ),
    },
  ];

  // 未登录状态
  if (!isAuthenticated) {
    return (
      <div style={{ maxWidth: 800, margin: '0 auto', padding: '60px 24px' }}>
        <Card style={{ borderRadius: 12, textAlign: 'center', padding: 40 }}>
          <Avatar size={80} icon={<UserOutlined />} style={{ background: '#8B0000', marginBottom: 24 }} />
          <Title level={3} style={{ marginBottom: 16 }}>登录后享受更多功能</Title>
          <Paragraph type="secondary" style={{ marginBottom: 24 }}>
            登录后可收藏诗歌、生成卡片、分享作品等
          </Paragraph>
          <Space>
            <Button
              type="primary"
              size="large"
              onClick={() => setLoginModalVisible(true)}
              style={{ background: '#8B0000', borderColor: '#8B0000' }}
            >
              立即登录
            </Button>
            <Button
              size="large"
              onClick={() => setRegisterModalVisible(true)}
            >
              免费注册
            </Button>
          </Space>
        </Card>

        {/* 登录弹窗 */}
        <Modal
          title="登录 / 注册"
          open={loginModalVisible}
          onCancel={() => setLoginModalVisible(false)}
          footer={null}
          width={400}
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
              <Input prefix={<MailOutlined />} placeholder="请输入邮箱" size="large" />
            </Form.Item>
            <Form.Item
              name="password"
              label="密码"
              rules={[{ required: true, message: '请输入密码' }]}
            >
              <Input.Password prefix={<LockOutlined />} placeholder="请输入密码" size="large" />
            </Form.Item>
            <Form.Item>
              <Button type="primary" htmlType="submit" block size="large" style={{ background: '#8B0000', borderColor: '#8B0000' }}>
                登录
              </Button>
            </Form.Item>
          </Form>
          <div style={{ textAlign: 'center', marginBottom: 16 }}>
            <Text type="secondary">还没有账号？</Text>
            <a onClick={() => { setLoginModalVisible(false); setRegisterModalVisible(true); }}>立即注册</a>
          </div>
        </Modal>

        {/* 注册弹窗 */}
        <Modal
          title="用户注册"
          open={registerModalVisible}
          onCancel={() => setRegisterModalVisible(false)}
          footer={null}
          width={450}
        >
          <Alert
            message="注册提示"
            description="用户名支持中文、英文字母、数字和下划线。密码必须包含大小写字母和数字，且长度不少于6位。"
            type="info"
            showIcon
            style={{ marginBottom: 16 }}
          />
          <Form form={registerForm} layout="vertical" onFinish={handleRegister}>
            <Form.Item
              name="username"
              label="用户名"
              rules={[
                { required: true, message: '请输入用户名' },
                { min: 2, max: 50, message: '用户名长度为2-50个字符' },
              ]}
            >
              <Input prefix={<UserOutlined />} placeholder="请输入用户名" size="large" />
            </Form.Item>
            <Form.Item
              name="email"
              label="邮箱"
              rules={[
                { required: true, message: '请输入邮箱' },
                { type: 'email', message: '请输入有效的邮箱地址' },
              ]}
            >
              <Input prefix={<MailOutlined />} placeholder="请输入邮箱" size="large" />
            </Form.Item>
            <Form.Item
              name="password"
              label="密码"
              rules={[
                { required: true, message: '请输入密码' },
                { min: 6, max: 100, message: '密码长度至少6位' },
              ]}
            >
              <Input.Password prefix={<LockOutlined />} placeholder="请输入密码" size="large" />
            </Form.Item>
            <Form.Item
              name="confirmPassword"
              label="确认密码"
              dependencies={['password']}
              rules={[
                { required: true, message: '请确认密码' },
                ({ getFieldValue }) => ({
                  validator(_, value) {
                    if (!value || getFieldValue('password') === value) {
                      return Promise.resolve();
                    }
                    return Promise.reject(new Error('两次密码不一致'));
                  },
                }),
              ]}
            >
              <Input.Password prefix={<LockOutlined />} placeholder="请确认密码" size="large" />
            </Form.Item>
            <Form.Item>
              <Button type="primary" htmlType="submit" block size="large" style={{ background: '#8B0000', borderColor: '#8B0000' }}>
                注册
              </Button>
            </Form.Item>
          </Form>
          <div style={{ textAlign: 'center' }}>
            <Text type="secondary">已有账号？</Text>
            <a onClick={() => { setRegisterModalVisible(false); setLoginModalVisible(true); }}>立即登录</a>
          </div>
        </Modal>
      </div>
    );
  }

  // 已登录状态
  return (
    <div className={styles.container}>
      {/* 用户信息卡片 */}
      <Card className={styles.userCard}>
        <Row gutter={24} align="middle">
          <Col xs={24} sm={6} style={{ textAlign: 'center' }}>
            <Avatar size={100} icon={<UserOutlined />} style={{ background: '#8B0000' }} />
            <div style={{ marginTop: 12 }}>
              <Button type="link" size="small" icon={<EditOutlined />}>修改头像</Button>
            </div>
          </Col>
          <Col xs={24} sm={18}>
            <Title level={3} style={{ marginBottom: 8 }}>{user?.nickname || user?.username || '用户'}</Title>
            <Space size={16} style={{ marginBottom: 12, flexWrap: 'wrap' }}>
              <Text type="secondary">
                <MailOutlined style={{ marginRight: 4 }} />
                {user?.email}
              </Text>
              {user?.phone && (
                <Text type="secondary">
                  <PhoneOutlined style={{ marginRight: 4 }} />
                  {user.phone}
                </Text>
              )}
            </Space>
            <Space wrap>
              <Tag color="gold">普通会员</Tag>
              <Tag color="green">诗词爱好者</Tag>
            </Space>
          </Col>
        </Row>
      </Card>

      {/* 功能标签页 */}
      <Card className={styles.tabCard}>
        <Tabs activeKey={activeTab} onChange={setActiveTab} items={tabItems} />
      </Card>

      {/* 设置选项 */}
      <Card className={styles.settingsCard}>
        <Title level={4}>
          <SettingOutlined /> 账户设置
        </Title>
        <Divider />
        <List>
          <List.Item
            actions={[
              <Switch
                key="push"
                checked={notificationSettings.pushEnabled}
                onChange={(checked) => setNotificationSettings(prev => ({ ...prev, pushEnabled: checked }))}
              />
            ]}
          >
            <Space>
              <BellOutlined style={{ color: '#8B0000' }} />
              <Text>接收推送通知</Text>
            </Space>
          </List.Item>
          <List.Item
            actions={[
              <Switch
                key="email"
                checked={notificationSettings.emailEnabled}
                onChange={(checked) => setNotificationSettings(prev => ({ ...prev, emailEnabled: checked }))}
              />
            ]}
          >
            <Space>
              <MailOutlined style={{ color: '#8B0000' }} />
              <Text>接收邮件通知</Text>
            </Space>
          </List.Item>
          <List.Item
            actions={[
              <Popconfirm
                title="确认退出"
                description="确定要退出登录吗？"
                onConfirm={() => {
                  logout();
                  message.success('已退出登录');
                }}
                okText="确定"
                cancelText="取消"
              >
                <Button danger icon={<LogoutOutlined />}>
                  退出登录
                </Button>
              </Popconfirm>
            ]}
          >
            <Space>
              <LogoutOutlined style={{ color: '#ff4d4f' }} />
              <Text>退出登录</Text>
            </Space>
          </List.Item>
        </List>
      </Card>

      {/* 卡片预览弹窗 */}
      <Modal
        title="卡片海报预览"
        open={previewModalVisible}
        onCancel={() => setPreviewModalVisible(false)}
        footer={[
          <Button key="share" icon={<ShareAltOutlined />} onClick={() => previewCard && handleShareCard(previewCard)}>
            分享链接
          </Button>,
          <Button key="download" type="primary" icon={<DownloadOutlined />} onClick={() => previewCard && handleDownloadCard(previewCard)}>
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
              <div
                style={{
                  width: 320,
                  minHeight: 400,
                  margin: '0 auto',
                  padding: '32px 24px',
                  background: previewCard.style === 'red'
                    ? 'linear-gradient(135deg, #fff1f0 0%, #ffccc7 50%, #ffa39e 100%)'
                    : previewCard.style === 'gold'
                    ? 'linear-gradient(135deg, #fffbe6 0%, #ffe7ba 50%, #ffd591 100%)'
                    : 'linear-gradient(135deg, #f6ffed 0%, #b7eb8f 50%, #95de64 100%)',
                  color: '#333',
                  fontFamily: 'Kaiti, STKaiti, KaiTi, serif',
                  textAlign: 'center',
                  borderRadius: 12,
                }}
              >
                <div style={{ fontSize: 36, marginBottom: 12 }}>
                  {previewCard.style === 'red' ? '🧧✨' : previewCard.style === 'gold' ? '🐉💰' : '🌸🎋'}
                </div>
                <h1 style={{ fontSize: 24, margin: '0 0 8px 0' }}>
                  {previewCard.poemTitle || '新春祝福'}
                </h1>
                <p style={{ fontSize: 12, color: '#666', marginBottom: 16 }}>
                  {previewCard.poemDynasty && `【${previewCard.poemDynasty}】`}{previewCard.poemAuthor}
                </p>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default ProfilePage;
