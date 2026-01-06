// 诗词方言 - 音频播放器组件

import React, { useRef, useEffect, useState } from 'react';
import { Slider, Space, Button, Typography } from 'antd';
import {
  PlayCircleOutlined,
  PauseCircleOutlined,
  SoundOutlined,
  AudioMutedOutlined,
  CloseOutlined,
} from '@ant-design/icons';
import { useAudioStore } from '@/store';

const { Text } = Typography;

// 格式化时间
const formatTime = (seconds?: number): string => {
  const s = seconds || 0;
  const mins = Math.floor(s / 60);
  const secs = Math.floor(s % 60);
  return `${mins}:${String(secs).padStart(2, '0')}`;
};

const AudioPlayer: React.FC = () => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const {
    currentAudioUrl,
    isPlaying,
    currentTime,
    duration,
    volume,
    setPlaying,
    setCurrentTime,
    setDuration,
    setVolume,
  } = useAudioStore();
  const [isMuted, setIsMuted] = useState(false);

  // 播放控制
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying && currentAudioUrl) {
      audio.play().catch(() => {
        setPlaying(false);
      });
    } else {
      audio.pause();
    }
  }, [isPlaying, currentAudioUrl, setPlaying]);

  // 播放结束
  const handleEnded = () => {
    setPlaying(false);
    setCurrentTime(0);
  };

  // 时间更新
  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
    }
  };

  // 元数据加载完成
  const handleLoadedMetadata = () => {
    if (audioRef.current) {
      setDuration(audioRef.current.duration);
    }
  };

  // 进度条拖动
  const handleSeek = (value: number) => {
    if (audioRef.current) {
      audioRef.current.currentTime = value;
      setCurrentTime(value);
    }
  };

  // 音量控制
  const handleVolumeChange = (value: number) => {
    if (audioRef.current) {
      audioRef.current.volume = value;
      setVolume(value);
      setIsMuted(value === 0);
    }
  };

  const toggleMute = () => {
    if (audioRef.current) {
      if (isMuted) {
        audioRef.current.volume = volume || 1;
        setIsMuted(false);
      } else {
        audioRef.current.volume = 0;
        setIsMuted(true);
      }
    }
  };

  // 如果没有音频，不显示播放器
  if (!currentAudioUrl) {
    return null;
  }

  return (
    <div
      style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        background: 'rgba(26, 26, 26, 0.95)',
        backdropFilter: 'blur(10px)',
        padding: '12px 24px',
        boxShadow: '0 -4px 12px rgba(0, 0, 0, 0.15)',
        zIndex: 1000,
      }}
    >
      <audio
        ref={audioRef}
        src={currentAudioUrl}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onEnded={handleEnded}
      />

      <div
        style={{
          maxWidth: 1200,
          margin: '0 auto',
          display: 'flex',
          alignItems: 'center',
          gap: 16,
        }}
      >
        {/* 播放/暂停 */}
        <Button
          type="text"
          icon={isPlaying ? <PauseCircleOutlined style={{ fontSize: 32, color: '#C41E3A' }} /> : <PlayCircleOutlined style={{ fontSize: 32, color: '#C41E3A' }} />}
          onClick={() => setPlaying(!isPlaying)}
          style={{ padding: 0 }}
        />

        {/* 进度条 */}
        <div style={{ flex: 1 }}>
          <Slider
            min={0}
            max={duration || 100}
            value={currentTime}
            onChange={handleSeek}
            tooltip={{ formatter: formatTime }}
            styles={{
              track: { background: '#C41E3A' },
              handle: { borderColor: '#C41E3A' },
            }}
          />
        </div>

        {/* 时间显示 */}
        <Text style={{ color: '#fff', minWidth: 100, textAlign: 'center' }}>
          {formatTime(currentTime)} / {formatTime(duration)}
        </Text>

        {/* 音量控制 */}
        <Space>
          <Button
            type="text"
            icon={isMuted || volume === 0 ? <AudioMutedOutlined style={{ color: '#fff' }} /> : <SoundOutlined style={{ color: '#fff' }} />}
            onClick={toggleMute}
            style={{ color: '#fff' }}
          />
          <div style={{ width: 80 }}>
            <Slider
              min={0}
              max={1}
              step={0.1}
              value={isMuted ? 0 : volume}
              onChange={handleVolumeChange}
              tooltip={{ formatter: (v?: number) => `${Math.round((v || 0) * 100)}%` }}
            />
          </div>
        </Space>

        {/* 关闭按钮 */}
        <Button
          type="text"
          icon={<CloseOutlined style={{ color: '#999' }} />}
          onClick={() => {
            setPlaying(false);
            setCurrentTime(0);
          }}
          style={{ color: '#999' }}
        />
      </div>
    </div>
  );
};

export default AudioPlayer;
