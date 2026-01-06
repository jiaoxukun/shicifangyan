#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
数据库迁移: 为朗诵音频表添加系统音频相关字段
"""

import pymysql

def migrate():
    """执行迁移"""
    conn = pymysql.connect(
        host='localhost',
        port=3306,
        user='root',
        password='',
        database='shicitangshi',
        charset='utf8mb4'
    )

    try:
        with conn.cursor() as cursor:
            # 检查字段是否已存在
            cursor.execute("SHOW COLUMNS FROM recitations LIKE 'is_system_audio'")
            if cursor.fetchone():
                print("字段 is_system_audio 已存在，跳过添加")
            else:
                # 为 recitations 表添加新字段
                cursor.execute("""
                ALTER TABLE recitations
                ADD COLUMN is_system_audio BOOLEAN DEFAULT FALSE COMMENT '是否系统音频(升级后为True)' AFTER is_public
                """)
                print("添加字段 is_system_audio 成功")

            cursor.execute("SHOW COLUMNS FROM recitations LIKE 'promoted_from_reader'")
            if cursor.fetchone():
                print("字段 promoted_from_reader 已存在，跳过添加")
            else:
                cursor.execute("""
                ALTER TABLE recitations
                ADD COLUMN promoted_from_reader BOOLEAN DEFAULT FALSE COMMENT '是否由读者音频升级' AFTER is_system_audio
                """)
                print("添加字段 promoted_from_reader 成功")

            cursor.execute("SHOW COLUMNS FROM recitations LIKE 'quality_score'")
            if cursor.fetchone():
                print("字段 quality_score 已存在，跳过添加")
            else:
                cursor.execute("""
                ALTER TABLE recitations
                ADD COLUMN quality_score INT DEFAULT 0 COMMENT '质量评分(用于优秀作品筛选,0-100)' AFTER promoted_from_reader
                """)
                print("添加字段 quality_score 成功")

            cursor.execute("SHOW COLUMNS FROM recitations LIKE 'approved_by'")
            if cursor.fetchone():
                print("字段 approved_by 已存在，跳过添加")
            else:
                cursor.execute("""
                ALTER TABLE recitations
                ADD COLUMN approved_by INT DEFAULT NULL COMMENT '审核人ID' AFTER quality_score
                """)
                print("添加字段 approved_by 成功")

            cursor.execute("SHOW COLUMNS FROM recitations LIKE 'approved_at'")
            if cursor.fetchone():
                print("字段 approved_at 已存在，跳过添加")
            else:
                cursor.execute("""
                ALTER TABLE recitations
                ADD COLUMN approved_at DATETIME DEFAULT NULL COMMENT '审核时间' AFTER approved_by
                """)
                print("添加字段 approved_at 成功")

            conn.commit()
            print("\n迁移成功!")

            # 验证字段
            cursor.execute("DESCRIBE recitations")
            columns = cursor.fetchall()
            print("\n当前表结构中的相关字段:")
            for col in columns:
                if col[0] in ['is_system_audio', 'promoted_from_reader', 'quality_score', 'approved_by', 'approved_at']:
                    print(f"  {col[0]}: {col[1]}")

    except Exception as e:
        conn.rollback()
        print(f"迁移失败: {e}")
        raise
    finally:
        conn.close()

if __name__ == "__main__":
    migrate()
