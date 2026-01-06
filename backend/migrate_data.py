#!/usr/bin/env python3
# -*- coding: utf-8 -*-
诗词方言 - 数据迁移脚本
将静态数据从 poem.py 迁移到 MySQL 数据库
"""

import sys
import json
sys.path.insert(0, '.')

from poem import POEMS_DATA, POETS_DATA
import pymysql

# 数据库配置
DB_CONFIG = {
    'host': 'localhost',
    'port': 3306,
    'user': 'root',
    'password': '',
    'database': 'shicitangshi',
    'charset': 'utf8mb4'
}

def migrate_poets():
    """迁移诗人数据"""
    print("开始迁移诗人数据...")

    conn = pymysql.connect(**DB_CONFIG)
    cursor = conn.cursor()

    # 先删除 poems（因为有外键约束）
    cursor.execute("DELETE FROM poems WHERE id > 0")
    print(f"  已清空现有诗词数据")

    # 再删除诗人数据
    cursor.execute("DELETE FROM poets WHERE id > 0")
    print(f"  已清空现有诗人数据")

    poet_name_to_id = {}

    # 先插入 POETS_DATA 中的诗人
    for poet in POETS_DATA:
        try:
            cursor.execute("""
                INSERT INTO poets (name, alias, dynasty, region, bio, style, poem_count, created_at, updated_at)
                VALUES (%s, %s, %s, %s, %s, %s, %s, NOW(), NOW())
            """, (
                poet.get('name', ''),
                poet.get('alias'),
                poet.get('dynasty', ''),
                poet.get('region'),
                poet.get('bio'),
                poet.get('style'),
                poet.get('poem_count', 0)
            ))
            poet_name_to_id[poet['name']] = cursor.lastrowid
        except Exception as e:
            print(f"  插入诗人失败 {poet.get('name')}: {e}")

    # 自动创建 POEMS_DATA 中有但 POETS_DATA 中没有的诗人
    poet_names_in_data = set(p['name'] for p in POETS_DATA)
    poem_authors = set(p['author'] for p in POEMS_DATA)
    missing_authors = poem_authors - poet_names_in_data

    print(f"  发现 {len(missing_authors)} 位新诗人，自动创建...")

    for author_name in missing_authors:
        # 尝试从诗词中推断朝代
        author_poems = [p for p in POEMS_DATA if p.get('author') == author_name]
        if author_poems:
            dynasty = author_poems[0].get('dynasty', '未知')
        else:
            dynasty = '未知'

        try:
            cursor.execute("""
                INSERT INTO poets (name, alias, dynasty, region, bio, style, poem_count, created_at, updated_at)
                VALUES (%s, %s, %s, %s, %s, %s, %s, NOW(), NOW())
            """, (
                author_name,
                None,
                dynasty,
                None,
                None,
                None,
                0
            ))
            poet_name_to_id[author_name] = cursor.lastrowid
        except Exception as e:
            print(f"  创建诗人失败 {author_name}: {e}")

    conn.commit()
    print(f"  共插入 {len(poet_name_to_id)} 位诗人")
    cursor.close()
    conn.close()

    return poet_name_to_id

def migrate_poems(poet_name_to_id):
    """迁移诗词数据"""
    print("开始迁移诗词数据...")

    conn = pymysql.connect(**DB_CONFIG)
    cursor = conn.cursor()

    poem_count = 0
    skipped_count = 0

    for poem in POEMS_DATA:
        try:
            author_name = poem.get('author', '')
            author_id = poet_name_to_id.get(author_name, 1)  # 默认使用 ID=1

            # 转换 tags 为 JSON
            tags = poem.get('tags', [])
            if isinstance(tags, list):
                tags_json = json.dumps(tags, ensure_ascii=False)
            else:
                tags_json = None

            cursor.execute("""
                INSERT INTO poems (title, author_id, author_name, dynasty, genre, content,
                                  background, appreciation, tags, audio_url, view_count,
                                  is_featured, created_at, updated_at)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, NOW(), NOW())
            """, (
                poem.get('title', ''),
                author_id,
                author_name,
                poem.get('dynasty', ''),
                poem.get('genre', ''),
                poem.get('content', ''),
                poem.get('background'),
                poem.get('appreciation'),
                tags_json,
                poem.get('audio_url'),
                poem.get('view_count', 0),
                1 if poem.get('is_featured') else 0
            ))
            poem_count += 1

        except Exception as e:
            skipped_count += 1
            print(f"  插入诗词失败 {poem.get('title')}: {e}")

    conn.commit()
    print(f"  已插入 {poem_count} 首诗词，跳过 {skipped_count} 首")
    cursor.close()
    conn.close()

    return poem_count

def update_poem_counts(poet_name_to_id):
    """更新诗人的诗词数量"""
    print("更新诗人诗词数量...")

    conn = pymysql.connect(**DB_CONFIG)
    cursor = conn.cursor()

    for poet_name, poet_id in poet_name_to_id.items():
        try:
            cursor.execute("""
                UPDATE poets SET poem_count = (
                    SELECT COUNT(*) FROM poems WHERE author_name = %s
                ) WHERE name = %s
            """, (poet_name, poet_name))
        except Exception as e:
            print(f"  更新失败 {poet_name}: {e}")

    conn.commit()
    cursor.close()
    conn.close()
    print("  诗词数量更新完成")

def verify_data():
    """验证迁移后的数据"""
    print("\n验证迁移结果...")

    conn = pymysql.connect(**DB_CONFIG)
    cursor = conn.cursor()

    # 统计诗人
    cursor.execute("SELECT COUNT(*) FROM poets")
    poet_count = cursor.fetchone()[0]

    # 统计诗词
    cursor.execute("SELECT COUNT(*) FROM poems")
    poem_count = cursor.fetchone()[0]

    # 显示诗人统计
    cursor.execute("SELECT name, dynasty, poem_count FROM poets ORDER BY poem_count DESC LIMIT 10")
    top_poets = cursor.fetchall()

    print(f"\n数据统计:")
    print(f"  诗人总数: {poet_count}")
    print(f"  诗词总数: {poem_count}")
    print(f"  静态诗人数据: {len(POETS_DATA)}")
    print(f"  静态诗词数据: {len(POEMS_DATA)}")

    print(f"\n诗人诗词数量 TOP 10:")
    for name, dynasty, count in top_poets:
        print(f"  {name} ({dynasty}): {count}首")

    cursor.close()
    conn.close()

def main():
    print("=" * 60)
    print("诗词方言 - 数据迁移脚本")
    print("=" * 60)
    print(f"\n静态数据源:")
    print(f"  诗人数量: {len(POETS_DATA)}")
    print(f"  诗词数量: {len(POEMS_DATA)}")

    # 执行迁移
    poet_name_to_id = migrate_poets()
    migrate_poems(poet_name_to_id)
    update_poem_counts(poet_name_to_id)

    # 验证结果
    verify_data()

    print("\n" + "=" * 60)
    print("迁移完成!")
    print("=" * 60)

if __name__ == '__main__':
    main()
