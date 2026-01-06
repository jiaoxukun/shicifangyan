#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
添加测试读者朗诵数据 - 使用SQL直接操作
"""

import sys
import os
sys.path.insert(0, os.path.dirname(__file__))

from main import engine
from datetime import datetime, timedelta
import random

def add_test_reader_recordings():
    """添加测试读者朗诵数据"""
    import pymysql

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
            # 获取已有的诗歌ID (选择有朗诵数据的诗歌)
            cursor.execute("SELECT id FROM poems LIMIT 5")
            poems = cursor.fetchall()
            poem_ids = [p[0] for p in poems]

            if not poem_ids:
                print("没有诗歌数据，请先初始化数据")
                return

            print(f"诗歌ID列表: {poem_ids}")

            # 先删除现有的朗诵数据（为测试数据腾出空间）
            cursor.execute(f"DELETE FROM poem_recitations WHERE poem_id IN ({','.join(map(str, poem_ids[:3]))})")
            deleted_count = cursor.rowcount
            print(f"已删除 {deleted_count} 条现有朗诵数据")

            # 测试读者朗诵数据
            now = datetime.now()

            test_recordings = [
                # 四川话读者朗诵 (is_official=0 表示用户上传)
                (poem_ids[0], "静夜思", "sichuan", "四川话", "test_sichuan.wav", "audio/wav", 1024000,
                 "http://localhost:8000/static/recitations/test_sichuan.wav", "./uploads/recitations/test_sichuan.wav", "human", None, None,
                 45, 1, "成都李白", "用四川话朗诵这首诗", 5, False, now - timedelta(days=5)),

                # 粤语读者朗诵
                (poem_ids[0], "静夜思", "cantonese", "粤语", "test_cantonese.wav", "audio/wav", 1152000,
                 "http://localhost:8000/static/recitations/test_cantonese.wav", "./uploads/recitations/test_cantonese.wav", "human", None, None,
                 52, 2, "广州阿婆", "粤语版本朗诵", 3, False, now - timedelta(days=3)),

                # 普通话官方音频 (is_official=1 表示系统官方音频)
                (poem_ids[0], "静夜思", "mandarin", "普通话", "test_mandarin.wav", "audio/wav", 980000,
                 "http://localhost:8000/static/recitations/test_mandarin.wav", "./uploads/recitations/test_mandarin.wav", "ai", "标准女声", '{"name":"标准女声","gender":"female"}',
                 38, 1, None, "AI合成普通话朗诵", 10, True, now - timedelta(days=10)),

                # 闽南语读者朗诵
                (poem_ids[1] if len(poem_ids) > 1 else poem_ids[0], "春晓", "minnan", "闽南语", "test_minnan.wav", "audio/wav", 1280000,
                 "http://localhost:8000/static/recitations/test_minnan.wav", "./uploads/recitations/test_minnan.wav", "human", None, None,
                 55, 3, "厦门阿兄", "闽南语朗诵", 7, False, now - timedelta(days=7)),

                # 上海话读者朗诵
                (poem_ids[1] if len(poem_ids) > 1 else poem_ids[0], "春晓", "shanghai", "上海话", "test_shanghai.wav", "audio/wav", 1090000,
                 "http://localhost:8000/static/recitations/test_shanghai.wav", "./uploads/recitations/test_shanghai.wav", "human", None, None,
                 48, 4, "上海小囡", "上海话版本", 2, False, now - timedelta(days=2)),
            ]

            sql = """
            INSERT INTO poem_recitations
            (poem_id, poem_title, dialect, dialect_name, file_name, file_type, file_size, audio_url, file_path,
             recitation_type, voice_name, voice_info, duration, user_id, username, description,
             like_count, is_official, created_at)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
            """

            for data in test_recordings:
                cursor.execute(sql, data)

            conn.commit()
            print(f"成功添加 {len(test_recordings)} 条测试读者朗诵数据")

            # 验证数据
            cursor.execute("SELECT id, dialect, username, is_official FROM poem_recitations")
            rows = cursor.fetchall()
            print(f"数据库中的朗诵数据:")
            for row in rows:
                print(f"  ID={row[0]}, dialect={row[1]}, username={row[2]}, is_official={row[3]}")

    except Exception as e:
        conn.rollback()
        print(f"添加测试数据失败: {e}")
        raise
    finally:
        conn.close()

if __name__ == "__main__":
    add_test_reader_recordings()
