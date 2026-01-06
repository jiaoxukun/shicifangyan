// 诗词方言 - 类型定义

// 写作地点类型
export interface WritingLocation {
  province: string;        // 省（必填）
  city: string;            // 市（必填）
  specificLocation?: string;   // 具体地点（选填）
}

// 地点详情
export interface LocationDetail {
  name: string;            // 具体地点名称
  poemCount: number;       // 诗词数量
  audioCount: number;      // 音频数量
}

// 城市信息
export interface LocationCity {
  name: string;            // 城市名称
  poemCount: number;       // 诗词数量
  audioCount: number;      // 音频数量
  locations: LocationDetail[];
}

// 省份信息
export interface LocationProvince {
  name: string;            // 省份名称
  poemCount: number;       // 诗词数量
  audioCount: number;      // 音频数量
  cities: LocationCity[];
}

// 地点统计数据API响应
export interface LocationStatsResponse {
  code: number;
  data: LocationProvince[];
}

// 诗作类型
export interface Poem {
  id: number;
  title: string;
  originalContent: string;
  simplifiedContent: string;
  contentWithPunctuation: string;
  authorId: number;
  author?: Poet;
  dynasty: string;
  genre: string;
  genreDetail: string | null;
  background: string | null;
  appreciation: string | null;
  keywords: string | null;
  writingLocation: WritingLocation | null;  // 写作地点（前端使用）
  location?: {                           // 兼容后端API返回的字段名
    province: string | null;
    city: string | null;
    detail: string | null;
  };
  difficultyLevel: number;
  isFeatured: boolean;
  viewCount: number;
  likeCount: number;
  createdAt: string;
  updatedAt: string;
}

// 诗人类型
export interface Poet {
  id: number;
  name: string;
  alias: string | null;
  dynasty: string;
  birthYear: string | null;
  deathYear: string | null;
  birthplace: string | null;
  bio: string | null;
  styleIntroduction: string | null;
  representativeWorks: string | null;
  portraitUrl: string | null;
  poemCount: number;
}

// 方言类型
export interface Dialect {
  code: string;
  name: string;
  region: string;
  color: string;
  // 扩展属性
  languageFamily?: string;        // 语言系属
  speakers?: string;              // 使用人口
  characteristics?: string;       // 发音特点
  features?: string[];            // 特征列表
  relatedDialects?: string[];     // 相关方言
}

// 方言详细信息
export interface DialectDetail extends Dialect {
  description: string;            // 方言描述
  history: string;                // 历史背景
  phonology: string;              // 音韵特点
  vocabulary: string;             // 词汇特色
  distribution: string;           // 分布地区
  culturalSignificance: string;   // 文化意义
}

// 获取完整的方言属性信息 (支持 dialects 表的 code)
export const getDialectAttributes = (code: string): Partial<DialectDetail> => {
  const attributes: Record<string, Partial<DialectDetail>> = {
    // ========== 官话方言 ==========
    beijing: {
      languageFamily: '汉藏语系 - 汉语族 - 官话',
      speakers: '约3000万人',
      characteristics: '声母翘舌分明，韵母丰富，四声分明，儿化音丰富',
      features: ['四声调', '翘舌音', '儿化音', '轻声'],
      relatedDialects: ['northeast', 'sichuan', 'shandong', 'tianjin'],
    },
    northeast: {
      languageFamily: '汉藏语系 - 汉语族 - 东北官话',
      speakers: '约4000万人',
      characteristics: '声母翘舌不分，语调平直，儿化明显，元音央化',
      features: ['翘舌不分', '语调平直', '儿化明显', '元音央化'],
      relatedDialects: ['beijing', 'sichuan'],
    },
    shandong: {
      languageFamily: '汉藏语系 - 汉语族 - 冀鲁官话',
      speakers: '约9000万人',
      characteristics: '声母翘舌不分，韵母eng/ong合并，声母翘舌',
      features: ['翘舌不分', 'eng/ong合并', '声母翘舌', 'e/uo不分'],
      relatedDialects: ['tianjin', 'beijing'],
    },
    tianjin: {
      languageFamily: '汉藏语系 - 汉语族 - 冀鲁官话',
      speakers: '约1500万人',
      characteristics: '语调平直，声母翘舌不分，津味特点鲜明',
      features: ['语调平直', '翘舌不分', '方音特点', '连读变调'],
      relatedDialects: ['shandong', 'beijing'],
    },
    sichuan: {
      languageFamily: '汉藏语系 - 汉语族 - 西南官话',
      speakers: '约5000万人',
      characteristics: '声母翘舌不分，韵母简化，保留入声，n/l不分',
      features: ['翘舌不分', '韵母简化', '保留入声', 'n/l不分'],
      relatedDialects: ['northeast', 'beijing'],
    },
    // ========== 粤语 ==========
    guangzhou: {
      languageFamily: '汉藏语系 - 汉语族 - 粤语',
      speakers: '约5000万人',
      characteristics: '保留完整入声，六声九调，浊塞音丰富',
      features: ['六声九调', '完整入声', '浊塞音', '倒装句'],
      relatedDialects: ['hongkong', 'macau'],
    },
    hongkong: {
      languageFamily: '汉藏语系 - 汉语族 - 粤语',
      speakers: '约700万人',
      characteristics: '六声九调，保留完整入声，受英语影响明显',
      features: ['六声九调', '完整入声', '英语借词', '声调稳定'],
      relatedDialects: ['guangzhou', 'macau'],
    },
    macau: {
      languageFamily: '汉藏语系 - 汉语族 - 粤语',
      speakers: '约60万人',
      characteristics: '六声九调，受葡萄牙语影响，保留传统粤语音韵',
      features: ['六声九调', '完整入声', '葡语借词', '传统音韵'],
      relatedDialects: ['guangzhou', 'hongkong'],
    },
    // ========== 闽南语 ==========
    xiamen: {
      languageFamily: '汉藏语系 - 汉语族 - 闽语',
      speakers: '约4000万人',
      characteristics: '保留古汉语特征，文白异读，八声调丰富',
      features: ['文白异读', '八声调', '鼻化韵', '喉塞音'],
      relatedDialects: ['taiwan', 'chaoshan'],
    },
    taiwan: {
      languageFamily: '汉藏语系 - 汉语族 - 闽语',
      speakers: '约2000万人',
      characteristics: '文白异读丰富，保留入声，受日语影响',
      features: ['文白异读', '八声调', '日语借词', '送气音'],
      relatedDialects: ['xiamen', 'chaoshan'],
    },
    chaoshan: {
      languageFamily: '汉藏语系 - 汉语族 - 闽语',
      speakers: '约1000万人',
      characteristics: '八声调完整，文白异读明显，送气音丰富',
      features: ['文白异读', '八声调', '送气音', '促声'],
      relatedDialects: ['xiamen', 'taiwan'],
    },
    putian: {
      languageFamily: '汉藏语系 - 汉语族 - 闽语',
      speakers: '约300万人',
      characteristics: '文白异读，闽东语特征混入，七声调',
      features: ['文白异读', '七声调', '混合特征', '鼻音'],
      relatedDialects: ['xiamen'],
    },
    // ========== 吴语 ==========
    shanghai: {
      languageFamily: '汉藏语系 - 汉语族 - 吴语',
      speakers: '约2500万人',
      characteristics: '浊音丰富，连读变调复杂，声调简化',
      features: ['浊音丰富', '连读变调', '声调简化', '促音'],
      relatedDialects: ['hangzhou', 'wu'],
    },
    hangzhou: {
      languageFamily: '汉藏语系 - 汉语族 - 吴语',
      speakers: '约1000万人',
      characteristics: '浊音清化，连读变调复杂，受官话影响',
      features: ['连读变调', '浊音清化', '入声保留', '促音'],
      relatedDialects: ['shanghai', 'wu'],
    },
    // ========== 兼容旧代码 ==========
    mandarin: {
      languageFamily: '汉藏语系 - 汉语族 - 官话',
      speakers: '约10亿人',
      characteristics: '声母较少，韵母较多，声调四声',
      features: ['四声调', '翘舌音', '无入声', '儿化音'],
      relatedDialects: ['dongbei', 'sichuan', 'shandong', 'tianjin'],
    },
    cantonese: {
      languageFamily: '汉藏语系 - 汉语族 - 粤语',
      speakers: '约7000万人',
      characteristics: '保留完整入声，六声九调，浊塞音',
      features: ['六声九调', '完整入声', '浊塞音', '倒装句'],
      relatedDialects: [],
    },
    wu: {
      languageFamily: '汉藏语系 - 汉语族 - 吴语',
      speakers: '约8000万人',
      characteristics: '入声保留，浊音丰富，声母清浊对立',
      features: ['入声保留', '浊音丰富', '连读变调', '清浊对立'],
      relatedDialects: ['shanghai'],
    },
    minnan: {
      languageFamily: '汉藏语系 - 汉语族 - 闽语',
      speakers: '约7000万人',
      characteristics: '保留古汉语特征，文白异读，八声调',
      features: ['文白异读', '八声调', '鼻化韵', '喉塞音'],
      relatedDialects: [],
    },
    dongbei: {
      languageFamily: '汉藏语系 - 汉语族 - 东北官话',
      speakers: '约4000万人',
      characteristics: '声母翘舌不分，语调平直，儿化明显',
      features: ['翘舌不分', '语调平直', '儿化明显', '元音央化'],
      relatedDialects: ['mandarin', 'sichuan'],
    },
    shanxi: {
      languageFamily: '汉藏语系 - 汉语族 - 晋语',
      speakers: '约4000万人',
      characteristics: '入声保留，浊音，清水鼻音',
      features: ['入声保留', '鼻音丰富', '分音词', '圪头词'],
      relatedDialects: [],
    },
  };

  return attributes[code] || {};
};

// 方言版本类型
export interface PoemDialect {
  id: number;
  poemId: number;
  dialectCode: string;
  dialectName: string;
  transcription: string | null;
  ipaTranscription: string | null;
  pinyinTranscription: string | null;
  translation: string | null;
  vocabularyNotes: VocabularyNote[] | null;
  audioUrl: string | null;
  audioDuration: number | null;
  isOfficial: boolean;
}

// 词汇注释
export interface VocabularyNote {
  word: string;
  meaning: string;
  pronunciation: string;
}

// 吟诵类型
export interface Recitation {
  id: number;
  poemId: number;
  poemTitle?: string;
  recitationType: string;
  audioUrl: string | null;
  audioPath?: string | null;
  dialectCode: string | null;
  dialectName?: string;
  voiceName: string | null;
  voiceInfo?: Record<string, unknown> | null;
  description: string | null;
  userId: number;
  username?: string | null;
  likeCount: number;
  isLiked?: boolean;
  duration?: number | null;
  fileSize?: number | null;
  createdAt: string;
  updatedAt?: string;
  // 系统音频字段
  isSystemAudio?: boolean;
  promotedFromReader?: boolean;
  qualityScore?: number;
  approvedBy?: number | null;
  approvedAt?: string | null;
}

// 管理端吟诵类型
export interface AdminRecitation {
  id: number;
  poemId: number;
  poemTitle: string;
  recitationType: string;
  dialectCode: string | null;
  voiceName: string | null;
  username?: string | null;
  likeCount: number;
  qualityScore: number;
  promotedFromReader?: boolean;
  approvedBy?: string | null;
  approvedAt?: string | null;
  createdAt?: string | null;
}

// 待审核列表响应
export interface PendingRecitationsResponse {
  list: AdminRecitation[];
  total: number;
  page: number;
  size: number;
}

// 系统音频列表响应
export interface SystemAudioListResponse {
  list: AdminRecitation[];
  total: number;
  page: number;
  size: number;
}

// 用户类型
export interface User {
  id: number;
  username: string;
  email: string;
  phone: string | null;
  avatarUrl: string | null;
  nickname: string | null;
  bio: string | null;
  region: string | null;
  nativeDialect: string | null;
  role: 'user' | 'editor' | 'admin';
  status: 'active' | 'inactive' | 'banned';
  poemCount: number;
  followerCount: number;
  followingCount: number;
  lastLoginAt: string | null;
  createdAt: string;
}

// 收藏类型
export interface Favorite {
  id: number;
  userId: number;
  poemId: number;
  dialectCode: string | null;
  createdAt: string;
  poem?: Poem;
}

// 生成的卡片类型
export interface GeneratedCard {
  id: number;
  userId: number | null;
  poemId: number;
  poem?: Poem;
  poemTitle?: string;      // 诗词标题（从API获取）
  poemAuthor?: string;     // 作者
  poemDynasty?: string;    // 朝代
  poemGenre?: string;      // 诗词类型
  dialectCode: string;
  style: string;
  templateData: Record<string, unknown>;
  imageUrl: string;
  audioUrl: string | null;
  isAiAudio: boolean;
  shareCount: number;
  createdAt: string;
}

// 列表响应类型
export interface ListResponse<T> {
  total: number;
  page: number;
  size: number;
  list: T[];
}

// API 响应类型
export interface ApiResponse<T> {
  code: number;
  message: string;
  data: T;
}

// 分页参数
export interface PaginationParams {
  page?: number;
  size?: number;
}

// 诗作筛选参数
export interface PoemFilterParams extends PaginationParams {
  dynasty?: string;
  genre?: string;
  dialect?: string;
  keyword?: string;
  author?: string;
  isFeatured?: boolean;
}

// 搜索参数
export interface SearchParams extends PaginationParams {
  q: string;
}

// 卡片生成参数
export interface CardGenerateParams {
  poemId: number;
  dialectCode: string;
  style: string;
  templateData?: Record<string, unknown>;
  includeAudio?: boolean;
}

// 登录参数
export interface LoginParams {
  email: string;
  password: string;
}

// 注册参数
export interface RegisterParams {
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
}

// 用户更新参数
export interface UserUpdateParams {
  nickname?: string;
  bio?: string;
  region?: string;
  nativeDialect?: string;
  avatarUrl?: string;
}

// 方言颜色映射
export const DIALECT_COLORS: Record<string, string> = {
  mandarin: '#4CAF50',
  cantonese: '#FF9800',
  wu: '#2196F3',
  minnan: '#9C27B0',
  sichuan: '#E91E63',
  dongbei: '#795548',
  shanghai: '#00BCD4',
  shanxi: '#FF5722',
  shandong: '#607D8B',
  tianjin: '#3F51B5',
  ningxia: '#009688',
};

// 默认方言列表
export const DEFAULT_DIALECTS: Dialect[] = [
  { code: 'mandarin', name: '普通话', region: '全国', color: DIALECT_COLORS.mandarin },
  { code: 'cantonese', name: '粤语', region: '广东、广西', color: DIALECT_COLORS.cantonese },
  { code: 'wu', name: '吴语', region: '江浙沪', color: DIALECT_COLORS.wu },
  { code: 'minnan', name: '闽南语', region: '福建、台湾', color: DIALECT_COLORS.minnan },
  { code: 'sichuan', name: '四川话', region: '四川、重庆', color: DIALECT_COLORS.sichuan },
  { code: 'dongbei', name: '东北话', region: '东北', color: DIALECT_COLORS.dongbei },
  { code: 'shanghai', name: '上海话', region: '上海', color: DIALECT_COLORS.shanghai },
  { code: 'shanxi', name: '陕西话', region: '陕西', color: DIALECT_COLORS.shanxi },
  { code: 'shandong', name: '山东话', region: '山东', color: DIALECT_COLORS.shandong },
  { code: 'tianjin', name: '天津话', region: '天津', color: DIALECT_COLORS.tianjin },
];

// 卡片风格
export const CARD_STYLES = [
  { value: 'ink', name: '水墨风格', description: '传统水墨画风格' },
  { value: 'minimal', name: '现代简约', description: '简洁大方的现代设计' },
  { value: 'tangka', name: '古典唐卡', description: '藏式唐卡风格' },
  { value: 'gradient', name: '渐变色彩', description: '柔和渐变色彩' },
];
