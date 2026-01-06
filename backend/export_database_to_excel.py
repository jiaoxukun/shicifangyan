#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
诗词方言数据库导出工具
将所有数据库表结构及内容导出到Excel文件
"""

import os
import sys
from datetime import datetime
from openpyxl import Workbook
from openpyxl.styles import Font, Fill, PatternFill, Alignment, Border, Side
from openpyxl.utils import get_column_letter

# 添加backend目录到Python路径
sys.path.insert(0, os.path.dirname(__file__))

# 数据库表结构定义
DATABASE_TABLES = {
    "users": {
        "description": "用户表",
        "columns": [
            {"name": "id", "type": "Integer", "nullable": False, "primary_key": True, "comment": "用户ID"},
            {"name": "username", "type": "String(50)", "nullable": False, "primary_key": False, "comment": "用户名"},
            {"name": "email", "type": "String(100)", "nullable": False, "primary_key": False, "comment": "邮箱"},
            {"name": "hashed_password", "type": "String(255)", "nullable": False, "primary_key": False, "comment": "加密密码"},
            {"name": "nickname", "type": "String(50)", "nullable": True, "primary_key": False, "comment": "昵称"},
            {"name": "bio", "type": "Text", "nullable": True, "primary_key": False, "comment": "个人简介"},
            {"name": "region", "type": "String(100)", "nullable": True, "primary_key": False, "comment": "地区"},
            {"name": "native_dialect", "type": "String(50)", "nullable": True, "primary_key": False, "comment": "母语方言"},
            {"name": "avatar_url", "type": "String(500)", "nullable": True, "primary_key": False, "comment": "头像URL"},
            {"name": "is_active", "type": "Boolean", "nullable": False, "primary_key": False, "default": "True", "comment": "是否激活"},
            {"name": "is_superuser", "type": "Boolean", "nullable": False, "primary_key": False, "default": "False", "comment": "是否超级管理员"},
            {"name": "created_at", "type": "DateTime", "nullable": False, "primary_key": False, "default": "datetime.utcnow", "comment": "创建时间"},
            {"name": "last_login", "type": "DateTime", "nullable": True, "primary_key": False, "comment": "最后登录时间"},
        ]
    },
    "poets": {
        "description": "诗人表",
        "columns": [
            {"name": "id", "type": "Integer", "nullable": False, "primary_key": True, "comment": "诗人ID"},
            {"name": "name", "type": "String(50)", "nullable": False, "primary_key": False, "comment": "诗人姓名"},
            {"name": "alias", "type": "String(100)", "nullable": True, "primary_key": False, "comment": "字/号/别名"},
            {"name": "dynasty", "type": "String(20)", "nullable": False, "primary_key": False, "comment": "朝代"},
            {"name": "region", "type": "String(100)", "nullable": True, "primary_key": False, "comment": "籍贯"},
            {"name": "bio", "type": "Text", "nullable": True, "primary_key": False, "comment": "简介"},
            {"name": "style", "type": "String(200)", "nullable": True, "primary_key": False, "comment": "诗风"},
            {"name": "poem_count", "type": "Integer", "nullable": False, "primary_key": False, "default": "0", "comment": "作品数量"},
            {"name": "created_at", "type": "DateTime", "nullable": False, "primary_key": False, "default": "datetime.utcnow", "comment": "创建时间"},
            {"name": "updated_at", "type": "DateTime", "nullable": False, "primary_key": False, "default": "datetime.utcnow", "comment": "更新时间"},
        ]
    },
    "poems": {
        "description": "诗词表",
        "columns": [
            {"name": "id", "type": "Integer", "nullable": False, "primary_key": True, "comment": "诗词ID"},
            {"name": "title", "type": "String(200)", "nullable": False, "primary_key": False, "comment": "标题"},
            {"name": "author_id", "type": "Integer", "nullable": False, "primary_key": False, "comment": "作者ID"},
            {"name": "author_name", "type": "String(50)", "nullable": True, "primary_key": False, "comment": "作者名称（冗余）"},
            {"name": "dynasty", "type": "String(20)", "nullable": False, "primary_key": False, "comment": "朝代"},
            {"name": "genre", "type": "String(50)", "nullable": False, "primary_key": False, "comment": "题材"},
            {"name": "content", "type": "Text", "nullable": False, "primary_key": False, "comment": "诗词内容"},
            {"name": "background", "type": "Text", "nullable": True, "primary_key": False, "comment": "创作背景"},
            {"name": "appreciation", "type": "Text", "nullable": True, "primary_key": False, "comment": "鉴赏"},
            {"name": "tags", "type": "JSON", "nullable": True, "primary_key": False, "comment": "标签列表"},
            {"name": "audio_url", "type": "String(500)", "nullable": True, "primary_key": False, "comment": "朗诵音频URL"},
            {"name": "province", "type": "String(50)", "nullable": True, "primary_key": False, "comment": "省份"},
            {"name": "city", "type": "String(50)", "nullable": True, "primary_key": False, "comment": "城市"},
            {"name": "location_detail", "type": "String(200)", "nullable": True, "primary_key": False, "comment": "具体地点"},
            {"name": "view_count", "type": "Integer", "nullable": False, "primary_key": False, "default": "0", "comment": "浏览次数"},
            {"name": "is_featured", "type": "Boolean", "nullable": False, "primary_key": False, "default": "False", "comment": "是否精选"},
            {"name": "created_at", "type": "DateTime", "nullable": False, "primary_key": False, "default": "datetime.utcnow", "comment": "创建时间"},
            {"name": "updated_at", "type": "DateTime", "nullable": False, "primary_key": False, "default": "datetime.utcnow", "comment": "更新时间"},
        ]
    },
    "dialect_groups": {
        "description": "方言大类表",
        "columns": [
            {"name": "id", "type": "Integer", "nullable": False, "primary_key": True, "comment": "大类ID"},
            {"name": "code", "type": "String(50)", "nullable": False, "primary_key": False, "comment": "方言大类代码"},
            {"name": "name", "type": "String(50)", "nullable": False, "primary_key": False, "comment": "方言大类名称"},
            {"name": "color", "type": "String(20)", "nullable": False, "primary_key": False, "default": "#667eea", "comment": "展示颜色"},
            {"name": "region", "type": "String(200)", "nullable": True, "primary_key": False, "comment": "分布区域描述"},
            {"name": "description", "type": "Text", "nullable": True, "primary_key": False, "comment": "详细描述"},
            {"name": "population_ratio", "type": "String(20)", "nullable": True, "primary_key": False, "comment": "人口占比"},
            {"name": "sort_order", "type": "Integer", "nullable": False, "primary_key": False, "default": "0", "comment": "排序"},
            {"name": "is_active", "type": "Boolean", "nullable": False, "primary_key": False, "default": "True", "comment": "是否启用"},
            {"name": "created_at", "type": "DateTime", "nullable": False, "primary_key": False, "default": "datetime.utcnow", "comment": "创建时间"},
            {"name": "updated_at", "type": "DateTime", "nullable": False, "primary_key": False, "default": "datetime.utcnow", "comment": "更新时间"},
        ]
    },
    "dialects": {
        "description": "方言小类表",
        "columns": [
            {"name": "id", "type": "Integer", "nullable": False, "primary_key": True, "comment": "小类ID"},
            {"name": "group_id", "type": "Integer", "nullable": False, "primary_key": False, "comment": "所属大类ID"},
            {"name": "code", "type": "String(50)", "nullable": False, "primary_key": False, "comment": "方言代码"},
            {"name": "name", "type": "String(50)", "nullable": False, "primary_key": False, "comment": "方言名称"},
            {"name": "sub_name", "type": "String(100)", "nullable": True, "primary_key": False, "comment": "子名称/别名"},
            {"name": "color", "type": "String(20)", "nullable": False, "primary_key": False, "default": "#4CAF50", "comment": "展示颜色"},
            {"name": "province", "type": "String(50)", "nullable": True, "primary_key": False, "comment": "主要省份"},
            {"name": "city", "type": "String(100)", "nullable": True, "primary_key": False, "comment": "主要城市"},
            {"name": "features", "type": "Text", "nullable": True, "primary_key": False, "comment": "发音特点"},
            {"name": "vocabulary_sample", "type": "Text", "nullable": True, "primary_key": False, "comment": "词汇示例（JSON）"},
            {"name": "pronunciation_tips", "type": "Text", "nullable": True, "primary_key": False, "comment": "发音技巧"},
            {"name": "example_sentence", "type": "Text", "nullable": True, "primary_key": False, "comment": "示例句子"},
            {"name": "audio_demo_url", "type": "String(500)", "nullable": True, "primary_key": False, "comment": "示范音频URL"},
            {"name": "sort_order", "type": "Integer", "nullable": False, "primary_key": False, "default": "0", "comment": "排序"},
            {"name": "is_active", "type": "Boolean", "nullable": False, "primary_key": False, "default": "True", "comment": "是否启用"},
            {"name": "created_at", "type": "DateTime", "nullable": False, "primary_key": False, "default": "datetime.utcnow", "comment": "创建时间"},
            {"name": "updated_at", "type": "DateTime", "nullable": False, "primary_key": False, "default": "datetime.utcnow", "comment": "更新时间"},
        ]
    },
    "recitations": {
        "description": "朗诵音频表",
        "columns": [
            {"name": "id", "type": "Integer", "nullable": False, "primary_key": True, "comment": "朗诵ID"},
            {"name": "poem_id", "type": "Integer", "nullable": False, "primary_key": False, "comment": "诗词ID"},
            {"name": "poem_title", "type": "String(200)", "nullable": False, "primary_key": False, "comment": "诗词标题"},
            {"name": "recitation_type", "type": "String(20)", "nullable": False, "primary_key": False, "comment": "朗诵类型（human/ai）"},
            {"name": "audio_url", "type": "String(500)", "nullable": True, "primary_key": False, "comment": "音频URL"},
            {"name": "audio_path", "type": "String(500)", "nullable": True, "primary_key": False, "comment": "音频路径"},
            {"name": "dialect_code", "type": "String(50)", "nullable": True, "primary_key": False, "comment": "方言代码"},
            {"name": "voice_name", "type": "String(50)", "nullable": True, "primary_key": False, "comment": "AI音色名称"},
            {"name": "voice_info", "type": "JSON", "nullable": True, "primary_key": False, "comment": "音色详细信息"},
            {"name": "description", "type": "String(200)", "nullable": True, "primary_key": False, "comment": "描述"},
            {"name": "user_id", "type": "Integer", "nullable": False, "primary_key": False, "comment": "用户ID"},
            {"name": "like_count", "type": "Integer", "nullable": False, "primary_key": False, "default": "0", "comment": "点赞数"},
            {"name": "is_public", "type": "Boolean", "nullable": False, "primary_key": False, "default": "True", "comment": "是否公开"},
            {"name": "is_system_audio", "type": "Boolean", "nullable": False, "primary_key": False, "default": "False", "comment": "是否系统音频"},
            {"name": "promoted_from_reader", "type": "Boolean", "nullable": False, "primary_key": False, "default": "False", "comment": "是否由读者升级"},
            {"name": "quality_score", "type": "Integer", "nullable": False, "primary_key": False, "default": "0", "comment": "质量评分（0-100）"},
            {"name": "approved_by", "type": "Integer", "nullable": True, "primary_key": False, "comment": "审核人ID"},
            {"name": "approved_at", "type": "DateTime", "nullable": True, "primary_key": False, "comment": "审核时间"},
            {"name": "duration", "type": "Integer", "nullable": True, "primary_key": False, "comment": "音频时长（秒）"},
            {"name": "file_size", "type": "Integer", "nullable": True, "primary_key": False, "comment": "文件大小（字节）"},
            {"name": "created_at", "type": "DateTime", "nullable": False, "primary_key": False, "default": "datetime.utcnow", "comment": "创建时间"},
            {"name": "updated_at", "type": "DateTime", "nullable": False, "primary_key": False, "default": "datetime.utcnow", "comment": "更新时间"},
        ]
    },
    "recitation_likes": {
        "description": "朗诵点赞表",
        "columns": [
            {"name": "id", "type": "Integer", "nullable": False, "primary_key": True, "comment": "记录ID"},
            {"name": "recitation_id", "type": "Integer", "nullable": False, "primary_key": False, "comment": "朗诵ID"},
            {"name": "user_id", "type": "Integer", "nullable": False, "primary_key": False, "comment": "用户ID"},
            {"name": "created_at", "type": "DateTime", "nullable": False, "primary_key": False, "default": "datetime.utcnow", "comment": "创建时间"},
        ]
    },
    "poem_recitation_comments": {
        "description": "朗诵评论表",
        "columns": [
            {"name": "id", "type": "Integer", "nullable": False, "primary_key": True, "comment": "评论ID"},
            {"name": "recitation_id", "type": "Integer", "nullable": False, "primary_key": False, "comment": "朗诵ID"},
            {"name": "user_id", "type": "Integer", "nullable": False, "primary_key": False, "comment": "用户ID"},
            {"name": "username", "type": "String(100)", "nullable": False, "primary_key": False, "comment": "用户名"},
            {"name": "content", "type": "Text", "nullable": False, "primary_key": False, "comment": "评论内容"},
            {"name": "created_at", "type": "DateTime", "nullable": False, "primary_key": False, "default": "datetime.utcnow", "comment": "创建时间"},
            {"name": "updated_at", "type": "DateTime", "nullable": False, "primary_key": False, "default": "datetime.utcnow", "comment": "更新时间"},
        ]
    },
    "generated_cards": {
        "description": "生成的卡片表",
        "columns": [
            {"name": "id", "type": "Integer", "nullable": False, "primary_key": True, "comment": "卡片ID"},
            {"name": "user_id", "type": "Integer", "nullable": False, "primary_key": False, "comment": "用户ID"},
            {"name": "poem_id", "type": "Integer", "nullable": False, "primary_key": False, "comment": "诗词ID"},
            {"name": "dialect_code", "type": "String(50)", "nullable": False, "primary_key": False, "comment": "方言代码"},
            {"name": "style", "type": "String(50)", "nullable": False, "primary_key": False, "comment": "风格"},
            {"name": "image_url", "type": "String(500)", "nullable": True, "primary_key": False, "comment": "图片URL"},
            {"name": "audio_url", "type": "String(500)", "nullable": True, "primary_key": False, "comment": "音频URL"},
            {"name": "is_ai_audio", "type": "Boolean", "nullable": False, "primary_key": False, "default": "False", "comment": "是否AI音频"},
            {"name": "share_count", "type": "Integer", "nullable": False, "primary_key": False, "default": "0", "comment": "分享次数"},
            {"name": "created_at", "type": "DateTime", "nullable": False, "primary_key": False, "default": "datetime.utcnow", "comment": "创建时间"},
        ]
    },
    "favorites": {
        "description": "收藏表",
        "columns": [
            {"name": "id", "type": "Integer", "nullable": False, "primary_key": True, "comment": "收藏ID"},
            {"name": "user_id", "type": "Integer", "nullable": False, "primary_key": False, "comment": "用户ID"},
            {"name": "poem_id", "type": "Integer", "nullable": False, "primary_key": False, "comment": "诗词ID"},
            {"name": "dialect_code", "type": "String(50)", "nullable": True, "primary_key": False, "comment": "方言代码"},
            {"name": "created_at", "type": "DateTime", "nullable": False, "primary_key": False, "default": "datetime.utcnow", "comment": "创建时间"},
        ]
    },
}

# 示例数据
SAMPLE_DATA = {
    "dialect_groups": [
        {"id": 1, "code": "guanhua", "name": "官话方言", "color": "#667eea", "region": "长江以北及西南广大区域（70%以上）", "description": "官话方言是汉语中使用人数最多、分布最广的方言", "population_ratio": "约70%", "sort_order": 0, "is_active": True},
        {"id": 2, "code": "wu", "name": "吴方言", "color": "#4facfe", "region": "上海、浙江、江苏南部（8.4%）", "description": "吴方言主要分布在江浙沪地区，保留了很多古汉语特点", "population_ratio": "约8.4%", "sort_order": 1, "is_active": True},
        {"id": 3, "code": "yue", "name": "粤方言", "color": "#f5576c", "region": "广东、广西东南部（5%）", "description": "粤方言主要分布在广东、广西、香港、澳门等地", "population_ratio": "约5%", "sort_order": 2, "is_active": True},
        {"id": 4, "code": "min", "name": "闽方言", "color": "#4fd1c5", "region": "福建、台湾、广东潮汕（5-6%）", "description": "闽方言主要分布在福建、台湾和潮汕地区", "population_ratio": "约5-6%", "sort_order": 3, "is_active": True},
        {"id": 5, "code": "kejia", "name": "客家方言", "color": "#ed8936", "region": "粤东、闽西、赣南、台湾（4%）", "description": "客家方言主要分布在华南客家地区", "population_ratio": "约4%", "sort_order": 4, "is_active": True},
        {"id": 6, "code": "xiang", "name": "湘方言", "color": "#9b59b6", "region": "湖南大部（5%）", "description": "湘方言主要分布在湖南省境内", "population_ratio": "约5%", "sort_order": 5, "is_active": True},
        {"id": 7, "code": "gan", "name": "赣方言", "color": "#34495e", "region": "江西大部、湖南东部（2.4%）", "description": "赣方言主要分布在江西省境内", "population_ratio": "约2.4%", "sort_order": 6, "is_active": True},
        {"id": 8, "code": "jin", "name": "晋语", "color": "#e74c3c", "region": "山西、内蒙古西部、陕西北部", "description": "晋语主要分布在山西省及周边地区", "population_ratio": "约1.5%", "sort_order": 7, "is_active": True},
        {"id": 9, "code": "hui", "name": "徽语", "color": "#1abc9c", "region": "安徽南部、浙江西部", "description": "徽语主要分布在古徽州地区", "population_ratio": "约0.5%", "sort_order": 8, "is_active": True},
        {"id": 10, "code": "pinghua", "name": "平话", "color": "#95a5a6", "region": "广西部分地区", "description": "平话主要分布在广西桂南地区", "population_ratio": "约0.2%", "sort_order": 9, "is_active": True},
    ],
    "dialects": [
        {"id": 1, "group_id": 1, "code": "beijing", "name": "北京话", "sub_name": "京片子", "color": "#667eea", "province": "北京", "city": "北京", "features": "儿化音多，声调简单"},
        {"id": 2, "group_id": 1, "code": "northeast", "name": "东北话", "sub_name": "东北官话", "color": "#667eea", "province": "辽宁,吉林,黑龙江", "city": "沈阳,哈尔滨,长春", "features": "语调直爽，翘舌音发达"},
        {"id": 3, "group_id": 1, "code": "sichuan", "name": "四川话", "sub_name": "西南官话", "color": "#667eea", "province": "四川,重庆", "city": "成都,重庆", "features": "语调柔和，词汇独特"},
        {"id": 4, "group_id": 1, "code": "shandong", "name": "山东话", "sub_name": "齐鲁方言", "color": "#667eea", "province": "山东", "city": "济南,青岛,烟台", "features": "声母平翘舌分明，声调丰富"},
        {"id": 5, "group_id": 3, "code": "guangzhou", "name": "广州话", "sub_name": "粤语、广府话", "color": "#f5576c", "province": "广东", "city": "广州,佛山,深圳", "features": "六声九调，保留入声"},
        {"id": 6, "group_id": 3, "code": "hongkong", "name": "香港话", "sub_name": "港式粤语", "color": "#f5576c", "province": "香港", "city": "香港", "features": "融合英语词汇"},
        {"id": 7, "group_id": 4, "code": "xiamen", "name": "厦门话", "sub_name": "闽南话", "color": "#4fd1c5", "province": "福建,台湾", "city": "厦门,泉州,漳州", "features": "声调复杂，保留古汉语"},
        {"id": 8, "group_id": 4, "code": "chaoshan", "name": "潮汕话", "sub_name": "潮州话", "color": "#4fd1c5", "province": "广东", "city": "潮州,汕头,揭阳", "features": "语音独特，词汇丰富"},
        {"id": 9, "group_id": 2, "code": "shanghai", "name": "上海话", "sub_name": "沪语", "color": "#4facfe", "province": "上海", "city": "上海", "features": "声调复杂，保留入声"},
        {"id": 10, "group_id": 2, "code": "suzhou", "name": "苏州话", "sub_name": "苏白", "color": "#4facfe", "province": "江苏", "city": "苏州,无锡", "features": "语调婉转，声母清浊分明"},
    ],
    "poets": [
        {"id": 1, "name": "孟浩然", "alias": "襄阳居士", "dynasty": "唐", "region": "襄州襄阳", "bio": "唐代著名山水田园诗人，与王维齐名", "style": "清淡自然，意境深远", "poem_count": 300},
        {"id": 2, "name": "李白", "alias": "青莲居士", "dynasty": "唐", "region": "四川江油", "bio": "唐代浪漫主义诗人，有诗仙之称", "style": "豪放飘逸，想象丰富", "poem_count": 1000},
        {"id": 3, "name": "杜甫", "alias": "少陵野老", "dynasty": "唐", "region": "河南巩县", "bio": "唐代伟大的现实主义诗人，被尊为诗圣", "style": "沉郁顿挫，反映现实", "poem_count": 1500},
        {"id": 4, "name": "王维", "alias": "摩诘居士", "dynasty": "唐", "region": "蒲州汾阴", "bio": "唐代诗人、画家，有诗佛之称", "style": "诗中有画，画中有诗", "poem_count": 400},
        {"id": 5, "name": "杜牧", "alias": "樊川居士", "dynasty": "唐", "region": "京兆万年", "bio": "唐代诗人，与李商隐齐名", "style": "豪放俊爽，七绝尤佳", "poem_count": 500},
        {"id": 6, "name": "王昌龄", "alias": "少伯", "dynasty": "唐", "region": "京兆万年", "bio": "唐代边塞诗人，有七绝圣手之称", "style": "气势雄浑，意境开阔", "poem_count": 180},
    ],
    "poems": [
        {"id": 1, "title": "春晓", "author_id": 1, "author_name": "孟浩然", "dynasty": "唐", "genre": "五言绝句", "content": "春眠不觉晓，处处闻啼鸟。夜来风雨声，花落知多少。", "background": "此诗写于春日早晨", "appreciation": "这首诗以清新自然的笔触描绘春天", "province": "湖北", "city": "襄阳", "is_featured": True, "view_count": 15000},
        {"id": 2, "title": "静夜思", "author_id": 2, "author_name": "李白", "dynasty": "唐", "genre": "五言绝句", "content": "床前明月光，疑是地上霜。举头望明月，低头思故乡。", "background": "此诗写于李白游历期间", "appreciation": "全诗语言朴素自然却意境深远", "province": "江苏", "city": "扬州", "is_featured": True, "view_count": 25000},
        {"id": 3, "title": "登鹳雀楼", "author_id": 6, "author_name": "王之涣", "dynasty": "唐", "genre": "五言绝句", "content": "白日依山尽，黄河入海流。欲穷千里目，更上一层楼。", "background": "此诗写于鹳雀楼", "appreciation": "意境开阔，富有哲理", "province": "山西", "city": "永济", "is_featured": True, "view_count": 20000},
        {"id": 4, "title": "相思", "author_id": 5, "author_name": "王维", "dynasty": "唐", "genre": "五言绝句", "content": "红豆生南国，春来发几枝。愿君多采撷，此物最相思。", "background": "此诗以红豆寄托相思之情", "appreciation": "语言简练，意境优美", "province": "山西", "city": "蒲州", "is_featured": True, "view_count": 18000},
        {"id": 5, "title": "山行", "author_id": 5, "author_name": "杜牧", "dynasty": "唐", "genre": "七言绝句", "content": "远上寒山石径斜，白云生处有人家。停车坐爱枫林晚，霜叶红于二月花。", "background": "此诗写于深秋山行", "appreciation": "诗中霜叶红于二月花是写秋名句", "province": "安徽", "city": "池州", "is_featured": True, "view_count": 20000},
    ],
    "recitations": [
        # 系统音频 (AI合成) - dialect_code 使用 dialects 表中的 code
        {"id": 1, "poem_id": 1, "poem_title": "春晓", "recitation_type": "ai", "dialect_code": "beijing", "audio_url": "http://localhost:8000/static/recitations/chunxiao_beijing_female.wav", "audio_path": "./uploads/recitations/chunxiao_beijing_female.wav", "voice_name": "标准女声", "voice_info": '{"name":"标准女声","gender":"female"}', "user_id": 1, "like_count": 15, "is_public": True, "is_system_audio": True, "promoted_from_reader": False, "quality_score": 95, "duration": 19, "file_size": 380000},
        {"id": 2, "poem_id": 1, "poem_title": "春晓", "recitation_type": "ai", "dialect_code": "beijing", "audio_url": "http://localhost:8000/static/recitations/chunxiao_beijing_male.wav", "audio_path": "./uploads/recitations/chunxiao_beijing_male.wav", "voice_name": "标准男声", "voice_info": '{"name":"标准男声","gender":"male"}', "user_id": 1, "like_count": 12, "is_public": True, "is_system_audio": True, "promoted_from_reader": False, "quality_score": 92, "duration": 19, "file_size": 380000},
        {"id": 3, "poem_id": 1, "poem_title": "春晓", "recitation_type": "ai", "dialect_code": "guangzhou", "audio_url": "http://localhost:8000/static/recitations/chunxiao_guangzhou_female.wav", "audio_path": "./uploads/recitations/chunxiao_guangzhou_female.wav", "voice_name": "粤语女声", "voice_info": '{"name":"粤语女声","gender":"female"}', "user_id": 1, "like_count": 28, "is_public": True, "is_system_audio": True, "promoted_from_reader": False, "quality_score": 90, "duration": 20, "file_size": 400000},
        {"id": 4, "poem_id": 1, "poem_title": "春晓", "recitation_type": "ai", "dialect_code": "northeast", "audio_url": "http://localhost:8000/static/recitations/chunxiao_northeast_male.wav", "audio_path": "./uploads/recitations/chunxiao_northeast_male.wav", "voice_name": "东北话男声", "voice_info": '{"name":"东北话男声","gender":"male"}', "user_id": 1, "like_count": 22, "is_public": True, "is_system_audio": True, "promoted_from_reader": False, "quality_score": 88, "duration": 18, "file_size": 360000},
        {"id": 5, "poem_id": 1, "poem_title": "春晓", "recitation_type": "ai", "dialect_code": "xiamen", "audio_url": "http://localhost:8000/static/recitations/chunxiao_xiamen_female.wav", "audio_path": "./uploads/recitations/chunxiao_xiamen_female.wav", "voice_name": "闽南语女声", "voice_info": '{"name":"闽南语女声","gender":"female"}', "user_id": 1, "like_count": 35, "is_public": True, "is_system_audio": True, "promoted_from_reader": False, "quality_score": 87, "duration": 21, "file_size": 420000},
        {"id": 6, "poem_id": 1, "poem_title": "春晓", "recitation_type": "ai", "dialect_code": "shanghai", "audio_url": "http://localhost:8000/static/recitations/chunxiao_shanghai_male.wav", "audio_path": "./uploads/recitations/chunxiao_shanghai_male.wav", "voice_name": "上海话男声", "voice_info": '{"name":"上海话男声","gender":"male"}', "user_id": 1, "like_count": 18, "is_public": True, "is_system_audio": True, "promoted_from_reader": False, "quality_score": 85, "duration": 17, "file_size": 340000},
        {"id": 7, "poem_id": 2, "poem_title": "静夜思", "recitation_type": "ai", "dialect_code": "beijing", "audio_url": "http://localhost:8000/static/recitations/jingyesi_beijing_female.wav", "audio_path": "./uploads/recitations/jingyesi_beijing_female.wav", "voice_name": "标准女声", "voice_info": '{"name":"标准女声","gender":"female"}', "user_id": 1, "like_count": 25, "is_public": True, "is_system_audio": True, "promoted_from_reader": False, "quality_score": 94, "duration": 15, "file_size": 300000},
        {"id": 8, "poem_id": 2, "poem_title": "静夜思", "recitation_type": "ai", "dialect_code": "guangzhou", "audio_url": "http://localhost:8000/static/recitations/jingyesi_guangzhou_male.wav", "audio_path": "./uploads/recitations/jingyesi_guangzhou_male.wav", "voice_name": "粤语男声", "voice_info": '{"name":"粤语男声","gender":"male"}', "user_id": 1, "like_count": 32, "is_public": True, "is_system_audio": True, "promoted_from_reader": False, "quality_score": 89, "duration": 16, "file_size": 320000},
        {"id": 9, "poem_id": 2, "poem_title": "静夜思", "recitation_type": "ai", "dialect_code": "sichuan", "audio_url": "http://localhost:8000/static/recitations/jingyesi_sichuan_female.wav", "audio_path": "./uploads/recitations/jingyesi_sichuan_female.wav", "voice_name": "四川话女声", "voice_info": '{"name":"四川话女声","gender":"female"}', "user_id": 1, "like_count": 20, "is_public": True, "is_system_audio": True, "promoted_from_reader": False, "quality_score": 86, "duration": 16, "file_size": 320000},
        {"id": 10, "poem_id": 3, "poem_title": "登鹳雀楼", "recitation_type": "ai", "dialect_code": "beijing", "audio_url": "http://localhost:8000/static/recitations/dengguanque_beijing_male.wav", "audio_path": "./uploads/recitations/dengguanque_beijing_male.wav", "voice_name": "标准男声", "voice_info": '{"name":"标准男声","gender":"male"}', "user_id": 1, "like_count": 19, "is_public": True, "is_system_audio": True, "promoted_from_reader": False, "quality_score": 93, "duration": 14, "file_size": 280000},
        # 读者上传
        {"id": 11, "poem_id": 1, "poem_title": "春晓", "recitation_type": "human", "dialect_code": "sichuan", "audio_url": "http://localhost:8000/static/recitations/chunxiao_user2.wav", "audio_path": "./uploads/recitations/chunxiao_user2.wav", "voice_name": None, "voice_info": None, "user_id": 2, "like_count": 8, "is_public": True, "is_system_audio": False, "description": "用四川话朗诵这首诗", "duration": 20, "file_size": 400000},
        {"id": 12, "poem_id": 1, "poem_title": "春晓", "recitation_type": "human", "dialect_code": "guangzhou", "audio_url": "http://localhost:8000/static/recitations/chunxiao_user3.wav", "audio_path": "./uploads/recitations/chunxiao_user3.wav", "voice_name": None, "voice_info": None, "user_id": 3, "like_count": 5, "is_public": True, "is_system_audio": False, "description": "粤语版本朗诵", "duration": 22, "file_size": 440000},
        {"id": 13, "poem_id": 2, "poem_title": "静夜思", "recitation_type": "human", "dialect_code": "shanghai", "audio_url": "http://localhost:8000/static/recitations/jingyesi_user4.wav", "audio_path": "./uploads/recitations/jingyesi_user4.wav", "voice_name": None, "voice_info": None, "user_id": 4, "like_count": 3, "is_public": True, "is_system_audio": False, "description": "上海话版本", "duration": 18, "file_size": 360000},
        {"id": 14, "poem_id": 2, "poem_title": "静夜思", "recitation_type": "human", "dialect_code": "xiamen", "audio_url": "http://localhost:8000/static/recitations/jingyesi_user5.wav", "audio_path": "./uploads/recitations/jingyesi_user5.wav", "voice_name": None, "voice_info": None, "user_id": 5, "like_count": 7, "is_public": True, "is_system_audio": False, "description": "闽南语朗诵", "duration": 24, "file_size": 480000},
        {"id": 15, "poem_id": 3, "poem_title": "登鹳雀楼", "recitation_type": "human", "dialect_code": "northeast", "audio_url": "http://localhost:8000/static/recitations/dengguanque_user6.wav", "audio_path": "./uploads/recitations/dengguanque_user6.wav", "voice_name": None, "voice_info": None, "user_id": 6, "like_count": 4, "is_public": True, "is_system_audio": False, "description": "东北话版本", "duration": 16, "file_size": 320000},
    ],
}


def create_styles():
    """创建Excel样式"""
    styles = {
        "header_font": Font(bold=True, size=12, color="FFFFFF"),
        "header_fill": PatternFill(start_color="8B0000", end_color="8B0000", fill_type="solid"),
        "title_font": Font(bold=True, size=16, color="8B0000"),
        "section_font": Font(bold=True, size=14, color="333333"),
        "border": Border(
            left=Side(style="thin", color="CCCCCC"),
            right=Side(style="thin", color="CCCCCC"),
            top=Side(style="thin", color="CCCCCC"),
            bottom=Side(style="thin", color="CCCCCC"),
        ),
        "alignment": Alignment(horizontal="center", vertical="center", wrap_text=True),
        "desc_fill": PatternFill(start_color="FFFACD", end_color="FFFACD", fill_type="solid"),
    }
    return styles


def export_database_schema_to_excel():
    """导出数据库表结构到Excel"""
    wb = Workbook()
    styles = create_styles()

    # 删除默认工作表
    wb.remove(wb.active)

    # 1. 创建表结构概览工作表
    ws_overview = wb.create_sheet(title="数据库表概览")
    ws_overview.append(["序号", "表名", "描述", "字段数", "关联表"])
    ws_overview.row_dimensions[1].height = 25
    for col_idx in range(1, 6):
        cell = ws_overview.cell(row=1, column=col_idx)
        cell.font = styles["header_font"]
        cell.fill = styles["header_fill"]
        cell.alignment = styles["alignment"]
        cell.border = styles["border"]

    for idx, (table_name, table_info) in enumerate(DATABASE_TABLES.items(), 1):
        ws_overview.append([
            idx,
            table_name,
            table_info["description"],
            len(table_info["columns"]),
            "",  # 关联表
        ])
        for col_idx in range(1, 6):
            cell = ws_overview.cell(row=idx + 1, column=col_idx)
            cell.border = styles["border"]
            cell.alignment = styles["alignment"]

    # 设置列宽
    ws_overview.column_dimensions["A"].width = 8
    ws_overview.column_dimensions["B"].width = 30
    ws_overview.column_dimensions["C"].width = 40
    ws_overview.column_dimensions["D"].width = 12
    ws_overview.column_dimensions["E"].width = 30

    # 2. 为每个表创建详细结构工作表
    for table_name, table_info in DATABASE_TABLES.items():
        ws = wb.create_sheet(title=table_name[:31])  # Excel工作表名最长31字符

        # 表标题
        ws.merge_cells("A1:E1")
        title_cell = ws.cell(row=1, column=1, value=f"{table_info['description']} ({table_name})")
        title_cell.font = styles["title_font"]
        title_cell.alignment = Alignment(horizontal="left")

        # 表结构说明
        ws.merge_cells("A2:E2")
        desc_cell = ws.cell(row=2, column=1, value=f"字段数: {len(table_info['columns'])}")
        desc_cell.fill = styles["desc_fill"]

        # 字段标题行
        headers = ["字段名", "类型", "可空", "主键", "默认值", "说明"]
        for col_idx, header in enumerate(headers, 1):
            cell = ws.cell(row=4, column=col_idx)
            cell.value = header
            cell.font = styles["header_font"]
            cell.fill = styles["header_fill"]
            cell.alignment = styles["alignment"]
            cell.border = styles["border"]

        # 字段数据
        for row_idx, col_info in enumerate(table_info["columns"], 5):
            ws.cell(row=row_idx, column=1, value=col_info["name"]).border = styles["border"]
            ws.cell(row=row_idx, column=2, value=col_info["type"]).border = styles["border"]
            ws.cell(row=row_idx, column=3, value="是" if col_info["nullable"] else "否").border = styles["border"]
            ws.cell(row=row_idx, column=4, value="是" if col_info["primary_key"] else "否").border = styles["border"]
            ws.cell(row=row_idx, column=5, value=col_info.get("default", "")).border = styles["border"]
            ws.cell(row=row_idx, column=6, value=col_info["comment"]).border = styles["border"]

        # 设置列宽
        ws.column_dimensions["A"].width = 20
        ws.column_dimensions["B"].width = 18
        ws.column_dimensions["C"].width = 8
        ws.column_dimensions["D"].width = 8
        ws.column_dimensions["E"].width = 20
        ws.column_dimensions["F"].width = 40

    # 3. 创建示例数据工作表
    ws_data = wb.create_sheet(title="示例数据")

    # 添加表关系说明
    ws_data.merge_cells("A1:D1")
    ws_data.cell(row=1, column=1, value="数据库表关系说明").font = styles["title_font"]

    ws_data.merge_cells("A2:D2")
    ws_data.cell(row=2, column=1, value="1. users表: 用户信息表，存储用户账号、昵称等信息")
    ws_data.merge_cells("A3:D3")
    ws_data.cell(row=3, column=1, value="2. poets表: 诗人表，存储诗人基本信息，与poems表一对多")
    ws_data.merge_cells("A4:D4")
    ws_data.cell(row=4, column=1, value="3. poems表: 诗词表，存储诗词内容，与poets表多对一")
    ws_data.merge_cells("A5:D5")
    ws_data.cell(row=5, column=1, value="4. dialect_groups表: 方言大类表，存储10大方言分类")
    ws_data.merge_cells("A6:D6")
    ws_data.cell(row=6, column=1, value="5. dialects表: 方言小类表，存储具体方言，与dialect_groups表多对一")
    ws_data.merge_cells("A7:D7")
    ws_data.cell(row=7, column=1, value="6. recitations表: 朗诵音频表，存储用户上传和AI生成的音频，与users表多对一")

    # 为每个有示例数据的表创建子工作表
    for data_key, data_list in SAMPLE_DATA.items():
        if not data_list:
            continue
        sheet_name = f"数据_{data_key[:25]}"
        ws = wb.create_sheet(title=sheet_name)

        # 标题
        ws.merge_cells("A1:F1")
        ws.cell(row=1, column=1, value=f"{data_key} 示例数据 ({len(data_list)}条)").font = styles["title_font"]

        if not data_list:
            continue

        # 表头
        headers = list(data_list[0].keys())
        for col_idx, header in enumerate(headers, 1):
            cell = ws.cell(row=3, column=col_idx)
            cell.value = header
            cell.font = styles["header_font"]
            cell.fill = styles["header_fill"]
            cell.alignment = styles["alignment"]
            cell.border = styles["border"]

        # 数据
        for row_idx, record in enumerate(data_list, 4):
            for col_idx, (key, value) in enumerate(record.items(), 1):
                cell = ws.cell(row=row_idx, column=col_idx, value=value)
                cell.border = styles["border"]

        # 设置列宽
        for col_idx in range(1, len(headers) + 1):
            ws.column_dimensions[get_column_letter(col_idx)].width = 15

    # 保存文件
    output_path = os.path.join(os.path.dirname(__file__), "..", "database_schema_export.xlsx")
    wb.save(output_path)
    print(f"Excel文件已生成: {output_path}")
    return output_path


if __name__ == "__main__":
    export_database_schema_to_excel()
