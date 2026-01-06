// 地点海报模板组件
import React, { useRef } from 'react';
import styles from './LocationPoster.module.css';

interface PoemInfo {
  title: string;
  author: string;
  content: string;
}

interface LocationPosterProps {
  province: string;
  city: string;
  poemCount: number;
  audioCount: number;
  poems?: PoemInfo[];
  qrCodeUrl?: string;
}

const LocationPoster: React.FC<LocationPosterProps> = ({
  province,
  city,
  poemCount,
  audioCount,
  poems = [],
  qrCodeUrl,
}) => {
  const posterRef = useRef<HTMLDivElement>(null);

  return (
    <div className={styles.posterContainer}>
      <div ref={posterRef} className={styles.poster}>
        {/* 背景 */}
        <div className={styles.background}>
          <div className={styles.mapPattern} />
        </div>

        {/* 内容区域 */}
        <div className={styles.content}>
          {/* 标题 */}
          <div className={styles.header}>
            <div className={styles.locationBadge}>
              <span className={styles.badgeIcon}>📍</span>
              <span>诗词地图</span>
            </div>
            <h1 className={styles.locationTitle}>
              {province} · {city}
            </h1>
            <p className={styles.subtitle}>诗词写作地点</p>
          </div>

          {/* 统计数据 */}
          <div className={styles.stats}>
            <div className={styles.statItem}>
              <span className={styles.statNumber}>{poemCount}</span>
              <span className={styles.statLabel}>首诗词</span>
            </div>
            <div className={styles.statDivider} />
            <div className={styles.statItem}>
              <span className={styles.statNumber}>{audioCount}</span>
              <span className={styles.statLabel}>个音频</span>
            </div>
          </div>

          {/* 诗词列表 */}
          {poems.length > 0 && (
            <div className={styles.poemList}>
              <h3 className={styles.listTitle}>相关诗词</h3>
              {poems.slice(0, 3).map((poem, index) => (
                <div key={index} className={styles.poemItem}>
                  <span className={styles.poemIndex}>{index + 1}</span>
                  <div className={styles.poemInfo}>
                    <span className={styles.poemTitle}>{poem.title}</span>
                    <span className={styles.poemAuthor}>{poem.author}</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* 二维码 */}
          {qrCodeUrl && (
            <div className={styles.qrSection}>
              <img src={qrCodeUrl} alt="二维码" className={styles.qrCode} />
              <span className={styles.qrText}>扫码查看更多</span>
            </div>
          )}

          {/* 水印 */}
          <div className={styles.watermark}>
            诗词方言 · 方言唐诗
          </div>
        </div>
      </div>
    </div>
  );
};

export default LocationPoster;
