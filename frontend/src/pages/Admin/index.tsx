// 诗词方言 - 权限管理页面

import React, { useState, useEffect } from 'react';
import {
  Card,
  Table,
  Button,
  Modal,
  Form,
  Input,
  Select,
  Tag,
  Space,
  message,
  Tabs,
  Popconfirm,
  Checkbox,
  Row,
  Col,
  Typography,
  Alert,
  InputNumber,
  Switch,
  Slider,
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  SettingOutlined,
  UserSwitchOutlined,
  SafetyCertificateOutlined,
  TeamOutlined,
  MenuOutlined,
  DatabaseOutlined,
  NodeIndexOutlined,
  GlobalOutlined,
  AudioOutlined,
  StarOutlined,
  CrownOutlined,
  SoundOutlined,
} from '@ant-design/icons';
import { useUserStore } from '@/store';
import { PermissionGuard } from '@/components/PermissionGuard';
import { adminRecitationApi } from '@/api/client';

const { Title, Text } = Typography;
const { Option } = Select;

// ============ 用户管理子页面 ============
interface UserManagementProps {
  messageApi?: {
    success: (content: string) => void;
    error: (content: string) => void;
    warning: (content: string) => void;
    info: (content: string) => void;
  };
}

const UserManagement: React.FC<UserManagementProps> = ({ messageApi }) => {
  // 如果没有传入 messageApi，使用 console 作为备用
  const msg = messageApi || {
    success: (c: string) => console.log(c),
    error: (c: string) => console.error(c),
    warning: (c: string) => console.warn(c),
    info: (c: string) => console.log(c),
  };
  const [users, setUsers] = useState<any[]>([]);
  const [roles, setRoles] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({ current: 1, pageSize: 20, total: 0 });
  const [keyword, setKeyword] = useState('');
  const [assignModalVisible, setAssignModalVisible] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [selectedRoles, setSelectedRoles] = useState<number[]>([]);
  const [form] = Form.useForm();

  const fetchUsers = async (page = 1, size = 20) => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const params = new URLSearchParams({ page: String(page), size: String(size) });
      if (keyword) params.append('keyword', keyword);

      const response = await fetch(`/api/v1/rbac/users?${params}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        setUsers(data.data?.list || []);
        setPagination({ current: page, pageSize: size, total: data.data?.total || 0 });
      }
    } catch (error) {
      msg.error('获取用户列表失败');
    } finally {
      setLoading(false);
    }
  };

  const fetchRoles = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/v1/rbac/roles', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        // API返回的是数组，不是 {data: [...]}
        const roleList = Array.isArray(data) ? data : (data.data || []);
        if (roleList.length > 0) {
          setRoles(roleList);
        } else {
          // 如果返回空数组，使用系统预定义角色
          setRoles([
            { id: 1, name: 'super_admin', display_name: '超级管理员' },
            { id: 2, name: 'operator', display_name: '运维用户' },
            { id: 3, name: 'user', display_name: '普通用户' },
            { id: 4, name: 'guest', display_name: '来访用户' },
          ]);
        }
      } else {
        // API返回错误时使用系统预定义角色
        setRoles([
          { id: 1, name: 'super_admin', display_name: '超级管理员' },
          { id: 2, name: 'operator', display_name: '运维用户' },
          { id: 3, name: 'user', display_name: '普通用户' },
          { id: 4, name: 'guest', display_name: '来访用户' },
        ]);
      }
    } catch (error) {
      console.error('获取角色列表失败，使用备用角色列表');
      // 网络错误时使用系统预定义角色
      setRoles([
        { id: 1, name: 'super_admin', display_name: '超级管理员' },
        { id: 2, name: 'operator', display_name: '运维用户' },
        { id: 3, name: 'user', display_name: '普通用户' },
        { id: 4, name: 'guest', display_name: '来访用户' },
      ]);
    }
  };

  useEffect(() => {
    fetchUsers();
    fetchRoles();
  }, []);

  const handleSearch = () => {
    fetchUsers(1);
  };

  const handlePageChange = (page: number, size?: number) => {
    fetchUsers(page, size || pagination.pageSize);
  };

  const openAssignModal = (user: any) => {
    setCurrentUser(user);
    setSelectedRoles(user.roles?.map((r: any) => r.id) || []);
    setAssignModalVisible(true);
  };

  const handleAssignRoles = async () => {
    if (!selectedRoles || selectedRoles.length === 0) {
      msg.warning('请选择至少一个角色');
      return;
    }
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/v1/rbac/users/${currentUser.id}/roles`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ role_ids: selectedRoles }),
      });
      const result = await response.json();
      if (response.ok) {
        msg.success('角色分配成功');
        setAssignModalVisible(false);
        fetchUsers(pagination.current);
      } else {
        msg.error(result.detail || result.message || '分配失败');
      }
    } catch (error) {
      msg.error('分配失败');
    }
  };

  const columns = [
    { title: 'ID', dataIndex: 'id', key: 'id', width: 60 },
    { title: '用户名', dataIndex: 'username', key: 'username' },
    { title: '邮箱', dataIndex: 'email', key: 'email' },
    { title: '昵称', dataIndex: 'nickname', key: 'nickname' },
    {
      title: '角色',
      key: 'roles',
      render: (_: any, record: any) => (
        <Space wrap>
          {record.roles?.map((r: any) => (
            <Tag key={r.id} color="blue">{r.display_name || r.name}</Tag>
          )) || '-'}
        </Space>
      ),
    },
    {
      title: '状态',
      dataIndex: 'is_active',
      key: 'is_active',
      render: (active: boolean) => (
        <Tag color={active ? 'green' : 'red'}>{active ? '正常' : '禁用'}</Tag>
      ),
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: any) => (
        <Button type="link" icon={<UserSwitchOutlined />} onClick={() => openAssignModal(record)}>
          分配角色
        </Button>
      ),
    },
  ];

  return (
    <div>
      <Card
        title="用户列表"
        extra={
          <Space>
            <Input
              placeholder="搜索用户名/邮箱/昵称"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              onPressEnter={handleSearch}
              style={{ width: 200 }}
            />
            <Button type="primary" onClick={handleSearch}>搜索</Button>
          </Space>
        }
      >
        <Table
          columns={columns}
          dataSource={users}
          rowKey="id"
          loading={loading}
          pagination={{
            current: pagination.current,
            pageSize: pagination.pageSize,
            total: pagination.total,
            onChange: handlePageChange,
          }}
        />
      </Card>

      {/* 分配角色弹窗 */}
      <Modal
        title={`为用户 "${currentUser?.username}" 分配角色`}
        open={assignModalVisible}
        onCancel={() => setAssignModalVisible(false)}
        onOk={handleAssignRoles}
      >
        <div style={{ marginBottom: 16 }}>
          <Text strong>选择角色：</Text>
        </div>
        <Checkbox.Group
          style={{ width: '100%' }}
          value={selectedRoles}
          onChange={(values) => setSelectedRoles(values as number[])}
        >
          <Row gutter={[16, 16]}>
            {roles.map((role) => (
              <Col xs={24} sm={12} key={role.id}>
                <Checkbox value={role.id}>{role.display_name || role.name}</Checkbox>
              </Col>
            ))}
          </Row>
        </Checkbox.Group>
      </Modal>
    </div>
  );
};

// ============ 角色管理子页面 ============

// 系统预定义菜单数据
const SYSTEM_MENUS = [
  { id: 1, key: 'home', name: '首页', path: '/', icon: 'HomeOutlined', order: 1, is_visible: true, is_active: true, parent_id: null },
  { id: 2, key: 'poems', name: '诗词典藏', path: '/poems', icon: 'BookOutlined', order: 2, is_visible: true, is_active: true, parent_id: null },
  { id: 3, key: 'poetry-map', name: '诗词地图', path: '/poetry-map', icon: 'EnvironmentOutlined', order: 3, is_visible: true, is_active: true, parent_id: null },
  { id: 6, key: 'research', name: '数据分析', path: '/research', icon: 'BarChartOutlined', order: 6, is_visible: true, is_active: true, parent_id: null },
  { id: 7, key: 'admin', name: '权限管控', path: '/admin', icon: 'SafetyCertificateOutlined', order: 7, is_visible: true, is_active: true, parent_id: null },
  { id: 8, key: 'about', name: '关于我们', path: '/about', icon: 'InfoCircleOutlined', order: 8, is_visible: true, is_active: true, parent_id: null },
  { id: 9, key: 'profile', name: '个人中心', path: '/profile', icon: 'UserOutlined', order: 100, is_visible: false, is_active: true, parent_id: null },
  { id: 10, key: 'favorites', name: '我的收藏', path: '/favorites', icon: 'HeartOutlined', order: 101, is_visible: false, is_active: true, parent_id: null },
  { id: 11, key: 'my-cards', name: '我的卡片', path: '/my-cards', icon: 'CreditCardOutlined', order: 102, is_visible: false, is_active: true, parent_id: null },
  { id: 12, key: 'poem-detail', name: '诗词详情', path: '/poems/:id', icon: 'FileTextOutlined', order: 200, is_visible: false, is_active: true, parent_id: null },
];

// 系统预定义角色数据
const SYSTEM_ROLES = [
  {
    id: 1,
    name: 'super_admin',
    display_name: '超级管理员',
    description: '拥有所有系统权限，可管理用户、角色和菜单',
    is_system: true,
    menus: SYSTEM_MENUS,
  },
  {
    id: 2,
    name: 'operator',
    display_name: '运维用户',
    description: '负责系统日常运维，可访问大部分功能',
    is_system: true,
    menus: SYSTEM_MENUS.filter(m => ['home', 'poems', 'poetry-map', 'research', 'admin', 'about', 'profile', 'favorites', 'my-cards', 'poem-detail'].includes(m.key)),
  },
  {
    id: 3,
    name: 'user',
    display_name: '普通用户',
    description: '普通注册用户，可以使用基本功能',
    is_system: true,
    menus: SYSTEM_MENUS.filter(m => ['home', 'poems', 'poetry-map', 'research', 'profile', 'favorites', 'my-cards', 'poem-detail'].includes(m.key)),
  },
  {
    id: 4,
    name: 'guest',
    display_name: '来访用户',
    description: '未注册的访客，只能查看公开内容',
    is_system: true,
    menus: SYSTEM_MENUS.filter(m => ['home', 'poems', 'poetry-map', 'about', 'poem-detail'].includes(m.key)),
  },
];

interface RoleManagementProps {
  messageApi?: {
    success: (content: string) => void;
    error: (content: string) => void;
    warning: (content: string) => void;
    info: (content: string) => void;
  };
}

const RoleManagement: React.FC<RoleManagementProps> = ({ messageApi }) => {
  // 如果没有传入 messageApi，使用 console 作为备用
  const msg = messageApi || {
    success: (c: string) => console.log(c),
    error: (c: string) => console.error(c),
    warning: (c: string) => console.warn(c),
    info: (c: string) => console.log(c),
  };
  const [roles, setRoles] = useState<any[]>(SYSTEM_ROLES);
  const [menus, setMenus] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [createModalVisible, setCreateModalVisible] = useState(false);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [currentRole, setCurrentRole] = useState<any>(null);
  const [form] = Form.useForm();
  const [editForm] = Form.useForm();

  // 从后端加载角色数据（可选）
  const fetchRoles = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/v1/rbac/roles', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        // API返回的是数组，不是 {data: [...]}
        const roleList = Array.isArray(data) ? data : (data.data || []);
        if (roleList.length > 0) {
          setRoles(roleList);
        }
      }
    } catch (error) {
      console.log('使用系统预定义角色数据');
    } finally {
      setLoading(false);
    }
  };

  // 从后端加载菜单数据
  const fetchMenus = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/v1/rbac/menus', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        // API返回的是 {code: 0, data: [...]} 格式
        const menuList = Array.isArray(data) ? data : (data.data || []);
        if (menuList.length > 0) {
          setMenus(menuList);
        } else {
          // API 返回空时，使用修正后的后端菜单 ID
          setMenus([
            { id: 1, key: 'home', name: '首页', path: '/' },
            { id: 2, key: 'poems', name: '诗词典藏', path: '/poems' },
            { id: 3, key: 'poetry-map', name: '诗词地图', path: '/poetry-map' },
            { id: 7, key: 'research', name: '数据分析', path: '/research' },
            { id: 8, key: 'admin', name: '权限管控', path: '/admin' },
            { id: 9, key: 'about', name: '关于我们', path: '/about' },
            { id: 10, key: 'profile', name: '个人中心', path: '/profile' },
            { id: 11, key: 'favorites', name: '我的收藏', path: '/favorites' },
            { id: 12, key: 'my-cards', name: '我的卡片', path: '/my-cards' },
            { id: 13, key: 'poem-detail', name: '诗词详情', path: '/poems/:id' },
          ]);
        }
      } else {
        // API 返回错误时，使用修正后的后端菜单 ID
        setMenus([
          { id: 1, key: 'home', name: '首页', path: '/' },
          { id: 2, key: 'poems', name: '诗词典藏', path: '/poems' },
          { id: 3, key: 'poetry-map', name: '诗词地图', path: '/poetry-map' },
          { id: 7, key: 'research', name: '数据分析', path: '/research' },
          { id: 8, key: 'admin', name: '权限管控', path: '/admin' },
          { id: 9, key: 'about', name: '关于我们', path: '/about' },
          { id: 10, key: 'profile', name: '个人中心', path: '/profile' },
          { id: 11, key: 'favorites', name: '我的收藏', path: '/favorites' },
          { id: 12, key: 'my-cards', name: '我的卡片', path: '/my-cards' },
          { id: 13, key: 'poem-detail', name: '诗词详情', path: '/poems/:id' },
        ]);
      }
    } catch (error) {
      console.log('获取菜单列表失败，使用备用菜单数据');
      // 使用修正后的后端菜单 ID
      setMenus([
        { id: 1, key: 'home', name: '首页', path: '/' },
        { id: 2, key: 'poems', name: '诗词典藏', path: '/poems' },
        { id: 3, key: 'poetry-map', name: '诗词地图', path: '/poetry-map' },
        { id: 7, key: 'research', name: '数据分析', path: '/research' },
        { id: 8, key: 'admin', name: '权限管控', path: '/admin' },
        { id: 9, key: 'about', name: '关于我们', path: '/about' },
        { id: 10, key: 'profile', name: '个人中心', path: '/profile' },
        { id: 11, key: 'favorites', name: '我的收藏', path: '/favorites' },
        { id: 12, key: 'my-cards', name: '我的卡片', path: '/my-cards' },
        { id: 13, key: 'poem-detail', name: '诗词详情', path: '/poems/:id' },
      ]);
    }
  };

  useEffect(() => {
    fetchRoles();
    fetchMenus();
  }, []);

  const handleCreateRole = async (values: any) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/v1/rbac/roles', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: values.name,
          display_name: values.display_name,
          description: values.description,
          menu_ids: values.menu_ids,
        }),
      });
      if (response.ok) {
        msg.success('角色创建成功');
        setCreateModalVisible(false);
        form.resetFields();
        fetchRoles();
      } else {
        const error = await response.json();
        msg.error(error.detail || '创建失败');
      }
    } catch (error) {
      msg.error('创建失败');
    }
  };

  const handleUpdateRole = async (values: any) => {
    if (!currentRole) return;
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/v1/rbac/roles/${currentRole.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          display_name: values.display_name,
          description: values.description,
          menu_ids: values.menu_ids,
        }),
      });
      if (response.ok) {
        msg.success('角色更新成功');
        setEditModalVisible(false);
        setCurrentRole(null);
        editForm.resetFields();
        fetchRoles();
      } else {
        const error = await response.json();
        msg.error(error.detail || '更新失败');
      }
    } catch (error) {
      msg.error('更新失败');
    }
  };

  const handleDeleteRole = async (roleId: number) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/v1/rbac/roles/${roleId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        msg.success('角色删除成功');
        fetchRoles();
      } else {
        const error = await response.json();
        msg.error(error.detail || '删除失败');
      }
    } catch (error) {
      msg.error('删除失败');
    }
  };

  const openEditModal = (role: any) => {
    setCurrentRole(role);
    editForm.setFieldsValue({
      display_name: role.display_name,
      description: role.description,
      menu_ids: role.menus?.map((m: any) => m.id) || [],
    });
    setEditModalVisible(true);
  };

  const columns = [
    { title: '角色名称', dataIndex: 'name', key: 'name' },
    { title: '显示名称', dataIndex: 'display_name', key: 'display_name' },
    { title: '描述', dataIndex: 'description', key: 'description' },
    {
      title: '系统角色',
      dataIndex: 'is_system',
      key: 'is_system',
      render: (isSystem: boolean) => isSystem ? <Tag color="gold">是</Tag> : <Tag>否</Tag>,
    },
    {
      title: '菜单数量',
      key: 'menuCount',
      render: (_: any, record: any) => record.menus?.length || 0,
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: any) => (
        <Space>
          <Button type="link" icon={<EditOutlined />} onClick={() => openEditModal(record)}>编辑</Button>
          {!record.is_system && (
            <Popconfirm title="确定删除此角色？" onConfirm={() => handleDeleteRole(record.id)}>
              <Button type="link" danger icon={<DeleteOutlined />}>删除</Button>
            </Popconfirm>
          )}
        </Space>
      ),
    },
  ];

  return (
    <div>
      <Card
        title="系统角色"
        extra={
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => setCreateModalVisible(true)}
            style={{ background: '#8B0000', borderColor: '#8B0000' }}
          >
            创建角色
          </Button>
        }
      >
        <Table columns={columns} dataSource={roles} rowKey="id" loading={loading} pagination={false} />
      </Card>

      {/* 创建角色弹窗 */}
      <Modal
        title="创建新角色"
        open={createModalVisible}
        onCancel={() => { setCreateModalVisible(false); form.resetFields(); }}
        footer={null}
      >
        <Form form={form} layout="vertical" onFinish={handleCreateRole}>
          <Form.Item name="name" label="角色标识" rules={[{ required: true, message: '请输入角色标识' }]}>
            <Input placeholder="如: editor" />
          </Form.Item>
          <Form.Item name="display_name" label="显示名称" rules={[{ required: true, message: '请输入显示名称' }]}>
            <Input placeholder="如: 编辑员" />
          </Form.Item>
          <Form.Item name="description" label="描述">
            <Input.TextArea rows={3} placeholder="角色描述" />
          </Form.Item>
          <Form.Item name="menu_ids" label="分配菜单" rules={[{ required: true, message: '请选择菜单' }]}>
            <Checkbox.Group style={{ width: '100%' }}>
              <Row gutter={[16, 8]}>
                {menus.map((menu) => (
                  <Col xs={24} sm={12} md={8} key={menu.id}>
                    <Checkbox value={menu.id}>{menu.name}</Checkbox>
                  </Col>
                ))}
              </Row>
            </Checkbox.Group>
          </Form.Item>
          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" style={{ background: '#8B0000', borderColor: '#8B0000' }}>
                创建
              </Button>
              <Button onClick={() => setCreateModalVisible(false)}>取消</Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* 编辑角色弹窗 */}
      <Modal
        title="编辑角色"
        open={editModalVisible}
        onCancel={() => { setEditModalVisible(false); setCurrentRole(null); editForm.resetFields(); }}
        footer={null}
        width={600}
      >
        <Form form={editForm} layout="vertical" onFinish={handleUpdateRole}>
          <Form.Item name="display_name" label="显示名称" rules={[{ required: true, message: '请输入显示名称' }]}>
            <Input />
          </Form.Item>
          <Form.Item name="description" label="描述">
            <Input.TextArea rows={3} />
          </Form.Item>
          <Form.Item name="menu_ids" label="分配菜单" rules={[{ required: true, message: '请选择菜单' }]}>
            <Checkbox.Group style={{ width: '100%' }}>
              <Row gutter={[16, 8]}>
                {menus.map((menu) => (
                  <Col xs={24} sm={12} md={8} key={menu.id}>
                    <Checkbox value={menu.id}>{menu.name}</Checkbox>
                  </Col>
                ))}
              </Row>
            </Checkbox.Group>
          </Form.Item>
          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" style={{ background: '#8B0000', borderColor: '#8B0000' }}>
                保存
              </Button>
              <Button onClick={() => setEditModalVisible(false)}>取消</Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

// ============ 菜单管理子页面 ============
interface MenuManagementProps {
  messageApi?: {
    success: (content: string) => void;
    error: (content: string) => void;
    warning: (content: string) => void;
    info: (content: string) => void;
  };
}

const MenuManagement: React.FC<MenuManagementProps> = ({ messageApi }) => {
  // 如果没有传入 messageApi，使用 console 作为备用
  const msg = messageApi || {
    success: (c: string) => console.log(c),
    error: (c: string) => console.error(c),
    warning: (c: string) => console.warn(c),
    info: (c: string) => console.log(c),
  };
  const [menus, setMenus] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [createModalVisible, setCreateModalVisible] = useState(false);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [currentMenu, setCurrentMenu] = useState<any>(null);
  const [form] = Form.useForm();
  const [editForm] = Form.useForm();

  // 从后端加载菜单数据
  const fetchMenus = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/v1/rbac/menus', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        // API返回的是 {code: 0, data: [...]} 格式
        const menuList = Array.isArray(data) ? data : (data.data || []);
        if (menuList.length > 0) {
          setMenus(menuList);
        } else {
          // API 返回空时，使用修正后的后端菜单 ID
          setMenus([
            { id: 1, key: 'home', name: '首页', path: '/', icon: 'HomeOutlined', order: 1, is_visible: true, is_active: true, parent_id: null },
            { id: 2, key: 'poems', name: '诗词典藏', path: '/poems', icon: 'BookOutlined', order: 2, is_visible: true, is_active: true, parent_id: null },
            { id: 3, key: 'poetry-map', name: '诗词地图', path: '/poetry-map', icon: 'EnvironmentOutlined', order: 3, is_visible: true, is_active: true, parent_id: null },
            { id: 7, key: 'research', name: '数据分析', path: '/research', icon: 'BarChartOutlined', order: 6, is_visible: true, is_active: true, parent_id: null },
            { id: 8, key: 'admin', name: '权限管控', path: '/admin', icon: 'SafetyCertificateOutlined', order: 7, is_visible: true, is_active: true, parent_id: null },
            { id: 9, key: 'about', name: '关于我们', path: '/about', icon: 'InfoCircleOutlined', order: 8, is_visible: true, is_active: true, parent_id: null },
            { id: 10, key: 'profile', name: '个人中心', path: '/profile', icon: 'UserOutlined', order: 100, is_visible: false, is_active: true, parent_id: null },
            { id: 11, key: 'favorites', name: '我的收藏', path: '/favorites', icon: 'HeartOutlined', order: 101, is_visible: false, is_active: true, parent_id: null },
            { id: 12, key: 'my-cards', name: '我的卡片', path: '/my-cards', icon: 'CreditCardOutlined', order: 102, is_visible: false, is_active: true, parent_id: null },
            { id: 13, key: 'poem-detail', name: '诗词详情', path: '/poems/:id', icon: 'FileTextOutlined', order: 200, is_visible: false, is_active: true, parent_id: null },
          ]);
        }
      } else {
        // API 返回错误时，使用修正后的后端菜单 ID
        setMenus([
          { id: 1, key: 'home', name: '首页', path: '/', icon: 'HomeOutlined', order: 1, is_visible: true, is_active: true, parent_id: null },
          { id: 2, key: 'poems', name: '诗词典藏', path: '/poems', icon: 'BookOutlined', order: 2, is_visible: true, is_active: true, parent_id: null },
          { id: 3, key: 'poetry-map', name: '诗词地图', path: '/poetry-map', icon: 'EnvironmentOutlined', order: 3, is_visible: true, is_active: true, parent_id: null },
          { id: 7, key: 'research', name: '数据分析', path: '/research', icon: 'BarChartOutlined', order: 6, is_visible: true, is_active: true, parent_id: null },
          { id: 8, key: 'admin', name: '权限管控', path: '/admin', icon: 'SafetyCertificateOutlined', order: 7, is_visible: true, is_active: true, parent_id: null },
          { id: 9, key: 'about', name: '关于我们', path: '/about', icon: 'InfoCircleOutlined', order: 8, is_visible: true, is_active: true, parent_id: null },
          { id: 10, key: 'profile', name: '个人中心', path: '/profile', icon: 'UserOutlined', order: 100, is_visible: false, is_active: true, parent_id: null },
          { id: 11, key: 'favorites', name: '我的收藏', path: '/favorites', icon: 'HeartOutlined', order: 101, is_visible: false, is_active: true, parent_id: null },
          { id: 12, key: 'my-cards', name: '我的卡片', path: '/my-cards', icon: 'CreditCardOutlined', order: 102, is_visible: false, is_active: true, parent_id: null },
          { id: 13, key: 'poem-detail', name: '诗词详情', path: '/poems/:id', icon: 'FileTextOutlined', order: 200, is_visible: false, is_active: true, parent_id: null },
        ]);
      }
    } catch (error) {
      console.log('获取菜单列表失败，使用备用菜单数据');
      // 使用修正后的后端菜单 ID
      setMenus([
        { id: 1, key: 'home', name: '首页', path: '/', icon: 'HomeOutlined', order: 1, is_visible: true, is_active: true, parent_id: null },
        { id: 2, key: 'poems', name: '诗词典藏', path: '/poems', icon: 'BookOutlined', order: 2, is_visible: true, is_active: true, parent_id: null },
        { id: 3, key: 'poetry-map', name: '诗词地图', path: '/poetry-map', icon: 'EnvironmentOutlined', order: 3, is_visible: true, is_active: true, parent_id: null },
        { id: 7, key: 'research', name: '数据分析', path: '/research', icon: 'BarChartOutlined', order: 6, is_visible: true, is_active: true, parent_id: null },
        { id: 8, key: 'admin', name: '权限管控', path: '/admin', icon: 'SafetyCertificateOutlined', order: 7, is_visible: true, is_active: true, parent_id: null },
        { id: 9, key: 'about', name: '关于我们', path: '/about', icon: 'InfoCircleOutlined', order: 8, is_visible: true, is_active: true, parent_id: null },
        { id: 10, key: 'profile', name: '个人中心', path: '/profile', icon: 'UserOutlined', order: 100, is_visible: false, is_active: true, parent_id: null },
        { id: 11, key: 'favorites', name: '我的收藏', path: '/favorites', icon: 'HeartOutlined', order: 101, is_visible: false, is_active: true, parent_id: null },
        { id: 12, key: 'my-cards', name: '我的卡片', path: '/my-cards', icon: 'CreditCardOutlined', order: 102, is_visible: false, is_active: true, parent_id: null },
        { id: 13, key: 'poem-detail', name: '诗词详情', path: '/poems/:id', icon: 'FileTextOutlined', order: 200, is_visible: false, is_active: true, parent_id: null },
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMenus();
  }, []);

  const handleCreateMenu = async (values: any) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/v1/rbac/menus', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(values),
      });
      if (response.ok) {
        msg.success('菜单创建成功');
        setCreateModalVisible(false);
        form.resetFields();
        fetchMenus();
      } else {
        const error = await response.json();
        msg.error(error.detail || '创建失败');
      }
    } catch (error) {
      msg.error('创建失败');
    }
  };

  const handleUpdateMenu = async (values: any) => {
    if (!currentMenu) return;
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/v1/rbac/menus/${currentMenu.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(values),
      });
      if (response.ok) {
        msg.success('菜单更新成功');
        setEditModalVisible(false);
        setCurrentMenu(null);
        editForm.resetFields();
        fetchMenus();
      } else {
        const error = await response.json();
        msg.error(error.detail || '更新失败');
      }
    } catch (error) {
      msg.error('更新失败');
    }
  };

  const handleDeleteMenu = async (menuId: number) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/v1/rbac/menus/${menuId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        msg.success('菜单删除成功');
        fetchMenus();
      } else {
        const error = await response.json();
        msg.error(error.detail || '删除失败');
      }
    } catch (error) {
      msg.error('删除失败');
    }
  };

  const openEditModal = (menu: any) => {
    setCurrentMenu(menu);
    editForm.setFieldsValue({
      name: menu.name,
      path: menu.path,
      icon: menu.icon,
      order: menu.order,
      is_visible: menu.is_visible,
      is_active: menu.is_active,
      parent_id: menu.parent_id,
    });
    setEditModalVisible(true);
  };

  const columns = [
    { title: 'ID', dataIndex: 'id', key: 'id', width: 50 },
    { title: '菜单标识', dataIndex: 'key', key: 'key', width: 120 },
    { title: '名称', dataIndex: 'name', key: 'name', width: 100 },
    { title: '路径', dataIndex: 'path', key: 'path', width: 150 },
    { title: '图标', dataIndex: 'icon', key: 'icon', width: 120 },
    { title: '排序', dataIndex: 'order', key: 'order', width: 60 },
    {
      title: '是否显示',
      dataIndex: 'is_visible',
      key: 'is_visible',
      width: 90,
      render: (visible: boolean) => (
        <Tag color={visible ? 'green' : 'red'}>{visible ? '显示' : '隐藏'}</Tag>
      ),
    },
    {
      title: '状态',
      dataIndex: 'is_active',
      key: 'is_active',
      width: 70,
      render: (active: boolean) => (
        <Tag color={active ? 'green' : 'red'}>{active ? '启用' : '禁用'}</Tag>
      ),
    },
    {
      title: '操作',
      key: 'action',
      width: 120,
      render: (_: any, record: any) => (
        <Space>
          <Button type="link" icon={<EditOutlined />} onClick={() => openEditModal(record)}>编辑</Button>
          <Popconfirm title="确定删除此菜单？" onConfirm={() => handleDeleteMenu(record.id)}>
            <Button type="link" danger icon={<DeleteOutlined />}>删除</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  // 获取父菜单选项
  const parentOptions = [
    { value: null, label: '顶级菜单' },
    ...menus.filter(m => m.parent_id === null).map(m => ({ value: m.id, label: m.name })),
  ];

  return (
    <div>
      <Card
        title="系统菜单"
        extra={
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => setCreateModalVisible(true)}
            style={{ background: '#8B0000', borderColor: '#8B0000' }}
          >
            创建菜单
          </Button>
        }
      >
        <Table columns={columns} dataSource={menus} rowKey="id" loading={loading} pagination={false} />
      </Card>

      {/* 创建菜单弹窗 */}
      <Modal
        title="创建新菜单"
        open={createModalVisible}
        onCancel={() => { setCreateModalVisible(false); form.resetFields(); }}
        footer={null}
      >
        <Form form={form} layout="vertical" onFinish={handleCreateMenu}>
          <Form.Item name="key" label="菜单标识" rules={[{ required: true, message: '请输入菜单标识' }]}>
            <Input placeholder="如: system-settings" />
          </Form.Item>
          <Form.Item name="name" label="菜单名称" rules={[{ required: true, message: '请输入菜单名称' }]}>
            <Input placeholder="如: 系统设置" />
          </Form.Item>
          <Form.Item name="path" label="路由路径">
            <Input placeholder="/admin/system" />
          </Form.Item>
          <Form.Item name="icon" label="图标">
            <Input placeholder="如: SettingOutlined" />
          </Form.Item>
          <Form.Item name="order" label="排序">
            <InputNumber min={0} style={{ width: '100%' }} placeholder="数字越大越靠前" />
          </Form.Item>
          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" style={{ background: '#8B0000', borderColor: '#8B0000' }}>
                创建
              </Button>
              <Button onClick={() => setCreateModalVisible(false)}>取消</Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* 编辑菜单弹窗 */}
      <Modal
        title="编辑菜单"
        open={editModalVisible}
        onCancel={() => { setEditModalVisible(false); setCurrentMenu(null); editForm.resetFields(); }}
        footer={null}
        width={500}
      >
        <Form form={editForm} layout="vertical" onFinish={handleUpdateMenu}>
          <Form.Item name="name" label="菜单名称" rules={[{ required: true, message: '请输入菜单名称' }]}>
            <Input />
          </Form.Item>
          <Form.Item name="path" label="路由路径">
            <Input placeholder="/example/path" />
          </Form.Item>
          <Form.Item name="icon" label="图标">
            <Input placeholder="如: HomeOutlined" />
          </Form.Item>
          <Form.Item name="order" label="排序">
            <InputNumber min={0} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="parent_id" label="父菜单">
            <Select placeholder="选择父菜单（留空为顶级菜单）" allowClear>
              {menus.filter(m => m.id !== currentMenu?.id).map((menu) => (
                <Option key={menu.id} value={menu.id}>{menu.name} ({menu.key})</Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item name="is_visible" label="是否显示">
            <Switch checkedChildren="显示" unCheckedChildren="隐藏" />
          </Form.Item>
          <Form.Item name="is_active" label="是否启用">
            <Switch checkedChildren="启用" unCheckedChildren="禁用" />
          </Form.Item>
          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" style={{ background: '#8B0000', borderColor: '#8B0000' }}>
                保存
              </Button>
              <Button onClick={() => setEditModalVisible(false)}>取消</Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

// ============ 数据管理子页面 - 方言属性管理 ============
interface DialectDataManagementProps {
  messageApi?: {
    success: (content: string) => void;
    error: (content: string) => void;
    warning: (content: string) => void;
    info: (content: string) => void;
  };
}

const DialectDataManagement: React.FC<DialectDataManagementProps> = ({ messageApi }) => {
  // 如果没有传入 messageApi，使用 console 作为备用
  const msg = messageApi || {
    success: (c: string) => console.log(c),
    error: (c: string) => console.error(c),
    warning: (c: string) => console.warn(c),
    info: (c: string) => console.log(c),
  };
  const [activeTab, setActiveTab] = useState<'groups' | 'dialects'>('groups');
  const [groups, setGroups] = useState<any[]>([]);
  const [dialects, setDialects] = useState<any[]>([]);
  const [dialectGroups, setDialectGroups] = useState<any[]>([]); // 用于方言选择
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState({
    poems: 0,
    poets: 0,
    recitations: 0,
    users: 0,
    dialect_groups: 0,
    dialects: 0,
    poems_with_audio: 0,
    recited_poems: 0,
    active_users: 0,
    user_distribution: {
      by_dialect: [] as {dialect: string, count: number}[],
      by_region: [] as {region: string, count: number}[],
    },
  });
  const [pagination, setPagination] = useState({ current: 1, pageSize: 20, total: 0 });
  const [keyword, setKeyword] = useState('');
  const [selectedGroupId, setSelectedGroupId] = useState<number | null>(null);

  // 弹窗状态
  const [groupModalVisible, setGroupModalVisible] = useState(false);
  const [dialectModalVisible, setDialectModalVisible] = useState(false);
  const [currentItem, setCurrentItem] = useState<any>(null);
  const [form] = Form.useForm();
  const [editForm] = Form.useForm();

  // 获取统计数据
  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/v1/admin/data/stats', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        setStats(data.data || {});
      }
    } catch (error) {
      console.error('获取统计数据失败');
    }
  };

  // 获取方言大类
  const fetchGroups = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/v1/admin/dialect-groups', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        setGroups(data.data || []);
        setDialectGroups(data.data || []);
      }
    } catch (error) {
      msg.error('获取方言大类失败');
    } finally {
      setLoading(false);
    }
  };

  // 获取方言列表
  const fetchDialects = async (page = 1, size = 20) => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const params = new URLSearchParams({ page: String(page), size: String(size) });
      if (selectedGroupId) params.append('group_id', String(selectedGroupId));
      if (keyword) params.append('keyword', keyword);

      const response = await fetch(`/api/v1/admin/dialects?${params}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        setDialects(data.data?.list || []);
        setPagination({ current: page, pageSize: size, total: data.data?.total || 0 });
      }
    } catch (error) {
      msg.error('获取方言列表失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
    fetchGroups();
    fetchDialects();
  }, []);

  // 创建方言大类
  const handleCreateGroup = async (values: any) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/v1/admin/dialect-groups', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(values),
      });
      if (response.ok) {
        msg.success('创建成功');
        setGroupModalVisible(false);
        form.resetFields();
        fetchGroups();
        fetchStats();
      } else {
        const error = await response.json();
        msg.error(error.detail || '创建失败');
      }
    } catch (error) {
      msg.error('创建失败');
    }
  };

  // 更新方言大类
  const handleUpdateGroup = async (values: any) => {
    if (!currentItem) return;
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/v1/admin/dialect-groups/${currentItem.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(values),
      });
      if (response.ok) {
        msg.success('更新成功');
        setGroupModalVisible(false);
        setCurrentItem(null);
        editForm.resetFields();
        fetchGroups();
      } else {
        msg.error('更新失败');
      }
    } catch (error) {
      msg.error('更新失败');
    }
  };

  // 删除方言大类
  const handleDeleteGroup = async (id: number) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/v1/admin/dialect-groups/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        msg.success('删除成功');
        fetchGroups();
        fetchDialects();
        fetchStats();
      } else {
        msg.error('删除失败');
      }
    } catch (error) {
      msg.error('删除失败');
    }
  };

  // 创建方言
  const handleCreateDialect = async (values: any) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/v1/admin/dialects', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(values),
      });
      if (response.ok) {
        msg.success('创建成功');
        setDialectModalVisible(false);
        form.resetFields();
        fetchDialects();
        fetchStats();
      } else {
        msg.error('创建失败');
      }
    } catch (error) {
      msg.error('创建失败');
    }
  };

  // 更新方言
  const handleUpdateDialect = async (values: any) => {
    if (!currentItem) return;
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/v1/admin/dialects/${currentItem.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(values),
      });
      if (response.ok) {
        msg.success('更新成功');
        setDialectModalVisible(false);
        setCurrentItem(null);
        editForm.resetFields();
        fetchDialects();
      } else {
        msg.error('更新失败');
      }
    } catch (error) {
      msg.error('更新失败');
    }
  };

  // 删除方言
  const handleDeleteDialect = async (id: number) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/v1/admin/dialects/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        msg.success('删除成功');
        fetchDialects();
        fetchStats();
      } else {
        msg.error('删除失败');
      }
    } catch (error) {
      msg.error('删除失败');
    }
  };

  // 打开编辑弹窗
  const openEditGroupModal = (group: any) => {
    setCurrentItem(group);
    editForm.setFieldsValue({
      name: group.name,
      color: group.color,
      region: group.region,
      description: group.description,
      population_ratio: group.population_ratio,
      sort_order: group.sort_order,
    });
    setGroupModalVisible(true);
  };

  const openEditDialectModal = (dialect: any) => {
    setCurrentItem(dialect);
    editForm.setFieldsValue({
      group_id: dialect.group_id,
      code: dialect.code,
      name: dialect.name,
      sub_name: dialect.sub_name,
      color: dialect.color,
      province: dialect.province,
      city: dialect.city,
      features: dialect.features,
      sort_order: dialect.sort_order,
    });
    setDialectModalVisible(true);
  };

  // 统计卡片数据
  const statCards = [
    { title: '诗词', value: stats.poems, icon: <NodeIndexOutlined />, color: '#8B0000', desc: '数据库中的诗词总数' },
    { title: '音频诗词', value: stats.poems_with_audio, icon: <AudioOutlined />, color: '#13c2c2', desc: '有音频的诗词数量' },
    { title: '朗诵诗词', value: stats.recited_poems, icon: <SoundOutlined />, color: '#722ed1', desc: '有朗诵的诗词数量' },
    { title: '音频总数', value: stats.recitations, icon: <SoundOutlined />, color: '#08979c', desc: '朗诵音频总数量' },
    { title: '诗人', value: stats.poets, icon: <GlobalOutlined />, color: '#d4380d', desc: '诗人总数' },
    { title: '方言种类', value: stats.dialects, icon: <DatabaseOutlined />, color: '#eb2f96', desc: '方言小类总数' },
    { title: '总用户', value: stats.users, icon: <TeamOutlined />, color: '#389e0d', desc: '注册用户总数' },
    { title: '活跃用户', value: stats.active_users, icon: <CrownOutlined />, color: '#faad14', desc: '30天内登录用户' },
  ];

  // 大类表格列
  const groupColumns = [
    { title: '排序', dataIndex: 'sort_order', key: 'sort_order', width: 60 },
    { title: '代码', dataIndex: 'code', key: 'code', width: 100 },
    {
      title: '名称',
      dataIndex: 'name',
      key: 'name',
      render: (name: string, record: any) => (
        <span style={{ color: record.color }}>{name}</span>
      ),
    },
    { title: '分布区域', dataIndex: 'region', key: 'region', width: 200 },
    { title: '人口占比', dataIndex: 'population_ratio', key: 'population_ratio', width: 100 },
    {
      title: '方言数量',
      dataIndex: 'dialect_count',
      key: 'dialect_count',
      width: 90,
      render: (count: number) => <Tag>{count || 0}</Tag>,
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: any) => (
        <Space>
          <Button type="link" icon={<EditOutlined />} onClick={() => openEditGroupModal(record)}>编辑</Button>
          <Popconfirm title="确定删除？将级联删除子方言" onConfirm={() => handleDeleteGroup(record.id)}>
            <Button type="link" danger icon={<DeleteOutlined />}>删除</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  // 方言表格列
  const dialectColumns = [
    { title: 'ID', dataIndex: 'id', key: 'id', width: 50 },
    { title: '代码', dataIndex: 'code', key: 'code', width: 100 },
    { title: '名称', dataIndex: 'name', key: 'name', width: 100 },
    { title: '子名称', dataIndex: 'sub_name', key: 'sub_name', width: 120 },
    {
      title: '所属大类',
      dataIndex: 'group_name',
      key: 'group_name',
      width: 120,
      render: (name: string) => name ? <Tag color="blue">{name}</Tag> : '-',
    },
    { title: '主要省份', dataIndex: 'province', key: 'province', width: 100 },
    { title: '主要城市', dataIndex: 'city', key: 'city', width: 150, ellipsis: true },
    { title: '发音特点', dataIndex: 'features', key: 'features', width: 150, ellipsis: true },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: any) => (
        <Space>
          <Button type="link" icon={<EditOutlined />} onClick={() => openEditDialectModal(record)}>编辑</Button>
          <Popconfirm title="确定删除？" onConfirm={() => handleDeleteDialect(record.id)}>
            <Button type="link" danger icon={<DeleteOutlined />}>删除</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  // 大类弹窗
  const GroupModal = (
    <Modal
      title={currentItem ? '编辑方言大类' : '新增方言大类'}
      open={groupModalVisible}
      onCancel={() => { setGroupModalVisible(false); setCurrentItem(null); editForm.resetFields(); }}
      footer={null}
    >
      <Form form={currentItem ? editForm : form} layout="vertical" onFinish={currentItem ? handleUpdateGroup : handleCreateGroup}>
        <Form.Item name="name" label="名称" rules={[{ required: true, message: '请输入名称' }]}>
          <Input placeholder="如：官话方言" />
        </Form.Item>
        <Form.Item name="code" label="代码" rules={[{ required: true, message: '请输入代码' }]}>
          <Input placeholder="如：guanhua" disabled={!!currentItem} />
        </Form.Item>
        <Form.Item name="color" label="颜色" rules={[{ required: true, message: '请选择颜色' }]}>
          <Input type="color" style={{ width: 100, padding: '4px' }} />
        </Form.Item>
        <Form.Item name="region" label="分布区域">
          <Input placeholder="如：长江以北及西南广大区域" />
        </Form.Item>
        <Form.Item name="population_ratio" label="人口占比">
          <Input placeholder="如：约70%" />
        </Form.Item>
        <Form.Item name="description" label="描述">
          <Input.TextArea rows={3} placeholder="方言特点描述" />
        </Form.Item>
        <Form.Item name="sort_order" label="排序">
          <InputNumber min={0} style={{ width: '100%' }} />
        </Form.Item>
        <Form.Item>
          <Space>
            <Button type="primary" htmlType="submit" style={{ background: '#8B0000', borderColor: '#8B0000' }}>
              {currentItem ? '保存' : '创建'}
            </Button>
            <Button onClick={() => setGroupModalVisible(false)}>取消</Button>
          </Space>
        </Form.Item>
      </Form>
    </Modal>
  );

  // 方言弹窗
  const DialectModal = (
    <Modal
      title={currentItem ? '编辑方言' : '新增方言'}
      open={dialectModalVisible}
      onCancel={() => { setDialectModalVisible(false); setCurrentItem(null); editForm.resetFields(); }}
      footer={null}
      width={600}
    >
      <Form form={currentItem ? editForm : form} layout="vertical" onFinish={currentItem ? handleUpdateDialect : handleCreateDialect}>
        <Form.Item name="group_id" label="所属大类" rules={[{ required: true, message: '请选择大类' }]}>
          <Select placeholder="选择方言大类">
            {dialectGroups.map((g: any) => (
              <Option key={g.id} value={g.id}>{g.name}</Option>
            ))}
          </Select>
        </Form.Item>
        <Form.Item name="name" label="名称" rules={[{ required: true, message: '请输入名称' }]}>
          <Input placeholder="如：普通话" />
        </Form.Item>
        <Form.Item name="code" label="代码" rules={[{ required: true, message: '请输入代码' }]}>
          <Input placeholder="如：mandarin" disabled={!!currentItem} />
        </Form.Item>
        <Form.Item name="sub_name" label="子名称/别名">
          <Input placeholder="如：京片子" />
        </Form.Item>
        <Row gutter={16}>
          <Col span={12}>
            <Form.Item name="color" label="颜色">
              <Input type="color" style={{ width: '100%', padding: '4px' }} />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item name="sort_order" label="排序">
              <InputNumber min={0} style={{ width: '100%' }} />
            </Form.Item>
          </Col>
        </Row>
        <Row gutter={16}>
          <Col span={12}>
            <Form.Item name="province" label="主要省份">
              <Input placeholder="如：北京" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item name="city" label="主要城市">
              <Input placeholder="如：北京" />
            </Form.Item>
          </Col>
        </Row>
        <Form.Item name="features" label="发音特点">
          <Input.TextArea rows={2} placeholder="如：儿化音多，声调简单" />
        </Form.Item>
        <Form.Item>
          <Space>
            <Button type="primary" htmlType="submit" style={{ background: '#8B0000', borderColor: '#8B0000' }}>
              {currentItem ? '保存' : '创建'}
            </Button>
            <Button onClick={() => setDialectModalVisible(false)}>取消</Button>
          </Space>
        </Form.Item>
      </Form>
    </Modal>
  );

  return (
    <div>
      {/* 统计卡片 */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        {statCards.map((stat, index) => (
          <Col xs={12} sm={8} md={4} lg={3} key={index}>
            <Card hoverable size="small" extra={<span style={{ fontSize: 11, color: '#888' }}>{stat.desc}</span>}>
              <Statistic
                title={stat.title}
                value={stat.value}
                prefix={stat.icon}
                valueStyle={{ color: stat.color, fontSize: 20 }}
              />
            </Card>
          </Col>
        ))}
      </Row>

      {/* 用户分布 */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} md={12}>
          <Card title="用户方言分布" size="small">
            <Table
              dataSource={stats.user_distribution?.by_dialect?.map((item, idx) => ({ key: idx, ...item })) || []}
              columns={[
                { title: '方言', dataIndex: 'dialect', key: 'dialect' },
                { title: '用户数', dataIndex: 'count', key: 'count', render: (v: number) => <Tag color="blue">{v}</Tag> },
              ]}
              pagination={false}
              size="small"
              locale={{ emptyText: '暂无数据' }}
            />
          </Card>
        </Col>
        <Col xs={24} md={12}>
          <Card title="用户地区分布" size="small">
            <Table
              dataSource={stats.user_distribution?.by_region?.map((item, idx) => ({ key: idx, ...item })) || []}
              columns={[
                { title: '地区', dataIndex: 'region', key: 'region' },
                { title: '用户数', dataIndex: 'count', key: 'count', render: (v: number) => <Tag color="green">{v}</Tag> },
              ]}
              pagination={false}
              size="small"
              locale={{ emptyText: '暂无数据' }}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

// ============ 朗诵音频管理子页面 ============
interface RecitationManagementProps {
  messageApi?: {
    success: (content: string) => void;
    error: (content: string) => void;
    warning: (content: string) => void;
    info: (content: string) => void;
  };
}

const RecitationManagement: React.FC<RecitationManagementProps> = ({ messageApi }) => {
  // 如果没有传入 messageApi，使用 console 作为备用
  const msg = messageApi || {
    success: (c: string) => console.log(c),
    error: (c: string) => console.error(c),
    warning: (c: string) => console.warn(c),
    info: (c: string) => console.log(c),
  };
  const [activeTab, setActiveTab] = useState<'pending' | 'system'>('pending');
  const [pendingList, setPendingList] = useState<any[]>([]);
  const [systemList, setSystemList] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({ current: 1, pageSize: 20, total: 0 });
  const [promoteModalVisible, setPromoteModalVisible] = useState(false);
  const [qualityModalVisible, setQualityModalVisible] = useState(false);
  const [currentRecitation, setCurrentRecitation] = useState<any>(null);
  const [qualityScore, setQualityScore] = useState<number>(75);
  const [form] = Form.useForm();

  // 获取待审核列表
  const fetchPendingList = async (page = 1, size = 20) => {
    setLoading(true);
    try {
      const res = await adminRecitationApi.getPendingRecitations(page, size);
      if (res.code === 0) {
        setPendingList(res.data.list || []);
        setPagination({ current: page, pageSize: size, total: res.data.total || 0 });
      }
    } catch (error) {
      msg.error('获取待审核列表失败');
    } finally {
      setLoading(false);
    }
  };

  // 获取系统音频列表
  const fetchSystemList = async (page = 1, size = 20) => {
    setLoading(true);
    try {
      const res = await adminRecitationApi.getSystemAudioList(page, size);
      if (res.code === 0) {
        setSystemList(res.data.list || []);
        setPagination({ current: page, pageSize: size, total: res.data.total || 0 });
      }
    } catch (error) {
      msg.error('获取系统音频列表失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'pending') {
      fetchPendingList();
    } else {
      fetchSystemList();
    }
  }, [activeTab]);

  // 升级为系统音频
  const handlePromote = async () => {
    if (!currentRecitation) return;
    try {
      const res = await adminRecitationApi.promoteRecitation(currentRecitation.id, qualityScore);
      if (res.code === 0) {
        msg.success('升级成功，该朗诵已提升为系统音频');
        setPromoteModalVisible(false);
        fetchPendingList();
      } else {
        msg.error(res.message || '升级失败');
      }
    } catch (error) {
      msg.error('升级失败');
    }
  };

  // 降级为读者音频
  const handleDemote = async (recitation: any) => {
    try {
      const res = await adminRecitationApi.demoteRecitation(recitation.id);
      if (res.code === 0) {
        msg.success('降级成功，该朗诵已恢复为读者音频');
        fetchSystemList();
      } else {
        msg.error(res.message || '降级失败');
      }
    } catch (error) {
      msg.error('降级失败');
    }
  };

  // 更新质量评分
  const handleUpdateQuality = async () => {
    if (!currentRecitation) return;
    try {
      const res = await adminRecitationApi.updateQuality(currentRecitation.id, qualityScore);
      if (res.code === 0) {
        msg.success('质量评分已更新');
        setQualityModalVisible(false);
        fetchSystemList();
      } else {
        msg.error(res.message || '更新失败');
      }
    } catch (error) {
      msg.error('更新失败');
    }
  };

  // 打开升级弹窗
  const openPromoteModal = (recitation: any) => {
    setCurrentRecitation(recitation);
    setQualityScore(75);
    setPromoteModalVisible(true);
  };

  // 打开评分弹窗
  const openQualityModal = (recitation: any) => {
    setCurrentRecitation(recitation);
    setQualityScore(recitation.qualityScore || 75);
    setQualityModalVisible(true);
  };

  // 待审核表格列
  const pendingColumns = [
    { title: 'ID', dataIndex: 'id', key: 'id', width: 60 },
    { title: '诗歌', dataIndex: 'poemTitle', key: 'poemTitle', width: 120 },
    {
      title: '类型',
      dataIndex: 'recitationType',
      key: 'recitationType',
      width: 80,
      render: (type: string) => (
        <Tag color={type === 'ai' ? 'purple' : 'blue'}>{type === 'ai' ? 'AI' : '真人'}</Tag>
      ),
    },
    { title: '方言', dataIndex: 'dialectCode', key: 'dialectCode', width: 100 },
    { title: '上传者', dataIndex: 'username', key: 'username', width: 100 },
    { title: '点赞', dataIndex: 'likeCount', key: 'likeCount', width: 70 },
    {
      title: '质量评分',
      dataIndex: 'qualityScore',
      key: 'qualityScore',
      width: 90,
      render: (score: number) => (
        <Tag color={score >= 80 ? 'green' : score >= 60 ? 'orange' : 'red'}>
          {score || 0}
        </Tag>
      ),
    },
    { title: '上传时间', dataIndex: 'createdAt', key: 'createdAt', width: 160,
      render: (time: string) => time ? new Date(time).toLocaleString('zh-CN') : '-'
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: any) => (
        <Space>
          <Button
            type="primary"
            size="small"
            icon={<CrownOutlined />}
            onClick={() => openPromoteModal(record)}
            style={{ background: '#52c41a', borderColor: '#52c41a' }}
          >
            升级
          </Button>
        </Space>
      ),
    },
  ];

  // 系统音频表格列
  const systemColumns = [
    { title: 'ID', dataIndex: 'id', key: 'id', width: 60 },
    { title: '诗歌', dataIndex: 'poemTitle', key: 'poemTitle', width: 120 },
    {
      title: '类型',
      dataIndex: 'recitationType',
      key: 'recitationType',
      width: 80,
      render: (type: string) => (
        <Tag color={type === 'ai' ? 'purple' : 'blue'}>{type === 'ai' ? 'AI' : '真人'}</Tag>
      ),
    },
    { title: '方言', dataIndex: 'dialectCode', key: 'dialectCode', width: 100 },
    { title: '上传者', dataIndex: 'username', key: 'username', width: 100 },
    { title: '点赞', dataIndex: 'likeCount', key: 'likeCount', width: 70 },
    {
      title: '质量评分',
      dataIndex: 'qualityScore',
      key: 'qualityScore',
      width: 100,
      render: (score: number, record: any) => (
        <Button type="link" onClick={() => openQualityModal(record)}>
          <Tag color={score >= 80 ? 'green' : score >= 60 ? 'orange' : 'red'}>
            {score || 0} <EditOutlined />
          </Tag>
        </Button>
      ),
    },
    {
      title: '来源',
      dataIndex: 'promotedFromReader',
      key: 'promotedFromReader',
      width: 90,
      render: (promoted: boolean) => promoted ? (
        <Tag color="gold">读者升级</Tag>
      ) : (
        <Tag color="blue">官方</Tag>
      ),
    },
    { title: '审核人', dataIndex: 'approvedBy', key: 'approvedBy', width: 100 },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: any) => (
        <Space>
          <Popconfirm
            title="确定降级？"
            description="降级后该音频将恢复为读者音频"
            onConfirm={() => handleDemote(record)}
          >
            <Button type="link" danger size="small" icon={<SoundOutlined />}>
              降级
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <Card>
        <Tabs
          activeKey={activeTab}
          onChange={(key) => setActiveTab(key as 'pending' | 'system')}
          items={[
            {
              key: 'pending',
              label: (
                <span>
                  <SoundOutlined />
                  待审核 ({pendingList.length})
                </span>
              ),
              children: (
                <div>
                  <Table
                    columns={pendingColumns}
                    dataSource={pendingList}
                    rowKey="id"
                    loading={loading}
                    pagination={{
                      current: pagination.current,
                      pageSize: pagination.pageSize,
                      total: pagination.total,
                      onChange: (page) => fetchPendingList(page),
                    }}
                    scroll={{ x: 1000 }}
                  />
                </div>
              ),
            },
            {
              key: 'system',
              label: (
                <span>
                  <CrownOutlined />
                  系统音频 ({systemList.length})
                </span>
              ),
              children: (
                <div>
                  <Table
                    columns={systemColumns}
                    dataSource={systemList}
                    rowKey="id"
                    loading={loading}
                    pagination={{
                      current: pagination.current,
                      pageSize: pagination.pageSize,
                      total: pagination.total,
                      onChange: (page) => fetchSystemList(page),
                    }}
                    scroll={{ x: 1100 }}
                  />
                </div>
              ),
            },
          ]}
        />
      </Card>

      {/* 升级弹窗 */}
      <Modal
        title="升级为系统音频"
        open={promoteModalVisible}
        onCancel={() => setPromoteModalVisible(false)}
        onOk={handlePromote}
        okText="确认升级"
      >
        <Form layout="vertical">
          <Form.Item label="诗歌标题">
            <Text strong>{currentRecitation?.poemTitle}</Text>
          </Form.Item>
          <Form.Item label="上传者">
            <Text>{currentRecitation?.username}</Text>
          </Form.Item>
          <Form.Item label="质量评分" required>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <Slider
                min={0}
                max={100}
                value={qualityScore}
                onChange={setQualityScore}
                style={{ flex: 1 }}
              />
              <InputNumber
                min={0}
                max={100}
                value={qualityScore}
                onChange={(val) => setQualityScore(val || 0)}
                style={{ width: 80 }}
              />
              <Tag color={qualityScore >= 80 ? 'green' : qualityScore >= 60 ? 'orange' : 'red'}>
                {qualityScore >= 80 ? '优秀' : qualityScore >= 60 ? '良好' : '一般'}
              </Tag>
            </div>
          </Form.Item>
          <Alert
            type="info"
            message="升级说明"
            description="升级后该朗诵音频将成为系统官方音频，公开显示在方言标签页中。"
            showIcon
          />
        </Form>
      </Modal>

      {/* 评分弹窗 */}
      <Modal
        title="更新质量评分"
        open={qualityModalVisible}
        onCancel={() => setQualityModalVisible(false)}
        onOk={handleUpdateQuality}
        okText="保存评分"
      >
        <Form layout="vertical">
          <Form.Item label="诗歌标题">
            <Text strong>{currentRecitation?.poemTitle}</Text>
          </Form.Item>
          <Form.Item label="质量评分" required>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <Slider
                min={0}
                max={100}
                value={qualityScore}
                onChange={setQualityScore}
                style={{ flex: 1 }}
              />
              <InputNumber
                min={0}
                max={100}
                value={qualityScore}
                onChange={(val) => setQualityScore(val || 0)}
                style={{ width: 80 }}
              />
              <Tag color={qualityScore >= 80 ? 'green' : qualityScore >= 60 ? 'orange' : 'red'}>
                {qualityScore >= 80 ? '优秀' : qualityScore >= 60 ? '良好' : '一般'}
              </Tag>
            </div>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

// 统计组件
const Statistic: React.FC<{ title: string; value: number; prefix?: React.ReactNode; valueStyle?: React.CSSProperties }> = ({
  title, value, prefix, valueStyle,
}) => (
  <div>
    <div style={{ color: '#999', fontSize: 14 }}>{title}</div>
    <div style={{ fontSize: 24, fontWeight: 'bold', ...valueStyle }}>
      {prefix}
      <span style={{ marginLeft: 8 }}>{value}</span>
    </div>
  </div>
);

// ============ 主页面组件 ============
const AdminPage: React.FC = () => {
  const [msg, contextHolder] = message.useMessage();

  // 创建包装函数，避免 msg 未定义的问题
  const showMessage = {
    success: (content: string) => msg?.success(content) || console.log(content),
    error: (content: string) => msg?.error(content) || console.error(content),
    warning: (content: string) => msg?.warning(content) || console.warn(content),
    info: (content: string) => msg?.info(content) || console.log(content),
  };

  // 传递 msg 给子组件的工厂函数
  const renderWithMessage = (Component: React.FC<{ msg?: typeof showMessage }>) => {
    return <Component msg={showMessage} />;
  };

  return (
    <PermissionGuard permission="admin" requireAuth>
      {contextHolder}
      <div style={{ maxWidth: 1400, margin: '0 auto', padding: '24px 24px 60px' }}>
        <Title level={2} style={{ marginBottom: 24 }}>
          <SafetyCertificateOutlined style={{ marginRight: 8 }} />
          权限管理
        </Title>

        <Alert
          message="管理员控制台"
          description="管理系统用户、角色和菜单的权限配置，以及方言数据管理。"
          type="info"
          showIcon
          style={{ marginBottom: 24 }}
        />

        <Tabs
          defaultActiveKey="users"
          items={[
            {
              key: 'users',
              label: (
                <span>
                  <TeamOutlined />
                  用户管理
                </span>
              ),
              children: <UserManagement messageApi={showMessage} />,
            },
            {
              key: 'roles',
              label: (
                <span>
                  <UserSwitchOutlined />
                  角色管理
                </span>
              ),
              children: <RoleManagement messageApi={showMessage} />,
            },
            {
              key: 'menus',
              label: (
                <span>
                  <MenuOutlined />
                  菜单管理
                </span>
              ),
              children: <MenuManagement messageApi={showMessage} />,
            },
            {
              key: 'data',
              label: (
                <span>
                  <DatabaseOutlined />
                  数据管理
                </span>
              ),
              children: <DialectDataManagement messageApi={showMessage} />,
            },
            {
              key: 'recitations',
              label: (
                <span>
                  <AudioOutlined />
                  朗诵管理
                </span>
              ),
              children: <RecitationManagement messageApi={showMessage} />,
            },
          ]}
        />
      </div>
    </PermissionGuard>
  );
};

export default AdminPage;
