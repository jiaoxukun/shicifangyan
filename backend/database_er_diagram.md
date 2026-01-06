# 诗词方言数据库 ER 图

## 实体关系图（Mermaid）

```mermaid
erDiagram
    USERS ||--o{ GENERATED_CARDS : generates
    USERS ||--o{ FAVORITES : has
    USERS ||--o{ RECITATIONS : uploads
    USERS ||--o{ RECITATION_LIKES : likes
    USERS ||--o{ ROLES : has

    POETS ||--o{ POEMS : writes

    POEMS ||--o{ RECITATIONS : has
    POEMS ||--o{ FAVORITES : favorited

    DIALECT_GROUPS ||--o{ DIALECTS : contains

    RECITATIONS }o--|| DIALECTS : "dialect_code → code"
    RECITATIONS ||--o{ RECITATION_LIKES : has
    RECITATIONS ||--o{ RECITATION_COMMENTS : receives

    %% 用户表
    USERS {
        int id PK "用户ID"
        string username UK "用户名"
        string email UK "邮箱"
        string hashed_password "加密密码"
        string nickname "昵称"
        string bio "个人简介"
        string region "地区"
        string native_dialect "母语方言"
        string avatar_url "头像URL"
        boolean is_active "是否激活"
        boolean is_superuser "是否超级管理员"
        datetime created_at "创建时间"
        datetime last_login "最后登录"
    }

    %% 诗人表
    POETS {
        int id PK "诗人ID"
        string name "诗人姓名"
        string alias "字/号/别名"
        string dynasty "朝代"
        string region "籍贯"
        text bio "简介"
        string style "诗风"
        int poem_count "作品数量"
        datetime created_at "创建时间"
    }

    %% 诗词表
    POEMS {
        int id PK "诗词ID"
        string title "标题"
        int author_id FK "作者ID"
        string author_name "作者名称"
        string dynasty "朝代"
        string genre "题材"
        text content "诗词内容"
        text background "创作背景"
        text appreciation "鉴赏"
        json tags "标签列表"
        string audio_url "朗诵音频URL"
        string province "省份"
        string city "城市"
        string location_detail "具体地点"
        int view_count "浏览次数"
        boolean is_featured "是否精选"
    }

    %% 方言大类表
    DIALECT_GROUPS {
        int id PK "大类ID"
        string code UK "方言大类代码"
        string name "方言大类名称"
        string color "展示颜色"
        string region "分布区域"
        text description "详细描述"
        string population_ratio "人口占比"
        int sort_order "排序"
        boolean is_active "是否启用"
    }

    %% 方言小类表 (dialects.code = recitations.dialect_code)
    DIALECTS {
        int id PK "小类ID"
        int group_id FK "所属大类ID" ──► DIALECT_GROUPS.id
        string code UK "方言代码" ◄── recitations.dialect_code
        string name "方言名称"
        string sub_name "子名称/别名"
        string color "展示颜色"
        string province "主要省份"
        string city "主要城市"
        text features "发音特点"
        text vocabulary_sample "词汇示例"
        text pronunciation_tips "发音技巧"
        text example_sentence "示例句子"
        string audio_demo_url "示范音频URL"
        int sort_order "排序"
    }

    %% 朗诵音频表 (核心关联表)
    RECITATIONS {
        int id PK "朗诵ID"
        int poem_id FK "诗词ID" ──────────► POEMS.id
        string poem_title "诗词标题"
        string recitation_type "朗诵类型 (human/ai)"
        string audio_url "音频URL"
        string audio_path "音频服务器路径"
        string dialect_code "方言代码" ───► DIALECTS.code
        string voice_name "AI音色名称" ───► 无关联 (音色选择)
        json voice_info "音色详细信息"
        string description "描述"
        int user_id FK "用户ID" ──────────► USERS.id
        int like_count "点赞数"
        boolean is_public "是否公开"
        boolean is_system_audio "是否系统音频"
        boolean promoted_from_reader "是否由读者升级"
        int quality_score "质量评分"
        int approved_by FK "审核人ID"
        datetime approved_at "审核时间"
        int duration "时长(秒)"
        int file_size "文件大小"
        datetime created_at "创建时间"
    }

    %% 朗诵点赞表
    RECITATION_LIKES {
        int id PK "记录ID"
        int recitation_id FK "朗诵ID" ──► RECITATIONS.id
        int user_id FK "用户ID" ───────► USERS.id
        datetime created_at "创建时间"
    }

    %% 朗诵评论表
    RECITATION_COMMENTS {
        int id PK "评论ID"
        int recitation_id FK "朗诵ID" ──► RECITATIONS.id
        int user_id "用户ID"
        string username "用户名"
        text content "评论内容"
        datetime created_at "创建时间"
    }

    %% 生成的卡片表
    GENERATED_CARDS {
        int id PK "卡片ID"
        int user_id FK "用户ID" ───────► USERS.id
        int poem_id "诗词ID"
        string dialect_code "方言代码"
        string style "风格"
        string image_url "图片URL"
        string audio_url "音频URL"
        boolean is_ai_audio "是否AI音频"
        int share_count "分享次数"
        datetime created_at "创建时间"
    }

    %% 收藏表
    FAVORITES {
        int id PK "收藏ID"
        int user_id FK "用户ID" ───────► USERS.id
        int poem_id "诗词ID"
        string dialect_code "方言代码"
        datetime created_at "创建时间"
    }

    %% 角色表
    ROLES {
        int id PK "角色ID"
        string name UK "角色名称"
        string description "描述"
    }
```

## 核心关联关系

```
┌─────────────────────────────────────────────────────────────────┐
│                        用户相关表                                │
├─────────────────────────────────────────────────────────────────┤
│  USERS ──1:N──> GENERATED_CARDS                                │
│  USERS ──1:N──> FAVORITES                                      │
│  USERS ──1:N──> RECITATIONS (朗诵上传)                         │
│  USERS ──1:N──> RECITATION_LIKES                               │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                        诗词相关表                                │
├─────────────────────────────────────────────────────────────────┤
│  POETS ──1:N──> POEMS ──1:N──> RECITATIONS                     │
│      (诗人)      (诗词)      (朗诵音频)                         │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                        方言相关表 (重点)                         │
├─────────────────────────────────────────────────────────────────┤
│  DIALECT_GROUPS ──1:N──> DIALECTS                              │
│      (大类10个)          (小类50+个)                            │
│           │                     │                               │
│           │                     │ 1:1                           │
│           │                     │                               │
│           └─────────────────────┘                               │
│                     │                                           │
│                     ▼                                           │
│           RECITATIONS.dialect_code ──► DIALECTS.code           │
│              (朗诵表通过方言代码关联方言小类)                      │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                    RECITATIONS 核心关联                         │
├─────────────────────────────────────────────────────────────────┤
│  recitations.poem_id      ──► poems.id                          │
│  recitations.user_id      ──► users.id                          │
│  recitations.dialect_code ──► dialects.code  ◄── 关键关联       │
│  recitations.voice_name   ─── 无关联 (AI音色选择)               │
│                                                                │
│  dialects.group_id        ──► dialect_groups.id                │
└─────────────────────────────────────────────────────────────────┘
```

## 重要说明：voice_name 与 dialect_code 的区别

| 字段 | 表 | 说明 | 示例值 |
|------|-----|------|--------|
| `dialect_code` | recitations | **方言代码**（关联 dialects 表） | `cantonese`, `sichuan`, `mandarin` |
| `voice_name` | recitations | **AI音色名称**（无关联，音色选择） | `标准女声`, `粤语男声`, `四川话女声` |

```
recitations 表
├── poem_id ──────────► poems.id
├── user_id ──────────► users.id
├── dialect_code ─────► dialects.code ──► dialect_groups.id
│                              ▲
│                              │
│                        方言名称如:
│                        "广州话", "四川话"
│
└── voice_name ──────── 无关联表
                        AI音色如:
                        "标准女声", "粤语男声"
```

## 查询示例

```sql
-- 查询《春晓》的所有音频及方言信息
SELECT r.*, d.name as dialect_name, d.features, g.name as group_name
FROM recitations r
LEFT JOIN dialects d ON r.dialect_code = d.code
LEFT JOIN dialect_groups g ON d.group_id = g.id
WHERE r.poem_id = 1;

-- 关联关系：
-- r.dialect_code = d.code
-- d.group_id = g.id
```
