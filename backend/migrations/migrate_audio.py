#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""音频资源数据库迁移脚本"""

from sqlalchemy import create_engine, text

DATABASE_URL = "mysql+pymysql://root:@localhost:3306/shicitangshi"

def run_migration():
    engine = create_engine(DATABASE_URL, echo=False)
    with engine.connect() as conn:
        # 添加缺失的列到poem_recitations表
        columns_to_add = [
            ("poem_title", "VARCHAR(200) DEFAULT ''"),
            ("is_official", "TINYINT(1) DEFAULT 0"),
            ("voice_name", "VARCHAR(50) DEFAULT NULL"),
            ("voice_info", "JSON DEFAULT NULL"),
            ("recitation_type", "ENUM('human', 'ai') DEFAULT 'human'"),
            ("description", "VARCHAR(500) DEFAULT NULL"),
            ("duration", "INT DEFAULT NULL"),
            ("is_public", "TINYINT(1) DEFAULT 1"),
        ]

        for col, definition in columns_to_add:
            try:
                conn.execute(text(f"ALTER TABLE poem_recitations ADD COLUMN {col} {definition}"))
                print(f"✓ Added column: {col}")
            except Exception as e:
                print(f"  {col}: {e}")

        # 更新poem_title
        try:
            conn.execute(text("""
                UPDATE poem_recitations pr
                LEFT JOIN poems p ON pr.poem_id = p.id
                SET pr.poem_title = COALESCE(p.title, pr.poem_title)
                WHERE pr.poem_title = '' OR pr.poem_title IS NULL
            """))
            conn.commit()
            print("✓ Updated poem_title")
        except Exception as e:
            print(f"  Update poem_title: {e}")

        # 删除poems表的冗余audio_url字段
        try:
            conn.execute(text("ALTER TABLE poems DROP COLUMN IF EXISTS audio_url"))
            print("✓ Dropped audio_url from poems table")
            conn.commit()
        except Exception as e:
            print(f"  Drop audio_url: {e}")

        # 显示更新后的表结构
        result = conn.execute(text("DESCRIBE poem_recitations"))
        print("\n更新后的poem_recitations表结构:")
        print("-" * 80)
        for row in result:
            print(f"  {row[0]:20} {row[1]:30} {'NULL' if row[2] == 'YES' else 'NOT NULL'}")
        print("-" * 80)

        # 统计
        total = conn.execute(text("SELECT COUNT(*) FROM poem_recitations")).fetchone()[0]
        with_audio = conn.execute(text("SELECT COUNT(DISTINCT poem_id) FROM poem_recitations")).fetchone()[0]
        print(f"\n朗诵音频总数: {total}")
        print(f"有音频的诗作数: {with_audio}")

if __name__ == "__main__":
    run_migration()
