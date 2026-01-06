# 诗词方言 (ShiCiFangYan)

> 连接千年诗韵与地方乡音

## 项目介绍

诗词方言是一个致力于传承和弘扬中华传统诗词文化的创新平台。通过现代技术手段，让古典诗词以方言吟诵的形式焕发新的生命力，让更多人感受到诗词之美和方言之韵。

## 功能特性

- **诗库浏览**：按朝代、体裁、方言等多维度浏览唐诗
- **方言吟诵**：提供10+种方言版本的诗词吟诵
- **我的乡音诗**：生成专属方言诗词卡片
- **吟诵挑战**：用家乡话朗读唐诗，参与互动
- **研究工具**：数据导出、词汇分析等学术功能

## 技术栈

### 前端
- React 18 + TypeScript
- Ant Design 5.x
- Zustand (状态管理)
- React Router 6.x
- Vite 5.x

### 后端
- FastAPI 0.100+
- SQLAlchemy 2.0
- MySQL 8.0
- Redis 7.x

### AI 服务
- 阿里云百炼 CosyVoice (TTS语音合成)

## 项目结构

```
方言唐诗/
├── frontend/                 # 前端项目
│   ├── src/
│   │   ├── api/             # API 客户端
│   │   ├── components/      # 公共组件
│   │   │   ├── Layout/      # 布局组件
│   │   │   └── AudioPlayer/ # 音频播放器
│   │   ├── pages/           # 页面组件
│   │   │   ├── Home/        # 首页
│   │   │   ├── Poems/       # 诗库
│   │   │   ├── PoemDetail/  # 诗作详情
│   │   │   └── Workshop/    # 互动工坊
│   │   ├── store/           # 状态管理
│   │   └── types/           # 类型定义
│   ├── index.html
│   ├── package.json
│   └── vite.config.ts
│
├── backend/                  # 后端项目
│   ├── main.py              # FastAPI 主入口
│   ├── requirements.txt     # Python 依赖
│   └── schema.sql           # 数据库表结构
│
└── README.md
```

## 快速开始

### 前端

```bash
cd frontend

# 安装依赖
npm install

# 复制环境变量
cp .env.example .env

# 启动开发服务器
npm run dev
```

### 后端

```bash
cd backend

# 创建虚拟环境
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# 安装依赖
pip install -r requirements.txt

# 复制环境变量
cp .env.example .env

# 初始化数据库
mysql -u root -p < schema.sql

# 启动服务器
python main.py
```

## API 接口

| 端点 | 方法 | 说明 |
|------|------|------|
| `/api/v1/poems` | GET | 获取诗作列表 |
| `/api/v1/poems/{id}` | GET | 获取诗作详情 |
| `/api/v1/poems/{id}/dialects` | GET | 获取方言版本 |
| `/api/v1/dialects` | GET | 获取方言列表 |
| `/api/v1/poems/featured` | GET | 获取精选诗作 |
| `/api/v1/auth/register` | POST | 用户注册 |
| `/api/v1/auth/login` | POST | 用户登录 |
| `/api/v1/my-poem/generate` | POST | 生成卡片 |

## 支持的方言

| 方言 | 代码 | 地区 |
|------|------|------|
| 普通话 | mandarin | 全国 |
| 粤语 | cantonese | 广东、广西 |
| 吴语 | wu | 江浙沪 |
| 闽南语 | minnan | 福建、台湾 |
| 四川话 | sichuan | 四川、重庆 |
| 东北话 | dongbei | 东北 |
| 上海话 | shanghai | 上海 |
| 陕西话 | shanxi | 陕西 |
| 山东话 | shandong | 山东 |
| 天津话 | tianjin | 天津 |

## 贡献指南

1. Fork 本仓库
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交改动 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启 Pull Request

## 许可证

本项目采用 MIT 许可证。

## 联系方式

- 项目地址：https://github.com/yourusername/shicitangshi
- 邮箱：contact@shicitangshi.com
