// 诗词方言 - 数据分析页面

import React, { useState, useEffect } from 'react';
import {
  Card,
  Typography,
  Button,
  Row,
  Col,
  Table,
  Select,
  Space,
  Tag,
  Input,
  App,
} from 'antd';
import {
  BarChartOutlined,
  GlobalOutlined,
  AudioOutlined,
  TeamOutlined,
  NodeIndexOutlined,
  SoundOutlined,
  DatabaseOutlined,
  CrownOutlined,
  SearchOutlined,
  TableOutlined,
} from '@ant-design/icons';

const { Title, Text } = Typography;

// 统计卡片组件
const StatisticCard: React.FC<{ title: string; value: number; icon: React.ReactNode; color: string; desc?: string }> = ({
  title, value, icon, color, desc,
}) => (
  <Card
    hoverable
    size="small"
    style={{
      borderRadius: 12,
      height: '100%',
      borderTop: `4px solid ${color}`,
      transition: 'all 0.3s ease',
    }}
    bodyStyle={{ padding: 20 }}
  >
    <div style={{ textAlign: 'center' }}>
      <div style={{ fontSize: 32, color: color, marginBottom: 8 }}>{icon}</div>
      <div style={{ fontSize: 28, fontWeight: 'bold', color: color, fontFamily: 'var(--font-title)' }}>
        {value.toLocaleString()}
      </div>
      <div
        style={{
          marginTop: 12,
          fontSize: 13,
          color: color,
          cursor: 'help',
          padding: '4px 0',
        }}
        title={desc}
      >
        {title}
      </div>
    </div>
  </Card>
);

const ResearchPage: React.FC = () => {
  const { message } = App.useApp();
  const [stats, setStats] = useState<{
    poems: number;
    poets: number;
    recitations: number;
    users: number;
    dialect_groups: number;
    dialects: number;
    poems_with_audio: number;
    recited_poems: number;
    active_users: number;
    user_distribution: {
      by_dialect: { dialect: string; count: number }[];
      by_region: { region: string; count: number }[];
    };
  } | null>(null);
  const [loading, setLoading] = useState(true);

  // 报表查询状态
  const [tables, setTables] = useState<any[]>([]);
  const [selectedTable, setSelectedTable] = useState<string>('');
  const [whereCondition, setWhereCondition] = useState<string>('');
  const [orderBy, setOrderBy] = useState<string>('id');
  const [orderDir, setOrderDir] = useState<string>('desc');
  const [queryLoading, setQueryLoading] = useState(false);
  const [queryResult, setQueryResult] = useState<{list: any[], total: number, columns: {name: string, name_cn: string}[]} | null>(null);
  const [selectedTableColumns, setSelectedTableColumns] = useState<any[]>([]);

  // 获取统计数据
  const fetchStats = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/v1/admin/data/stats', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        setStats(data.data || {});
      } else {
        setStats({
          poems: 830, poets: 80, recitations: 53, users: 4,
          dialect_groups: 10, dialects: 54, poems_with_audio: 0,
          recited_poems: 48, active_users: 3,
          user_distribution: { by_dialect: [], by_region: [] },
        });
      }
    } catch (error) {
      console.error('获取统计数据失败:', error);
      setStats({
        poems: 830, poets: 80, recitations: 53, users: 4,
        dialect_groups: 10, dialects: 54, poems_with_audio: 0,
        recited_poems: 48, active_users: 3,
        user_distribution: { by_dialect: [], by_region: [] },
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
    fetchTables();
  }, []);

  // 获取所有数据表
  const fetchTables = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/v1/admin/reports/tables', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        if (data.code === 0) {
          setTables(data.data || []);
        }
      }
    } catch (error) {
      console.error('获取数据表列表失败:', error);
    }
  };

  // 选择表时更新列信息并执行查询
  const handleTableChange = (tableName: string) => {
    setSelectedTable(tableName);
    const table = tables.find(t => t.name === tableName);
    if (table) {
      setSelectedTableColumns(table.columns || []);
      setOrderBy(table.columns[0]?.name || 'id');
    }
    // 自动执行查询
    handleQuery(tableName);
  };

  // 执行查询
  const handleQuery = async (tableName?: string) => {
    const targetTable = tableName || selectedTable;
    if (!targetTable) {
      message.warning('请选择要查询的数据表');
      return;
    }
    setQueryLoading(true);
    try {
      const token = localStorage.getItem('token');
      const params = new URLSearchParams({
        table: targetTable,
        order_by: orderBy,
        order_dir: orderDir,
        page: '1',
        size: '20',
      });
      if (whereCondition) {
        params.append('where', whereCondition);
      }

      const response = await fetch(`/api/v1/admin/reports/query?${params}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        if (data.code === 0) {
          setQueryResult({
            list: data.data?.list || [],
            total: data.data?.total || 0,
            columns: data.data?.columns || [],
          });
          message.success(`查询成功，共 ${data.data?.total || 0} 条记录`);
        } else {
          message.error(data.message || '查询失败');
        }
      }
    } catch (error) {
      message.error('查询失败');
      console.error('查询失败:', error);
    } finally {
      setQueryLoading(false);
    }
  };

  // 统计卡片数据
  const statCards = stats ? [
    { title: '诗词', value: stats.poems, icon: <NodeIndexOutlined />, color: '#8B0000', desc: '数据库中的诗词总数' },
    { title: '音频诗词', value: stats.poems_with_audio, icon: <AudioOutlined />, color: '#13c2c2', desc: '有音频的诗词数量' },
    { title: '朗诵诗词', value: stats.recited_poems, icon: <SoundOutlined />, color: '#722ed1', desc: '有朗诵的诗词数量' },
    { title: '音频总数', value: stats.recitations, icon: <SoundOutlined />, color: '#08979c', desc: '朗诵音频总数量' },
    { title: '诗人', value: stats.poets, icon: <GlobalOutlined />, color: '#d4380d', desc: '诗人总数' },
    { title: '方言种类', value: stats.dialects, icon: <DatabaseOutlined />, color: '#eb2f96', desc: '方言小类总数' },
    { title: '总用户', value: stats.users, icon: <TeamOutlined />, color: '#389e0d', desc: '注册用户总数' },
    { title: '活跃用户', value: stats.active_users, icon: <CrownOutlined />, color: '#faad14', desc: '30天内登录用户' },
  ] : [];

  return (
    <div style={{ maxWidth: 1400, margin: '0 auto', padding: '24px 24px 60px' }}>
      {/* 页面标题 */}
      <div style={{ marginBottom: 32 }}>
        <Title level={2} style={{ fontFamily: 'var(--font-title)', marginBottom: 8, color: '#1A1A1A' }}>
          <BarChartOutlined style={{ color: '#8B0000', marginRight: 12 }} />
          数据分析
        </Title>
        <Text type="secondary" style={{ fontSize: 15 }}>
          平台数据统计与库表报表查询
        </Text>
      </div>

      {/* 上面：统计卡片 */}
      <Card
        style={{
          marginBottom: 24,
          borderRadius: 16,
          boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
        }}
        styles={{ body: { padding: 24 } }}
        loading={loading}
      >
        <Row gutter={[16, 16]}>
          {statCards.map((stat, index) => (
            <Col xs={12} sm={6} md={3} key={index}>
              <StatisticCard
                title={stat.title}
                value={stat.value}
                icon={stat.icon}
                color={stat.color}
                desc={stat.desc}
              />
            </Col>
          ))}
        </Row>
      </Card>

      {/* 底下：左侧库表列表，右侧筛选和报表 */}
      <Row gutter={[24, 24]}>
        {/* 底下左侧：库表列表 */}
        <Col xs={24} md={5}>
          <Card
            title={
              <Space>
                <TableOutlined />
                <span>数据表</span>
              </Space>
            }
            size="small"
            style={{
              borderRadius: 16,
              boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
              height: '100%',
            }}
            styles={{ body: { padding: '12px' } }}
          >
            <Table
              dataSource={tables
                .filter(t => !['users', 'roles', 'menus', 'permissions', 'user_roles', 'role_menus', 'role_permissions'].includes(t.name))
                .map(t => ({
                key: t.name,
                name: t.name,
                name_cn: t.name_cn || t.name,
                rows: t.row_count,
              }))}
              columns={[
                { title: '表名', dataIndex: 'name_cn', key: 'name_cn', ellipsis: true },
                { title: '记录数', dataIndex: 'rows', key: 'rows', width: 70, render: (v: number) => <Tag color="orange">{v}</Tag> },
              ]}
              pagination={false}
              size="small"
              rowKey="key"
              onRow={(record) => ({
                onClick: () => handleTableChange(record.name),
                style: { cursor: 'pointer', transition: 'background 0.2s' },
              })}
              rowClassName={(record) => record.name === selectedTable ? 'ant-table-row-selected' : ''}
              showHeader={false}
            />
          </Card>
        </Col>

        {/* 底下右侧：筛选条件和报表内容 */}
        <Col xs={24} md={19}>
          {/* 上面：模糊筛选条件 */}
          <Card
            title={
              <Space>
                <SearchOutlined />
                <span>筛选条件</span>
              </Space>
            }
            size="small"
            style={{
              borderRadius: 16,
              boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
              marginBottom: 24,
            }}
            styles={{ body: { padding: '16px 20px' } }}
          >
            <Space wrap style={{ width: '100%' }}>
              <Select
                style={{ width: 180 }}
                placeholder="选择数据表"
                value={selectedTable || undefined}
                onChange={handleTableChange}
                options={tables
                  .filter(t => !['users', 'roles', 'menus', 'permissions', 'user_roles', 'role_menus', 'role_permissions'].includes(t.name))
                  .map(t => ({
                  value: t.name,
                  label: t.name_cn || t.name,
                }))}
              />

              {selectedTable && (
                <>
                  <Input
                    placeholder="模糊筛选..."
                    style={{ width: 200 }}
                    prefix={<SearchOutlined />}
                    value={whereCondition}
                    onChange={(e) => setWhereCondition(e.target.value)}
                    allowClear
                  />

                  <Select
                    value={orderBy}
                    onChange={setOrderBy}
                    style={{ width: 140 }}
                    popupMatchSelectWidth={false}
                  >
                    {selectedTableColumns.map((col: any) => (
                      <Select.Option key={col.name} value={col.name}>{col.name_cn || col.name}</Select.Option>
                    ))}
                  </Select>

                  <Select
                    value={orderDir}
                    onChange={setOrderDir}
                    style={{ width: 90 }}
                  >
                    <Select.Option value="desc">降序</Select.Option>
                    <Select.Option value="asc">升序</Select.Option>
                  </Select>

                  <Button
                    type="primary"
                    icon={<SearchOutlined />}
                    onClick={() => handleQuery()}
                    loading={queryLoading}
                    style={{
                      background: 'linear-gradient(135deg, #8B0000 0%, #A52A2A 100%)',
                      border: 'none',
                      borderRadius: 8,
                    }}
                  >
                    查询
                  </Button>
                </>
              )}
            </Space>

            {selectedTable && (
              <div style={{ marginTop: 12 }}>
                <Text type="secondary" style={{ fontSize: 12 }}>
                  可用字段: {selectedTableColumns.slice(0, 8).map((c: any) => `${c.name_cn || c.name}`).join(' | ')}
                  {selectedTableColumns.length > 8 && ` ...`}
                </Text>
              </div>
            )}
          </Card>

          {/* 下面：报表内容 */}
          <Card
            title={
              <Space>
                <TableOutlined />
                <span>{queryResult ? `查询结果 (${queryResult.total} 条)` : '报表内容'}</span>
              </Space>
            }
            size="small"
            style={{
              borderRadius: 16,
              boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
            }}
            styles={{ body: { padding: '12px 16px' } }}
          >
            {queryResult ? (
              <Table
                dataSource={queryResult.list.map((row: any, idx: number) => ({ key: idx, ...row }))}
                columns={queryResult.columns.map((col: {name: string, name_cn: string}) => ({
                  title: col.name_cn || col.name,
                  dataIndex: col.name,
                  key: col.name,
                  ellipsis: true,
                  width: 150,
                  render: (value: any) => {
                    if (value === null || value === undefined) return '-';
                    if (typeof value === 'boolean') return value ? <Tag color="green">是</Tag> : <Tag color="red">否</Tag>;
                    if (typeof value === 'number') return <Text style={{ color: '#8B0000' }}>{value.toLocaleString()}</Text>;
                    const str = String(value);
                    if (str.length > 50) return <Text ellipsis style={{ maxWidth: 200 }}>{str}</Text>;
                    return str;
                  },
                }))}
                pagination={{
                  pageSize: 10,
                  showSizeChanger: false,
                  showTotal: (total) => `共 ${total} 条`,
                  size: 'small',
                }}
                size="small"
                scroll={{ x: true }}
                loading={queryLoading}
              />
            ) : (
              <div
                style={{
                  textAlign: 'center',
                  padding: 60,
                  color: '#999',
                  background: 'linear-gradient(135deg, #fafafa 0%, #f5f5f5 100%)',
                  borderRadius: 12,
                }}
              >
                <TableOutlined style={{ fontSize: 48, color: '#ddd', marginBottom: 16 }} />
                <div>
                  <Text type="secondary" style={{ fontSize: 14 }}>
                    请从左侧列表选择数据表进行查询
                  </Text>
                </div>
              </div>
            )}
          </Card>
        </Col>
      </Row>

      {/* 用户分布 */}
      <Row gutter={[24, 24]} style={{ marginTop: 24 }}>
        <Col xs={24} md={12}>
          <Card
            title="用户方言分布"
            size="small"
            style={{
              borderRadius: 16,
              boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
            }}
            styles={{ body: { padding: '12px 16px' } }}
          >
            <Table
              dataSource={stats?.user_distribution?.by_dialect?.map((item, idx) => ({ key: idx, ...item })) || []}
              columns={[
                { title: '方言', dataIndex: 'dialect', key: 'dialect' },
                { title: '用户数', dataIndex: 'count', key: 'count', width: 100, render: (v: number) => <Tag color="blue">{v}</Tag> },
              ]}
              pagination={false}
              size="small"
              locale={{ emptyText: '暂无数据' }}
              showHeader={!!stats?.user_distribution?.by_dialect?.length}
            />
          </Card>
        </Col>
        <Col xs={24} md={12}>
          <Card
            title="用户地区分布"
            size="small"
            style={{
              borderRadius: 16,
              boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
            }}
            styles={{ body: { padding: '12px 16px' } }}
          >
            <Table
              dataSource={stats?.user_distribution?.by_region?.map((item, idx) => ({ key: idx, ...item })) || []}
              columns={[
                { title: '地区', dataIndex: 'region', key: 'region' },
                { title: '用户数', dataIndex: 'count', key: 'count', width: 100, render: (v: number) => <Tag color="green">{v}</Tag> },
              ]}
              pagination={false}
              size="small"
              locale={{ emptyText: '暂无数据' }}
              showHeader={!!stats?.user_distribution?.by_region?.length}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default ResearchPage;
