// 诗词地图页面 - 展示诗词写作地点分布，支持省份下钻

import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import * as echarts from 'echarts';
import {
  Card,
  Row,
  Col,
  Typography,
  Spin,
  Empty,
  Breadcrumb,
  Button,
  List,
  Space,
} from 'antd';
import {
  EnvironmentOutlined,
  HomeOutlined,
  LeftOutlined,
} from '@ant-design/icons';
import type { LocationProvince, LocationCity } from '@/types';
import SafeECharts from '@/components/ECharts/SafeECharts';
import './PoetryMap.css';

const { Title, Text } = Typography;

// 视图层级
type ViewLevel = 'china' | 'province';

// 省份名称映射（处理地图JSON中的完整名称）
const provinceNameMap: Record<string, string> = {
  '北京市': '北京',
  '天津市': '天津',
  '上海市': '上海',
  '重庆市': '重庆',
  '河北省': '河北',
  '河南省': '河南',
  '云南省': '云南',
  '辽宁省': '辽宁',
  '黑龙江省': '黑龙江',
  '湖南省': '湖南',
  '安徽省': '安徽',
  '山东省': '山东',
  '新疆维吾尔自治区': '新疆',
  '江苏省': '江苏',
  '浙江省': '浙江',
  '江西省': '江西',
  '福建省': '福建',
  '广西壮族自治区': '广西',
  '贵州省': '贵州',
  '四川省': '四川',
  '山西省': '山西',
  '内蒙古自治区': '内蒙古',
  '陕西省': '陕西',
  '吉林省': '吉林',
  '青海省': '青海',
  '西藏自治区': '西藏',
  '宁夏回族自治区': '宁夏',
  '甘肃省': '甘肃',
  '台湾省': '台湾',
  '香港特别行政区': '香港',
  '澳门特别行政区': '澳门',
  '海南省': '海南',
  '湖北省': '湖北',
  '广东省': '广东',
};

// 省份坐标（用于散点图和地图中心）
const provinceCoordinates: Record<string, [number, number]> = {
  '北京': [116.46, 39.92],
  '天津': [117.2, 39.13],
  '上海': [121.48, 31.22],
  '重庆': [106.54, 29.59],
  '河北': [114.48, 38.03],
  '河南': [113.65, 34.76],
  '云南': [102.73, 25.04],
  '辽宁': [123.38, 41.8],
  '黑龙江': [126.63, 45.75],
  '湖南': [112.94, 28.23],
  '安徽': [117.27, 31.86],
  '山东': [117.0, 36.65],
  '新疆': [87.68, 43.77],
  '江苏': [118.78, 32.04],
  '浙江': [120.19, 30.26],
  '江西': [115.89, 28.68],
  '福建': [119.3, 26.08],
  '广西': [108.33, 22.84],
  '贵州': [106.71, 26.57],
  '四川': [104.06, 30.67],
  '山西': [112.53, 37.87],
  '内蒙古': [111.65, 40.82],
  '陕西': [108.95, 34.27],
  '吉林': [125.35, 43.88],
  '青海': [101.78, 36.62],
  '西藏': [91.11, 29.97],
  '宁夏': [106.27, 38.47],
  '甘肃': [103.73, 36.03],
  '台湾': [121.5, 25.03],
  '香港': [114.17, 22.28],
  '澳门': [113.54, 22.19],
  '海南': [110.35, 20.02],
  '湖北': [114.31, 30.52],
  '广东': [113.26, 23.12],
};

const PoetryMapPage: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [mapLoading, setMapLoading] = useState(true);
  const [data, setData] = useState<LocationProvince[]>([]);
  const [chinaMapLoaded, setChinaMapLoaded] = useState(false);

  // 当前视图状态
  const [currentView, setCurrentView] = useState<ViewLevel>('china');
  const [selectedProvince, setSelectedProvince] = useState<LocationProvince | null>(null);

  // 注册中国地图
  useEffect(() => {
    const loadChinaMap = async () => {
      try {
        const response = await fetch('/map/china.json');
        const chinaJson = await response.json();
        echarts.registerMap('china', chinaJson);
        setChinaMapLoaded(true);
        setMapLoading(false);
      } catch (error) {
        console.error('加载中国地图数据失败:', error);
        setMapLoading(false);
      }
    };
    loadChinaMap();
  }, []);

  // 获取地点统计数据
  const fetchLocationData = async () => {
    try {
      const response = await fetch('/api/v1/locations/poems');
      const result = await response.json();
      if (result.code === 0 && result.data) {
        setData(result.data);
      }
    } catch (error) {
      console.error('获取地点统计数据失败:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLocationData();
  }, []);

  // 根据值获取颜色（古风配色）
  const getColorByValue = (value: number, max: number) => {
    const ratio = value / max;
    if (ratio > 0.8) return '#8B0000';  // 深红
    if (ratio > 0.6) return '#B8860B';  // 金色
    if (ratio > 0.4) return '#CD853F';  // 褐色
    if (ratio > 0.2) return '#DEB887';  // 浅褐
    return '#F5F0E6';  // 米白
  };

  // 获取地图配置
  const getMapOption = useCallback(() => {
    if (!chinaMapLoaded || data.length === 0) {
      return {};
    }

    if (currentView === 'china') {
      // 全国视图
      const mapData = data.map(item => ({
        name: item.name,
        value: item.poemCount,
        audioCount: item.audioCount,
      }));
      const maxValue = mapData.length > 0 ? Math.max(...mapData.map(d => d.value)) : 100;
      mapData.sort((a, b) => b.value - a.value);

      return {
        backgroundColor: 'transparent',
        title: {
          text: '诗词写作地点分布',
          subtext: `共 ${data.length} 个省份，${data.reduce((sum, p) => sum + p.poemCount, 0)} 首诗词，${data.reduce((sum, p) => sum + p.audioCount, 0)} 个音频`,
          left: 'center',
          top: 20,
          textStyle: {
            fontSize: 22,
            fontWeight: 600,
            color: '#333',
          },
        },
        tooltip: {
          trigger: 'item' as const,
          formatter: (params: any) => {
            if (params.data) {
              return `
                <div style="padding: 10px;">
                  <strong>${params.name}</strong><br/>
                  诗词数量: ${params.value || 0}<br/>
                  音频数量: ${params.data.audioCount || 0}
                </div>
              `;
            }
            return params.name;
          },
        },
        visualMap: {
          min: 0,
          max: maxValue,
          left: 'left',
          top: 'bottom',
          text: ['高', '低'],
          calculable: true,
          inRange: {
            color: ['#F5F0E6', '#8B0000'],
          },
        },
        geo: {
          map: 'china',
          roam: true,
          zoom: 1.7,
          center: [105, 36],  // 以中国中心点为中心
          scaleLimit: {
            min: 1,
            max: 5,
          },
          label: {
            show: true,
            color: '#666',
            fontSize: 10,
          },
          itemStyle: {
            areaColor: '#F5F0E6',
            borderColor: '#ccc',
          },
          emphasis: {
            label: {
              show: true,
              color: '#333',
              fontSize: 12,
            },
            itemStyle: {
              areaColor: '#E8DFD0',
            },
          },
          // 省份着色
          regions: [
            ...mapData.map(item => ({
              name: item.name,
              itemStyle: {
                areaColor: getColorByValue(item.value, maxValue),
              },
            })),
            // 隐藏中沙群岛、南沙群岛、北沙群岛（南海诸岛小地图单独显示）
            { name: '中沙群岛', itemStyle: { areaColor: 'transparent', borderColor: 'transparent' } },
            { name: '南沙群岛', itemStyle: { areaColor: 'transparent', borderColor: 'transparent' } },
            { name: '北沙群岛', itemStyle: { areaColor: 'transparent', borderColor: 'transparent' } },
          ],
        },
        series: [
          {
            name: '诗词数量',
            type: 'scatter' as const,
            coordinateSystem: 'geo',
            data: data
              .filter(item => provinceCoordinates[item.name])
              .map(item => ({
                name: item.name,
                value: [
                  provinceCoordinates[item.name][0],
                  provinceCoordinates[item.name][1],
                  item.poemCount,
                ],
                audioCount: item.audioCount,
              })),
            symbolSize: (val: any) => Math.sqrt(val[2] || 0) * 4,
            encode: {
              value: 2,
            },
            tooltip: {
              formatter: (params: any) => {
                return `
                  <div style="padding: 10px;">
                    <strong>${params.name}</strong><br/>
                    诗词数量: ${params.value[2] || 0}<br/>
                    音频数量: ${params.data.audioCount || 0}
                  </div>
                `;
              },
            },
            itemStyle: {
              color: '#8B0000',
              shadowBlur: 10,
              shadowColor: 'rgba(0, 0, 0, 0.3)',
            },
          },
        ],
      };
    } else if (currentView === 'province' && selectedProvince) {
      // 省份视图 - 显示城市散点
      const provinceName = selectedProvince.name;
      const provinceCenter = provinceCoordinates[provinceName] || [104, 35];

      const cityData = selectedProvince.cities.map(city => ({
        name: city.name,
        value: city.poemCount,
        audioCount: city.audioCount,
        locations: city.locations,
      }));
      const maxValue = cityData.length > 0 ? Math.max(...cityData.map(d => d.value)) : 100;
      cityData.sort((a, b) => b.value - a.value);

      return {
        backgroundColor: 'transparent',
        title: {
          text: `${selectedProvince.name} - 城市分布`,
          subtext: `共 ${selectedProvince.cities.length} 个城市，${selectedProvince.poemCount} 首诗词`,
          left: 'center',
          top: 20,
          textStyle: {
            fontSize: 22,
            fontWeight: 600,
            color: '#333',
          },
        },
        tooltip: {
          trigger: 'item' as const,
          formatter: (params: any) => {
            if (params.data) {
              return `
                <div style="padding: 10px;">
                  <strong>${params.name}</strong><br/>
                  诗词数量: ${params.value || 0}<br/>
                  音频数量: ${params.data.audioCount || 0}<br/>
                  地点数量: ${params.data.locations?.length || 0}
                </div>
              `;
            }
            return params.name;
          },
        },
        visualMap: {
          min: 0,
          max: maxValue,
          left: 'left',
          top: 'bottom',
          text: ['高', '低'],
          calculable: true,
          inRange: {
            color: ['#F5F0E6', '#8B0000'],
          },
        },
        // 省份视图使用空白背景，只显示散点
        geo: {
          map: 'china',
          roam: true,
          zoom: 4,
          center: provinceCenter,
          scaleLimit: {
            min: 2,
            max: 8,
          },
          label: {
            show: false,
          },
          itemStyle: {
            areaColor: 'transparent',
            borderColor: '#ddd',
            borderWidth: 1,
          },
          emphasis: {
            label: {
              show: false,
            },
            itemStyle: {
              areaColor: 'transparent',
            },
          },
          // 省份区域高亮
          regions: [
            {
              name: provinceName,
              itemStyle: {
                areaColor: '#E8DFD0',
                borderColor: '#8B0000',
                borderWidth: 2,
              },
            },
            // 隐藏南海诸岛等小岛屿边框
            { name: '中沙群岛', itemStyle: { areaColor: 'transparent', borderColor: 'transparent' } },
            { name: '南沙群岛', itemStyle: { areaColor: 'transparent', borderColor: 'transparent' } },
            { name: '北沙群岛', itemStyle: { areaColor: 'transparent', borderColor: 'transparent' } },
          ],
        },
        series: [
          {
            name: '诗词数量',
            type: 'scatter' as const,
            coordinateSystem: 'geo',
            data: cityData.map(city => ({
              name: city.name,
              value: [
                provinceCenter[0] + (Math.random() - 0.5) * 2,  // 城市坐标偏移
                provinceCenter[1] + (Math.random() - 0.5) * 2,
                city.value,
              ],
              audioCount: city.audioCount,
              locations: city.locations,
            })),
            symbolSize: (val: any) => Math.sqrt(val[2] || 0) * 3 + 8,
            encode: {
              value: 2,
            },
            tooltip: {
              formatter: (params: any) => {
                return `
                  <div style="padding: 10px;">
                    <strong>${params.name}</strong><br/>
                    诗词数量: ${params.value[2] || 0}<br/>
                    音频数量: ${params.data.audioCount || 0}
                  </div>
                `;
              },
            },
            itemStyle: {
              color: '#8B0000',
              shadowBlur: 10,
              shadowColor: 'rgba(0, 0, 0, 0.3)',
            },
          },
        ],
      };
    }
    return {};
  }, [data, chinaMapLoaded, currentView, selectedProvince]);

  // 处理地图点击
  const handleMapClick = (params: any) => {
    if (!params.name) return;

    if (currentView === 'china') {
      // 点击省份，进入省份视图
      const province = data.find(p => p.name === params.name);
      if (province && province.cities.length > 0) {
        setSelectedProvince(province);
        setCurrentView('province');
      }
    }
  };

  // 返回全国视图
  const handleBack = () => {
    setCurrentView('china');
    setSelectedProvince(null);
  };

  // 面包屑导航
  const getBreadcrumbItems = () => {
    const items = [
      {
        title: (
          <span style={{ cursor: 'pointer' }} onClick={() => navigate('/')}>
            <HomeOutlined /> 首页
          </span>
        ),
      },
      {
        title: '诗词地图',
      },
    ];

    if (currentView === 'province' && selectedProvince) {
      items.push({
        title: selectedProvince.name,
      });
    }

    return items;
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '100px 0' }}>
        <Spin size="large">
          <div style={{ padding: 50, textAlign: 'center' }}>加载地图数据...</div>
        </Spin>
      </div>
    );
  }

  return (
    <div className="poetry-map-page">
      {/* 面包屑导航 */}
      <div className="breadcrumb-container">
        <Breadcrumb items={getBreadcrumbItems()} />
      </div>

      <Row className="map-row" gutter={16}>
        {/* 左侧地图区域 */}
        <Col xs={24} lg={18} className="map-col">
          <Card
            className="map-card"
            extra={currentView === 'province' ? (
              <Button icon={<LeftOutlined />} onClick={handleBack}>
                返回全国
              </Button>
            ) : undefined}
          >
            {mapLoading ? (
              <div style={{ textAlign: 'center', padding: 100 }}>
                <Spin size="large" tip="加载地图中..." />
              </div>
            ) : data.length === 0 ? (
              <Empty description="暂无地点数据" />
            ) : (
              <SafeECharts
                chartKey={`${currentView}-${selectedProvince?.name || 'china'}`}
                option={getMapOption()}
                style={{ width: '100%', height: 600 }}
                onEvents={{
                  'click': handleMapClick,
                }}
                theme="echarts-theme"
              />
            )}
          </Card>
        </Col>

        {/* 右侧列表区域 */}
        <Col xs={24} lg={6} className="list-col">
          {currentView === 'china' ? (
            <Card title="省份排行榜" className="list-card">
              <List
                size="small"
                dataSource={data.slice(0, 10).sort((a, b) => b.poemCount - a.poemCount)}
                renderItem={(item, index) => (
                  <List.Item
                    className="location-list-item"
                    onClick={() => {
                      setSelectedProvince(item);
                      setCurrentView('province');
                    }}
                    style={{ cursor: 'pointer' }}
                  >
                    <Space style={{ width: '100%', justifyContent: 'space-between' }}>
                      <Space>
                        <span style={{
                          display: 'inline-block',
                          width: 24,
                          height: 24,
                          lineHeight: '24px',
                          textAlign: 'center',
                          borderRadius: '50%',
                          backgroundColor: index < 3 ? '#8B0000' : '#f0f0f0',
                          color: index < 3 ? '#fff' : '#666',
                          fontSize: 12,
                          fontWeight: 600,
                        }}>
                          {index + 1}
                        </span>
                        <Text>{item.name}</Text>
                      </Space>
                      <Text type="secondary">{item.poemCount} 首</Text>
                    </Space>
                  </List.Item>
                )}
              />
            </Card>
          ) : selectedProvince ? (
            <Card
              title={
                <Space>
                  <EnvironmentOutlined />
                  <span>{selectedProvince.name} - 城市列表</span>
                </Space>
              }
              className="list-card"
            >
              <List
                size="small"
                dataSource={selectedProvince.cities.sort((a, b) => b.poemCount - a.poemCount)}
                renderItem={(city) => (
                  <List.Item
                    className="location-list-item"
                    onClick={() => navigate(`/poems?province=${encodeURIComponent(selectedProvince.name)}&city=${encodeURIComponent(city.name)}`)}
                    style={{ cursor: 'pointer' }}
                  >
                    <List.Item.Meta
                      title={
                        <Space>
                          <EnvironmentOutlined />
                          <span>{city.name}</span>
                        </Space>
                      }
                      description={`${city.poemCount} 首诗词 | ${city.locations.length} 个地点`}
                    />
                  </List.Item>
                )}
              />
            </Card>
          ) : null}
        </Col>
      </Row>
    </div>
  );
};

export default PoetryMapPage;
