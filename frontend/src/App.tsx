// 诗词方言 - 主应用

import React, { Suspense, lazy } from 'react';
import { Routes, Route } from 'react-router-dom';
import { App as AntApp } from 'antd';
import Layout from '@/components/Layout';

// 使用 lazy 加载页面组件
const HomePage = lazy(() => import('@/pages/Home'));
const PoemsPage = lazy(() => import('@/pages/Poems'));
const PoemDetailPage = lazy(() => import('@/pages/PoemDetail'));
const ResearchPage = lazy(() => import('@/pages/Research'));
const MyCardsPage = lazy(() => import('@/pages/MyCards'));
const FavoritesPage = lazy(() => import('@/pages/Favorites'));
const ProfilePage = lazy(() => import('@/pages/Profile'));
const AboutPage = lazy(() => import('@/pages/About'));
const AdminPage = lazy(() => import('@/pages/Admin'));
const PoetryMapPage = lazy(() => import('@/pages/PoetryMap'));
const SpringFestivalPage = lazy(() => import('@/pages/SpringFestival'));

// 加载组件
const Loading: React.FC = () => (
  <div
    style={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      height: '100vh',
      background: 'var(--color-paper)',
    }}
  >
    <div
      style={{
        width: 40,
        height: 40,
        border: '3px solid var(--color-primary)',
        borderTopColor: 'transparent',
        borderRadius: '50%',
        animation: 'spin 1s linear infinite',
      }}
    />
    <style>{`
      @keyframes spin {
        to { transform: rotate(360deg); }
      }
    `}</style>
  </div>
);

const App: React.FC = () => {
  return (
    <AntApp>
      <Layout>
        <Suspense fallback={<Loading />}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/poems" element={<PoemsPage />} />
            <Route path="/poems/:id" element={<PoemDetailPage />} />
            <Route path="/research" element={<ResearchPage />} />
            <Route path="/my-cards" element={<MyCardsPage />} />
            <Route path="/favorites" element={<FavoritesPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/admin" element={<AdminPage />} />
            <Route path="/poetry-map" element={<PoetryMapPage />} />
            <Route path="/spring-festival" element={<SpringFestivalPage />} />
          </Routes>
        </Suspense>
      </Layout>
    </AntApp>
  );
};

export default App;
