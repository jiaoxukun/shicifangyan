import React, { useEffect, useState, useCallback } from 'react';
import * as echarts from 'echarts';
import { Card, Select, Space, Statistic, Row, Col, Typography, Spin, Empty, Table } from 'antd';
import { AudioOutlined, BookOutlined, EnvironmentOutlined } from '@ant-design/icons';
import type { LocationProvince, LocationCity, LocationDetail } from '@/types';
import SafeECharts from '@/components/ECharts/SafeECharts';
import './ChinaPoemMap.css';

const { Title, Text } = Typography;
const { Option } = Select;

// 省份坐标（用于散点图）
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

// 省份名称映射（处理地图JSON中带"省/市/自治区"后缀的情况）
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
};

interface ChinaPoemMapProps {
  height?: number;
}

const ChinaPoemMap: React.FC<ChinaPoemMapProps> = ({ height = 500 }) => {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<LocationProvince[]>([]);
  const [selectedProvince, setSelectedProvince] = useState<string | null>(null);
  const [mapType, setMapType] = useState<'province' | 'scatter'>('province');
  const [chinaMapLoaded, setChinaMapLoaded] = useState(false);

  // 注册中国地图
  useEffect(() => {
    const loadChinaMap = async () => {
      try {
        const response = await fetch('/map/china.json');
        const chinaJson = await response.json();
        echarts.registerMap('china', chinaJson);
        setChinaMapLoaded(true);
      } catch (error) {
        console.error('加载中国地图数据失败:', error);
      }
    };
    loadChinaMap();
  }, []);

  useEffect(() => {
    fetchLocationData();
  }, []);

  const fetchLocationData = async () => {
    try {
      setLoading(true);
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

  // 获取地图数据格式
  const getMapOption = useCallback(() => {
    if (!chinaMapLoaded || data.length === 0) {
      return {};
    }

    const mapData = data.map(item => ({
      name: item.name,
      value: item.poemCount,
      audioCount: item.audioCount,
    }));

    // 按诗词数量排序
    mapData.sort((a, b) => b.value - a.value);

    const maxValue = mapData.length > 0 ? mapData[0].value : 100;

    return {
      backgroundColor: 'transparent',
      title: {
        text: '诗词写作地点分布',
        subtext: '点击省份查看详情 | 共 ' + data.length + ' 个省份',
        left: 'center',
        top: 20,
        textStyle: {
          fontSize: 20,
          fontWeight: 600,
          color: '#333',
        },
      },
      tooltip: {
        trigger: 'item' as const,
        formatter: (params: any) => {
          if (params.data) {
            return `
              <div style="padding: 8px;">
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
        zoom: 1.2,
        scaleLimit: {
          min: 0.5,
          max: 3,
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
        regions: mapData.map(item => ({
          name: item.name,
          itemStyle: {
            areaColor: getColorByValue(item.value, maxValue),
          },
        })),
      },
      series: [
        {
          name: '诗词数量',
          type: 'scatter' as const,
          coordinateSystem: 'geo',
          data: data
            .filter(item => {
              // 优先使用标准化后的名称查找坐标
              const normalizedName = provinceNameMap[item.name] || item.name;
              return provinceCoordinates[normalizedName] || provinceCoordinates[item.name];
            })
            .map(item => {
              const normalizedName = provinceNameMap[item.name] || item.name;
              const coords = provinceCoordinates[normalizedName] || provinceCoordinates[item.name];
              return {
                name: normalizedName,
                value: [
                  coords[0],
                  coords[1],
                  item.poemCount,
                ],
                audioCount: item.audioCount,
                poemCount: item.poemCount,
              };
            }),
          symbolSize: (val: any) => Math.sqrt(val[2]) * 3,
          encode: {
            value: 2,
          },
          tooltip: {
            formatter: (params: any) => {
              return `
                <div style="padding: 8px;">
                  <strong>${params.name}</strong><br/>
                  诗词数量: ${params.value[2]}<br/>
                  音频数量: ${params.data.audioCount}
                </div>
              `;
            },
          },
          itemStyle: {
            color: '#8B0000',
            shadowBlur: 10,
            shadowColor: 'rgba(0, 0, 0, 0.5)',
          },
        },
      ],
    };
  }, [data, chinaMapLoaded]);

  // 根据值获取颜色（古风配色）
  const getColorByValue = (value: number, max: number) => {
    const ratio = value / max;
    if (ratio > 0.8) return '#8B0000';  // 深红
    if (ratio > 0.6) return '#B8860B';  // 金色
    if (ratio > 0.4) return '#CD853F';  // 褐色
    if (ratio > 0.2) return '#DEB887';  // 浅褐
    return '#F5F0E6';  // 米白
  };

  // 获取选中省份的详情
  const selectedProvinceData = data.find(p => p.name === selectedProvince);

  // 城市表格列定义
  const cityColumns = [
    {
      title: '城市',
      dataIndex: 'name',
      key: 'name',
      render: (text: string) => <Text strong>{text}</Text>,
    },
    {
      title: '诗词数量',
      dataIndex: 'poemCount',
      key: 'poemCount',
      sorter: (a: LocationCity, b: LocationCity) => b.poemCount - a.poemCount,
      render: (count: number) => (
        <Space>
          <BookOutlined />
          {count}
        </Space>
      ),
    },
    {
      title: '音频数量',
      dataIndex: 'audioCount',
      key: 'audioCount',
      sorter: (a: LocationCity, b: LocationCity) => b.audioCount - a.audioCount,
      render: (count: number) => (
        <Space>
          <AudioOutlined />
          {count}
        </Space>
      ),
    },
  ];

  if (loading) {
    return (
      <Card>
        <div style={{ textAlign: 'center', padding: 50 }}>
          <Spin size="large">
            <div style={{ padding: 50, textAlign: 'center' }}>加载地图数据...</div>
          </Spin>
        </div>
      </Card>
    );
  }

  if (data.length === 0) {
    return (
      <Card>
        <Empty description="暂无地点数据" />
      </Card>
    );
  }

  return (
    <div className="china-poem-map">
      <Row gutter={16}>
        {/* 地图区域 */}
        <Col xs={24} lg={16}>
          <Card
            className="map-card"
            extra={
              <Select
                value={mapType}
                onChange={setMapType}
                style={{ width: 120 }}
                disabled
              >
                <Option value="province">省份地图</Option>
                <Option value="scatter">散点分布</Option>
              </Select>
            }
          >
            <SafeECharts
              option={getMapOption()}
              style={{ height: height }}
              onEvents={{
                'click': (params: any) => {
                  if (params.name) {
                    // 使用映射表标准化省份名称
                    const normalizedName = provinceNameMap[params.name] || params.name;
                    // 检查标准化后的名称是否存在于数据中
                    const exists = data.some(item => item.name === normalizedName || item.name === params.name);
                    if (exists) {
                      setSelectedProvince(normalizedName);
                    } else if (data.some(item => item.name === params.name)) {
                      // 如果原始名称存在于数据中，也直接使用
                      setSelectedProvince(params.name);
                    }
                  }
                },
              }}
            />
          </Card>
        </Col>

        {/* 统计信息 */}
        <Col xs={24} lg={8}>
          <Card title="全国统计" className="stats-card">
            <Row gutter={16}>
              <Col span={12}>
                <Statistic
                  title="覆盖省份"
                  value={data.length}
                  prefix={<EnvironmentOutlined />}
                  valueStyle={{ color: '#1890ff' }}
                />
              </Col>
              <Col span={12}>
                <Statistic
                  title="诗词总数"
                  value={data.reduce((sum, p) => sum + p.poemCount, 0)}
                  prefix={<BookOutlined />}
                  valueStyle={{ color: '#52c41a' }}
                />
              </Col>
            </Row>
            <Row gutter={16} style={{ marginTop: 16 }}>
              <Col span={24}>
                <Statistic
                  title="音频总数"
                  value={data.reduce((sum, p) => sum + p.audioCount, 0)}
                  prefix={<AudioOutlined />}
                  valueStyle={{ color: '#722ed1' }}
                />
              </Col>
            </Row>
          </Card>

          {/* 省份排行榜 */}
          <Card title="省份排行榜" className="rank-card" style={{ marginTop: 16 }}>
            {data.slice(0, 10).map((item, index) => (
              <div
                key={item.name}
                className={`rank-item ${selectedProvince === item.name ? 'selected' : ''}`}
                onClick={() => setSelectedProvince(item.name)}
              >
                <span className={`rank-index rank-${index + 1}`}>{index + 1}</span>
                <span className="rank-name">{item.name}</span>
                <span className="rank-count">{item.poemCount} 首</span>
              </div>
            ))}
          </Card>
        </Col>
      </Row>

      {/* 选中省份详情 */}
      {selectedProvinceData && (
        <Card
          title={
            <Space>
              <EnvironmentOutlined />
              <span>{selectedProvinceData.name} - 诗词分布详情</span>
            </Space>
          }
          style={{ marginTop: 16 }}
          extra={
            <a onClick={() => setSelectedProvince(null)}>关闭</a>
          }
        >
          <Row gutter={16} style={{ marginBottom: 16 }}>
            <Col span={8}>
              <Statistic
                title="诗词数量"
                value={selectedProvinceData.poemCount}
                prefix={<BookOutlined />}
                valueStyle={{ color: '#52c41a', fontSize: 24 }}
              />
            </Col>
            <Col span={8}>
              <Statistic
                title="音频数量"
                value={selectedProvinceData.audioCount}
                prefix={<AudioOutlined />}
                valueStyle={{ color: '#722ed1', fontSize: 24 }}
              />
            </Col>
            <Col span={8}>
              <Statistic
                title="涉及城市"
                value={selectedProvinceData.cities.length}
                prefix={<EnvironmentOutlined />}
                valueStyle={{ color: '#1890ff', fontSize: 24 }}
              />
            </Col>
          </Row>

          <Table
            dataSource={selectedProvinceData.cities}
            columns={cityColumns}
            rowKey="name"
            pagination={{ pageSize: 5 }}
            expandable={{
              expandedRowRender: (record) => {
                if (record.locations.length === 0) {
                  return <Text type="secondary">无具体地点数据</Text>;
                }
                return (
                  <div className="location-list">
                    {record.locations.map(loc => (
                      <div key={loc.name} className="location-item">
                        <EnvironmentOutlined />
                        <span>{loc.name}</span>
                        <span className="location-count">
                          <BookOutlined /> {loc.poemCount} 首
                          <AudioOutlined style={{ marginLeft: 8 }} /> {loc.audioCount} 个
                        </span>
                      </div>
                    ))}
                  </div>
                );
              },
              rowExpandable: (record) => record.locations.length > 0,
            }}
          />
        </Card>
      )}
    </div>
  );
};

export default ChinaPoemMap;
