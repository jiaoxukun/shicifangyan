// 安全的 ECharts 组件 - 避免 unmount 时销毁 undefined 实例
import React, { useRef, useEffect } from 'react';
import ReactECharts from 'echarts-for-react';
import type { EChartsOption } from 'echarts';
import * as echarts from 'echarts';

interface SafeEChartsProps {
  option: EChartsOption;
  style?: React.CSSProperties;
  onEvents?: Record<string, (params: any) => void>;
  theme?: string;
  chartKey?: string | number; // 重命名 key，避免与 React 保留属性冲突
}

const SafeECharts: React.FC<SafeEChartsProps> = ({
  option,
  style,
  onEvents,
  theme,
  chartKey,
}) => {
  const chartRef = useRef<any>(null);

  useEffect(() => {
    return () => {
      // 只在组件真正卸载时清理，避免与 echarts-for-react 冲突
      // echarts-for-react 会自动处理实例销毁
    };
  }, []);

  return (
    <ReactECharts
      ref={chartRef}
      key={chartKey}
      echarts={echarts}
      option={option}
      style={style}
      onEvents={onEvents}
      theme={theme}
      notMerge={true}
      lazyUpdate={false}
      opts={{
        devicePixelRatio: window.devicePixelRatio,
        renderer: 'canvas',
      }}
    />
  );
};

export default SafeECharts;
