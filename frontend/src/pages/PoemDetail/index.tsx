// 诗词方言 - 诗作详情页面

import React, { useEffect, useState, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Row,
  Col,
  Card,
  Typography,
  Button,
  Space,
  Tag,
  Tabs,
  Spin,
  Breadcrumb,
  Divider,
  Empty,
  Input,
  List,
  Avatar,
  Tooltip,
  Popover,
  Modal,
  Radio,
  Select,
  Progress,
  RadioChangeEvent,
  App,
} from 'antd';
import {
  LeftOutlined,
  HeartOutlined,
  HeartFilled,
  ShareAltOutlined,
  DownloadOutlined,
  AudioOutlined,
  PlayCircleOutlined,
  SoundOutlined,
  BookOutlined,
  UserOutlined,
  EnvironmentOutlined,
  PushpinOutlined,
  CommentOutlined,
  PlusOutlined,
  InfoCircleOutlined,
  TableOutlined,
  AudioMutedOutlined,
  CheckOutlined,
  CloseOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import { useFavoriteStore, useDialectStore, useAudioStore, useUserStore, useCardStore } from '@/store';
import { getDialectAttributes } from '@/types';
import AudioPlayer from '@/components/AudioPlayer';
import { generatePoster } from '@/components/Poster/posterUtils';
import { QRCodeSVG } from 'qrcode.react';
import { type GeneratedCard } from '@/types';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import 'dayjs/locale/zh-cn';

dayjs.extend(relativeTime);
dayjs.locale('zh-cn');

const { Title, Text, Paragraph } = Typography;
const { TextArea } = Input;

// 格式化时间的辅助函数
const formatTimeAgo = (dateString: string) => {
  return dayjs(dateString).fromNow();
};

// 音频类型颜色映射 (使用 dialects 表的 code)
const AUDIO_TYPE_COLORS: Record<string, string> = {
  // 官话方言
  beijing: '#4CAF50',      // 北京话
  northeast: '#795548',    // 东北话
  shandong: '#607D8B',     // 山东话
  tianjin: '#3F51B5',      // 天津话
  sichuan: '#E91E63',      // 四川话
  // 粤语
  guangzhou: '#FF9800',    // 广州话
  hongkong: '#FF5722',     // 香港话
  macau: '#FFC107',        // 澳门话
  // 闽南语
  xiamen: '#9C27B0',       // 厦门话
  taiwan: '#673AB7',       // 台湾话
  chaoshan: '#BA68C8',     // 潮汕话
  // 吴语
  shanghai: '#00BCD4',     // 上海话
  hangzhou: '#26C6DA',     // 杭州话
  // 兼容旧代码
  cantonese: '#FF9800',    // 粤语
  jixie: '#9E9E9E',        // 机翻/未知
};

// 音频类型名称映射 (使用 dialects 表的 name)
const AUDIO_TYPE_NAMES: Record<string, string> = {
  // 官话方言
  beijing: '北京话',
  northeast: '东北话',
  shandong: '山东话',
  tianjin: '天津话',
  sichuan: '四川话',
  // 粤语
  guangzhou: '广州话',
  hongkong: '香港话',
  macau: '澳门话',
  taishan: '台山话',
  // 闽南语
  xiamen: '厦门话',
  taiwan: '台湾话',
  chaoshan: '潮汕话',
  putian: '莆仙话',
  // 吴语
  shanghai: '上海话',
  hangzhou: '杭州话',
  // 客家话
  meizhou: '梅州话',
  huizhou: '惠州话',
  // 湘语
  changsha: '长沙话',
  // 赣语
  nanchang: '南昌话',
  // 晋语
  taiyuan: '太原话',
  // 徽语
  shexian: '歙县话',
  // 平话
  guilin: '桂林话',
  // 兼容旧代码
  cantonese: '粤语',
  minnan: '闽南语',
  dongbei: '东北话',
  mandarin: '普通话',
  wu: '吴语',
  shanxi: '山西话',
  jixie: '未知',
};

interface PoemDetailData {
  id: number;
  title: string;
  author: string;
  dynasty: string;
  genre: string;
  content: string;
  background?: string;
  appreciation?: string;
  tags?: string[];
  audio_types?: { code: string; name: string }[];
  has_audio?: boolean;
  is_featured?: boolean;
  location?: {
    province: string;
    city: string;
    detail?: string;
  } | null;
}

// 单个朗诵音频
interface Recording {
  id: number;
  recitation_type?: string;
  voice_name?: string;
  audio_url?: string;
  duration?: number;
  is_official?: boolean;
  // 读者相关字段
  username?: string;
  is_liked?: boolean;
  like_count?: number;
  dialect?: string;
  dialect_name?: string;
  // 兼容RecitationItem的字段
  created_at?: string;
}

// 按方言分组的音频
interface DialectGroup {
  dialect: string;
  dialect_name: string;
  recordings: Recording[];
}

// API返回的朗诵数据结构
interface RecitationsResponse {
  recitations: RecitationItem[];
  grouped: Record<string, DialectGroup>;
  audio_types: string[];
}

interface RecitationItem {
  id: number;
  poem_id?: number;
  dialect?: string;
  dialect_name?: string;
  audio_url?: string;
  created_at?: string;
  recitation_type?: string;
  voice_name?: string;
  voice_info?: Record<string, unknown>;
  duration?: number;
  is_official?: boolean;
  is_system_audio?: boolean;
  like_count?: number;
  is_liked?: boolean;
  user_id?: number;
  username?: string;
}

// 评论数据结构
interface CommentItem {
  id: number;
  recitation_id: number;
  user_id: number;
  username: string;
  content: string;
  created_at: string;
  updated_at?: string;
}

const PoemDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const numericId = id ? parseInt(id, 10) : 0;
  const { message } = App.useApp();
  const { favoriteIds, toggleFavorite } = useFavoriteStore();
  const { dialects, fetchDialects } = useDialectStore();
  const { setAudio, setPlaying } = useAudioStore();
  const { isAuthenticated, user, token } = useUserStore();
  const { addCard } = useCardStore();

  const [loading, setLoading] = useState(true);
  const [poem, setPoem] = useState<PoemDetailData | null>(null);
  const [recitations, setRecitations] = useState<RecitationItem[]>([]);
  const [groupedRecitations, setGroupedRecitations] = useState<Record<string, DialectGroup>>({});
  const [audioTypes, setAudioTypes] = useState<string[]>([]);
  const [activeDialect, setActiveDialect] = useState<string>('mandarin');

  // 评论相关状态
  const [comments, setComments] = useState<Record<number, CommentItem[]>>({});
  const [commentInput, setCommentInput] = useState<Record<number, string>>({});
  const [submittingComment, setSubmittingComment] = useState<number | null>(null);

  // 录制相关状态
  const [recordModalVisible, setRecordModalVisible] = useState(false);
  const [selectedDialect, setSelectedDialect] = useState<string>('mandarin');
  const [selectedDialectName, setSelectedDialectName] = useState<string>('普通话');
  const [dialectProvince, setDialectProvince] = useState<string | null>(null);
  const [dialectCity, setDialectCity] = useState<string | null>(null);
  const [dialectAddress, setDialectAddress] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isRecordingComplete, setIsRecordingComplete] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [dialectGroups, setDialectGroups] = useState<any[]>([]);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // 海报相关状态
  const [posterModalVisible, setPosterModalVisible] = useState(false);
  const [posterStyle, setPosterStyle] = useState<'classic' | 'dark' | 'green'>('classic');
  const [generatingPoster, setGeneratingPoster] = useState(false);
  const [selectedQRCodeAudio, setSelectedQRCodeAudio] = useState<string>('poem'); // 'poem' 或音频URL
  const [isCardGenerated, setIsCardGenerated] = useState(false); // 卡片是否已确认生成
  const [generatedImageUrl, setGeneratedImageUrl] = useState<string>(''); // 生成的卡片图片URL
  const posterRef = useRef<HTMLDivElement>(null);

  // 获取方言分组列表
  const fetchDialectGroups = async () => {
    try {
      const response = await fetch('/api/v1/dialects');
      const data = await response.json();
      if (data.code === 0 && data.data) {
        setDialectGroups(data.data);
      }
    } catch (error) {
      console.error('获取方言分组失败:', error);
    }
  };

  // 获取诗作详情
  useEffect(() => {
    // 从API加载方言列表
    fetchDialects();

    const fetchPoemDetail = async () => {
      if (!id) return;

      setLoading(true);
      try {
        // 判断是ID还是标题
        const isNumeric = /^\d+$/.test(id);
        const endpoint = isNumeric
          ? `/api/v1/poems/${id}`
          : `/api/v1/poems/title/${encodeURIComponent(id)}`;
        const response = await fetch(endpoint);
        const data = await response.json();

        if (data.code === 0 && data.data) {
          setPoem(data.data);
        } else {
          message.error(data.message || '获取诗作详情失败');
        }
      } catch (error) {
        console.error('获取诗作详情失败:', error);
        message.error('获取诗作详情失败');
      } finally {
        setLoading(false);
      }
    };

    fetchPoemDetail();
  }, [id]);

  // 获取朗诵音频列表
  useEffect(() => {
    const fetchRecitations = async () => {
      if (!numericId) return;

      try {
        const response = await fetch(`/api/v1/poems/${numericId}/recitations`);
        const data = await response.json();

        if (data.code === 0) {
          const recData = data.data || { recitations: [], grouped: {}, audio_types: [] };
          setRecitations(recData.recitations || []);
          setGroupedRecitations(recData.grouped || {});
          setAudioTypes(recData.audio_types || []);

          // 默认选中第一个有音频的方言
          const audioTypesList = recData.audio_types || [];
          if (audioTypesList.length > 0) {
            setActiveDialect(audioTypesList[0]);
          }
        }
      } catch (error) {
        console.error('获取朗诵列表失败:', error);
      }
    };

    fetchRecitations();
  }, [numericId]);

  const handlePlayAudio = (recitation: RecitationItem) => {
    if (recitation.audio_url) {
      setAudio(recitation.audio_url, numericId);
      setPlaying(true);
    } else {
      message.info('暂无该方言的音频资源');
    }
  };

  const handleShare = () => {
    message.success('链接已复制到剪贴板');
  };

  // 打开录制弹窗
  const handleRecord = () => {
    if (!isAuthenticated) {
      message.warning('请先登录后再录制朗诵');
      return;
    }
    // 获取方言分组列表
    if (dialectGroups.length === 0) {
      fetchDialectGroups();
    }
    setRecordModalVisible(true);
    setSelectedDialect('mandarin');
    setSelectedDialectName('普通话');
    setDialectProvince(null);
    setDialectCity(null);
    setDialectAddress('');
    setIsRecording(false);
    setRecordingTime(0);
    setAudioBlob(null);
    setAudioUrl(null);
    setIsRecordingComplete(false);
  };

  // 开始录音
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      const chunks: BlobPart[] = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunks.push(e.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'audio/webm' });
        setAudioBlob(blob);
        const url = URL.createObjectURL(blob);
        setAudioUrl(url);
        setIsRecordingComplete(true);
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorderRef.current = mediaRecorder;
      mediaRecorder.start();
      setIsRecording(true);
      setRecordingTime(0);

      // 计时器
      timerRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
    } catch (error) {
      message.error('无法访问麦克风，请确保已授予权限');
      console.error('录音失败:', error);
    }
  };

  // 停止录音
  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    }
  };

  // 格式化时间
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // 上传录音
  const uploadRecording = async () => {
    if (!audioBlob || !poem) return;

    // 验证方言位置
    if (!dialectProvince || !dialectCity) {
      message.warning('请填写方言所属省份和城市');
      return;
    }

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append('poem_id', String(poem.id));
      formData.append('poem_title', poem.title);
      formData.append('recitation_type', 'human');
      formData.append('dialect_code', selectedDialect);
      formData.append('dialect_province', dialectProvince);
      formData.append('dialect_city', dialectCity);
      if (dialectAddress) {
        formData.append('dialect_address', dialectAddress);
      }
      formData.append('audio', audioBlob, 'recording.mp3');

      const response = await fetch('/api/v1/recitations/upload', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await response.json();
      if (data.code === 0) {
        message.success('朗诵上传成功！');
        setRecordModalVisible(false);
        // 刷新朗诵列表
        const recResponse = await fetch(`/api/v1/poems/${poem.id}/recitations`);
        const recData = await recResponse.json();
        if (recData.code === 0) {
          setRecitations(recData.data?.recitations || []);
          setGroupedRecitations(recData.data?.grouped || {});
        }
      } else {
        message.error(data.message || '上传失败');
      }
    } catch (error) {
      message.error('上传失败');
      console.error('上传失败:', error);
    } finally {
      setIsUploading(false);
    }
  };

  // 生成卡片处理函数
  const handleGenerateCard = () => {
    setIsCardGenerated(false);
    setGeneratedImageUrl('');
    setPosterModalVisible(true);
  };

  // 确认生成卡片 - 生成并保存到数据库
  const handleConfirmGenerateCard = async () => {
    if (!posterRef.current || !poem) return;

    setGeneratingPoster(true);
    try {
      // 生成图片数据
      const dataUrl = await generatePoster({
        element: posterRef.current as unknown as HTMLElement,
        scale: 2,
      });

      // 保存生成的图片URL
      setGeneratedImageUrl(dataUrl);
      setIsCardGenerated(true);

      // 如果已登录，上传到服务器
      if (isAuthenticated && token) {
        // 转换base64为Blob
        const base64 = dataUrl.split(',')[1];
        const binaryString = atob(base64);
        const bytes = new Uint8Array(binaryString.length);
        for (let i = 0; i < binaryString.length; i++) {
          bytes[i] = binaryString.charCodeAt(i);
        }
        const blob = new Blob([bytes], { type: 'image/png' });

        const formData = new FormData();
        formData.append('poem_id', String(poem.id));
        formData.append('poem_title', poem.title);
        formData.append('dialect_code', 'mandarin');
        formData.append('dialect_name', '普通话');
        formData.append('style', posterStyle);
        formData.append('image', blob, 'card.png');

        // 上传到服务器
        const response = await fetch('/api/v1/cards/upload', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
          },
          body: formData,
        });

        const uploadResult = await response.json();
        if (uploadResult.code === 0) {
          message.success('卡片已生成并保存到"我的卡片"！');
        } else {
          console.warn('卡片保存到服务器失败:', uploadResult.message);
          saveCardToLocal(dataUrl);
        }
      } else {
        // 未登录时保存到本地
        saveCardToLocal(dataUrl);
      }
    } catch (error) {
      console.error('生成卡片失败:', error);
      message.error('生成卡片失败，请稍后重试');
    } finally {
      setGeneratingPoster(false);
    }
  };

  // 下载卡片 - 仅用于下载已生成的卡片
  const handleDownloadCard = () => {
    if (!generatedImageUrl || !poem) {
      message.warning('请先确认生成卡片');
      return;
    }

    const link = document.createElement('a');
    link.download = `诗词卡片_${poem.title}_${Date.now()}.png`;
    link.href = generatedImageUrl;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    message.success('卡片下载成功！');
  };

  // 保存卡片到本地存储
  const saveCardToLocal = (imageUrl: string = '') => {
    if (!poem) return;
    const newCard: GeneratedCard = {
      id: Date.now(),
      userId: null,
      poemId: poem.id,
      dialectCode: 'mandarin',
      style: posterStyle,
      templateData: {
        poemTitle: poem.title,
        poemAuthor: poem.author,
        poemDynasty: poem.dynasty,
        poemContent: poem.content,
        dialectName: '普通话',
      },
      imageUrl: imageUrl,
      audioUrl: null,
      isAiAudio: false,
      shareCount: 0,
      createdAt: new Date().toISOString(),
    };
    addCard(newCard);
    message.success('卡片已保存到"我的卡片"！');
  };

  const handleFavorite = async () => {
    if (!poem) return;

    const isFavorited = favoriteIds.includes(poem.id);

    if (isAuthenticated && token) {
      // 已登录，同步到服务器
      try {
        if (isFavorited) {
          // 取消收藏
          const response = await fetch(`/api/v1/favorites/by_poem/${poem.id}`, {
            method: 'DELETE',
            headers: {
              'Authorization': `Bearer ${token}`,
            },
          });
          const data = await response.json();
          if (data.code === 0) {
            toggleFavorite(poem.id);
            message.success('已取消收藏');
          } else {
            message.error(data.message || '操作失败');
          }
        } else {
          // 添加收藏
          const response = await fetch('/api/v1/favorites', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`,
            },
            body: JSON.stringify({
              poem_id: poem.id,
              dialect_code: 'mandarin',
            }),
          });
          const data = await response.json();
          if (data.code === 0) {
            toggleFavorite(poem.id);
            message.success('收藏成功');
          } else {
            message.error(data.message || '操作失败');
          }
        }
      } catch (error) {
        console.error('收藏操作失败:', error);
        // 即使服务器请求失败，也更新本地状态
        toggleFavorite(poem.id);
        message.success(isFavorited ? '已取消收藏' : '收藏成功');
      }
    } else {
      // 未登录，只更新本地
      toggleFavorite(poem.id);
      message.success(isFavorited ? '已取消收藏' : '收藏成功');
    }
  };

  // 处理点赞
  const handleLike = async (recitation: RecitationItem) => {
    if (!isAuthenticated) {
      message.warning('请先登录再点赞');
      return;
    }

    try {
      const response = await fetch(`/api/v1/recitations/${recitation.id}/like`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      const data = await response.json();

      if (data.code === 0) {
        // 更新本地状态
        const newLiked = !recitation.is_liked;
        const newLikeCount = newLiked
          ? (recitation.like_count || 0) + 1
          : Math.max(0, (recitation.like_count || 0) - 1);

        // 更新recitations状态
        setRecitations(prev => prev.map(r =>
          r.id === recitation.id
            ? { ...r, is_liked: newLiked, like_count: newLikeCount }
            : r
        ));

        // 更新groupedRecitations状态
        setGroupedRecitations(prev => {
          const updated = { ...prev };
          Object.keys(updated).forEach(key => {
            updated[key] = {
              ...updated[key],
              recordings: updated[key].recordings.map(r =>
                r.id === recitation.id
                  ? { ...r, is_liked: newLiked, like_count: newLikeCount }
                  : r
              ),
            };
          });
          return updated;
        });

        message.success(newLiked ? '点赞成功' : '取消点赞');
      } else {
        message.error(data.message || '操作失败');
      }
    } catch (error) {
      console.error('点赞失败:', error);
      message.error('点赞失败');
    }
  };

  // 获取评论
  const fetchComments = async (recitationId: number) => {
    try {
      const response = await fetch(`/api/v1/recitations/${recitationId}/comments`);
      const data = await response.json();

      if (data.code === 0) {
        setComments(prev => ({
          ...prev,
          [recitationId]: data.data || [],
        }));
      }
    } catch (error) {
      console.error('获取评论失败:', error);
    }
  };

  // 提交评论
  const handleSubmitComment = async (recitationId: number) => {
    if (!isAuthenticated) {
      message.warning('请先登录再评论');
      return;
    }

    const content = commentInput[recitationId]?.trim();
    if (!content) {
      message.warning('请输入评论内容');
      return;
    }

    setSubmittingComment(recitationId);
    try {
      const response = await fetch(`/api/v1/recitations/${recitationId}/comments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ content }),
      });
      const data = await response.json();

      if (data.code === 0) {
        message.success('评论成功');
        setCommentInput(prev => ({ ...prev, [recitationId]: '' }));
        // 刷新评论列表
        fetchComments(recitationId);
      } else {
        message.error(data.message || '评论失败');
      }
    } catch (error) {
      console.error('评论失败:', error);
      message.error('评论失败');
    } finally {
      setSubmittingComment(null);
    }
  };

  // 删除评论
  const handleDeleteComment = async (recitationId: number, commentId: number) => {
    try {
      const response = await fetch(`/api/v1/recitations/${recitationId}/comments/${commentId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      const data = await response.json();

      if (data.code === 0) {
        message.success('删除成功');
        // 刷新评论列表
        fetchComments(recitationId);
      } else {
        message.error(data.message || '删除失败');
      }
    } catch (error) {
      console.error('删除评论失败:', error);
      message.error('删除失败');
    }
  };

  const getDialectColor = (code: string) => {
    return AUDIO_TYPE_COLORS[code] || '#8B0000';
  };

  const getDialectName = (code: string) => {
    return AUDIO_TYPE_NAMES[code] || code;
  };

  // 判断是否为系统音频（使用 is_official 或 is_system_audio 字段判断）
const isSystemAudio = (recording: RecitationItem) => {
  // 使用 is_official 或 is_system_audio 字段判断是否是系统音频
  return recording.is_official === true || recording.is_system_audio === true;
};

// 判断是否为读者上传音频
const isReaderAudio = (recording: RecitationItem) => {
  // 不是系统音频的就是读者上传的
  return !isSystemAudio(recording);
};

  // 获取系统音频（使用 is_official 或 is_system_audio 字段判断）
  const getSystemRecordings = () => {
    return recitations.filter(r => r.is_official || r.is_system_audio);
  };

  // 获取读者上传的音频
  const getReaderRecordings = () => {
    return recitations.filter(r => !r.is_official && !r.is_system_audio);
  };

  // 构建系统音频的方言标签页
  const buildSystemAudioTabs = () => {
    const tabs: { key: string; label: React.ReactNode; children: React.ReactNode }[] = [];
    const systemRecordings = getSystemRecordings();

    // 按方言分组
    const grouped: Record<string, RecitationItem[]> = {};
    systemRecordings.forEach(r => {
      const key = r.dialect || 'default';
      if (!grouped[key]) grouped[key] = [];
      grouped[key].push(r);
    });

    Object.entries(grouped).forEach(([dialectCode, recordings]) => {
      const firstRecording = recordings[0];
      const dialect = dialects.find(d => d.code === dialectCode);

      // 标签点击展示方言信息
      const labelContent = (
        <Popover
          content={
            <div style={{ padding: '4px 0' }}>
              <div style={{ marginBottom: 6 }}>
                <Text strong>方言名称：</Text>
                <Text>{firstRecording?.dialect_name || getDialectName(dialectCode)}</Text>
              </div>
              <div>
                <Text strong>使用地区：</Text>
                <Text>{dialect?.region || '未知'}</Text>
              </div>
            </div>
          }
          title={
            <Space>
              <SoundOutlined style={{ color: getDialectColor(dialectCode) }} />
              <span style={{ color: getDialectColor(dialectCode) }}>
                {firstRecording?.dialect_name || getDialectName(dialectCode)}
              </span>
              <Tag color={getDialectColor(dialectCode)} style={{ margin: 0 }}>方言</Tag>
            </Space>
          }
          trigger="click"
          placement="bottom"
        >
          <Space style={{ cursor: 'pointer' }}>
            <span style={{ color: getDialectColor(dialectCode) }}>
              {firstRecording?.dialect_name || getDialectName(dialectCode)}
            </span>
            <Tag color={recordings.length > 1 ? 'blue' : 'default'} style={{ marginLeft: 4 }}>
              {recordings.length}
            </Tag>
          </Space>
        </Popover>
      );

      tabs.push({
        key: dialectCode,
        label: labelContent,
        children: (
          <div style={{ padding: '16px 24px' }}>
            {recordings.map((recording, idx) => (
              <SystemAudioCard key={recording.id || idx} recording={recording} idx={idx} dialectCode={dialectCode} />
            ))}
          </div>
        ),
      });
    });

    if (tabs.length === 0) {
      tabs.push({
        key: 'mandarin',
        label: (
          <Space>
            <span style={{ color: getDialectColor('mandarin') }}>普通话</span>
          </Space>
        ),
        children: (
          <div style={{ padding: '16px 24px' }}>
            <Empty description="暂无系统音频" />
          </div>
        ),
      });
    }

    return tabs;
  };

  // 系统音频卡片组件 - 优化版：添加播放按钮和方言信息
  const SystemAudioCard: React.FC<{ recording: RecitationItem; idx: number; dialectCode: string }> = ({ recording, idx, dialectCode }) => {
    const [showInfo, setShowInfo] = useState(false);
    const dialect = dialects.find(d => d.code === dialectCode);

    // 获取方言信息展示内容
    const getDialectInfoContent = () => (
      <div style={{ padding: '8px 0' }}>
        <div style={{ marginBottom: 8 }}>
          <Text strong style={{ fontSize: 13 }}>方言名称：</Text>
          <Text>{dialect?.name || getDialectName(dialectCode)}</Text>
        </div>
        <div style={{ marginBottom: 8 }}>
          <Text strong style={{ fontSize: 13 }}>使用地区：</Text>
          <Text>{dialect?.region || '未知'}</Text>
        </div>
        {recording.voice_name && (
          <div style={{ marginBottom: 8 }}>
            <Text strong style={{ fontSize: 13 }}>音色：</Text>
            <Text>{recording.voice_name}</Text>
          </div>
        )}
        <div>
          <Text strong style={{ fontSize: 13 }}>类型：</Text>
          <Tag color={recording.recitation_type === 'ai' ? 'purple' : 'orange'} style={{ marginLeft: 4 }}>
            {recording.recitation_type === 'ai' ? 'AI合成' : '真人朗读'}
          </Tag>
        </div>
      </div>
    );

    return (
      <div
        style={{
          marginBottom: idx < 1 ? 0 : 12,
          paddingBottom: idx < 1 ? 0 : 12,
          borderBottom: idx < 1 ? 'none' : '1px solid #f0f0f0',
        }}
      >
        {/* 顶部：标签信息和时长 */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <Space wrap>
            <Tag color="blue" icon={<AudioOutlined />}>系统音频</Tag>
            <Popover
              content={getDialectInfoContent()}
              title={
                <Space>
                  <span style={{ color: getDialectColor(dialectCode) }}>{dialect?.name || getDialectName(dialectCode)}</span>
                  <Tag color={getDialectColor(dialectCode)} style={{ margin: 0 }}>方言</Tag>
                </Space>
              }
              trigger="click"
              placement="topLeft"
            >
              <Tag
                color={getDialectColor(dialectCode)}
                style={{ cursor: 'pointer', marginLeft: 4 }}
              >
                {recording.dialect_name || getDialectName(dialectCode)}
                <SoundOutlined style={{ marginLeft: 4 }} />
              </Tag>
            </Popover>
            <Tag color={recording.recitation_type === 'ai' ? 'purple' : 'orange'}>
              {recording.recitation_type === 'ai' ? 'AI合成' : '真人朗读'}
            </Tag>
          </Space>
          <Space>
            {recording.duration && (
              <Text type="secondary" style={{ fontSize: 12 }}>
                {Math.floor(recording.duration / 60)}:{String(Math.floor(recording.duration % 60)).padStart(2, '0')}
              </Text>
            )}
          </Space>
        </div>

        {/* 播放按钮 */}
        <Button
          type={idx === 0 ? 'primary' : 'default'}
          icon={<PlayCircleOutlined />}
          size="large"
          block
          onClick={() => handlePlayAudio(recording)}
          disabled={!recording.audio_url}
          style={idx === 0 ? {
            background: getDialectColor(dialectCode),
            borderColor: getDialectColor(dialectCode),
            borderRadius: 8,
            height: 48,
          } : {
            borderRadius: 8,
            height: 48,
          }}
        >
          {recording.audio_url ? `播放${recording.dialect_name || getDialectName(dialectCode)}版本` : '暂无音频'}
        </Button>
      </div>
    );
  };

  // 读者朗诵卡片组件 - 使用小图标按钮
  const ReaderAudioCard: React.FC<{ recording: RecitationItem }> = ({ recording }) => {
    const recordingComments = comments[recording.id] || [];
    const [showComments, setShowComments] = useState(false);
    const currentUserId = user?.id;

    useEffect(() => {
      if (showComments && recordingComments.length === 0) {
        fetchComments(recording.id);
      }
    }, [showComments, recording.id]);

    return (
      <Card
        size="small"
        style={{
          marginBottom: 12,
          borderRadius: 8,
          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.06)',
          border: '1px solid #f0f0f0',
        }}
        styles={{ body: { padding: 14 } }}
      >
        {/* 顶部：用户信息、方言标签和时长 */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <Space wrap size={6}>
            <Avatar size="small" icon={<UserOutlined />} style={{ backgroundColor: '#52c41a' }} />
            <Text strong style={{ fontSize: 13, color: '#333' }}>@{recording.username}</Text>
            <Tag color={getDialectColor(recording.dialect || '')} style={{ marginLeft: 4, borderRadius: 4 }}>
              {recording.dialect_name || getDialectName(recording.dialect || '')}
            </Tag>
            <Tag color={recording.recitation_type === 'ai' ? 'purple' : 'orange'} style={{ marginLeft: 4, borderRadius: 4 }}>
              {recording.recitation_type === 'ai' ? 'AI' : '真人'}
            </Tag>
          </Space>
          <Space size={4}>
            {recording.duration && (
              <Text type="secondary" style={{ fontSize: 12 }}>
                <PlayCircleOutlined style={{ marginRight: 4 }} />
                {Math.floor(recording.duration / 60)}:{String(Math.floor(recording.duration % 60)).padStart(2, '0')}
              </Text>
            )}
          </Space>
        </div>

        {/* 操作按钮 - 小图标 */}
        <Space size={10}>
          <Tooltip title="播放">
            <Button
              type="primary"
              size="small"
              icon={<PlayCircleOutlined />}
              onClick={() => handlePlayAudio(recording)}
              disabled={!recording.audio_url}
              style={{
                background: getDialectColor(recording.dialect || ''),
                borderColor: getDialectColor(recording.dialect || ''),
                borderRadius: 6,
              }}
            />
          </Tooltip>
          <Tooltip title={isAuthenticated ? '点赞' : '请先登录'}>
            <Button
              type="text"
              size="small"
              icon={recording.is_liked ? <HeartFilled style={{ color: '#ff4d4f' }} /> : <HeartOutlined />}
              onClick={() => handleLike(recording)}
              style={{ color: recording.is_liked ? '#ff4d4f' : undefined }}
            >
              {recording.like_count || 0}
            </Button>
          </Tooltip>
          <Tooltip title="评论">
            <Button
              type="text"
              size="small"
              icon={<CommentOutlined />}
              onClick={() => setShowComments(!showComments)}
            >
              {recordingComments.length}
            </Button>
          </Tooltip>
        </Space>

        {/* 底部评论区域 */}
        {showComments && (
          <div style={{ marginTop: 12, padding: 12, background: '#fafafa', borderRadius: 8 }}>
            {/* 评论输入框 */}
            <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
              <TextArea
                rows={2}
                placeholder="说点什么..."
                value={commentInput[recording.id] || ''}
                onChange={(e) => setCommentInput(prev => ({ ...prev, [recording.id]: e.target.value }))}
                maxLength={200}
                style={{ flex: 1 }}
              />
              <Button
                type="primary"
                size="small"
                onClick={() => handleSubmitComment(recording.id)}
                loading={submittingComment === recording.id}
                style={{ height: 'auto' }}
              >
                发布
              </Button>
            </div>

            {/* 评论列表 */}
            {recordingComments.length > 0 ? (
              <List
                size="small"
                dataSource={recordingComments}
                renderItem={(comment) => (
                  <List.Item
                    actions={
                      currentUserId === comment.user_id
                        ? [<Button type="text" danger size="small" onClick={() => handleDeleteComment(recording.id, comment.id)}>删除</Button>]
                        : []
                    }
                  >
                    <List.Item.Meta
                      avatar={<Avatar size="small" icon={<UserOutlined />} />}
                      title={
                        <Space>
                          <Text strong style={{ fontSize: 12 }}>{comment.username}</Text>
                          <Text type="secondary" style={{ fontSize: 11 }}>{formatTimeAgo(comment.created_at)}</Text>
                        </Space>
                      }
                      description={<Text style={{ fontSize: 13 }}>{comment.content}</Text>}
                    />
                  </List.Item>
                )}
              />
            ) : (
              <Text type="secondary" style={{ fontSize: 12 }}>暂无评论，快来抢沙发~</Text>
            )}
          </div>
        )}
      </Card>
    );
  };

  // 原评论组件（用于系统音频）
  const CommentSection: React.FC<{ recording: RecitationItem }> = ({ recording }) => {
    const recordingComments = comments[recording.id] || [];
    const [showComments, setShowComments] = useState(false);
    const currentUserId = user?.id;

    useEffect(() => {
      if (showComments && recordingComments.length === 0) {
        fetchComments(recording.id);
      }
    }, [showComments, recording.id]);

    return (
      <div style={{ marginTop: 12 }}>
        <Button
          type="text"
          icon={<CommentOutlined />}
          size="small"
          onClick={() => setShowComments(!showComments)}
        >
          评论 ({recordingComments.length})
        </Button>

        {showComments && (
          <div style={{ marginTop: 12, padding: 12, background: '#f5f5f5', borderRadius: 8 }}>
            {/* 评论输入框 */}
            <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
              <TextArea
                rows={2}
                placeholder="说点什么..."
                value={commentInput[recording.id] || ''}
                onChange={(e) => setCommentInput(prev => ({ ...prev, [recording.id]: e.target.value }))}
                maxLength={200}
              />
              <Button
                type="primary"
                onClick={() => handleSubmitComment(recording.id)}
                loading={submittingComment === recording.id}
              >
                发布
              </Button>
            </div>

            {/* 评论列表 */}
            {recordingComments.length > 0 ? (
              <List
                size="small"
                dataSource={recordingComments}
                renderItem={(comment) => (
                  <List.Item
                    actions={
                      currentUserId === comment.user_id
                        ? [
                            <Button
                              type="text"
                              danger
                              size="small"
                              onClick={() => handleDeleteComment(recording.id, comment.id)}
                            >
                              删除
                            </Button>,
                          ]
                        : []
                    }
                  >
                    <List.Item.Meta
                      avatar={<Avatar icon={<UserOutlined />} src={undefined} />}
                      title={
                        <Space>
                          <Text strong style={{ fontSize: 12 }}>{comment.username}</Text>
                          <Text type="secondary" style={{ fontSize: 11 }}>
                            {formatTimeAgo(comment.created_at)}
                          </Text>
                        </Space>
                      }
                      description={<Text style={{ fontSize: 13 }}>{comment.content}</Text>}
                    />
                  </List.Item>
                )}
              />
            ) : (
              <Text type="secondary" style={{ fontSize: 12 }}>暂无评论，快来抢沙发~</Text>
            )}
          </div>
        )}
      </div>
    );
  };

  // 构建系统音频区域 - 单一卡片形式
  const buildSystemAudioSection = () => {
    const systemRecordings = getSystemRecordings();

    // 按方言分组
    const grouped: Record<string, RecitationItem[]> = {};
    systemRecordings.forEach(r => {
      const key = r.dialect || 'default';
      if (!grouped[key]) grouped[key] = [];
      grouped[key].push(r);
    });

    const dialectCodes = Object.keys(grouped);

    if (dialectCodes.length === 0) {
      return (
        <div style={{ padding: 40, textAlign: 'center' }}>
          <Empty description="暂无朗诵音频" image={Empty.PRESENTED_IMAGE_SIMPLE}>
            <Button type="primary" icon={<SoundOutlined />} onClick={handleRecord}>
              录制朗诵
            </Button>
          </Empty>
        </div>
      );
    }

    // 默认选中第一个方言
    const currentActiveDialect = activeDialect && dialectCodes.includes(activeDialect)
      ? activeDialect
      : dialectCodes[0];

    const activeDialectData = grouped[currentActiveDialect] || null;
    const activeDialectInfo = dialects.find(d => d.code === currentActiveDialect) || null;

    return (
      <div style={{ padding: 16 }}>
        {/* 可用方言标签 */}
        <div style={{ marginBottom: 16 }}>
          <Text strong style={{ color: '#8B0000', display: 'block', marginBottom: 10 }}>
            可用方言 ({dialectCodes.length})
          </Text>
          <Space wrap size={4}>
            {dialectCodes.map((dialectCode) => {
              const recordings = grouped[dialectCode];
              const isActive = currentActiveDialect === dialectCode;
              const dialect = dialects.find(d => d.code === dialectCode);

              return (
                <Tag
                  key={dialectCode}
                  color={getDialectColor(dialectCode)}
                  style={{
                    cursor: 'pointer',
                    borderRadius: 4,
                    padding: '2px 8px',
                    opacity: isActive ? 1 : 0.6,
                    border: isActive ? `2px solid ${getDialectColor(dialectCode)}` : '1px solid transparent',
                    fontSize: 12,
                  }}
                  onClick={() => setActiveDialect(dialectCode)}
                >
                  {dialect?.name || getDialectName(dialectCode)}
                  <span style={{ marginLeft: 4, opacity: 0.7 }}>({recordings.length})</span>
                </Tag>
              );
            })}
          </Space>
        </div>

        {/* 方言信息 */}
        {currentActiveDialect && activeDialectData && activeDialectData.length > 0 && (
          <div
            style={{
              padding: 12,
              background: `${getDialectColor(currentActiveDialect)}08`,
              borderRadius: 8,
              border: `1px solid ${getDialectColor(currentActiveDialect)}25`,
              marginBottom: 16,
            }}
          >
            <Text strong style={{ color: '#8B0000', fontSize: 13, display: 'block', marginBottom: 8 }}>
              <InfoCircleOutlined style={{ marginRight: 4 }} />
              方言信息
            </Text>
            {(() => {
              const dialectAttrs = getDialectAttributes(currentActiveDialect);
              return (
                <div>
                  <Space wrap size={4} style={{ marginBottom: 8 }}>
                    <Tag color={getDialectColor(currentActiveDialect)} style={{ fontSize: 12 }}>
                      {activeDialectInfo?.name || getDialectName(currentActiveDialect)}
                    </Tag>
                    <Text type="secondary" style={{ fontSize: 12 }}>
                      {dialectAttrs.languageFamily || '未知'}
                    </Text>
                  </Space>
                  <Text style={{ fontSize: 12, color: '#666' }}>
                    {dialectAttrs.characteristics || '暂无信息'}
                  </Text>
                  {dialectAttrs.features && dialectAttrs.features.length > 0 && (
                    <div style={{ marginTop: 6 }}>
                      {dialectAttrs.features.slice(0, 4).map((feature, idx) => (
                        <Tag key={idx} color={getDialectColor(currentActiveDialect)} style={{ opacity: 0.7, fontSize: 11 }}>
                          {feature}
                        </Tag>
                      ))}
                    </div>
                  )}
                </div>
              );
            })()}
          </div>
        )}

        {/* 播放朗诵 */}
        {activeDialectData && activeDialectData.length > 0 ? (
          <div>
            <Text strong style={{ color: '#8B0000', fontSize: 13, display: 'block', marginBottom: 10 }}>
              <PlayCircleOutlined style={{ marginRight: 4 }} />
              播放朗诵
            </Text>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {activeDialectData.map((recording, idx) => (
                <Button
                  key={recording.id || idx}
                  type={idx === 0 ? 'primary' : 'default'}
                  icon={<PlayCircleOutlined style={{ fontSize: 16 }} />}
                  size="large"
                  block
                  onClick={() => handlePlayAudio(recording)}
                  disabled={!recording.audio_url}
                  style={{
                    background: idx === 0 ? getDialectColor(currentActiveDialect) : undefined,
                    borderColor: idx === 0 ? getDialectColor(currentActiveDialect) : undefined,
                    borderRadius: 8,
                    height: 44,
                    fontSize: 14,
                  }}
                >
                  {recording.audio_url
                    ? `${activeDialectInfo?.name || getDialectName(currentActiveDialect)}朗诵`
                    : '暂无音频'}
                  {recording.recitation_type === 'ai' && (
                    <Tag color="purple" style={{ marginLeft: 8, fontSize: 10 }}>AI</Tag>
                  )}
                </Button>
              ))}
            </div>
          </div>
        ) : (
          <div style={{ padding: 20, textAlign: 'center' }}>
            <Text type="secondary">该方言暂无音频</Text>
          </div>
        )}
      </div>
    );
  };

  // 构建读者朗诵区域 - 放在诗词和系统音频整体下面
  const buildReaderRecordingsSection = () => {
    const readerRecordings = getReaderRecordings();
    const hasSystemAudio = getSystemRecordings().length > 0;

    return (
      <Card
        style={{
          borderRadius: 12,
          marginTop: 24,
          background: readerRecordings.length > 0
            ? 'linear-gradient(135deg, #f6ffed 0%, #ffffff 100%)'
            : 'linear-gradient(135deg, #fff7e6 0%, #ffffff 100%)',
          border: readerRecordings.length > 0
            ? '1px solid #b7eb8f'
            : '1px solid #ffe7ba',
        }}
        styles={{ body: { padding: '20px 24px' } }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <Title level={5} style={{
            color: readerRecordings.length > 0 ? '#52c41a' : '#fa8c16',
            margin: 0
          }}>
            <UserOutlined /> 读者朗诵 {readerRecordings.length > 0 && `(${readerRecordings.length})`}
          </Title>
        </div>

        {readerRecordings.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {readerRecordings.map((recording) => (
              <ReaderAudioCard key={recording.id} recording={recording} />
            ))}
          </div>
        ) : (
          <div
            style={{
              textAlign: 'center',
              padding: '32px 20px',
              background: readerRecordings.length === 0 && hasSystemAudio
                ? '#fff7e6'
                : '#fafafa',
              borderRadius: 8,
              border: '1px dashed #d9d9d9',
            }}
          >
            <SoundOutlined style={{ fontSize: 40, color: '#fa8c16', marginBottom: 12 }} />
            <div style={{ marginBottom: 16 }}>
              <Text style={{ fontSize: 15, color: '#666', display: 'block', marginBottom: 8 }}>
                暂无读者朗诵，快来成为第一位朗诵者吧！
              </Text>
              <Text type="secondary" style={{ fontSize: 13 }}>
                用您的家乡话朗诵这首诗，分享独特的方言韵味
              </Text>
            </div>
            <Button
              type="primary"
              icon={<AudioOutlined />}
              onClick={handleRecord}
              style={{
                background: '#fa8c16',
                borderColor: '#fa8c16',
                borderRadius: 8,
                height: 40,
                paddingInline: 24,
              }}
            >
              立即录制朗诵
            </Button>
          </div>
        )}
      </Card>
    );
  };

  // 构建方言标签页数据（旧版，保留兼容性）
  const dialectTabs = () => {
    const tabs: { key: string; label: React.ReactNode; children: React.ReactNode }[] = [];
    const groupedKeys = Object.keys(groupedRecitations);

    if (groupedKeys.length > 0) {
      groupedKeys.forEach((dialectCode) => {
        const group = groupedRecitations[dialectCode];
        tabs.push({
          key: dialectCode,
          label: (
            <Space>
              <span style={{ color: getDialectColor(dialectCode) }}>
                {group.dialect_name || getDialectName(dialectCode)}
              </span>
              <Tag color={group.recordings.length > 1 ? 'blue' : 'default'} style={{ marginLeft: 4 }}>
                {group.recordings.length}
              </Tag>
            </Space>
          ),
          children: (
            <div style={{ padding: '16px 24px' }}>
              {group.recordings.map((recording, idx) => (
                <div
                  key={recording.id || idx}
                  style={{
                    marginBottom: idx < group.recordings.length - 1 ? 12 : 0,
                    paddingBottom: idx < group.recordings.length - 1 ? 12 : 0,
                    borderBottom: idx < group.recordings.length - 1 ? '1px solid #f0f0f0' : 'none',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                    <Space wrap>
                      {isSystemAudio(recording) ? (
                        <Tag color="blue" icon={<AudioOutlined />}>系统音频</Tag>
                      ) : (
                        <Tag color="green" icon={<UserOutlined />}>读者朗诵</Tag>
                      )}
                      <Tag color={recording.recitation_type === 'ai' ? 'purple' : 'orange'}>
                        {recording.recitation_type === 'ai' ? 'AI合成' : '真人朗读'}
                      </Tag>
                      {recording.voice_name && (
                        <Text type="secondary" style={{ fontSize: 12 }}>音色: {recording.voice_name}</Text>
                      )}
                      {recording.username && (
                        <Text type="secondary" style={{ fontSize: 12 }}>@{recording.username}</Text>
                      )}
                    </Space>
                    <Space>
                      {recording.duration && (
                        <Text type="secondary" style={{ fontSize: 12 }}>
                          {Math.floor(recording.duration / 60)}:{String(Math.floor(recording.duration % 60)).padStart(2, '0')}
                        </Text>
                      )}
                      <Tooltip title={isAuthenticated ? '点赞' : '请先登录'}>
                        <Button
                          type="text"
                          icon={recording.is_liked ? <HeartFilled style={{ color: '#ff4d4f' }} /> : <HeartOutlined />}
                          onClick={() => handleLike(recording)}
                          style={{ color: recording.is_liked ? '#ff4d4f' : undefined }}
                        >
                          {recording.like_count || 0}
                        </Button>
                      </Tooltip>
                    </Space>
                  </div>
                  <Button
                    type={idx === 0 ? 'primary' : 'default'}
                    icon={<AudioOutlined />}
                    size="large"
                    block
                    onClick={() => handlePlayAudio(recording)}
                    disabled={!recording.audio_url}
                    style={idx === 0 ? { background: getDialectColor(dialectCode), borderColor: getDialectColor(dialectCode) } : {}}
                  >
                    {recording.audio_url ? `播放${group.dialect_name || getDialectName(dialectCode)}版本` : '暂无音频'}
                  </Button>
                  <CommentSection recording={recording} />
                </div>
              ))}
            </div>
          ),
        });
      });
    } else {
      tabs.push({
        key: 'mandarin',
        label: <Space><span style={{ color: getDialectColor('mandarin') }}>普通话</span></Space>,
        children: (
          <div style={{ padding: '16px 24px' }}>
            <Empty description="暂无音频" />
          </div>
        ),
      });
    }

    return tabs;
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '200px 0' }}>
        <Spin size="large" />
      </div>
    );
  }

  if (!poem) {
    return <Empty description="诗作不存在" />;
  }

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '24px 24px 60px' }}>
      {/* 面包屑导航 - 返回按钮靠右 */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <Breadcrumb
          items={[
            { title: <Link to="/">首页</Link> },
            { title: <Link to="/poems">诗库</Link> },
            { title: poem.title },
          ]}
        />
        <Button
          type="text"
          size="small"
          icon={<LeftOutlined />}
          onClick={() => window.history.back()}
        >
          返回
        </Button>
      </div>

      <Row gutter={[32, 32]}>
        {/* 左侧 - 诗作内容 */}
        <Col xs={24} lg={14}>
          <Card
            style={{
              borderRadius: 12,
              background: '#fff',
              minHeight: 380,
            }}
            styles={{ body: { padding: 32 } }}
          >
            {/* 标题和作者 */}
            <div style={{ textAlign: 'center', marginBottom: 32 }}>
              <Title level={1} style={{ fontFamily: 'var(--font-title)', marginBottom: 8 }}>
                {poem.title}
              </Title>
              <Space size={16}>
                <Tag icon={<UserOutlined />}>{poem.dynasty} · {poem.author}</Tag>
                <Tag>{poem.genre}</Tag>
                {poem.is_featured && <Tag color="#8B0000">精选</Tag>}
              </Space>
            </div>

            <Divider />

            {/* 诗句展示 */}
            <div
              style={{
                fontFamily: 'var(--font-title)',
                fontSize: 24,
                lineHeight: 2.4,
                textAlign: 'center',
                marginBottom: 32,
                letterSpacing: '0.15em',
              }}
            >
              {poem.content.split('。').filter(Boolean).map((line, index) => (
                <div key={index}>{line}</div>
              ))}
            </div>

            <Divider />

            {/* 写作地点 */}
            {poem.location && (poem.location.province || poem.location.city) && (
              <div style={{ marginBottom: 24 }}>
                <Title level={5} style={{ color: '#8B0000', marginBottom: 12 }}>
                  <PushpinOutlined /> 写作地点
                </Title>
                <Space wrap>
                  {poem.location.province && (
                    <Tag color="blue">{poem.location.province}</Tag>
                  )}
                  {poem.location.city && (
                    <Tag color="cyan">{poem.location.city}</Tag>
                  )}
                  {poem.location.detail && (
                    <Text style={{ color: '#666' }}>{poem.location.detail}</Text>
                  )}
                </Space>
              </div>
            )}

            {/* 创作背景 */}
            {poem.background && (
              <div style={{ marginBottom: 24 }}>
                <Title level={5} style={{ color: '#8B0000', marginBottom: 12 }}>
                  <EnvironmentOutlined /> 创作背景
                </Title>
                <Paragraph style={{ color: '#666', lineHeight: 1.8 }}>
                  {poem.background}
                </Paragraph>
              </div>
            )}

            {/* 诗文赏析 */}
            {poem.appreciation && (
              <div>
                <Title level={5} style={{ color: '#8B0000', marginBottom: 12 }}>
                  <BookOutlined /> 诗文赏析
                </Title>
                <Paragraph style={{ color: '#666', lineHeight: 1.8 }}>
                  {poem.appreciation}
                </Paragraph>
              </div>
            )}
          </Card>
        </Col>

        {/* 右侧 - 诗词朗诵卡片 */}
        <Col xs={24} lg={10}>
          <Card
            style={{
              borderRadius: 12,
              height: '100%',
              minHeight: 400,
              background: 'transparent',
              border: 'none',
              boxShadow: 'none',
            }}
            styles={{ body: { padding: 0 } }}
          >
            {/* 诗词朗诵卡片内部 - 顶部操作按钮 */}
            <div
              style={{
                padding: '12px 16px',
                borderBottom: '1px solid #f0f0f0',
                background: 'transparent',
                borderRadius: '12px 12px 0 0',
                display: 'flex',
                justifyContent: 'flex-end',
              }}
            >
              <Space size={8}>
                <Button
                  icon={<HeartOutlined />}
                  onClick={handleFavorite}
                  type={favoriteIds.includes(poem.id) ? 'primary' : 'default'}
                  size="small"
                  style={{
                    background: favoriteIds.includes(poem.id) ? '#8B0000' : undefined,
                    borderColor: favoriteIds.includes(poem.id) ? '#8B0000' : undefined,
                  }}
                >
                  收藏
                </Button>
                <Button icon={<ShareAltOutlined />} size="small" onClick={handleShare}>
                  分享
                </Button>
                <Button icon={<DownloadOutlined />} size="small" onClick={handleGenerateCard}>
                  生成卡片
                </Button>
              </Space>
            </div>

            {/* 系统音频区域 */}
            {buildSystemAudioSection()}
          </Card>
        </Col>
      </Row>

      {/* 读者朗诵区域 - 放在诗词和系统音频整体下面 */}
      {buildReaderRecordingsSection()}

      {/* 音频播放器 */}
      <AudioPlayer />

      {/* 录制弹窗 */}
      <Modal
        title={
          <Space>
            <AudioOutlined style={{ color: '#8B0000' }} />
            <span>录制朗诵 - {poem?.title}</span>
          </Space>
        }
        open={recordModalVisible}
        onCancel={() => setRecordModalVisible(false)}
        footer={null}
        width={520}
        destroyOnHidden
      >
        <div style={{ padding: '20px 0' }}>
          {/* 方言位置 */}
          <div style={{ marginBottom: 20 }}>
            <Text strong style={{ display: 'block', marginBottom: 8, color: '#8B0000' }}>
              方言所在地 <Text type="danger">*</Text>
            </Text>
            <Space.Compact style={{ width: '100%' }}>
              <Select
                placeholder="省"
                value={dialectProvince}
                onChange={setDialectProvince}
                style={{ width: '50%' }}
                options={[
                  { value: '北京', label: '北京' },
                  { value: '天津', label: '天津' },
                  { value: '上海', label: '上海' },
                  { value: '重庆', label: '重庆' },
                  { value: '河北', label: '河北' },
                  { value: '山西', label: '山西' },
                  { value: '辽宁', label: '辽宁' },
                  { value: '吉林', label: '吉林' },
                  { value: '黑龙江', label: '黑龙江' },
                  { value: '江苏', label: '江苏' },
                  { value: '浙江', label: '浙江' },
                  { value: '安徽', label: '安徽' },
                  { value: '福建', label: '福建' },
                  { value: '江西', label: '江西' },
                  { value: '山东', label: '山东' },
                  { value: '河南', label: '河南' },
                  { value: '湖北', label: '湖北' },
                  { value: '湖南', label: '湖南' },
                  { value: '广东', label: '广东' },
                  { value: '广西', label: '广西' },
                  { value: '海南', label: '海南' },
                  { value: '四川', label: '四川' },
                  { value: '贵州', label: '贵州' },
                  { value: '云南', label: '云南' },
                  { value: '陕西', label: '陕西' },
                  { value: '甘肃', label: '甘肃' },
                  { value: '青海', label: '青海' },
                  { value: '内蒙古', label: '内蒙古' },
                  { value: '宁夏', label: '宁夏' },
                  { value: '新疆', label: '新疆' },
                  { value: '西藏', label: '西藏' },
                  { value: '香港', label: '香港' },
                  { value: '澳门', label: '澳门' },
                  { value: '台湾', label: '台湾' },
                ]}
              />
              <Select
                placeholder="市"
                value={dialectCity}
                onChange={setDialectCity}
                style={{ width: '50%' }}
                options={[]}
              />
            </Space.Compact>
            <Input
              placeholder="具体地址（选填）"
              value={dialectAddress}
              onChange={(e) => setDialectAddress(e.target.value)}
              style={{ marginTop: 8 }}
            />
          </div>

          {/* 方言选择 */}
          <div style={{ marginBottom: 20 }}>
            <Text strong style={{ display: 'block', marginBottom: 12 }}>选择方言：</Text>
            {dialectGroups.length > 0 ? (
              <div style={{ maxHeight: 200, overflowY: 'auto' }}>
                {dialectGroups.map((group: any) => (
                  <div key={group.group_code || group.group_name} style={{ marginBottom: 12 }}>
                    <div
                      style={{
                        fontSize: 12,
                        fontWeight: 'bold',
                        color: group.group_color || '#8B0000',
                        marginBottom: 6,
                        paddingLeft: 4,
                        borderLeft: `3px solid ${group.group_color || '#8B0000'}`,
                      }}
                    >
                      {group.group_name}
                    </div>
                    <Space wrap size={4}>
                      {group.dialects.map((dialect: any) => (
                        <Tag
                          key={dialect.code}
                          color={selectedDialect === dialect.code ? (dialect.color || '#8B0000') : undefined}
                          style={{
                            cursor: 'pointer',
                            margin: 0,
                            padding: '4px 12px',
                            borderRadius: 4,
                            border: selectedDialect === dialect.code
                              ? `1px solid ${dialect.color || '#8B0000'}`
                              : '1px solid #d9d9d9',
                          }}
                          onClick={() => {
                            setSelectedDialect(dialect.code);
                            setSelectedDialectName(dialect.name);
                          }}
                        >
                          {dialect.name}
                        </Tag>
                      ))}
                    </Space>
                  </div>
                ))}
              </div>
            ) : (
              <Select
                value={selectedDialect}
                onChange={(val, option: any) => {
                  setSelectedDialect(val);
                  setSelectedDialectName(option?.label?.toString() || val);
                }}
                style={{ width: '100%' }}
                options={[
                  { value: 'mandarin', label: '普通话' },
                  { value: 'sichuan', label: '四川话' },
                  { value: 'cantonese', label: '粤语' },
                  { value: 'wu', label: '吴语' },
                  { value: 'minnan', label: '闽南语' },
                  { value: 'shanghai', label: '上海话' },
                  { value: 'dongbei', label: '东北话' },
                  { value: 'shandong', label: '山东话' },
                  { value: 'tianjin', label: '天津话' },
                ]}
              />
            )}
            {selectedDialect && (
              <Text type="secondary" style={{ fontSize: 12, marginTop: 8, display: 'block' }}>
                已选择：{selectedDialectName}
              </Text>
            )}
          </div>

          {isRecordingComplete ? (
            <div>
              <div style={{ textAlign: 'center', marginBottom: 16 }}>
                <CheckOutlined style={{ fontSize: 24, color: '#52c41a', marginBottom: 16 }} />
                <div>
                  <Text strong style={{ fontSize: 16 }}>录音完成</Text>
                </div>
              </div>
              <div style={{ marginBottom: 16 }}>
                <audio src={audioUrl || ''} controls style={{ width: '100%' }} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'center', gap: 16 }}>
                <Button
                  type="primary"
                  icon={<CheckOutlined />}
                  onClick={uploadRecording}
                  loading={isUploading}
                  style={{ background: '#8B0000', borderColor: '#8B0000' }}
                >
                  上传录音
                </Button>
                <Button
                  icon={<CloseOutlined />}
                  onClick={() => {
                    setIsRecordingComplete(false);
                    setAudioBlob(null);
                    if (audioUrl) URL.revokeObjectURL(audioUrl);
                    setAudioUrl(null);
                  }}
                >
                  重新录音
                </Button>
              </div>
            </div>
          ) : (
            <div>
              {isRecording ? (
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 48, color: '#ff4d4f', marginBottom: 16 }}>
                    <AudioOutlined />
                  </div>
                  <div style={{ fontSize: 36, fontWeight: 'bold', marginBottom: 16 }}>
                    {formatTime(recordingTime)}
                  </div>
                  <Progress percent={Math.min((recordingTime / 60) * 100, 100)} showInfo={false} strokeColor="#8B0000" />
                  <Button
                    type="primary"
                    danger
                    icon={<CloseOutlined />}
                    onClick={stopRecording}
                    size="large"
                    style={{ marginTop: 24 }}
                  >
                    停止录音
                  </Button>
                </div>
              ) : (
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 48, color: '#8B0000', marginBottom: 16 }}>
                    <AudioMutedOutlined />
                  </div>
                  <Button
                    type="primary"
                    icon={<AudioOutlined />}
                    onClick={startRecording}
                    size="large"
                    style={{ background: '#8B0000', borderColor: '#8B0000', padding: '0 32px', height: 48 }}
                  >
                    开始录音
                  </Button>
                  <div style={{ marginTop: 16 }}>
                    <Text type="secondary" style={{ fontSize: 12 }}>
                      录音将自动转换为 MP3 格式
                    </Text>
                  </div>
                </div>
              )}
            </div>
          )}

          {!isAuthenticated && (
            <div style={{ marginTop: 16, textAlign: 'center' }}>
              <Text type="warning">请先登录后再上传录音</Text>
            </div>
          )}
        </div>
      </Modal>

      {/* 海报生成弹窗 */}
      <Modal
        title={
          <Space>
            <DownloadOutlined style={{ color: '#8B0000' }} />
            <span>生成诗词卡片</span>
          </Space>
        }
        open={posterModalVisible}
        onCancel={() => setPosterModalVisible(false)}
        footer={null}
        width={480}
        destroyOnHidden
      >
        <div style={{ padding: '16px 0' }}>
          {/* 样式选择 */}
          <div style={{ marginBottom: 24 }}>
            <Text strong style={{ display: 'block', marginBottom: 12 }}>
              选择卡片样式
            </Text>
            <Radio.Group
              value={posterStyle}
              onChange={(e: RadioChangeEvent) => setPosterStyle(e.target.value)}
              buttonStyle="solid"
              style={{ width: '100%' }}
            >
              <Radio.Button value="classic" style={{ width: '33.33%', textAlign: 'center' }}>
                古典
              </Radio.Button>
              <Radio.Button value="dark" style={{ width: '33.33%', textAlign: 'center' }}>
                暗色
              </Radio.Button>
              <Radio.Button value="green" style={{ width: '33.33%', textAlign: 'center' }}>
                山水
              </Radio.Button>
            </Radio.Group>
          </div>

          {/* 音频选择 */}
          <div style={{ marginBottom: 24 }}>
            <Text strong style={{ display: 'block', marginBottom: 12 }}>
              选择二维码对应的音频
            </Text>
            <Select
              style={{ width: '100%' }}
              value={selectedQRCodeAudio}
              onChange={setSelectedQRCodeAudio}
              placeholder="选择要生成二维码的音频"
            >
              <Select.Option value="poem">
                <Space>
                  <span>📄</span>
                  <span>诗词详情页（包含所有音频）</span>
                </Space>
              </Select.Option>
              {recitations
                .filter((r) => r.audio_url)
                .map((recording) => (
                  <Select.Option key={recording.id} value={recording.audio_url!}>
                    <Space>
                      <span>🎵</span>
                      <span>
                        {recording.recitation_type === 'ai' ? 'AI' : '真人'}
                        {getDialectName(recording.dialect || '')}
                        {recording.voice_name ? ` · ${recording.voice_name}` : ''}
                      </span>
                    </Space>
                  </Select.Option>
                ))}
            </Select>
          </div>

          {/* 海报预览 */}
          <div style={{ marginBottom: 24, textAlign: 'center' }}>
            <div style={{
              display: 'inline-block',
              border: '1px solid #d9d9d9',
              borderRadius: 8,
              overflow: 'hidden',
              transform: 'scale(0.8)',
              transformOrigin: 'top center',
            }}>
              {/* 使用内联样式临时展示海报 */}
              <div
                ref={posterRef}
                style={{
                  width: 375,
                  minHeight: 650,
                  padding: '40px 28px',
                  background:
                    posterStyle === 'classic'
                      ? 'linear-gradient(135deg, #F5F0E6 0%, #E8E0D0 100%)'
                      : posterStyle === 'dark'
                      ? 'linear-gradient(135deg, #1A1A1A 0%, #2D2D2D 100%)'
                      : 'linear-gradient(135deg, #2E7D32 0%, #1B5E20 50%, #0D3310 100%)',
                  color: posterStyle === 'green' ? '#fff' : '#333',
                  fontFamily: 'Kaiti, STKaiti, KaiTi, serif',
                  textAlign: 'center',
                }}
              >
                {/* 标题 */}
                <h1 style={{
                  fontSize: 28,
                  fontWeight: 'bold',
                  margin: '0 0 12px 0',
                  color: posterStyle === 'classic' ? '#8B0000' : '#fff',
                }}>
                  {poem?.title}
                </h1>
                {/* 作者 */}
                <div style={{
                  fontSize: 14,
                  color: posterStyle === 'classic' ? '#666' : '#D4A574',
                  marginBottom: 20,
                }}>
                  {poem?.author} · {poem?.dynasty}
                </div>
                {/* 内容 */}
                <div style={{
                  background: posterStyle === 'classic'
                    ? 'rgba(255, 255, 255, 0.7)'
                    : 'rgba(255, 255, 255, 0.1)',
                  borderRadius: 12,
                  padding: 20,
                  marginBottom: 20,
                  color: posterStyle === 'classic' ? '#333' : '#F5F0E6',
                }}>
                  <p style={{ margin: 0, lineHeight: 2, fontSize: 16 }}>
                    {poem?.content?.split('\n')[0]}
                  </p>
                  <p style={{ margin: '8px 0 0 0', lineHeight: 2, fontSize: 16 }}>
                    {poem?.content?.split('\n')[1]}
                  </p>
                </div>
                {/* 地点 */}
                {poem?.location && (
                  <div style={{
                    fontSize: 13,
                    color: posterStyle === 'classic' ? '#666' : 'rgba(255,255,255,0.7)',
                    marginBottom: 16,
                  }}>
                    📍 {poem.location.province}{poem.location.city && ` · ${poem.location.city}`}
                  </div>
                )}
                {/* 音频信息 */}
                {(audioTypes.length > 0 || recitations.length > 0) && (
                  <div style={{
                    marginBottom: 16,
                  }}>
                    {/* 音频类型标签 */}
                    {audioTypes.length > 0 && (
                      <div style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        justifyContent: 'center',
                        gap: 6,
                        marginBottom: recitations.length > 0 ? 8 : 0,
                      }}>
                        {audioTypes.slice(0, 4).map((type) => (
                          <span
                            key={type}
                            style={{
                              fontSize: 11,
                              padding: '3px 8px',
                              borderRadius: 10,
                              background: posterStyle === 'classic'
                                ? 'rgba(139, 0, 0, 0.08)'
                                : 'rgba(212, 165, 116, 0.2)',
                              color: posterStyle === 'classic' ? '#8B0000' : '#D4A574',
                              border: `1px solid ${posterStyle === 'classic' ? 'rgba(139, 0, 0, 0.2)' : 'rgba(212, 165, 116, 0.3)'}`,
                            }}
                          >
                            🎵 {getDialectName(type)}
                          </span>
                        ))}
                        {audioTypes.length > 4 && (
                          <span style={{
                            fontSize: 11,
                            padding: '3px 6px',
                            color: posterStyle === 'classic' ? '#999' : 'rgba(255,255,255,0.5)',
                          }}>
                            +{audioTypes.length - 4}
                          </span>
                        )}
                      </div>
                    )}
                    {/* 读者朗诵数量 */}
                    {recitations.length > 0 && (
                      <div style={{
                        fontSize: 12,
                        color: posterStyle === 'classic' ? '#8B0000' : '#4CAF50',
                        marginTop: 4,
                      }}>
                        👥 {recitations.length} 位读者已朗诵
                      </div>
                    )}
                  </div>
                )}
                {/* 二维码区域 */}
                <div style={{
                  marginBottom: 16,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 6,
                }}>
                  <div style={{
                    padding: 8,
                    background: '#fff',
                    borderRadius: 8,
                    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                  }}>
                    <QRCodeSVG
                      value={
                        selectedQRCodeAudio === 'poem'
                          ? `${window.location.origin}/poems/${poem?.id}`
                          : selectedQRCodeAudio
                      }
                      size={64}
                      level="M"
                      includeMargin={false}
                      bgColor="#ffffff"
                      fgColor={posterStyle === 'classic' ? '#8B0000' : '#333333'}
                    />
                  </div>
                  <span style={{
                    fontSize: 11,
                    color: posterStyle === 'classic' ? '#666' : 'rgba(255,255,255,0.7)',
                  }}>
                    {selectedQRCodeAudio === 'poem' ? '扫码查看详情' : '扫码听朗诵'}
                  </span>
                </div>
                {/* 水印 */}
                <div style={{
                  fontSize: 11,
                  color: posterStyle === 'classic' ? '#999' : 'rgba(255,255,255,0.5)',
                }}>
                  诗词方言 · 方言唐诗
                </div>
              </div>
            </div>
          </div>

          {/* 操作按钮 */}
          <div style={{ textAlign: 'center' }}>
            <Space>
              {!isCardGenerated ? (
                <Button
                  type="primary"
                  icon={<CheckOutlined />}
                  onClick={handleConfirmGenerateCard}
                  loading={generatingPoster}
                  style={{ background: '#52c41a', borderColor: '#52c41a' }}
                >
                  确认生成
                </Button>
              ) : (
                <Button
                  type="primary"
                  icon={<DownloadOutlined />}
                  onClick={handleDownloadCard}
                  style={{ background: '#8B0000', borderColor: '#8B0000' }}
                >
                  下载卡片
                </Button>
              )}
              <Button
                onClick={() => {
                  setPosterModalVisible(false);
                  setIsCardGenerated(false);
                  setGeneratedImageUrl('');
                }}
              >
                关闭
              </Button>
            </Space>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default PoemDetailPage;
