// 诗词方言 - 状态管理

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User, Poem, Dialect, GeneratedCard, ApiResponse } from '@/types';
import { DEFAULT_DIALECTS } from '@/types';
import { authApi, client } from '@/api/client';

// 同步本地数据到服务器
const syncLocalDataToServer = async (token: string) => {
  try {
    // 同步收藏数据
    const favoriteData = localStorage.getItem('favorite-storage');
    if (favoriteData) {
      const parsed = JSON.parse(favoriteData);
      const favoriteIds = parsed.state?.favoriteIds || [];

      for (const poemId of favoriteIds) {
        try {
          await fetch('/api/v1/favorites', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`,
            },
            body: JSON.stringify({
              poem_id: poemId,
              dialect_code: 'mandarin',
            }),
          });
        } catch (e) {
          console.warn(`同步收藏 ${poemId} 失败:`, e);
        }
      }
    }

    // 同步卡片数据
    const cardData = localStorage.getItem('card-storage');
    if (cardData) {
      const parsed = JSON.parse(cardData);
      const cards = parsed.state?.cards || [];

      for (const card of cards) {
        try {
          const templateData = card.templateData || {};
          const formData = new FormData();
          formData.append('poem_id', String(card.poemId));
          formData.append('poem_title', templateData.poemTitle || '');
          formData.append('dialect_code', card.dialectCode || 'mandarin');
          formData.append('dialect_name', templateData.dialectName || '普通话');
          formData.append('style', card.style || 'classic');

          // 如果有图片，转换为Blob上传
          if (card.imageUrl && card.imageUrl.startsWith('data:image')) {
            const base64 = card.imageUrl.split(',')[1];
            const binaryString = atob(base64);
            const bytes = new Uint8Array(binaryString.length);
            for (let i = 0; i < binaryString.length; i++) {
              bytes[i] = binaryString.charCodeAt(i);
            }
            const blob = new Blob([bytes], { type: 'image/png' });
            formData.append('image', blob, 'card.png');
          }

          await fetch('/api/v1/cards/upload', {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${token}`,
            },
            body: formData,
          });
        } catch (e) {
          console.warn(`同步卡片 ${card.id} 失败:`, e);
        }
      }
    }
  } catch (error) {
    console.error('同步本地数据失败:', error);
  }
};

// 方言接口（与后端 API 对应）
interface ApiDialect {
  code: string;
  name: string;
  region: string;
  color: string;
}

// 用户状态
interface UserState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  setUser: (user: User | null) => void;
  setToken: (token: string | null) => void;
  login: (email: string, password: string) => Promise<void>;
  register: (username: string, email: string, password: string, confirmPassword: string) => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (data: Partial<User>) => void;
}

export const useUserStore = create<UserState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      setUser: (user) => set({ user, isAuthenticated: !!user }),
      setToken: (token) => {
        localStorage.setItem('token', token || '');
        set({ token });
      },
      login: async (email, password) => {
        const data = await authApi.login({ email, password });
        localStorage.setItem('token', data.token);
        set({ user: data.user, token: data.token, isAuthenticated: true });

        // 登录成功后，同步本地数据到服务器
        await syncLocalDataToServer(data.token);
      },
      register: async (username, email, password, confirmPassword) => {
        const data = await authApi.register({ username, email, password, confirmPassword });
        localStorage.setItem('token', data.token);
        set({ user: data.user, token: data.token, isAuthenticated: true });

        // 注册成功后，同步本地数据到服务器
        await syncLocalDataToServer(data.token);
      },
      logout: async () => {
        try {
          await authApi.logout();
        } finally {
          localStorage.removeItem('token');
          set({ user: null, token: null, isAuthenticated: false });
        }
      },
      updateUser: (data) => {
        set((state) => {
          if (state.user) {
            return { user: { ...state.user, ...data } };
          }
          return {};
        });
      },
    }),
    {
      name: 'user-storage',
      partialize: (state) => ({
        token: state.token,
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);

// 播放状态
interface AudioState {
  currentAudioUrl: string | null;
  currentPoemId: number | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  setAudio: (url: string | null, poemId?: number) => void;
  setPlaying: (playing: boolean) => void;
  setCurrentTime: (time: number) => void;
  setDuration: (duration: number) => void;
  setVolume: (volume: number) => void;
  togglePlay: () => void;
}

export const useAudioStore = create<AudioState>((set) => ({
  currentAudioUrl: null,
  currentPoemId: null,
  isPlaying: false,
  currentTime: 0,
  duration: 0,
  volume: 1,
  setAudio: (url, poemId) => set({ currentAudioUrl: url, currentPoemId: poemId || null }),
  setPlaying: (playing) => set({ isPlaying: playing }),
  setCurrentTime: (time) => set({ currentTime: time }),
  setDuration: (duration) => set({ duration }),
  setVolume: (volume) => set({ volume }),
  togglePlay: () => set((state) => ({ isPlaying: !state.isPlaying })),
}));

// 收藏状态
interface FavoriteState {
  favoriteIds: number[];
  toggleFavorite: (poemId: number) => void;
  isFavorite: (poemId: number) => boolean;
  setFavorites: (ids: number[]) => void;
  removeFavorite: (poemId: number) => void;
}

export const useFavoriteStore = create<FavoriteState>()(
  persist(
    (set, get) => ({
      favoriteIds: [],
      toggleFavorite: (poemId) => {
        const { favoriteIds } = get();
        const newIds = favoriteIds.includes(poemId)
          ? favoriteIds.filter((id) => id !== poemId)
          : [...favoriteIds, poemId];
        set({ favoriteIds: newIds });
      },
      isFavorite: (poemId) => get().favoriteIds.includes(poemId),
      setFavorites: (ids) => set({ favoriteIds: ids }),
      removeFavorite: (poemId) => {
        const { favoriteIds } = get();
        set({ favoriteIds: favoriteIds.filter((id) => id !== poemId) });
      },
    }),
    {
      name: 'favorite-storage',
    }
  )
);

// 筛选状态
interface FilterState {
  selectedDynasty: string | null;
  selectedGenre: string | null;
  selectedDialect: string | null;
  searchKeyword: string;
  setDynasty: (dynasty: string | null) => void;
  setGenre: (genre: string | null) => void;
  setDialect: (dialect: string | null) => void;
  setSearchKeyword: (keyword: string) => void;
  resetFilters: () => void;
}

export const useFilterStore = create<FilterState>((set) => ({
  selectedDynasty: null,
  selectedGenre: null,
  selectedDialect: null,
  searchKeyword: '',
  setDynasty: (dynasty) => set({ selectedDynasty: dynasty }),
  setGenre: (genre) => set({ selectedGenre: genre }),
  setDialect: (dialect) => set({ selectedDialect: dialect }),
  setSearchKeyword: (keyword) => set({ searchKeyword: keyword }),
  resetFilters: () =>
    set({
      selectedDynasty: null,
      selectedGenre: null,
      selectedDialect: null,
      searchKeyword: '',
    }),
}));

// 方言状态
interface DialectState {
  dialects: Dialect[];
  selectedDialect: string | null;
  setDialects: (dialects: Dialect[]) => void;
  setSelectedDialect: (dialect: string | null) => void;
  getDialectColor: (code: string) => string;
  fetchDialects: () => Promise<void>;
}

// 初始化方言数据
const initialDialects: Dialect[] = DEFAULT_DIALECTS;

export const useDialectStore = create<DialectState>((set, get) => ({
  dialects: initialDialects,
  selectedDialect: null,
  setDialects: (dialects) => set({ dialects }),
  setSelectedDialect: (dialect) => set({ selectedDialect: dialect }),
  getDialectColor: (code) => {
    const { dialects } = get();
    const dialect = dialects.find((d) => d.code === code);
    return dialect?.color || '#8B0000';
  },
  fetchDialects: async () => {
    try {
      const response = await client.get<ApiResponse<ApiDialect[]>>('/dialects');
      const data = response as unknown as { code: number; data: ApiDialect[] };
      if (data.code === 0 && data.data) {
        const dialects: Dialect[] = data.data.map((d) => ({
          code: d.code,
          name: d.name,
          region: d.region,
          color: d.color,
        }));
        set({ dialects });
      }
    } catch (error) {
      console.error('获取方言列表失败:', error);
    }
  },
}));

// 我的卡片状态
interface CardState {
  cards: GeneratedCard[];
  isGenerating: boolean;
  addCard: (card: GeneratedCard) => void;
  removeCard: (id: number) => void;
  deleteCard: (id: number) => void;
  setCards: (cards: GeneratedCard[]) => void;
  setGenerating: (generating: boolean) => void;
}

export const useCardStore = create<CardState>()(
  persist(
    (set) => ({
      cards: [],
      isGenerating: false,
      addCard: (card) => set((state) => ({ cards: [card, ...state.cards] })),
      removeCard: (id) => set((state) => ({ cards: state.cards.filter((c) => c.id !== id) })),
      deleteCard: (id) => set((state) => ({ cards: state.cards.filter((c) => c.id !== id) })),
      setCards: (cards) => set({ cards }),
      setGenerating: (generating) => set({ isGenerating: generating }),
    }),
    {
      name: 'card-storage',
    }
  )
);

// 最近浏览
interface HistoryState {
  recentPoems: Poem[];
  addRecentPoem: (poem: Poem) => void;
  clearHistory: () => void;
  get history(): Poem[];
}

export const useHistoryStore = create<HistoryState>()(
  persist(
    (set, get) => ({
      recentPoems: [],
      addRecentPoem: (poem) => {
        const { recentPoems } = get();
        const filtered = recentPoems.filter((p) => p.id !== poem.id);
        set({ recentPoems: [poem, ...filtered].slice(0, 20) });
      },
      clearHistory: () => set({ recentPoems: [] }),
      get history() {
        return get().recentPoems;
      },
    }),
    {
      name: 'history-storage',
    }
  )
);

// 权限状态
interface PermissionState {
  menuKeys: string[];
  roles: string[];
  isLoading: boolean;
  permissions: Record<string, boolean>;
  fetchPermissions: () => Promise<void>;
  hasMenu: (menuKey: string) => boolean;
  hasAnyMenu: (menuKeys: string[]) => boolean;
  hasAllMenus: (menuKeys: string[]) => boolean;
  hasRole: (role: string) => boolean;
  hasAnyRole: (roleList: string[]) => boolean;
  hasPermission: (permission: string) => boolean;
  hasAnyPermission: (permissions: string[]) => boolean;
  hasAllPermissions: (permissions: string[]) => boolean;
  clearPermissions: () => void;
}

export const usePermissionStore = create<PermissionState>((set, get) => ({
  menuKeys: [],
  roles: [],
  isLoading: false,
  permissions: {},
  fetchPermissions: async () => {
    const { isAuthenticated } = useUserStore.getState();
    if (!isAuthenticated) {
      set({ menuKeys: [], roles: [], permissions: {} });
      return;
    }

    set({ isLoading: true });
    try {
      const response = await fetch('/api/v1/rbac/my-permissions', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token') || ''}`,
        },
      });
      if (response.ok) {
        const data = await response.json();
        set({
          menuKeys: data.data?.menu_keys || [],
          roles: data.data?.roles || [],
          permissions: data.data?.permissions || {},
        });
      }
    } catch (error) {
      console.error('获取权限失败:', error);
    } finally {
      set({ isLoading: false });
    }
  },
  hasMenu: (menuKey) => {
    const { menuKeys, roles } = get();
    // 超级管理员拥有所有权限
    if (menuKeys.includes('*') || roles.includes('super_admin')) return true;
    return menuKeys.includes(menuKey);
  },
  hasAnyMenu: (menuKeys) => {
    const { menuKeys: userMenuKeys, roles } = get();
    if (userMenuKeys.includes('*') || roles.includes('super_admin')) return true;
    return menuKeys.some((k) => userMenuKeys.includes(k));
  },
  hasAllMenus: (menuKeys) => {
    const { menuKeys: userMenuKeys, roles } = get();
    if (userMenuKeys.includes('*') || roles.includes('super_admin')) return true;
    return menuKeys.every((k) => userMenuKeys.includes(k));
  },
  hasRole: (role) => {
    const { roles } = get();
    return roles.includes(role);
  },
  hasAnyRole: (roleList) => {
    const { roles } = get();
    return roleList.some((r) => roles.includes(r));
  },
  hasPermission: (permission) => {
    const { permissions, roles } = get();
    if (roles.includes('super_admin')) return true;
    return permissions[permission] === true;
  },
  hasAnyPermission: (permList) => {
    const { permissions, roles } = get();
    if (roles.includes('super_admin')) return true;
    return permList.some((p) => permissions[p] === true);
  },
  hasAllPermissions: (permList) => {
    const { permissions, roles } = get();
    if (roles.includes('super_admin')) return true;
    return permList.every((p) => permissions[p] === true);
  },
  clearPermissions: () => {
    set({ menuKeys: [], roles: [], permissions: {} });
  },
}));
