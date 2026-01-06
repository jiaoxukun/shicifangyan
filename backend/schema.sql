-- 诗词方言 - 数据库表结构设计
-- Database: shicitangshi
-- Charset: utf8mb4
-- Collate: utf8mb4_unicode_ci

-- ============================================
-- 1. 诗作表 (poems)
-- ============================================
CREATE TABLE IF NOT EXISTS `poems` (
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
  `writing_province` VARCHAR(50) DEFAULT NULL COMMENT '写作省份',
  `writing_city` VARCHAR(50) DEFAULT NULL COMMENT '写作城市',
  `writing_specific` VARCHAR(200) DEFAULT NULL COMMENT '写作具体地点',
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

-- ============================================
-- 2. 诗人表 (poets)
-- ============================================
CREATE TABLE IF NOT EXISTS `poets` (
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

-- ============================================
-- 3. 方言版本表 (poem_dialects)
-- ============================================
CREATE TABLE IF NOT EXISTS `poem_dialects` (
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

-- ============================================
-- 4. 方言词汇表 (dialect_vocabulary)
-- ============================================
CREATE TABLE IF NOT EXISTS `dialect_vocabulary` (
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

-- ============================================
-- 5. 吟诵记录表 (recitations)
-- ============================================
CREATE TABLE IF NOT EXISTS `recitations` (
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

-- ============================================
-- 6. 用户表 (users)
-- ============================================
CREATE TABLE IF NOT EXISTS `users` (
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

-- ============================================
-- 7. 用户收藏表 (favorites)
-- ============================================
CREATE TABLE IF NOT EXISTS `favorites` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'ID',
  `user_id` BIGINT UNSIGNED NOT NULL COMMENT '用户ID',
  `poem_id` BIGINT UNSIGNED NOT NULL COMMENT '诗作ID',
  `dialect_code` VARCHAR(30) DEFAULT NULL COMMENT '方言版本(可选)',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_user_poem` (`user_id`, `poem_id`, `dialect_code`),
  INDEX `idx_user` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户收藏表';

-- ============================================
-- 8. AI生成卡片表 (generated_cards)
-- ============================================
CREATE TABLE IF NOT EXISTS `generated_cards` (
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

-- ============================================
-- 初始化数据
-- ============================================

-- 插入诗人数据
INSERT INTO `poets` (`id`, `name`, `alias`, `dynasty`, `birth_year`, `death_year`, `birthplace`, `bio`, `poem_count`) VALUES
(1, '李白', '青莲居士', '唐', '701', '762', '绵州昌隆县青莲乡', '唐代著名诗人，有"诗仙"之称', 1000),
(2, '王之涣', NULL, '唐', '688', '742', '绛州', '唐代边塞诗人', 6),
(3, '王维', '诗佛', '唐', '701', '761', '河东', '唐代诗人、画家，有"诗佛"之称', 400),
(4, '李绅', NULL, '唐', '772', '856', '润州', '唐代诗人', 10),
(5, '孟郊', '诗囚', '唐', '751', '814', '湖州', '唐代诗人', 100);

-- 插入诗作数据
INSERT INTO `poems` (`id`, `title`, `original_content`, `simplified_content`, `content_with_punctuation`, `author_id`, `dynasty`, `genre`, `genre_detail`, `background`, `appreciation`, `keywords`, `writing_province`, `writing_city`, `writing_specific`, `difficulty_level`, `is_featured`) VALUES
(1, '静夜思', '床前明月光，疑是地上霜。舉頭望明月，低頭思故鄉。', '床前明月光，疑是地上霜。举头望明月，低头思故乡。', '床前明月光，疑是地上霜。举头望明月，低头思故乡。', 1, '唐', '五言绝句', '五言绝句', '此诗作于唐玄宗开元十四年（726年）九月十五日的扬州旅舍。', '这首诗描写了诗人在寂静的月夜，思念故乡的情感。全诗语言清新朴素，韵味含蓄悠远。', '月亮,思乡', '江苏', '扬州', '扬州旅舍', 1, 1),
(2, '春曉', '春眠不覺曉，處處聞啼鳥。夜來風雨聲，花落知多少。', '春眠不觉晓，处处闻啼鸟。夜来风雨声，花落知多少。', '春眠不觉晓，处处闻啼鸟。夜来风雨声，花落知多少。', 1, '唐', '五言绝句', '五言绝句', NULL, '诗人抓住春天的早晨刚刚醒来时的一瞬间展开联想，描绘了一幅春天早晨绚丽的图景。', '春天,自然', '湖北', '襄阳', NULL, 1, 1),
(3, '登鸛雀樓', '白日依山盡，黃河入海流。欲窮千里目，更上一層樓。', '白日依山尽，黄河入海流。欲穷千里目，更上一层楼。', '白日依山尽，黄河入海流。欲穷千里目，更上一层楼。', 2, '唐', '五言绝句', '五言绝句', NULL, '这首诗写诗人在登楼远眺中表现出来的不凡的胸襟抱负。', '登高,黄河', '山西', '永济', '鹳雀楼', 1, 1),
(4, '相思', '紅豆生南國，春來發幾枝。願君多采擷，此物最相思。', '红豆生南国，春来发几枝。愿君多采撷，此物最相思。', '红豆生南国，春来发几枝。愿君多采撷，此物最相思。', 3, '唐', '五言绝句', '五言绝句', NULL, '这是借咏物而寄相思的诗。', '相思,红豆', '广东', '广州', NULL, 1, 1),
(5, '憫農', '鋤禾日當午，汗滴禾下土。誰知盤中餐，粒粒皆辛苦。', '锄禾日当午，汗滴禾下土。谁知盘中餐，粒粒皆辛苦。', '锄禾日当午，汗滴禾下土。谁知盘中餐，粒粒皆辛苦。', 4, '唐', '五言绝句', '五言绝句', NULL, '这首诗深刻地反映了中国封建时代农民的生存状态。', '农民,粮食', '河南', '新郑', NULL, 1, 1);

-- 插入方言版本数据
INSERT INTO `poem_dialects` (`poem_id`, `dialect_code`, `dialect_name`, `transcription`, `is_official`) VALUES
(1, 'mandarin', '普通话', '床前明月光，疑是地上霜。举头望明月，低头思故乡。', 1),
(1, 'cantonese', '粤语', '床前明月呢，疑係地上霜。擡頭望明月，低頭思故鄉。', 1),
(1, 'wu', '吴语', '床前明月光，疑是地上霜。举头望明月，低头思故乡。', 0),
(1, 'sichuan', '四川话', '床前明月光，疑是地上霜。举头望明月，低头思故乡。', 1),
(1, 'minnan', '闽南语', '床前明月光，疑是地上霜。举头望明月，低头思故乡。', 0);

-- 插入用户数据（示例密码：password123）
INSERT INTO `users` (`id`, `username`, `email`, `password_hash`, `nickname`, `role`, `status`) VALUES
(1, 'admin', 'admin@shicitangshi.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/X4.VTtYn9NTpN8Wfe', '管理员', 'admin', 'active'),
(2, 'demo_user', 'user@example.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/X4.VTtYn9NTpN8Wfe', '测试用户', 'user', 'active');
