#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
同步音频到方言唐诗系统

功能:
- 从主数据库复制音频文件到方言唐诗系统
- 在方言唐诗数据库中创建记录
- 生成可访问的音频URL
"""

import os
import shutil
import pymysql
from pathlib import Path

# 源数据库配置 (shicitangshi)
SOURCE_DB_CONFIG = {
    "host": "localhost",
    "port": 3306,
    "user": "root",
    "password": "",
    "database": "shicitangshi",
}

# 目标数据库配置 (方言唐诗)
TARGET_DB_CONFIG = {
    "host": "localhost",
    "port": 3306,
    "user": "root",
    "password": "",
    "database": "shicitangshi",  # 使用同一个数据库，不同表
}

# 音频输出目录
AUDIO_SOURCE_DIR = "/Users/jiaoxukun/Documents/claude_project/poem_audio_output"
TARGET_AUDIO_DIR = "/Users/jiaoxukun/Documents/claude_project/方言唐诗/backend/static/recitations"


def get_source_connection():
    return pymysql.connect(**SOURCE_DB_CONFIG)


def get_target_connection():
    return pymysql.connect(**TARGET_DB_CONFIG)


def create_audio_table():
    """创建音频表"""
    conn = get_target_connection()
    cursor = conn.cursor()
    try:
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS poem_recitations (
                id INT AUTO_INCREMENT PRIMARY KEY,
                poem_id INT NOT NULL,
                dialect VARCHAR(50) NOT NULL,
                dialect_name VARCHAR(50) NOT NULL,
                file_name VARCHAR(200) NOT NULL,
                file_path VARCHAR(500) NOT NULL,
                file_type VARCHAR(10) NOT NULL,
                file_size INT NOT NULL,
                audio_url VARCHAR(500),
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                INDEX idx_poem_id (poem_id),
                INDEX idx_dialect (dialect),
                UNIQUE KEY uk_poem_dialect (poem_id, dialect)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
        """)
        conn.commit()
        print("✓ 音频表 poem_recitations 创建成功")
    finally:
        cursor.close()
        conn.close()


def sync_audios():
    """同步音频文件"""
    # 确保目标目录存在
    os.makedirs(TARGET_AUDIO_DIR, exist_ok=True)

    conn = get_source_connection()
    cursor = conn.cursor()
    try:
        # 获取源音频
        cursor.execute("""
            SELECT pa.*, p.title
            FROM poem_audios pa
            JOIN poems p ON pa.poem_id = p.id
        """)
        rows = cursor.fetchall()
        # 转换为字典列表
        columns = ['id', 'poem_id', 'title', 'dialect', 'dialect_name',
                   'file_type', 'file_size', 'audio_data', 'created_at', 'poem_title']
        source_audios = [dict(zip(columns, row)) for row in rows]
        print(f"源音频: {len(source_audios)} 条\n")
    finally:
        cursor.close()
        conn.close()

    # 同步到目标
    target_conn = get_target_connection()
    cursor = target_conn.cursor()
    try:
        synced = 0
        skipped = 0

        for audio in source_audios:
            # 生成文件名
            safe_title = "".join(c for c in audio['poem_title'] if c.isalnum() or c in (" ", "-", "_")).strip()
            filename = f"{safe_title}_{audio['dialect_name']}.{audio['file_type']}"
            target_path = os.path.join(TARGET_AUDIO_DIR, filename)

            # 复制文件
            source_file = os.path.join(AUDIO_SOURCE_DIR, filename)
            if os.path.exists(source_file):
                shutil.copy2(source_file, target_path)
                file_size = os.path.getsize(target_path)

                # 生成URL
                audio_url = f"http://localhost:8000/static/recitations/{filename}"

                # 检查是否已存在
                cursor.execute("""
                    SELECT id FROM poem_recitations
                    WHERE poem_id = %s AND dialect = %s
                """, (audio['poem_id'], audio['dialect']))
                existing = cursor.fetchone()

                if existing:
                    # 更新
                    cursor.execute("""
                        UPDATE poem_recitations
                        SET file_name = %s, file_path = %s,
                            file_type = %s, file_size = %s, audio_url = %s
                        WHERE id = %s
                    """, (filename, target_path, audio['file_type'],
                          file_size, audio_url, existing[0]))
                    print(f"  更新: {audio['poem_title']} - {audio['dialect_name']}")
                else:
                    # 插入
                    cursor.execute("""
                        INSERT INTO poem_recitations
                        (poem_id, dialect, dialect_name, file_name,
                         file_path, file_type, file_size, audio_url)
                        VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
                    """, (audio['poem_id'], audio['dialect'], audio['dialect_name'],
                          filename, target_path, audio['file_type'],
                          file_size, audio_url))
                    print(f"  新增: {audio['poem_title']} - {audio['dialect_name']}")

                synced += 1
            else:
                print(f"  跳过: {filename} (源文件不存在)")
                skipped += 1

        target_conn.commit()
        print(f"\n完成! 同步: {synced}, 跳过: {skipped}")

    finally:
        cursor.close()
        target_conn.close()


def list_audios():
    """列出已同步的音频"""
    conn = get_target_connection()
    cursor = conn.cursor()
    try:
        cursor.execute("""
            SELECT pr.*, p.title
            FROM poem_recitations pr
            JOIN poems p ON pr.poem_id = p.id
            ORDER BY p.id, pr.dialect
        """)
        results = cursor.fetchall()

        print("\n已同步的音频:")
        print("-" * 100)
        for row in results:
            print(f"{row[9]} | {row[3]} | {row[5]} | {row[6]} bytes")

        print(f"\n总计: {len(results)} 条记录")
        return results
    finally:
        cursor.close()
        conn.close()


if __name__ == "__main__":
    import sys

    if len(sys.argv) > 1 and sys.argv[1] == "--list":
        list_audios()
    else:
        create_audio_table()
        sync_audios()
        print()
        list_audios()
