#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""诗词写作地点数据库迁移脚本"""

from sqlalchemy import create_engine, text

DATABASE_URL = "mysql+pymysql://root:@localhost:3306/shicitangshi"

def run_migration():
    engine = create_engine(DATABASE_URL, echo=False)
    with engine.connect() as conn:
        # 添加写作地点字段到poems表
        columns_to_add = [
            ("province", "VARCHAR(50) DEFAULT NULL COMMENT '省份'"),
            ("city", "VARCHAR(50) DEFAULT NULL COMMENT '城市'"),
            ("location_detail", "VARCHAR(200) DEFAULT NULL COMMENT '具体地点'"),
        ]

        for col, definition in columns_to_add:
            try:
                conn.execute(text(f"ALTER TABLE poems ADD COLUMN {col} {definition}"))
                print(f"✓ Added column: {col}")
            except Exception as e:
                print(f"  {col}: {e}")

        # 添加索引
        try:
            conn.execute(text("ALTER TABLE poems ADD INDEX idx_province_city (province, city)"))
            print("✓ Added index: idx_province_city")
        except Exception as e:
            print(f"  Index idx_province_city: {e}")

        # 显示更新后的表结构（相关字段）
        result = conn.execute(text("DESCRIBE poems"))
        print("\n更新后的poems表相关字段:")
        print("-" * 80)
        location_cols = ['province', 'city', 'location_detail']
        for row in result:
            if row[0] in location_cols:
                print(f"  {row[0]:20} {row[1]:30} {'NULL' if row[2] == 'YES' else 'NOT NULL'}")
        print("-" * 80)

        # 统计有写作地点的诗作
        try:
            total = conn.execute(text("SELECT COUNT(*) FROM poems")).fetchone()[0]
            with_location = conn.execute(text("SELECT COUNT(*) FROM poems WHERE province IS NOT NULL OR city IS NOT NULL")).fetchone()[0]
            print(f"\n诗作总数: {total}")
            print(f"有写作地点的诗作: {with_location}")
        except Exception as e:
            print(f"  Statistics error: {e}")

if __name__ == "__main__":
    run_migration()
