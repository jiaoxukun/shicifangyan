// 朗诵海报模板组件
import React, { useRef } from 'react';
import styles from './RecitationPoster.module.css';

interface RecitationPosterProps {
  poemTitle: string;
  author: string;
  dynasty: string;
  content: string;
  reciterName?: string;
  dialectName?: string;
  location?: { province: string; city: string };
  audioUrl?: string;
  qrCodeUrl?: string;
}

const RecitationPoster: React.FC<RecitationPosterProps> = ({
  poemTitle,
  author,
  dynasty,
  content,
  reciterName,
  dialectName,
  location,
  audioUrl,
  qrCodeUrl,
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
            <div className={styles.recitationBadge}>
              <span className={styles.badgeIcon}>🎙️</span>
              <span>方言朗诵</span>
            </div>
            <h1 className={styles.title}>{poemTitle}</h1>
            <div className={styles.meta}>
              <span className={styles.author}>{author}</span>
              <span className={styles.dynasty}>{dynasty}</span>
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

          {/* 朗诵者信息 */}
          {(reciterName || dialectName || location) && (
            <div className={styles.reciterSection}>
              {reciterName && (
                <div className={styles.reciter}>
                  <span className={styles.reciterLabel}>朗诵</span>
                  <span className={styles.reciterName}>{reciterName}</span>
                </div>
              )}
              {dialectName && (
                <div className={styles.dialect}>
                  <span className={styles.dialectBadge}>{dialectName}</span>
                </div>
              )}
              {location && (location.province || location.city) && (
                <div className={styles.location}>
                  <span>📍</span>
                  <span>{location.province}{location.city && ` · ${location.city}`}</span>
                </div>
              )}
            </div>
          )}

          {/* 音频/二维码区域 */}
          <div className={styles.mediaSection}>
            {audioUrl && (
              <div className={styles.audioPlayer}>
                <div className={styles.playIcon}>▶</div>
                <div className={styles.waveform}>
                  <span /><span /><span /><span /><span />
                </div>
                <span className={styles.duration}>00:30</span>
              </div>
            )}
            {qrCodeUrl && (
              <div className={styles.qrSection}>
                <img src={qrCodeUrl} alt="二维码" className={styles.qrCode} />
                <span className={styles.qrText}>扫码听朗诵</span>
              </div>
            )}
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

export default RecitationPoster;
