#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
更新 recitations 表的 dialect_code，使其与 dialects 表的 code 保持一致
"""

import sys
import os
sys.path.insert(0, os.path.dirname(__file__))

def update_dialect_codes():
    """更新 recitations 表的 dialect_code"""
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
            # 1. 获取 dialects 表中的所有 code
            cursor.execute("SELECT code, name FROM dialects")
            dialects = {row[0]: row[1] for row in cursor.fetchall()}
            print(f"dialects 表中的 code ({len(dialects)} 个):")
            for code, name in sorted(dialects.items()):
                print(f"  {code}: {name}")
            print()

            # 2. 获取 recitations 表中当前的 dialect_code
            cursor.execute("SELECT DISTINCT dialect_code FROM recitations WHERE dialect_code IS NOT NULL")
            current_codes = [row[0] for row in cursor.fetchall()]
            print(f"recitations 表中当前的 dialect_code ({len(current_codes)} 个):")
            for code in current_codes:
                print(f"  {code}")
            print()

            # 3. 创建映射：将旧的 code 映射到新的 code
            # 基于 dialects 表中的 code 创建映射
            code_mapping = {}

            # 官话方言映射
            mandarin_codes = ['beijing', 'northeast', 'shandong', 'henan', 'sichuan',
                            'yunnan', 'guizhou', 'hubei', 'huabei']
            for code in mandarin_codes:
                if code in dialects:
                    code_mapping['mandarin'] = code  # 默认映射到北京话
                    break

            # 粤语方言映射
            cantonese_codes = ['guangzhou', 'hongkong', 'macau', 'taishan', 'nanning']
            for code in cantonese_codes:
                if code in dialects:
                    code_mapping['cantonese'] = code
                    break

            # 闽南语映射
            minnan_codes = ['xiamen', 'taiwan', 'chaoshan', 'putian']
            for code in minnan_codes:
                if code in dialects:
                    code_mapping['minnan'] = code
                    break

            # 四川话映射
            if 'sichuan' in dialects:
                code_mapping['sichuan'] = 'sichuan'

            # 上海话映射
            if 'shanghai' in dialects:
                code_mapping['shanghai'] = 'shanghai'

            # 东北话映射
            if 'northeast' in dialects:
                code_mapping['dongbei'] = 'northeast'

            # 陕西话映射 - 需要查找山西相关的
            shanxi_codes = []  # dialects 表中可能没有陕西话，用山西话代替
            for code in dialects:
                if 'shanxi' in code.lower() or 'shan' in code.lower():
                    shanxi_codes.append(code)

            # 打印映射结果
            print("建议的 dialect_code 映射:")
            for old_code, new_code in sorted(code_mapping.items()):
                if old_code in current_codes:
                    print(f"  {old_code} -> {new_code} ({dialects.get(new_code, 'N/A')})")
            print()

            # 4. 执行更新（模拟模式，先打印 SQL）
            print("更新 SQL (需要时可执行):")
            for old_code, new_code in code_mapping.items():
                if old_code in current_codes:
                    sql = f"UPDATE recitations SET dialect_code = '{new_code}' WHERE dialect_code = '{old_code}'"
                    print(f"  {sql}")

            # 5. 实际执行更新
            print("\n执行更新:")
            for old_code, new_code in code_mapping.items():
                if old_code in current_codes:
                    sql = f"UPDATE recitations SET dialect_code = '{new_code}' WHERE dialect_code = '{old_code}'"
                    cursor.execute(sql)
                    affected = cursor.rowcount
                    print(f"  更新 {old_code} -> {new_code}: {affected} 条记录")

            conn.commit()

            # 6. 验证更新
            print("\n更新后 recitations 表中的 dialect_code:")
            cursor.execute("SELECT DISTINCT dialect_code, COUNT(*) FROM recitations WHERE dialect_code IS NOT NULL GROUP BY dialect_code")
            for row in cursor.fetchall():
                dialect_name = dialects.get(row[0], '未知')
                print(f"  {row[0]} ({dialect_name}): {row[1]} 条")

    except Exception as e:
        conn.rollback()
        print(f"更新失败: {e}")
        raise
    finally:
        conn.close()

if __name__ == "__main__":
    update_dialect_codes()
