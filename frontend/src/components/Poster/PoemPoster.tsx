// 诗词海报模板组件
import React, { useRef } from 'react';
import styles from './PoemPoster.module.css';

interface PoemPosterProps {
  title: string;
  author: string;
  dynasty: string;
  content: string;
  genre?: string;
  location?: { province: string; city: string };
  dialectName?: string;
  audioCount?: number;
}

const PoemPoster: React.FC<PoemPosterProps> = ({
  title,
  author,
  dynasty,
  content,
  genre,
  location,
  dialectName,
  audioCount,
}) => {
  const posterRef = useRef<HTMLDivElement>(null);

  return (
    <div className={styles.posterContainer}>
      <div ref={posterRef} className={styles.poster}>
        {/* 背景 */}
        <div className={styles.background}>
          <div className={styles.pattern} />
        </div>

        {/* 内容区域 */}
        <div className={styles.content}>
          {/* 标题 */}
          <div className={styles.header}>
            <h1 className={styles.title}>{title}</h1>
            <div className={styles.meta}>
              <span className={styles.author}>{author}</span>
              <span className={styles.dynasty}>{dynasty}</span>
              {genre && <span className={styles.genre}>{genre}</span>}
            </div>
          </div>

          {/* 诗词内容 */}
          <div className={styles.body}>
            <div className={styles.contentBox}>
              {content.split('\n').map((line, index) => (
                <p key={index} className={styles.poemLine}>
                  {line}
                </p>
              ))}
            </div>
          </div>

          {/* 底部信息 */}
          <div className={styles.footer}>
            {location && (location.province || location.city) && (
              <div className={styles.location}>
                <span className={styles.locationIcon}>📍</span>
                <span>{location.province}{location.city && ` · ${location.city}`}</span>
              </div>
            )}
            <div className={styles.bottomInfo}>
              {dialectName && (
                <span className={styles.dialectTag}>{dialectName}</span>
              )}
              {audioCount !== undefined && audioCount > 0 && (
                <span className={styles.audioTag}>🎵 {audioCount}个音频</span>
              )}
            </div>
          </div>

          {/* 水印 */}
          <div className={styles.watermark}>
            诗词方言 · 方言唐诗
          </div>
        </div>
      </div>
    </div>
  );
};

export default PoemPoster;
