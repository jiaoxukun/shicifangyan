// 诗词方言 - API 客户端

import axios, { AxiosInstance } from 'axios';
import type {
  ApiResponse,
  ListResponse,
  Poem,
  Poet,
  Dialect,
  PoemDialect,
  Recitation,
  User,
  Favorite,
  GeneratedCard,
  LoginParams,
  RegisterParams,
  CardGenerateParams,
  PendingRecitationsResponse,
  SystemAudioListResponse,
} from '@/types';

// 使用相对路径，通过 Vite 代理转发
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api/v1';

// 创建 axios 实例
const createApiClient = (): AxiosInstance => {
  const client = axios.create({
    baseURL: API_BASE_URL,
    timeout: 30000,
    headers: {
      'Content-Type': 'application/json',
    },
  });

  // 请求拦截器
  client.interceptors.request.use(
    (config) => {
      const token = localStorage.getItem('token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    },
    (error) => {
      return Promise.reject(error);
    }
  );

  // 响应拦截器
  client.interceptors.response.use(
    (response) => {
      return response.data;
    },
    (error) => {
      const message = error.response?.data?.message || error.message || '请求失败';
      console.error('API Error:', message);
      return Promise.reject(error);
    }
  );

  return client;
};

export const api = createApiClient();

// 诗作 API
export const poemApi = {
  // 获取诗作列表
  getPoems: async (params?: Record<string, unknown>): Promise<ApiResponse<ListResponse<Poem>>> => {
    return api.get('/poems', { params });
  },

  // 获取诗作详情
  getPoem: async (id: number): Promise<ApiResponse<Poem>> => {
    return api.get(`/poems/${id}`);
  },

  // 获取诗作的方言版本
  getPoemDialects: async (id: number): Promise<ApiResponse<PoemDialect[]>> => {
    return api.get(`/poems/${id}/dialects`);
  },

  // 获取诗作的吟诵列表
  getPoemRecitations: async (id: number): Promise<ApiResponse<Recitation[]>> => {
    return api.get(`/poems/${id}/recitations`);
  },

  // 获取关联诗作
  getRelatedPoems: async (id: number): Promise<ApiResponse<Poem[]>> => {
    return api.get(`/poems/${id}/related`);
  },

  // 获取精选诗作
  getFeaturedPoems: async (size: number = 10): Promise<ApiResponse<Poem[]>> => {
    return api.get('/poems/featured', { params: { size } });
  },

  // 随机推荐
  getRandomPoems: async (size: number = 10): Promise<ApiResponse<Poem[]>> => {
    return api.get('/poems/random', { params: { size } });
  },

  // 搜索诗作
  searchPoems: async (q: string, page: number = 1, size: number = 20): Promise<ApiResponse<ListResponse<Poem>>> => {
    return api.get('/poems/search', { params: { q, page, size } });
  },
};

// 诗人 API
export const poetApi = {
  // 获取诗人列表
  getPoets: async (params?: Record<string, unknown>): Promise<ApiResponse<ListResponse<Poet>>> => {
    return api.get('/poets', { params });
  },

  // 获取诗人详情
  getPoet: async (id: number): Promise<ApiResponse<Poet>> => {
    return api.get(`/poets/${id}`);
  },

  // 获取诗人的诗作
  getPoetPoems: async (id: number): Promise<ApiResponse<Poem[]>> => {
    return api.get(`/poets/${id}/poems`);
  },
};

// 方言 API
export const dialectApi = {
  // 获取方言列表
  getDialects: async (): Promise<ApiResponse<Dialect[]>> => {
    return api.get('/dialects');
  },

  // 获取方言详情
  getDialect: async (code: string): Promise<ApiResponse<Dialect>> => {
    return api.get(`/dialects/${code}`);
  },

  // 获取方言词汇
  getDialectVocabulary: async (code: string): Promise<ApiResponse<Record<string, unknown>[]>> => {
    return api.get(`/dialects/${code}/vocabulary`);
  },
};

// 吟诵 API
export const recitationApi = {
  // 获取吟诵列表
  getRecitations: async (params?: Record<string, unknown>): Promise<ApiResponse<ListResponse<Recitation>>> => {
    return api.get('/recitations', { params });
  },

  // 获取吟诵详情
  getRecitation: async (id: number): Promise<ApiResponse<Recitation>> => {
    return api.get(`/recitations/${id}`);
  },

  // 上传吟诵
  createRecitation: async (data: FormData): Promise<ApiResponse<Recitation>> => {
    return api.post('/recitations', data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  // 点赞吟诵
  likeRecitation: async (id: number): Promise<ApiResponse<null>> => {
    return api.post(`/recitations/${id}/like`);
  },

  // 删除吟诵
  deleteRecitation: async (id: number): Promise<ApiResponse<null>> => {
    return api.delete(`/recitations/${id}`);
  },

  // 获取吟诵评论列表
  getRecitationComments: async (recitationId: number): Promise<ApiResponse<Record<string, unknown>[]>> => {
    return api.get(`/recitations/${recitationId}/comments`);
  },

  // 提交评论
  createRecitationComment: async (recitationId: number, content: string): Promise<ApiResponse<null>> => {
    return api.post(`/recitations/${recitationId}/comments`, content, {
      headers: { 'Content-Type': 'text/plain' },
    });
  },

  // 删除评论
  deleteRecitationComment: async (recitationId: number, commentId: number): Promise<ApiResponse<null>> => {
    return api.delete(`/recitations/${recitationId}/comments/${commentId}`);
  },
};

// 管理端朗诵 API
export const adminRecitationApi = {
  // 将读者朗诵升级为系统音频
  promoteRecitation: async (id: number, qualityScore: number): Promise<ApiResponse<Recitation>> => {
    return api.post(`/admin/recitations/${id}/promote`, null, {
      params: { quality_score: qualityScore }
    });
  },

  // 将系统音频降级为读者音频
  demoteRecitation: async (id: number): Promise<ApiResponse<Recitation>> => {
    return api.post(`/admin/recitations/${id}/demote`);
  },

  // 更新朗诵质量评分
  updateQuality: async (id: number, qualityScore: number): Promise<ApiResponse<Recitation>> => {
    return api.put(`/admin/recitations/${id}/quality`, null, {
      params: { quality_score: qualityScore }
    });
  },

  // 获取待审核朗诵列表
  getPendingRecitations: async (page: number = 1, size: number = 20): Promise<ApiResponse<PendingRecitationsResponse>> => {
    return api.get('/admin/recitations/pending', { params: { page, size } });
  },

  // 获取系统音频列表
  getSystemAudioList: async (page: number = 1, size: number = 20): Promise<ApiResponse<SystemAudioListResponse>> => {
    return api.get('/admin/recitations/system-audio', { params: { page, size } });
  },
};

// 认证 API
export const authApi = {
  // 注册
  register: async (data: RegisterParams): Promise<{ token: string; user: User }> => {
    const response = await api.post<{ access_token?: string; token?: string; user?: User }>('/auth/register', data);
    // 转换 access_token -> token
    const responseData = response.data || {};
    return {
      token: responseData.access_token || responseData.token || '',
      user: (responseData.user as User) || responseData as User,
    };
  },

  // 登录
  login: async (data: LoginParams): Promise<{ token: string; user: User }> => {
    const response = await api.post<{ access_token?: string; token?: string; user?: User }>('/auth/login', data);
    // 转换 access_token -> token
    const responseData = response.data || {};
    return {
      token: responseData.access_token || responseData.token || '',
      user: (responseData.user as User) || responseData as User,
    };
  },

  // 登出
  logout: async (): Promise<ApiResponse<null>> => {
    return api.post('/auth/logout');
  },

  // 获取当前用户
  getCurrentUser: async (): Promise<ApiResponse<User>> => {
    return api.get('/users/me');
  },
};

// 用户 API
export const userApi = {
  // 更新用户信息
  updateUser: async (data: Record<string, unknown>): Promise<ApiResponse<User>> => {
    return api.put('/users/me', data);
  },

  // 获取用户公开信息
  getUser: async (id: number): Promise<ApiResponse<User>> => {
    return api.get(`/users/${id}`);
  },

  // 获取用户作品
  getUserWorks: async (id: number): Promise<ApiResponse<GeneratedCard[]>> => {
    return api.get(`/users/${id}/works`);
  },
};

// 我的乡音诗 API
export const myPoemApi = {
  // 生成卡片
  generateCard: async (params: CardGenerateParams): Promise<ApiResponse<GeneratedCard>> => {
    return api.post('/my-poem/generate', params);
  },

  // 获取历史记录
  getHistory: async (page: number = 1, size: number = 20): Promise<ApiResponse<ListResponse<GeneratedCard>>> => {
    return api.get('/my-poem/history', { params: { page, size } });
  },

  // 获取卡片详情
  getCard: async (id: number): Promise<ApiResponse<GeneratedCard>> => {
    return api.get(`/my-poem/${id}`);
  },

  // 删除卡片
  deleteCard: async (id: number): Promise<ApiResponse<null>> => {
    return api.delete(`/my-poem/${id}`);
  },

  // 分享卡片
  shareCard: async (id: number, platform: string): Promise<ApiResponse<{ shareUrl: string }>> => {
    return api.post(`/my-poem/${id}/share`, { platform });
  },
};

// 收藏 API
export const favoriteApi = {
  // 获取收藏列表
  getFavorites: async (): Promise<ApiResponse<Favorite[]>> => {
    return api.get('/favorites');
  },

  // 添加收藏
  addFavorite: async (poemId: number, dialectCode?: string): Promise<ApiResponse<Favorite>> => {
    return api.post('/favorites', { poemId, dialectCode });
  },

  // 取消收藏
  removeFavorite: async (id: number): Promise<ApiResponse<null>> => {
    return api.delete(`/favorites/${id}`);
  },
};

// 研究工具 API
export const researchApi = {
  // 导出数据
  exportData: async (params: Record<string, unknown>): Promise<ApiResponse<{ downloadUrl: string }>> => {
    return api.post('/research/export', params);
  },

  // 词汇分析
  analyzeWord: async (word: string, scope?: string): Promise<ApiResponse<Record<string, unknown>>> => {
    return api.post('/research/analyze', { word, scope });
  },

  // 获取统计数据
  getStats: async (): Promise<ApiResponse<Record<string, unknown>>> => {
    return api.get('/research/stats');
  },
};

// 默认导出 API 客户端
export default api;

// 兼容导出 client 作为 api 的别名
export const client = api;
