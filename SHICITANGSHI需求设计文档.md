# 诗词唐诗 - 详细需求设计文档

> **项目名称**: 诗词唐诗 (ShiCiTangShi)
> **文档版本**: V1.0
> **创建日期**: 2025年12月26日
> **技术栈**: React 18 + TypeScript / FastAPI / MySQL

---

## 1. 系统架构设计

### 1.1 整体架构图

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              用户访问层                                        │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐         │
│  │   Web浏览器   │  │  移动端H5   │  │   小程序    │  │   API调用   │         │
│  └──────┬──────┘  └──────┬──────┘  └──────┬──────┘  └──────┬──────┘         │
└─────────┼────────────────┼────────────────┼────────────────┼─────────────────┘
          │                │                │                │
          └────────────────┴────────────────┴────────────────┘
                                   │
┌──────────────────────────────────┼──────────────────────────────────────────┐
│                              接入层                                           │
│  ┌─────────────────────────┐  ┌─────────────────────────┐                   │
│  │      Nginx / CDN        │  │     API Gateway         │                   │
│  │   (静态资源分发、负载均衡)  │  │   (认证、限流、路由)      │                   │
│  └─────────────────────────┘  └─────────────────────────┘                   │
└──────────────────────────────────┬──────────────────────────────────────────┘
                                   │
┌──────────────────────────────────┼──────────────────────────────────────────┐
│                            应用服务层                                         │
│  ┌───────────┐ ┌───────────┐ ┌───────────┐ ┌───────────┐ ┌───────────┐     │
│  │  用户服务  │ │  诗库服务  │ │  音频服务  │ │  AI服务   │ │  互动服务  │     │
│  │  User    │ │  Poem    │ │  Audio   │ │  AI      │ │  Social  │     │
│  └───────────┘ └───────────┘ └───────────┘ └───────────┘ └───────────┘     │
│  ┌───────────┐ ┌───────────┐ ┌───────────┐ ┌───────────┐                   │
│  │ 研究工具   │ │ 教育资源   │ │ 搜索服务  │ │ 通知服务  │                   │
│  │ Research  │ │ Education │ │  Search  │ │Notify    │                   │
│  └───────────┘ └───────────┘ └───────────┘ └───────────┘                   │
└──────────────────────────────────┬──────────────────────────────────────────┘
                                   │
┌──────────────────────────────────┴──────────────────────────────────────────┐
│                             数据持久层                                        │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐         │
│  │  MySQL      │  │  Redis      │  │ Elasticsearch│  │  MinIO/OSS  │         │
│  │  (核心数据)   │  │  (缓存)      │  │  (搜索)      │  │  (文件存储)  │         │
│  └─────────────┘  └─────────────┘  └─────────────┘  └─────────────┘         │
└─────────────────────────────────────────────────────────────────────────────┘
                                   │
┌──────────────────────────────────┴──────────────────────────────────────────┐
│                             外部服务                                          │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐         │
│  │ 阿里云百炼   │  │  阿里云短信  │  │  微信开放平台 │  │  邮件服务   │         │
│  │ TTS API     │  │  SMS        │  │  WeChat     │  │  Email      │         │
│  └─────────────┘  └─────────────┘  └─────────────┘  └─────────────┘         │
└─────────────────────────────────────────────────────────────────────────────┘
```

### 1.2 技术选型

| 层级 | 技术栈 | 版本 | 用途 |
|------|--------|------|------|
| **前端** | React + TypeScript | 18.x | Web应用开发 |
| **UI组件** | Ant Design | 5.x | 企业级UI组件库 |
| **状态管理** | Zustand | - | 轻量级状态管理 |
| **路由** | React Router | 6.x | SPA路由 |
| **HTTP客户端** | Axios | - | API请求 |
| **后端框架** | FastAPI | 0.100+ | Python Web框架 |
| **数据库** | MySQL | 8.0 | 关系型数据库 |
| **缓存** | Redis | 7.x | 缓存、会话 |
| **搜索引擎** | Elasticsearch | 8.x | 全文检索 |
| **对象存储** | MinIO/阿里云OSS | - | 音视频存储 |
| **AI服务** | 阿里云百炼CosyVoice | - | TTS语音合成 |
| **部署** | Docker + Nginx | - | 容器化部署 |

---

## 2. 数据库表结构设计

### 2.1 核心表结构

#### 2.1.1 诗作表 (poems)

```sql
CREATE TABLE `poems` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '诗作ID',
  `title` VARCHAR(100) NOT NULL COMMENT '诗题',
  `original_content` TEXT NOT NULL COMMENT '原文(繁体)',
  `simplified_content` TEXT NOT NULL COMMENT '简体内容',
  `content_with_punctuation` TEXT NOT NULL COMMENT '带标点原文',
  `author_id` BIGINT UNSIGNED NOT NULL COMMENT '诗人ID',
  `dynasty` VARCHAR(20) NOT NULL COMMENT '朝代',
  `genre` VARCHAR(20) NOT NULL COMMENT '体裁(绝句/律诗/古体诗)',
  `genre_detail` VARCHAR(20) DEFAULT NULL COMMENT '详细体裁(五言绝句/七言律诗等)',
  `background` TEXT NULL COMMENT '创作背景',
  `appreciation` TEXT NULL COMMENT '诗文赏析',
  `keywords` VARCHAR(500) DEFAULT NULL COMMENT '关键词(逗号分隔)',
  `difficulty_level` TINYINT UNSIGNED DEFAULT 1 COMMENT '难度等级(1-5)',
  `is_featured` TINYINT UNSIGNED DEFAULT 0 COMMENT '是否精选(0否/1是)',
  `is_approved` TINYINT UNSIGNED DEFAULT 1 COMMENT '是否审核通过',
  `view_count` INT UNSIGNED DEFAULT 0 COMMENT '浏览次数',
  `like_count` INT UNSIGNED DEFAULT 0 COMMENT '点赞次数',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_author` (`author_id`),
  INDEX `idx_dynasty` (`dynasty`),
  INDEX `idx_genre` (`genre`),
  INDEX `idx_featured` (`is_featured`),
  FULLTEXT INDEX `ft_content` (`title`, `original_content`, `keywords`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='诗作表';
```

#### 2.1.2 诗人表 (poets)

```sql
CREATE TABLE `poets` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '诗人ID',
  `name` VARCHAR(50) NOT NULL COMMENT '姓名',
  `alias` VARCHAR(200) DEFAULT NULL COMMENT '别名(逗号分隔)',
  `dynasty` VARCHAR(20) NOT NULL COMMENT '朝代',
  `birth_year` VARCHAR(20) DEFAULT NULL COMMENT '出生年份',
  `death_year` VARCHAR(20) DEFAULT NULL COMMENT '去世年份',
  `birthplace` VARCHAR(100) DEFAULT NULL COMMENT '籍贯',
  `bio` TEXT NULL COMMENT '生平简介',
  `style_introduction` TEXT NULL COMMENT '风格介绍',
  `representative_works` TEXT NULL COMMENT '代表作(逗号分隔)',
  `portrait_url` VARCHAR(500) DEFAULT NULL COMMENT '头像URL',
  `poem_count` INT UNSIGNED DEFAULT 0 COMMENT '诗作数量',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_dynasty` (`dynasty`),
  INDEX `idx_name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='诗人表';
```

#### 2.1.3 方言版本表 (poem_dialects)

```sql
CREATE TABLE `poem_dialects` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'ID',
  `poem_id` BIGINT UNSIGNED NOT NULL COMMENT '诗作ID',
  `dialect_code` VARCHAR(30) NOT NULL COMMENT '方言代码(mandarin/cantonese/wu等)',
  `dialect_name` VARCHAR(50) NOT NULL COMMENT '方言名称(普通话/粤语/吴语等)',
  `transcription` TEXT NULL COMMENT '方言转写文本',
  `ipa_transcription` TEXT NULL COMMENT 'IPA国际音标转写',
  `pinyin_transcription` TEXT NULL COMMENT '方言拼音转写',
  `translation` TEXT NULL COMMENT '译文/释义',
  `vocabulary_notes` JSON NULL COMMENT '方言词汇注释(JSON数组)',
  `audio_url` VARCHAR(500) DEFAULT NULL COMMENT '官方吟诵音频URL',
  `audio_duration` INT UNSIGNED DEFAULT NULL COMMENT '音频时长(秒)',
  `is_official` TINYINT UNSIGNED DEFAULT 1 COMMENT '是否官方内容',
  `is_approved` TINYINT UNSIGNED DEFAULT 1 COMMENT '是否审核通过',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_poem_dialect` (`poem_id`, `dialect_code`),
  INDEX `idx_poem` (`poem_id`),
  INDEX `idx_dialect` (`dialect_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='诗作方言版本表';
```

#### 2.1.4 方言词汇表 (dialect_vocabulary)

```sql
CREATE TABLE `dialect_vocabulary` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'ID',
  `word` VARCHAR(50) NOT NULL COMMENT '词汇',
  `dialect_code` VARCHAR(30) NOT NULL COMMENT '方言代码',
  `original_meaning` VARCHAR(200) DEFAULT NULL COMMENT '古汉语原义',
  `dialect_meaning` VARCHAR(200) NOT NULL COMMENT '方言含义',
  `ipa` VARCHAR(100) DEFAULT NULL COMMENT '国际音标',
  `pinyin` VARCHAR(100) DEFAULT NULL COMMENT '拼音',
  `usage_example` TEXT NULL COMMENT '使用例句',
  `region` VARCHAR(100) DEFAULT NULL COMMENT '主要使用地区',
  `poem_count` INT UNSIGNED DEFAULT 0 COMMENT '在诗作中出现次数',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_word` (`word`),
  INDEX `idx_dialect` (`dialect_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='方言词汇表';
```

#### 2.1.5 吟诵记录表 (recitations)

```sql
CREATE TABLE `recitations` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'ID',
  `poem_id` BIGINT UNSIGNED NOT NULL COMMENT '诗作ID',
  `dialect_code` VARCHAR(30) NOT NULL COMMENT '方言代码',
  `reciter_name` VARCHAR(100) NOT NULL COMMENT '吟诵者名称',
  `user_id` BIGINT UNSIGNED DEFAULT NULL COMMENT '用户ID(如果是UGC)',
  `audio_url` VARCHAR(500) NOT NULL COMMENT '音频URL',
  `video_url` VARCHAR(500) DEFAULT NULL COMMENT '视频URL',
  `duration` INT UNSIGNED DEFAULT NULL COMMENT '时长(秒)',
  `type` ENUM('official', 'ugc', 'ai') NOT NULL DEFAULT 'ugc' COMMENT '类型',
  `status` ENUM('pending', 'approved', 'rejected') NOT NULL DEFAULT 'pending' COMMENT '审核状态',
  `like_count` INT UNSIGNED DEFAULT 0 COMMENT '点赞数',
  `view_count` INT UNSIGNED DEFAULT 0 COMMENT '播放次数',
  `region` VARCHAR(100) DEFAULT NULL COMMENT '录制者所属地区',
  `description` VARCHAR(500) DEFAULT NULL COMMENT '描述',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_poem` (`poem_id`),
  INDEX `idx_dialect` (`dialect_code`),
  INDEX `idx_type` (`type`),
  INDEX `idx_status` (`status`),
  INDEX `idx_user` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='吟诵记录表';
```

#### 2.1.6 用户表 (users)

```sql
CREATE TABLE `users` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '用户ID',
  `username` VARCHAR(50) NOT NULL COMMENT '用户名',
  `email` VARCHAR(100) NOT NULL COMMENT '邮箱',
  `phone` VARCHAR(20) DEFAULT NULL COMMENT '手机号',
  `password_hash` VARCHAR(255) NOT NULL COMMENT '密码哈希',
  `avatar_url` VARCHAR(500) DEFAULT NULL COMMENT '头像URL',
  `nickname` VARCHAR(50) DEFAULT NULL COMMENT '昵称',
  `bio` VARCHAR(500) DEFAULT NULL COMMENT '个人简介',
  `region` VARCHAR(100) DEFAULT NULL COMMENT '所在地区',
  `native_dialect` VARCHAR(30) DEFAULT NULL COMMENT '母方言',
  `role` ENUM('user', 'editor', 'admin') NOT NULL DEFAULT 'user' COMMENT '角色',
  `status` ENUM('active', 'inactive', 'banned') NOT NULL DEFAULT 'active' COMMENT '状态',
  `poem_count` INT UNSIGNED DEFAULT 0 COMMENT '创作数量',
  `follower_count` INT UNSIGNED DEFAULT 0 COMMENT '粉丝数',
  `following_count` INT UNSIGNED DEFAULT 0 COMMENT '关注数',
  `last_login_at` DATETIME DEFAULT NULL COMMENT '最后登录时间',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_email` (`email`),
  UNIQUE KEY `uk_username` (`username`),
  INDEX `idx_role` (`role`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户表';
```

#### 2.1.7 用户收藏表 (user_favorites)

```sql
CREATE TABLE `user_favorites` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'ID',
  `user_id` BIGINT UNSIGNED NOT NULL COMMENT '用户ID',
  `poem_id` BIGINT UNSIGNED NOT NULL COMMENT '诗作ID',
  `dialect_code` VARCHAR(30) DEFAULT NULL COMMENT '方言版本(可选)',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_user_poem` (`user_id`, `poem_id`, `dialect_code`),
  INDEX `idx_user` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户收藏表';
```

#### 2.1.8 AI生成卡片表 (generated_cards)

```sql
CREATE TABLE `generated_cards` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'ID',
  `user_id` BIGINT UNSIGNED DEFAULT NULL COMMENT '用户ID(可为空)',
  `poem_id` BIGINT UNSIGNED NOT NULL COMMENT '诗作ID',
  `dialect_code` VARCHAR(30) NOT NULL COMMENT '方言代码',
  `style` VARCHAR(50) NOT NULL COMMENT '卡片风格',
  `template_data` JSON NOT NULL COMMENT '模板数据',
  `image_url` VARCHAR(500) NOT NULL COMMENT '生成的图片URL',
  `audio_url` VARCHAR(500) DEFAULT NULL COMMENT 'AI生成的音频URL',
  `is_ai_audio` TINYINT UNSIGNED DEFAULT 0 COMMENT '是否AI合成音频',
  `share_count` INT UNSIGNED DEFAULT 0 COMMENT '分享次数',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_user` (`user_id`),
  INDEX `idx_poem` (`poem_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='AI生成卡片表';
```

### 2.2 ER关系图

```
┌─────────────┐       ┌─────────────┐       ┌─────────────┐
│   poets     │──1:N──│   poems     │──1:N──│poem_dialects│
│   诗人      │       │   诗作      │       │  方言版本   │
└─────────────┘       └─────────────┘       └─────────────┘
                              │
                              │1:N
                        ┌─────────────┐
                        │recitations  │
                        │  吟诵记录   │
                        └─────────────┘
                              │
                              │M:N
                        ┌─────────────┐
                        │   users     │
                        │   用户      │
                        └─────────────┘
                              │
                              │1:N
                        ┌─────────────┐
                        │generated   │
                        │_cards      │
                        │ AI卡片     │
                        └─────────────┘
```

---

## 3. API接口设计

### 3.1 RESTful API 规范

#### 3.1.1 诗作相关接口

| 方法 | 路径 | 说明 | 请求参数 |
|------|------|------|----------|
| GET | `/api/v1/poems` | 获取诗作列表 | `page`, `size`, `dynasty`, `genre`, `dialect`, `keyword`, `author` |
| GET | `/api/v1/poems/{id}` | 获取诗作详情 | - |
| GET | `/api/v1/poems/{id}/dialects` | 获取方言版本 | - |
| GET | `/api/v1/poems/{id}/recitations` | 获取吟诵列表 | - |
| GET | `/api/v1/poems/{id}/related` | 获取关联诗作 | - |
| GET | `/api/v1/poems/featured` | 获取精选诗作 | `size` |
| GET | `/api/v1/poems/random` | 随机推荐 | `size` |
| GET | `/api/v1/poems/search` | 全文搜索 | `q`, `page`, `size` |

**请求示例**:
```bash
# 获取唐诗列表(带筛选)
GET /api/v1/poems?page=1&size=20&dynasty=唐&genre=五言绝句&dialect=cantonese

# 搜索诗作
GET /api/v1/poems/search?q=静夜思&page=1&size=10
```

**响应示例**:
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "total": 1000,
    "page": 1,
    "size": 20,
    "list": [
      {
        "id": 1,
        "title": "静夜思",
        "author": "李白",
        "dynasty": "唐",
        "genre": "五言绝句",
        "firstLine": "床前明月光",
        "dialects": ["mandarin", "cantonese", "wu"],
        "recitationCount": 15,
        "isFeatured": true
      }
    ]
  }
}
```

#### 3.1.2 诗人相关接口

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/v1/poets` | 获取诗人列表 |
| GET | `/api/v1/poets/{id}` | 获取诗人详情 |
| GET | `/api/v1/poets/{id}/poems` | 获取诗人诗作 |

#### 3.1.3 方言相关接口

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/v1/dialects` | 获取方言列表 |
| GET | `/api/v1/dialects/{code}` | 获取方言详情 |
| GET | `/api/v1/dialects/{code}/vocabulary` | 获取方言词汇 |

**方言列表响应**:
```json
{
  "code": 0,
  "data": [
    {"code": "mandarin", "name": "普通话", "region": "全国", "color": "#4CAF50"},
    {"code": "cantonese", "name": "粤语", "region": "广东、广西", "color": "#FF9800"},
    {"code": "wu", "name": "吴语", "region": "江浙沪", "color": "#2196F3"},
    {"code": "minnan", "name": "闽南语", "region": "福建、台湾", "color": "#9C27B0"},
    {"code": "sichuan", "name": "四川话", "region": "四川、重庆", "color": "#E91E63"},
    {"code": "dongbei", "name": "东北话", "region": "东北", "color": "#795548"},
    {"code": "shanghai", "name": "上海话", "region": "上海", "color": "#00BCD4"},
    {"code": "shanxi", "name": "陕西话", "region": "陕西", "color": "#FF5722"},
    {"code": "shandong", "name": "山东话", "region": "山东", "color": "#607D8B"},
    {"code": "tianjin", "name": "天津话", "region": "天津", "color": "#3F51B5"}
  ]
}
```

#### 3.1.4 吟诵相关接口

| 方法 | 路径 | 说明 | 请求体 |
|------|------|------|--------|
| GET | `/api/v1/recitations` | 获取吟诵列表 | `poem_id`, `dialect`, `type`, `page`, `size` |
| GET | `/api/v1/recitations/{id}` | 获取吟诵详情 | - |
| POST | `/api/v1/recitations` | 上传吟诵 | `poem_id`, `dialect`, `audio`, `region` |
| POST | `/api/v1/recitations/{id}/like` | 点赞吟诵 | - |
| DELETE | `/api/v1/recitations/{id}` | 删除吟诵(本人) | - |

#### 3.1.5 用户相关接口

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/api/v1/auth/register` | 用户注册 |
| POST | `/api/v1/auth/login` | 登录 |
| POST | `/api/v1/auth/logout` | 登出 |
| GET | `/api/v1/users/me` | 获取当前用户 |
| PUT | `/api/v1/users/me` | 更新用户信息 |
| GET | `/api/v1/users/{id}` | 获取用户公开信息 |
| GET | `/api/v1/users/{id}/works` | 获取用户作品 |

#### 3.1.6 我的乡音诗接口

| 方法 | 路径 | 说明 | 请求体 |
|------|------|------|--------|
| POST | `/api/v1/my-poem/generate` | 生成卡片 | `poem_id`, `dialect_code`, `style`, `template_data` |
| GET | `/api/v1/my-poem/history` | 获取历史记录 | `page`, `size` |
| GET | `/api/v1/my-poem/{id}` | 获取卡片详情 | - |
| DELETE | `/api/v1/my-poem/{id}` | 删除卡片 | - |
| POST | `/api/v1/my-poem/{id}/share` | 分享卡片 | `platform` |

#### 3.1.7 收藏相关接口

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/v1/favorites` | 获取收藏列表 |
| POST | `/api/v1/favorites` | 添加收藏 |
| DELETE | `/api/v1/favorites/{id}` | 取消收藏 |

#### 3.1.8 研究工具接口

| 方法 | 路径 | 说明 | 请求体 |
|------|------|------|--------|
| POST | `/api/v1/research/export` | 导出数据 | `poem_ids`, `fields`, `format` |
| POST | `/api/v1/research/analyze` | 词汇分析 | `word`, `scope` |
| GET | `/api/v1/research/stats` | 获取统计数据 | - |

### 3.2 API响应格式规范

```json
{
  "code": 0,           // 0表示成功，非0表示错误
  "message": "success", // 错误信息
  "data": {}           // 响应数据
}

// 错误响应
{
  "code": 40001,
  "message": "参数错误",
  "data": null
}

// 分页响应
{
  "code": 0,
  "message": "success",
  "data": {
    "total": 100,
    "page": 1,
    "size": 20,
    "list": []
  }
}
```

---

## 4. 功能模块详细说明

### 4.1 核心功能模块

#### 4.1.1 诗库浏览与检索

```
功能描述:
  提供多维度的诗作浏览和智能检索功能

核心功能点:
  1. 分类浏览
     - 按朝代分类(初唐/盛唐/中唐/晚唐)
     - 按体裁分类(绝句/律诗/古体诗/词/曲)
     - 按作者分类
     - 按主题分类(思乡/山水/送别/节日等)

  2. 高级筛选
     - 多条件组合筛选
     - 方言版本筛选(已收录哪些方言)
     - 难度筛选(适合教学)
     - 是否有音频资源

  3. 智能搜索
     - 模糊搜索(诗题/名句/作者)
     - 全文检索(内容分析)
     - 联想搜索

  4. 搜索结果展示
     - 列表/网格视图切换
     - 排序选项(时间/热度/难度)
     - 快速预览
```

#### 4.1.2 诗作详情页

```
功能描述:
  展示完整的诗作信息和方言版本

页面结构:
  ┌─────────────────────────────────────────────────────────┐
  │  返回按钮                          诗题 · 作者 · 朝代      │
  ├─────────────────────────────────────────────────────────┤
  │                                                          │
  │  ┌────────────────────┐  ┌────────────────────────────┐  │
  │  │                    │  │ [原文] [官话] [粤语]        │  │
  │  │   床前明月光       │  │ [吴语] [闽语] [四川话]      │  │
  │  │   疑是地上霜       │  └────────────────────────────┘  │
  │  │   举头望明月       │                                  │
  │  │   低头思故乡       │  ┌────────────────────────────┐  │
  │  │                    │  │  床前│明│月光│疑│是│...    │  │
  │  │  ───────────────   │  │ IPA: [tʂʰwɤŋ] [miɛŋ]...  │  │
  │  │  创作背景:        │  └────────────────────────────┘  │
  │  │  天宝三载(744年)...│                                  │
  │  │                    │  ┌────────────────────────────┐  │
  │  │  ───────────────   │  │ ▶ 播放粤语吟诵 | 2:15      │  │
  │  │  诗文赏析:        │  │ ▶ 播放吴语吟诵 | 2:20      │  │
  │  │  ...             │  │ ▶ 播放四川话吟诵 | 2:18    │  │
  │  │                    │  └────────────────────────────┘  │
  │  └────────────────────┘                                  │
  │                        ┌────────────────────────────┐    │
  │                        │ [创作地点地图] [关联诗人]    │    │
  │                        └────────────────────────────┘    │
  │                        ┌────────────────────────────┐    │
  │                        │ [收藏] [分享] [生成卡片]    │    │
  │                        └────────────────────────────┘    │
  └─────────────────────────────────────────────────────────┘
```

#### 4.1.3 方言版本展示

```
功能描述:
  以标签页形式展示诗作的多种方言版本

方言版本卡片内容:
  ┌─────────────────────────────────────────┐
  │ 🏷️ 粤语                                    │
  ├─────────────────────────────────────────┤
  │                                         │
  │  转写文本:                               │
  │  床前明月呢，疑係地上霜。                 │
  │                                         │
  │  IPA音标:                                │
  │  /tsʰɔŋ˨ tsʰiːn˨ miːŋ˨ jyːt̚˨ .../   │
  │                                         │
  │  词汇注释:                               │
  │  • 呢 [ni˥] - 句末语气词                 │
  │  • 疑係 [ji˧˥ wɐi˨] - 认为是             │
  │                                         │
  │  ▶ 播放吟诵  ⏱️ 2:15  👍 128           │
  │                                         │
  └─────────────────────────────────────────┘
```

### 4.2 互动体验功能

#### 4.2.1 我的乡音诗卡片生成器

```
功能流程:
  步骤1: 选择诗作
         ├── 搜索诗作
         ├── 热门推荐
         └── 随机选择

  步骤2: 选择方言
         ├── 预设方言(官话/粤语/吴语/闽南语等)
         └── 自定义模式(选择特定字词的方言读法)

  步骤3: 选择风格
         ├── 水墨风格
         ├── 现代简约
         ├── 古典唐卡
         └── 渐变色彩

  步骤4: 预览与调整
         ├── 调整文字位置
         ├── 选择背景
         └── 开关AI朗读

  步骤5: 生成与分享
         ├── 生成图片
         ├── 生成AI音频(可选)
         └── 一键分享社交平台
```

#### 4.2.2 吟诵挑战

```
功能描述:
  发起方言吟诵挑战活动，收集用户UGC内容

核心功能:
  1. 官方挑战
     - 定期发布主题挑战(如"用家乡话读《悯农》")
     - 设置奖品机制
     - 展示优秀作品

  2. UGC上传
     - 录制或上传音频
     - 填写方言、地区信息
     - AI辅助音频质量检测

  3. 审核流程
     - 机器初筛(内容合规、音质)
     - 人工复核
     - 优质内容加精推荐

  4. 互动功能
     - 点赞/评论/收藏
     - 分享到社交平台
     - 地区声音地图展示
```

### 4.3 AI能力集成

#### 4.3.1 AI语音合成

```
使用场景:
  1. "我的乡音诗"卡片可选配AI朗读
  2. 补充暂无真人吟诵的方言版本

技术方案:
  - 阿里云百炼CosyVoice API
  - 模型: cosyvoice-v3-flash
  - 音色: longanyang

注意事项:
  - 必须明确标注"AI合成"标识
  - 仅作为参考，不能替代真人吟诵
  - 方言控制需开通完整服务后支持
```

#### 4.3.2 AI辅助功能

```
功能点:
  1. 智能推荐
     - 基于用户收藏推荐相似诗作
     - "猜你喜欢"算法

  2. 词汇联想
     - 输入方言词汇，联想相关诗句

  3. 语法检查(未来)
     - UGC音频质量自动评估
```

### 4.4 研究工具

#### 4.4.1 数据导出

```
功能描述:
  允许认证用户导出结构化研究数据

导出格式:
  - CSV (表格数据)
  - Excel (多Sheet)
  - JSON (程序化处理)

导出字段可选:
  - 基本信息(题/作/朝代/体裁)
  - 原文内容
  - 方言转写
  - IPA注音
  - 词汇注释
  - 吟诵音频
```

#### 4.4.2 词汇分析

```
功能描述:
  分析特定词汇在诗集中的使用情况

分析维度:
  1. 出现频率统计
  2. 共现词汇分析
  3. 时代分布
  4. 方言分布热力图

输出:
  - 统计图表
  - 数据表格
  - 导出报告
```

---

## 5. 界面交互设计

### 5.1 页面列表

| 页面 | 路径 | 说明 |
|------|------|------|
| 首页 | `/` | 入口页，包含搜索、推荐、统计 |
| 诗库 | `/poems` | 诗作列表浏览 |
| 诗作详情 | `/poems/:id` | 诗作详情页 |
| 诗人页 | `/poets` | 诗人列表 |
| 诗人详情 | `/poets/:id` | 诗人详情页 |
| 互动工坊 | `/workshop` | 卡片生成、吟诵挑战 |
| 我的卡片 | `/my-cards` | 用户生成的卡片 |
| 个人中心 | `/profile` | 用户信息、收藏、创作 |
| 研究工具 | `/research` | 数据导出、分析工具 |
| 关于 | `/about` | 项目介绍 |

### 5.2 首页布局

```
┌─────────────────────────────────────────────────────────────────┐
│  Header: Logo | 导航菜单 | 搜索框 | 登录/注册                   │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  Hero区域 (70%视窗高度)                                   │   │
│  │  ┌─────────────────────────────────────────────────┐     │   │
│  │  │                                                   │     │   │
│  │  │     动态水墨背景 + 渐变文字                        │     │   │
│  │  │                                                   │     │   │
│  │  │         大字号: 诗词唐诗                           │     │   │
│  │  │         小字号: 连接千年诗韵与地方乡音              │     │   │
│  │  │                                                   │     │   │
│  │  │         ┌─────────────────────────────────┐       │     │   │
│  │  │         │  🔍  搜索诗名、作者、诗句...    │       │     │   │
│  │  │         └─────────────────────────────────┘       │     │   │
│  │  │                                                   │     │   │
│  │  └─────────────────────────────────────────────────┘     │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  快捷方言选择器                                          │   │
│  │  [普通话] [粤语] [吴语] [闽南语] [四川话] [东北话] ...  │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  📖 精选诗作              [更多>]                       │   │
│  │  ┌─────┐ ┌─────┐ ┌─────┐ ┌─────┐ ┌─────┐              │   │
│  │  │卡片 │ │卡片 │ │卡片 │ │卡片 │ │卡片 │              │   │
│  │  └─────┘ └─────┘ └─────┘ └─────┘ └─────┘              │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  🎭 互动体验              [更多>]                       │   │
│  │  ┌───────────────┐  ┌───────────────┐  ┌────────────┐   │   │
│  │  │ 🏷️ 我的乡音诗  │  │ 🎤 吟诵挑战   │  │ 🎮 方言游戏 │   │   │
│  │  │  生成专属卡片  │  │ 用乡音读唐诗  │  │  趣味测试  │   │   │
│  │  └───────────────┘  └───────────────┘  └────────────┘   │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  📊 数据统计                                            │   │
│  │   1,000+  诗作    10种  方言    5,000+  吟诵          │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  Footer: 关于我们 | 合作伙伴 | 联系方式 | 版权信息            │
└─────────────────────────────────────────────────────────────────┘
```

### 5.3 关键交互设计

#### 5.3.1 音频播放交互

```tsx
// 音频播放器组件交互
const AudioPlayerFeatures = {
  // 基本控制
  controls: ['play', 'pause', 'stop'],

  // 进度控制
  progress: {
    type: 'waveform',      // 波形图
    clickable: true,       // 点击跳转
    preview: true,         // 悬停预览

  // 播放速度
  speed: [0.5, 0.75, 1.0, 1.25, 1.5],

  // 循环播放
  loop: {
    enabled: true,
    range: 'sentence'     // 逐句循环
  }
};
```

#### 5.3.2 页面切换动画

```css
/* 页面过渡动画 */
.page-transition-enter {
  opacity: 0;
  transform: translateY(20px);
}

.page-transition-enter-active {
  opacity: 1;
  transform: translateY(0);
  transition: opacity 300ms, transform 300ms;
}

/* 卡片悬停效果 */
.poem-card:hover {
  transform: translateY(-8px);
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.15);
}

/* 按钮点击反馈 */
.btn:active {
  transform: scale(0.95);
}
```

#### 5.3.3 响应式断点

| 断点 | 宽度 | 列数 | 典型设备 |
|------|------|------|----------|
| xs | < 576px | 1 | 手机竖屏 |
| sm | ≥ 576px | 2 | 手机横屏 |
| md | ≥ 768px | 2-3 | 平板 |
| lg | ≥ 992px | 3-4 | 桌面 |
| xl | ≥ 1200px | 4-5 | 大屏 |
| xxl | ≥ 1600px | 5-6 | 宽屏 |

### 5.4 色彩与视觉

```css
/* 色彩变量 */
:root {
  /* 主色调 - 朱砂红 */
  --color-primary: #8B0000;
  --color-primary-light: #C41E3A;
  --color-primary-dark: #5C0000;

  /* 辅助色 */
  --color-ink: #1A1A1A;        /* 墨黑 */
  --color-paper: #F5F0E6;      /* 宣纸白 */
  --color-indigo: #3E4E6C;     /* 黛蓝 */
  --color-gold: #D4AF37;       /* 鎏金 */

  /* 方言标识色 */
  --color-mandarin: #4CAF50;
  --color-cantonese: #FF9800;
  --color-wu: #2196F3;
  --color-minnan: #9C27B0;
  --color-sichuan: #E91E63;
  --color-dongbei: #795548;

  /* 字体 */
  --font-title: 'Source Han Serif SC', serif;
  --font-body: 'Source Han Sans SC', sans-serif;
}
```

---

## 6. 部署架构

### 6.1 Docker部署配置

```yaml
# docker-compose.yml
version: '3.8'

services:
  # 前端
  frontend:
    build: ./frontend
    ports:
      - "80:80"
    depends_on:
      - backend

  # 后端
  backend:
    build: ./backend
    ports:
      - "8000:8000"
    environment:
      - DATABASE_URL=mysql+pymysql://root:password@db:3306/shicitangshi
      - REDIS_URL=redis://redis:6379
    depends_on:
      - db
      - redis

  # 数据库
  db:
    image: mysql:8.0
    ports:
      - "3306:3306"
    environment:
      - MYSQL_ROOT_PASSWORD=password
      - MYSQL_DATABASE=shicitangshi
    volumes:
      - mysql_data:/var/lib/mysql

  # 缓存
  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data

  # Elasticsearch
  elasticsearch:
    image: elasticsearch:8.x
    ports:
      - "9200:9200"
    environment:
      - discovery.type=single-node
    volumes:
      - es_data:/usr/share/elasticsearch/data

volumes:
  mysql_data:
  redis_data:
  es_data:
```

### 6.2 环境变量配置

```bash
# .env.production
# 数据库
DATABASE_URL=mysql+pymysql://user:pass@localhost:3306/shicitangshi

# Redis
REDIS_URL=redis://localhost:6379

# Elasticsearch
ELASTICSEARCH_URL=http://localhost:9200

# 阿里云百炼
DASHSCOPE_API_KEY=your-api-key

# OSS存储
OSS_ACCESS_KEY_ID=your-key
OSS_ACCESS_KEY_SECRET=your-secret
OSS_BUCKET=shicitangshi
OSS_ENDPOINT=oss-cn-hangzhou.aliyuncs.com

# JWT密钥
JWT_SECRET=your-jwt-secret-key

# 微信开放平台(分享)
WECHAT_APPID=your-appid
WECHAT_APPSECRET=your-secret
```

---

## 7. 开发计划

### 7.1 MVP阶段 (第1-2月)

| 功能 | 优先级 | 工时 |
|------|--------|------|
| 诗库浏览与检索 | P0 | 5天 |
| 诗作详情页 | P0 | 3天 |
| 方言版本展示 | P0 | 4天 |
| 用户注册登录 | P0 | 3天 |
| 我的乡音诗卡片生成 | P0 | 5天 |
| 音频播放 | P0 | 2天 |
| 基础UI组件 | P1 | 3天 |

### 7.2 第二阶段 (第3-4月)

| 功能 | 优先级 | 工时 |
|------|--------|------|
| 吟诵挑战UGC | P0 | 5天 |
| 研究工具-数据导出 | P1 | 4天 |
| 收藏与历史 | P1 | 2天 |
| 分享功能 | P1 | 2天 |
| 性能优化 | P2 | 3天 |
| 移动端适配 | P1 | 3天 |

### 7.3 第三阶段 (第5-6月)

| 功能 | 优先级 | 工时 |
|------|--------|------|
| 词汇分析工具 | P2 | 5天 |
| 知识图谱可视化 | P2 | 6天 |
| 教育资源中心 | P2 | 4天 |
| 学术社区 | P3 | 5天 |
| 高级分析功能 | P3 | 6天 |

---

*文档生成时间: 2025-12-26*
*基于PRD和设计文档整合生成*
