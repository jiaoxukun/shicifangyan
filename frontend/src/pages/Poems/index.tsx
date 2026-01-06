// 诗词方言 - 诗库页面

import React, { useEffect, useState, useRef, useCallback } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Row,
  Col,
  Card,
  Typography,
  Button,
  Space,
  Tag,
  Input,
  Select,
  Pagination,
  Spin,
  Empty,
  Table,
  Tooltip,
  Modal,
  Progress,
  Avatar,
  App,
} from 'antd';
import {
  SearchOutlined,
  BookOutlined,
  HeartOutlined,
  AudioOutlined,
  ReadOutlined,
  UnorderedListOutlined,
  AppstoreOutlined,
  EnvironmentOutlined,
  SoundOutlined,
  PlayCircleOutlined,
  StopOutlined,
  CheckOutlined,
  CloseOutlined,
  CompassOutlined,
} from '@ant-design/icons';
import { useFavoriteStore, useUserStore, useDialectStore } from '@/store';

const { Title, Text } = Typography;
const { Search } = Input;

// 题材选项
const GENRE_OPTIONS = [
  { value: '', label: '全部题材' },
  { value: '五言绝句', label: '五言绝句' },
  { value: '七言绝句', label: '七言绝句' },
  { value: '五言律诗', label: '五言律诗' },
  { value: '七言律诗', label: '七言律诗' },
  { value: '五言古诗', label: '五言古诗' },
  { value: '七言古诗', label: '七言古诗' },
  { value: '词', label: '词' },
  { value: '曲', label: '曲' },
];

// 朝代选项
const DYNASTY_OPTIONS = [
  { value: '', label: '全部朝代' },
  { value: '唐', label: '唐' },
  { value: '宋', label: '宋' },
  { value: '元', label: '元' },
  { value: '明', label: '明' },
  { value: '清', label: '清' },
];

// 方言大类定义（中国汉语方言十大分区）- 从 API 获取，保留默认值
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

const defaultDialectGroups: DialectGroupData[] = [
  {
    code: 'guanhua',
    name: '官话方言',
    color: '#667eea',
    region: '长江以北及西南广大区域（70%以上）',
    dialects: [
      { code: 'dongbei', name: '东北官话', province: '东北三省' },
      { code: 'beijing', name: '北京官话', province: '北京、天津' },
      { code: 'jilu', name: '冀鲁官话', province: '河北、山东' },
      { code: 'jiaoliao', name: '胶辽官话', province: '山东半岛、辽东半岛' },
      { code: 'zhongyuan', name: '中原官话', province: '河南、陕西、甘肃等' },
      { code: 'lanyin', name: '兰银官话', province: '甘肃、宁夏、新疆' },
      { code: 'southwest', name: '西南官话', province: '四川、云南、贵州、湖北大部' },
      { code: 'jianghuai', name: '江淮官话', province: '安徽中北部、江苏中北部' },
    ]
  },
  {
    code: 'wu',
    name: '吴方言',
    color: '#4facfe',
    region: '上海、浙江、江苏南部（8.4%）',
    dialects: [
      { code: 'taihu', name: '太湖片', province: '上海、苏州、无锡' },
      { code: 'taizhou', name: '台州片', province: '浙江台州' },
      { code: 'oujiang', name: '瓯江片', province: '浙江温州' },
    ]
  },
  {
    code: 'yue',
    name: '粤方言',
    color: '#f5576c',
    region: '广东、广西东南部（5%）',
    dialects: [
      { code: 'guangfu', name: '广府片', province: '广州、香港、澳门' },
      { code: 'siyi', name: '四邑片', province: '江门、珠海' },
      { code: 'gaoyang', name: '高阳片', province: '湛江、茂名' },
    ]
  },
  {
    code: 'min',
    name: '闽方言',
    color: '#4fd1c5',
    region: '福建、台湾、广东潮汕（5-6%）',
    dialects: [
      { code: 'minnan', name: '闽南语', province: '厦门、泉州、潮汕、台湾' },
      { code: 'mindong', name: '闽东语', province: '福州、宁德' },
      { code: 'minbei', name: '闽北语', province: '南平、建瓯' },
    ]
  },
  {
    code: 'hakka',
    name: '客家方言',
    color: '#ed8936',
    region: '粤东、闽西、赣南、台湾（4%）',
    dialects: [
      { code: 'yue_tai', name: '粤台片', province: '梅州、惠州' },
      { code: 'yuezhong', name: '粤中片', province: '河源、韶关' },
      { code: 'tingzhou', name: '汀州片', province: '福建长汀' },
    ]
  },
  {
    code: 'xiang',
    name: '湘方言',
    color: '#9b59b6',
    region: '湖南大部（5%）',
    dialects: [
      { code: 'newxiang', name: '新湘语', province: '长沙、株洲' },
      { code: 'laoxiang', name: '老湘语', province: '娄底、邵阳' },
    ]
  },
  {
    code: 'gan',
    name: '赣方言',
    color: '#34495e',
    region: '江西大部、湖南东部（2.4%）',
    dialects: [
      { code: 'changjing', name: '昌靖片', province: '南昌、九江' },
      { code: 'yiliu', name: '宜浏片', province: '宜春、浏阳' },
      { code: 'jicha', name: '吉茶片', province: '吉安、茶陵' },
    ]
  },
  {
    code: 'jin',
    name: '晋语',
    color: '#e74c3c',
    region: '山西、内蒙古西部、陕西北部',
    dialects: [
      { code: 'bingzhou', name: '并州片', province: '太原、晋中' },
      { code: 'lvliang', name: '吕梁片', province: '吕梁' },
      { code: 'shangdang', name: '上党片', province: '长治、晋城' },
    ]
  },
  {
    code: 'hui',
    name: '徽语',
    color: '#1abc9c',
    region: '安徽南部、浙江西部',
    dialects: [
      { code: 'jixie', name: '绩歙片', province: '绩溪、歙县' },
      { code: 'xiuyi', name: '休黟片', province: '休宁、黟县' },
    ]
  },
  {
    code: 'pinghua',
    name: '平话',
    color: '#95a5a6',
    region: '广西部分地区',
    dialects: [
      { code: 'pinghua', name: '平话', province: '桂林、柳州、南宁' },
    ]
  },
];

// 将方言列表扁平化为选择器选项（从默认值生成）
const DIALECT_OPTIONS = defaultDialectGroups.flatMap(group =>
  group.dialects.map(d => ({
    value: d.code,
    label: `${d.name}（${d.province || ''}）`,
    group: group.name,
    groupColor: group.color
  }))
);

// 音频类型颜色映射
const AUDIO_TYPE_COLORS: Record<string, string> = {
  // 官话方言（统一使用蓝色系）
  mandarin: '#667eea',
  dongbei_guanhua: '#667eea',
  beijing: '#667eea',
  jilu: '#667eea',
  jiaoliao: '#667eea',
  zhongyuan: '#667eea',
  lanyin: '#667eea',
  southwest: '#667eea',
  jianghuai: '#667eea',
  // 粤方言
  cantonese: '#f5576c',
  guangfu: '#f5576c',
  siyi: '#f5576c',
  gaoyang: '#f5576c',
  // 闽方言
  minnan: '#4fd1c5',
  mindong: '#4fd1c5',
  minbei: '#4fd1c5',
  // 西南官话分支
  sichuan: '#4facfe',
  // 吴方言
  taihu: '#4facfe',
  taizhou: '#4facfe',
  oujiang: '#4facfe',
  shanghainese: '#4facfe',
  // 客家方言
  yue_tai: '#ed8936',
  yuezhong: '#ed8936',
  tingzhou: '#ed8936',
  hakka: '#ed8936',
  // 晋语
  bingzhou: '#e74c3c',
  lvliang: '#e74c3c',
  shangdang: '#e74c3c',
  // 湘方言
  newxiang: '#9b59b6',
  laoxiang: '#9b59b6',
  // 赣方言
  changjing: '#34495e',
  yiliu: '#34495e',
  jicha: '#34495e',
  // 徽语
  jixie: '#1abc9c',
  xiuyi: '#1abc9c',
  // 平话
  pinghua: '#95a5a6',
};

// 音频类型名称映射
const AUDIO_TYPE_NAMES: Record<string, string> = {
  mandarin: '普通话',
  dongbei_guanhua: '东北官话',
  beijing: '北京官话',
  jilu: '冀鲁官话',
  jiaoliao: '胶辽官话',
  zhongyuan: '中原官话',
  lanyin: '兰银官话',
  southwest: '西南官话',
  jianghuai: '江淮官话',
  cantonese: '粤语',
  guangfu: '广府片',
  siyi: '四邑片',
  gaoyang: '高阳片',
  minnan: '闽南语',
  mindong: '闽东语',
  minbei: '闽北语',
  sichuan: '四川话',
  taihu: '太湖片',
  taizhou: '台州片',
  oujiang: '瓯江片',
  shanghainese: '上海话',
  yue_tai: '粤台片',
  yuezhong: '粤中片',
  tingzhou: '汀州片',
  hakka: '客家话',
  newxiang: '新湘语',
  laoxiang: '老湘语',
  changjing: '昌靖片',
  yiliu: '宜浏片',
  jicha: '吉茶片',
  bingzhou: '并州片',
  lvliang: '吕梁片',
  shangdang: '上党片',
  jixie: '绩歙片',
  xiuyi: '休黟片',
  pinghua: '平话',
};

interface PoemItem {
  id: number;
  title: string;
  author: string;
  dynasty: string;
  genre: string;
  content: string;
  tags?: string[];
  audio_url?: string | null;
  audio_types?: string[];
  is_featured?: boolean;
  location?: {
    province: string;
    city: string;
    detail?: string;
  } | null;
}

interface PoetsItem {
  id: number;
  name: string;
  alias?: string;
  dynasty: string;
  region?: string;
  bio?: string;
  poem_count: number;
}

type ViewMode = 'grid' | 'list';

const PoemsPage: React.FC = () => {
  const { message } = App.useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const { favoriteIds, toggleFavorite } = useFavoriteStore();
  const { isAuthenticated } = useUserStore();
  const { dialects, fetchDialects } = useDialectStore();
  const navigate = useNavigate();

  // 方言分组状态
  const [dialectGroups, setDialectGroups] = useState<DialectGroupData[]>(defaultDialectGroups);
  const [loadingDialectGroups, setLoadingDialectGroups] = useState(false);

  const [loading, setLoading] = useState(true);
  const [poems, setPoems] = useState<PoemItem[]>([]);
  const [poets, setPoets] = useState<PoetsItem[]>([]);
  const [genres, setGenres] = useState<string[]>([]);
  const [dynasties, setDynasties] = useState<string[]>([]);
  const [total, setTotal] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(12);
  const [viewMode, setViewMode] = useState<ViewMode>('grid');

  // 筛选状态
  const [keyword, setKeyword] = useState('');
  const [selectedDynasty, setSelectedDynasty] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('');
  const [selectedAuthor, setSelectedAuthor] = useState('');
  const [selectedProvince, setSelectedProvince] = useState('');
  const [selectedCity, setSelectedCity] = useState('');

  // 录音相关状态
  const [recordingModalVisible, setRecordingModalVisible] = useState(false);
  const [currentRecordingPoem, setCurrentRecordingPoem] = useState<PoemItem | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [isRecordingComplete, setIsRecordingComplete] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [selectedDialect, setSelectedDialect] = useState('mandarin');
  const [userLocation, setUserLocation] = useState<{ province: string; city: string } | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const audioPlayerRef = useRef<HTMLAudioElement | null>(null);

  // 录音定时器
  useEffect(() => {
    if (isRecording) {
      timerRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    }
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [isRecording]);

  // 打开录音弹窗
  const openRecordingModal = (poem: PoemItem) => {
    setCurrentRecordingPoem(poem);
    setRecordingModalVisible(true);
    setIsRecording(false);
    setIsRecordingComplete(false);
    setRecordingTime(0);
    setAudioBlob(null);
    setAudioUrl(null);
    setSelectedDialect('mandarin');
    setUserLocation(null);
    setLocationError(null);
  };

  // 自动定位
  const getUserLocation = () => {
    if (!navigator.geolocation) {
      setLocationError('您的浏览器不支持地理位置定位');
      return;
    }

    setIsLocating(true);
    setLocationError(null);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          // 使用本地简化定位逻辑，避免跨域问题
          // 根据经纬度大致判断区域
          const lat = latitude;
          const lng = longitude;

          // 中国区域大致划分
          if (lng > 73 && lng < 136 && lat > 18 && lat < 54) {
            // 在中国境内，根据经纬度简单判断
            if (lng > 106) {
              if (lat > 28) setUserLocation({ province: '广东', city: '深圳市' });
              else if (lat > 23) setUserLocation({ province: '广东', city: '广州市' });
              else setUserLocation({ province: '海南', city: '海口市' });
            } else if (lng > 100) {
              if (lat > 26) setUserLocation({ province: '四川', city: '成都市' });
              else if (lat > 22) setUserLocation({ province: '云南', city: '昆明市' });
              else setUserLocation({ province: '广西', city: '南宁市' });
            } else if (lng > 90) {
              setUserLocation({ province: '贵州', city: '贵阳市' });
            } else if (lng > 85) {
              setUserLocation({ province: '西藏', city: '拉萨市' });
            } else if (lng > 75) {
              setUserLocation({ province: '新疆', city: '乌鲁木齐市' });
            } else if (lng > 114) {
              if (lat > 38) setUserLocation({ province: '北京', city: '北京市' });
              else if (lat > 34) setUserLocation({ province: '山东', city: '济南市' });
              else if (lat > 30) setUserLocation({ province: '江苏', city: '南京市' });
              else if (lat > 26) setUserLocation({ province: '浙江', city: '杭州市' });
              else if (lat > 22) setUserLocation({ province: '福建', city: '福州市' });
              else setUserLocation({ province: '台湾', city: '台北市' });
            } else if (lng > 108) {
              if (lat > 38) setUserLocation({ province: '内蒙古', city: '呼和浩特市' });
              else if (lat > 34) setUserLocation({ province: '陕西', city: '西安市' });
              else if (lat > 30) setUserLocation({ province: '重庆', city: '重庆市' });
              else setUserLocation({ province: '湖南', city: '长沙市' });
            } else if (lng > 102) {
              if (lat > 38) setUserLocation({ province: '山西', city: '太原市' });
              else if (lat > 34) setUserLocation({ province: '四川', city: '成都市' });
              else setUserLocation({ province: '贵州', city: '贵阳市' });
            } else if (lng > 96) {
              if (lat > 42) setUserLocation({ province: '黑龙江', city: '哈尔滨市' });
              else if (lat > 36) setUserLocation({ province: '吉林', city: '长春市' });
              else if (lat > 30) setUserLocation({ province: '湖北', city: '武汉市' });
              else setUserLocation({ province: '江西', city: '南昌市' });
            } else {
              if (lat > 42) setUserLocation({ province: '辽宁', city: '沈阳市' });
              else if (lat > 36) setUserLocation({ province: '河北', city: '石家庄市' });
              else if (lat > 30) setUserLocation({ province: '河南', city: '郑州市' });
              else if (lat > 24) setUserLocation({ province: '安徽', city: '合肥市' });
              else setUserLocation({ province: '广西', city: '南宁市' });
            }
          } else if (lng > 113 && lng < 115 && lat > 22 && lat < 23) {
            // 香港
            setUserLocation({ province: '香港', city: '香港特别行政区' });
          } else if (lng > 113 && lng < 115 && lat > 22 && lat < 23) {
            // 澳门
            setUserLocation({ province: '澳门', city: '澳门特别行政区' });
          } else if (lng > 121 && lng < 122 && lat > 25 && lat < 26) {
            // 台湾
            setUserLocation({ province: '台湾', city: '台北市' });
          } else {
            // 默认北京
            setUserLocation({ province: '北京', city: '北京市' });
          }
        } catch {
          setLocationError('无法获取位置信息');
        } finally {
          setIsLocating(false);
        }
      },
      (error) => {
        setLocationError('定位被拒绝，请手动选择位置');
        setIsLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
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
    }
  };

  // 格式化时间
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // 播放录音
  const playRecording = () => {
    if (audioPlayerRef.current) {
      audioPlayerRef.current.play();
    }
  };

  // 上传录音
  const uploadRecording = async () => {
    if (!audioBlob || !currentRecordingPoem || !isAuthenticated) {
      message.warning('请先登录后上传录音');
      return;
    }

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append('audio', audioBlob, 'recording.webm');
      formData.append('poem_id', currentRecordingPoem.id.toString());
      formData.append('poem_title', currentRecordingPoem.title);
      formData.append('poem_content', currentRecordingPoem.content);
      formData.append('recitation_type', 'human'); // 用户录音
      formData.append('dialect_code', selectedDialect);
      // 添加位置信息
      if (userLocation) {
        formData.append('location', JSON.stringify(userLocation));
      }

      const token = localStorage.getItem('token');
      const response = await fetch('/api/v1/recitations/upload', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await response.json();
      if (data.code === 0) {
        message.success('录音上传成功！');
        setRecordingModalVisible(false);
        fetchPoems(); // 刷新列表
      } else {
        message.error(data.message || '上传失败');
      }
    } catch (error) {
      message.error('上传失败，请稍后重试');
      console.error('上传录音失败:', error);
    } finally {
      setIsUploading(false);
    }
  };

  // 关闭弹窗清理
  const handleCloseModal = () => {
    setRecordingModalVisible(false);
    setCurrentRecordingPoem(null);
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
    }
  };

  // 获取题材、朝代列表和方言分组
  useEffect(() => {
    fetchDialects(); // 从 API 获取方言列表

    // 获取方言分组
    const fetchDialectGroups = async () => {
      setLoadingDialectGroups(true);
      try {
        const response = await fetch('/api/v1/dialect-groups');
        const data = await response.json();
        if (data.code === 0 && data.data && data.data.length > 0) {
          setDialectGroups(data.data);
        }
      } catch (error) {
        console.error('获取方言分组失败:', error);
      } finally {
        setLoadingDialectGroups(false);
      }
    };

    const fetchFilters = async () => {
      try {
        const [genresRes, dynastiesRes] = await Promise.all([
          fetch('/api/v1/poems/genres'),
          fetch('/api/v1/poems/dynasties')
        ]);
        const genresData = await genresRes.json();
        const dynastiesData = await dynastiesRes.json();
        if (genresData.code === 0) setGenres(genresData.data || []);
        if (dynastiesData.code === 0) setDynasties(dynastiesData.data || []);
      } catch (error) {
        console.error('获取筛选条件失败:', error);
      }
    };

    fetchDialectGroups();
    fetchFilters();
  }, []);

  // 获取诗人列表
  useEffect(() => {
    const fetchPoets = async () => {
      try {
        const response = await fetch('/api/v1/poets');
        const data = await response.json();
        if (data.code === 0) {
          setPoets(data.data || []);
        }
      } catch (error) {
        console.error('获取诗人列表失败:', error);
      }
    };
    fetchPoets();
  }, []);

  // 获取诗作列表
  const fetchPoems = useCallback(async () => {
    // 直接从 searchParams 获取最新的筛选条件
    const provinceParam = searchParams.get('province') || '';
    const cityParam = searchParams.get('city') || '';

    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set('page', currentPage.toString());
      params.set('size', pageSize.toString());
      if (provinceParam) params.set('province', provinceParam);
      if (cityParam) params.set('city', cityParam);
      if (selectedDynasty) params.set('dynasty', selectedDynasty);
      if (selectedGenre) params.set('genre', selectedGenre);
      if (keyword) params.set('keyword', keyword);
      if (selectedAuthor) params.set('author', selectedAuthor);

      const response = await fetch(`/api/v1/poems?${params.toString()}`);

      // 处理非200响应
      if (!response.ok) {
        console.warn(`API请求失败: ${response.status} ${response.statusText}`);
        setPoems([]);
        setTotal(0);
        setLoading(false);
        return;
      }

      const data = await response.json();
      if (data.code === 0) {
        const poemsWithAudio = (data.data.list || []).map((p: PoemItem) => {
          const audioTypesArray = Array.isArray(p.audio_types)
            ? p.audio_types.map((t: string | { code: string }) =>
                typeof t === 'string' ? t : t.code
              )
            : [];
          return {
            ...p,
            audio_types: audioTypesArray as string[]
          };
        });
        setPoems(poemsWithAudio);
        setTotal(data.data.total || 0);
      } else {
        message.error(data.message || '获取诗作列表失败');
      }
    } catch (error) {
      console.error('获取诗作列表失败:', error);
      message.error('获取诗作列表失败');
    } finally {
      setLoading(false);
    }
  }, [currentPage, pageSize, searchParams, selectedDynasty, selectedGenre, keyword, selectedAuthor]);

  // 监听筛选条件变化获取数据
  useEffect(() => {
    fetchPoems();
  }, [fetchPoems]);

  // 从 URL 参数初始化省份/城市筛选状态
  useEffect(() => {
    const provinceParam = searchParams.get('province');
    const cityParam = searchParams.get('city');

    if (provinceParam && provinceParam !== selectedProvince) {
      setSelectedProvince(provinceParam);
    }
    if (cityParam && cityParam !== selectedCity) {
      setSelectedCity(cityParam);
    }
  }, [searchParams]);

  const handleSearch = (value: string) => {
    setKeyword(value);
    setCurrentPage(1);
    const params = new URLSearchParams(searchParams);
    if (value) {
      params.set('keyword', value);
    } else {
      params.delete('keyword');
    }
    setSearchParams(params);
  };

  const handleDynastyChange = (value: string) => {
    setSelectedDynasty(value);
    setCurrentPage(1);
    const params = new URLSearchParams(searchParams);
    if (value) {
      params.set('dynasty', value);
    } else {
      params.delete('dynasty');
    }
    setSearchParams(params);
  };

  const handleGenreChange = (value: string) => {
    setSelectedGenre(value);
    setCurrentPage(1);
    const params = new URLSearchParams(searchParams);
    if (value) {
      params.set('genre', value);
    } else {
      params.delete('genre');
    }
    setSearchParams(params);
  };

  const handleAuthorChange = (value: string) => {
    setSelectedAuthor(value);
    setCurrentPage(1);
  };

  const handleProvinceChange = (value: string) => {
    setSelectedProvince(value);
    setSelectedCity(''); // 切换省份时清空城市
    setCurrentPage(1);
    const params = new URLSearchParams(searchParams);
    if (value) {
      params.set('province', value);
    } else {
      params.delete('province');
    }
    params.delete('city');
    setSearchParams(params);
  };

  const handleCityChange = (value: string) => {
    setSelectedCity(value);
    setCurrentPage(1);
    const params = new URLSearchParams(searchParams);
    if (value) {
      params.set('city', value);
    } else {
      params.delete('city');
    }
    setSearchParams(params);
  };

  const handleReset = () => {
    setKeyword('');
    setSelectedDynasty('');
    setSelectedGenre('');
    setSelectedAuthor('');
    setSelectedProvince('');
    setSelectedCity('');
    setCurrentPage(1);
    setSearchParams({});
  };

  // 获取诗人选项
  const authorOptions = [
    { value: '', label: '全部作者' },
    ...poets.map(p => ({
      value: p.name,
      label: `${p.name}${p.alias ? `（${p.alias}）` : ''}`
    }))
  ];

  // 题材选项（动态）
  const dynamicGenreOptions = [
    { value: '', label: '全部题材' },
    ...genres.map(g => ({ value: g, label: g }))
  ];

  // 朝代选项（动态）
  const dynamicDynastyOptions = [
    { value: '', label: '全部朝代' },
    ...dynasties.map(d => ({ value: d, label: d }))
  ];

  // 省份选项
  const provinceOptions = [
    { value: '', label: '全部省份' },
    { value: '北京', label: '北京市' },
    { value: '上海', label: '上海市' },
    { value: '广东', label: '广东省' },
    { value: '江苏', label: '江苏省' },
    { value: '浙江', label: '浙江省' },
    { value: '四川', label: '四川省' },
    { value: '湖北', label: '湖北省' },
    { value: '河南', label: '河南省' },
    { value: '河北', label: '河北省' },
    { value: '湖南', label: '湖南省' },
    { value: '福建', label: '福建省' },
    { value: '陕西', label: '陕西省' },
    { value: '山东', label: '山东省' },
    { value: '辽宁', label: '辽宁省' },
    { value: '吉林', label: '吉林省' },
    { value: '黑龙江', label: '黑龙江省' },
    { value: '安徽', label: '安徽省' },
    { value: '江西', label: '江西省' },
    { value: '广西', label: '广西壮族自治区' },
    { value: '海南', label: '海南省' },
    { value: '重庆', label: '重庆市' },
    { value: '天津', label: '天津市' },
    { value: '山西', label: '山西省' },
    { value: '贵州', label: '贵州省' },
    { value: '云南', label: '云南省' },
    { value: '甘肃', label: '甘肃省' },
    { value: '青海', label: '青海省' },
    { value: '内蒙古', label: '内蒙古自治区' },
    { value: '宁夏', label: '宁夏回族自治区' },
    { value: '新疆', label: '新疆维吾尔自治区' },
    { value: '西藏', label: '西藏自治区' },
    { value: '台湾', label: '台湾省' },
    { value: '香港', label: '香港特别行政区' },
    { value: '澳门', label: '澳门特别行政区' },
  ];

  // 渲染音频类型标签
  const renderAudioTypes = (audioTypes: string[] | undefined) => {
    if (!audioTypes || audioTypes.length === 0) {
      return <Tag color="default">暂无音频</Tag>;
    }
    return (
      <Space size={4}>
        {audioTypes.map((type) => (
          <Tooltip key={type} title={`${AUDIO_TYPE_NAMES[type] || type}版本`}>
            <Tag
              color={AUDIO_TYPE_COLORS[type] || '#666'}
              style={{ margin: 0, cursor: 'pointer' }}
            >
              {AUDIO_TYPE_NAMES[type] || type}
            </Tag>
          </Tooltip>
        ))}
      </Space>
    );
  };

  // 列表模式列配置
  const listColumns = [
    {
      title: '序号',
      key: 'index',
      width: 60,
      render: (_: any, __: any, index: number) => (currentPage - 1) * pageSize + index + 1,
    },
    {
      title: '诗名',
      dataIndex: 'title',
      key: 'title',
      render: (title: string, record: PoemItem) => (
        <Link to={`/poems/${record.id}`} style={{ fontWeight: 500, color: '#8B0000' }}>
          {title}
        </Link>
      ),
    },
    {
      title: '作者',
      dataIndex: 'author',
      key: 'author',
      width: 100,
    },
    {
      title: '朝代',
      dataIndex: 'dynasty',
      key: 'dynasty',
      width: 80,
      render: (dynasty: string) => <Tag color="blue">{dynasty}</Tag>,
    },
    {
      title: '题材',
      dataIndex: 'genre',
      key: 'genre',
      width: 120,
      render: (genre: string) => <Tag color="purple">{genre}</Tag>,
    },
    {
      title: '音频类型',
      dataIndex: 'audio_types',
      key: 'audio_types',
      render: (audioTypes: string[] | undefined) => renderAudioTypes(audioTypes),
    },
    {
      title: '写作地点',
      dataIndex: 'location',
      key: 'location',
      width: 150,
      render: (location: { province: string; city: string; detail?: string } | null | undefined) => {
        if (!location || (!location.province && !location.city)) {
          return '-';
        }
        return (
          <Space wrap size={2}>
            {location.province && <Tag color="blue">{location.province}</Tag>}
            {location.city && <Tag color="cyan">{location.city}</Tag>}
          </Space>
        );
      },
    },
    {
      title: '操作',
      key: 'action',
      width: 140,
      render: (_: any, record: PoemItem) => (
        <Space>
          <Tooltip title="录音">
            <Button
              type="text"
              size="small"
              icon={<AudioOutlined />}
              onClick={() => openRecordingModal(record)}
              style={{ color: '#8B0000' }}
            >
              录音
            </Button>
          </Tooltip>
          <Button
            type="text"
            size="small"
            icon={<HeartOutlined />}
            onClick={() => toggleFavorite(record.id)}
            style={{ color: favoriteIds.includes(record.id) ? '#ff4d4f' : undefined }}
          >
            {favoriteIds.includes(record.id) ? '已收藏' : '收藏'}
          </Button>
          <Link to={`/poems/${record.id}`}>
            <Button type="link" size="small">查看</Button>
          </Link>
        </Space>
      ),
    },
  ];

  // 渲染网格模式
  const renderGridView = () => (
    <Row gutter={[24, 24]}>
      {poems.map((poem) => (
        <Col xs={24} sm={12} md={8} lg={6} xl={6} key={poem.id}>
          <Link to={`/poems/${poem.id}`} style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}>
            <Card
              hoverable
              className="poem-card"
              style={{
                borderRadius: 12,
                overflow: 'hidden',
                background: '#fff',
                height: '100%',
              }}
              cover={
                <div
                  style={{
                    height: 120,
                    background: 'linear-gradient(135deg, #F5F0E6 0%, #E8E0D0 100%)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    position: 'relative',
                  }}
                >
                  <ReadOutlined style={{ fontSize: 36, color: '#8B0000', opacity: 0.3 }} />
                  <Tooltip title="录音">
                    <Button
                      type="text"
                      icon={<AudioOutlined />}
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        openRecordingModal(poem);
                      }}
                      style={{
                        position: 'absolute',
                        top: 8,
                        right: 8,
                        color: '#8B0000',
                        fontSize: 16,
                      }}
                    />
                  </Tooltip>
                  <Button
                    type="text"
                    icon={<HeartOutlined />}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      toggleFavorite(poem.id);
                    }}
                    style={{
                      position: 'absolute',
                      top: 8,
                      right: 48,
                      color: favoriteIds.includes(poem.id) ? '#ff4d4f' : '#999',
                    }}
                  >
                    {favoriteIds.includes(poem.id) ? '已收藏' : '收藏'}
                  </Button>
                  {poem.is_featured && (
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
                  )}
                  {/* 音频类型 */}
                  <div style={{ position: 'absolute', bottom: 8, left: 8, right: 8 }}>
                    {renderAudioTypes(poem.audio_types)}
                  </div>
                </div>
              }
            >
              <Card.Meta
                title={
                  <Space direction="vertical" size={4}>
                    <span style={{ fontFamily: 'var(--font-title)', fontSize: 18 }}>
                      {poem.title}
                    </span>
                    <Space size={4}>
                      <Tag color="blue">{poem.dynasty}</Tag>
                      <Tag color="purple">{poem.genre}</Tag>
                    </Space>
                  </Space>
                }
                description={
                  <Space direction="vertical" size={8}>
                    <Text
                      style={{
                        fontFamily: 'var(--font-title)',
                        fontSize: 14,
                        lineHeight: 1.8,
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                        color: '#666',
                      }}
                    >
                      {poem.content.replace(/\n/g, ' ')}
                    </Text>
                    <Text type="secondary" style={{ fontSize: 13 }}>
                      — {poem.author}
                    </Text>
                    {/* 写作地点 */}
                    {poem.location && (poem.location.province || poem.location.city) && (
                      <Text type="secondary" style={{ fontSize: 12 }}>
                        <EnvironmentOutlined /> {poem.location.province}{poem.location.city ? ` ${poem.location.city}` : ''}
                      </Text>
                    )}
                    {poem.tags && poem.tags.length > 0 && (
                      <Space size={4} wrap>
                        {poem.tags.slice(0, 3).map((tag, idx) => (
                          <Tag key={idx} style={{ fontSize: 12 }}>{tag}</Tag>
                        ))}
                      </Space>
                    )}
                  </Space>
                }
              />
            </Card>
          </Link>
        </Col>
      ))}
    </Row>
  );

  // 渲染列表模式
  const renderListView = () => (
    <Table
      columns={listColumns}
      dataSource={poems}
      rowKey="id"
      loading={loading}
      pagination={false}
      size="middle"
      scroll={{ x: 1000 }}
      onRow={(record) => ({
        onClick: () => navigate(`/poems/${record.id}`),
        style: { cursor: 'pointer' },
      })}
      rowClassName={() => 'clickable-row'}
    />
  );

  return (
    <div style={{ maxWidth: 1400, margin: '0 auto', padding: '24px 24px 60px' }}>
      {/* 页面标题 */}
      <div style={{ marginBottom: 32, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <Title level={2} style={{ fontFamily: 'var(--font-title)', marginBottom: 8 }}>
            <BookOutlined style={{ marginRight: 8 }} />
            诗词库
          </Title>
          <Text type="secondary">品味千年诗韵，领略各地乡音</Text>
        </div>
        {/* 视图切换和地图导航 */}
        <Space>
          {(selectedProvince || selectedCity) && (
            <Button
              icon={<CompassOutlined />}
              onClick={() => navigate('/poetry-map')}
            >
              返回诗词地图
            </Button>
          )}
          <Tooltip title="网格视图">
            <Button
              type={viewMode === 'grid' ? 'primary' : 'default'}
              icon={<AppstoreOutlined />}
              onClick={() => setViewMode('grid')}
            />
          </Tooltip>
          <Tooltip title="列表视图">
            <Button
              type={viewMode === 'list' ? 'primary' : 'default'}
              icon={<UnorderedListOutlined />}
              onClick={() => setViewMode('list')}
            />
          </Tooltip>
        </Space>
      </div>

      {/* 筛选栏 */}
      <Card
        style={{
          marginBottom: 24,
          borderRadius: 12,
          background: '#fff',
        }}
        styles={{ body: { padding: '16px 24px' } }}
      >
        <Row gutter={[16, 16]} align="middle" wrap>
          <Col xs={24} md={6}>
            <Search
              placeholder="搜索诗名、诗句..."
              allowClear
              enterButton={<SearchOutlined />}
              size="large"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              onSearch={handleSearch}
            />
          </Col>
          <Col xs={12} md={4}>
            <Select
              style={{ width: '100%' }}
              size="large"
              placeholder="省份"
              options={provinceOptions}
              value={selectedProvince || undefined}
              onChange={handleProvinceChange}
              allowClear
            />
          </Col>
          <Col xs={12} md={4}>
            <Select
              style={{ width: '100%' }}
              size="large"
              placeholder="朝代"
              options={dynamicDynastyOptions.length > 1 ? dynamicDynastyOptions : DYNASTY_OPTIONS}
              value={selectedDynasty || undefined}
              onChange={handleDynastyChange}
            />
          </Col>
          <Col xs={12} md={4}>
            <Select
              style={{ width: '100%' }}
              size="large"
              placeholder="题材"
              options={dynamicGenreOptions.length > 1 ? dynamicGenreOptions : GENRE_OPTIONS}
              value={selectedGenre || undefined}
              onChange={handleGenreChange}
            />
          </Col>
          <Col xs={12} md={6}>
            <Space>
              <Select
                style={{ width: 140 }}
                size="large"
                placeholder="作者"
                options={authorOptions}
                value={selectedAuthor || undefined}
                onChange={handleAuthorChange}
                showSearch
                allowClear
                filterOption={(input, option) =>
                  (option?.label?.toString() ?? '').toLowerCase().includes(input.toLowerCase())
                }
              />
              <Button onClick={handleReset}>重置</Button>
            </Space>
          </Col>
        </Row>
      </Card>

      {/* 统计信息 */}
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Text type="secondary">
          共找到 <Text strong style={{ color: '#8B0000' }}>{total}</Text> 首诗词
        </Text>
        {/* 当前筛选条件显示 */}
        {(selectedProvince || selectedCity) && (
          <Space>
            <Text type="secondary">当前筛选：</Text>
            <Tag
              color="blue"
              closable
              onClose={() => {
                handleProvinceChange('');
                handleCityChange('');
              }}
            >
              <EnvironmentOutlined />
              {selectedProvince}{selectedCity ? ` > ${selectedCity}` : ''}
            </Tag>
          </Space>
        )}
      </div>

      {/* 诗作列表 */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: 60 }}>
          <Spin size="large" />
        </div>
      ) : poems.length === 0 ? (
        <Empty description="暂无符合条件的诗作" />
      ) : (
        <>
          {viewMode === 'grid' ? renderGridView() : renderListView()}

          {/* 分页 */}
          <div style={{ textAlign: 'center', marginTop: 48 }}>
            <Pagination
              current={currentPage}
              pageSize={pageSize}
              total={total}
              onChange={(page, size) => {
                setCurrentPage(page);
                setPageSize(size);
              }}
              showSizeChanger
              showQuickJumper
              pageSizeOptions={[12, 24, 48]}
              showTotal={(total) => `共 ${total} 首`}
            />
          </div>
        </>
      )}

      <style>{`
        .poem-card {
          transition: all 0.3s ease;
        }
        .poem-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 8px 24px rgba(139, 0, 0, 0.12);
        }
        .ant-table-thead > tr > th {
          background: #fafafa;
        }
        .clickable-row:hover {
          background-color: #fff2f0 !important;
        }
      `}</style>

      {/* 录音弹窗 */}
      <Modal
        title={
          <Space>
            <AudioOutlined style={{ color: '#8B0000' }} />
            <span>为《{currentRecordingPoem?.title}》录音</span>
          </Space>
        }
        open={recordingModalVisible}
        onCancel={handleCloseModal}
        footer={null}
        width={520}
        destroyOnHidden
      >
        <div style={{ padding: '16px 0' }}>
          {/* 诗词信息 */}
          {currentRecordingPoem && (
            <Card size="small" style={{ marginBottom: 16, background: '#fafafa' }}>
              <Text strong>{currentRecordingPoem.title}</Text>
              <Text type="secondary"> - {currentRecordingPoem.author}</Text>
              <div style={{ marginTop: 8 }}>
                <Text style={{ fontFamily: 'var(--font-title)', fontSize: 14 }}>
                  {currentRecordingPoem.content.replace(/\n/g, ' ')}
                </Text>
              </div>
            </Card>
          )}

          {/* 方言选择 */}
          <div style={{ marginBottom: 16 }}>
            <Text strong style={{ marginBottom: 8, display: 'block' }}>选择方言：</Text>
            <Select
              style={{ width: '100%' }}
              value={selectedDialect}
              onChange={setSelectedDialect}
              placeholder="请选择方言"
              optionFilterProp="label"
              loading={loadingDialectGroups}
            >
              {dialectGroups.map(group => (
                <Select.OptGroup key={group.code} label={<span style={{ color: group.color, fontWeight: 600 }}>{group.name}</span>}>
                  {group.dialects.map(d => (
                    <Select.Option key={d.code} value={d.code}>
                      <Space>
                        <span>{d.name}</span>
                        <Text type="secondary" style={{ fontSize: 12 }}>{d.province || d.sub_name || ''}</Text>
                      </Space>
                    </Select.Option>
                  ))}
                </Select.OptGroup>
              ))}
            </Select>
            <Text type="secondary" style={{ fontSize: 12, marginTop: 4, display: 'block' }}>
              {dialectGroups.find(g => g.dialects.find(d => d.code === selectedDialect))?.region || '中国汉语方言十大分区'}
            </Text>
          </div>

          {/* 位置选择 */}
          <div style={{ marginBottom: 16 }}>
            <Text strong style={{ marginBottom: 8, display: 'block' }}>录制位置：</Text>
            {userLocation ? (
              <Space wrap>
                <Tag color="green" style={{ fontSize: 14, padding: '4px 12px' }}>
                  <EnvironmentOutlined /> {userLocation.province} {userLocation.city}
                </Tag>
                <Button size="small" onClick={() => setUserLocation(null)}>
                  重新定位
                </Button>
              </Space>
            ) : (
              <Space direction="vertical" style={{ width: '100%' }}>
                <Button
                  type="primary"
                  icon={<EnvironmentOutlined />}
                  onClick={getUserLocation}
                  loading={isLocating}
                >
                  {isLocating ? '定位中...' : '自动获取位置'}
                </Button>
                {locationError && (
                  <Text type="warning" style={{ fontSize: 12 }}>{locationError}</Text>
                )}
                <Select
                  style={{ width: '100%', marginTop: 8 }}
                  placeholder="或手动选择省份"
                  options={[
                    { value: '北京', label: '北京市' },
                    { value: '上海', label: '上海市' },
                    { value: '广东', label: '广东省' },
                    { value: '江苏', label: '江苏省' },
                    { value: '浙江', label: '浙江省' },
                    { value: '四川', label: '四川省' },
                    { value: '湖北', label: '湖北省' },
                    { value: '河南', label: '河南省' },
                    { value: '河北', label: '河北省' },
                    { value: '湖南', label: '湖南省' },
                    { value: '福建', label: '福建省' },
                    { value: '陕西', label: '陕西省' },
                    { value: '山东', label: '山东省' },
                    { value: '辽宁', label: '辽宁省' },
                    { value: '吉林', label: '吉林省' },
                    { value: '黑龙江', label: '黑龙江省' },
                    { value: '安徽', label: '安徽省' },
                    { value: '江西', label: '江西省' },
                    { value: '广西', label: '广西壮族自治区' },
                    { value: '海南', label: '海南省' },
                    { value: '重庆', label: '重庆市' },
                    { value: '天津', label: '天津市' },
                    { value: '山西', label: '山西省' },
                    { value: '贵州', label: '贵州省' },
                    { value: '云南', label: '云南省' },
                    { value: '甘肃', label: '甘肃省' },
                    { value: '青海', label: '青海省' },
                    { value: '内蒙古', label: '内蒙古自治区' },
                    { value: '宁夏', label: '宁夏回族自治区' },
                    { value: '新疆', label: '新疆维吾尔自治区' },
                    { value: '西藏', label: '西藏自治区' },
                    { value: '台湾', label: '台湾省' },
                    { value: '香港', label: '香港特别行政区' },
                    { value: '澳门', label: '澳门特别行政区' },
                  ]}
                  onChange={(value) => setUserLocation({ province: value, city: '' })}
                  allowClear
                />
              </Space>
            )}
          </div>

          {/* 录音状态显示 */}
          <div style={{ textAlign: 'center', marginBottom: 16 }}>
            {isRecording ? (
              <div>
                <div style={{ fontSize: 48, fontFamily: 'monospace', color: '#ff4d4f', marginBottom: 8 }}>
                  {formatTime(recordingTime)}
                </div>
                <div style={{ display: 'flex', justifyContent: 'center', gap: 16 }}>
                  <Button
                    type="primary"
                    danger
                    icon={<StopOutlined />}
                    onClick={stopRecording}
                    size="large"
                  >
                    停止录音
                  </Button>
                </div>
              </div>
            ) : isRecordingComplete ? (
              <div>
                <div style={{ fontSize: 24, color: '#52c41a', marginBottom: 16 }}>
                  <CheckOutlined /> 录音完成
                </div>
                <div style={{ marginBottom: 16 }}>
                  <audio ref={audioPlayerRef} src={audioUrl || ''} controls style={{ width: '100%' }} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'center', gap: 16 }}>
                  <Button
                    type="primary"
                    icon={<CheckOutlined />}
                    onClick={uploadRecording}
                    loading={isUploading}
                    size="large"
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
                    size="large"
                  >
                    重新录音
                  </Button>
                </div>
              </div>
            ) : (
              <div>
                <div style={{ fontSize: 48, color: '#8B0000', marginBottom: 16 }}>
                  <SoundOutlined />
                </div>
                <div style={{ display: 'flex', justifyContent: 'center', gap: 16 }}>
                  <Button
                    type="primary"
                    icon={<AudioOutlined />}
                    onClick={startRecording}
                    size="large"
                  >
                    开始录音
                  </Button>
                </div>
                <div style={{ marginTop: 12, textAlign: 'center' }}>
                  <Text type="secondary" style={{ fontSize: 12 }}>
                    录音将自动转换为 MP3 格式
                  </Text>
                </div>
                {!isAuthenticated && (
                  <div style={{ marginTop: 16 }}>
                    <Text type="warning">请先登录后再上传录音</Text>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default PoemsPage;
