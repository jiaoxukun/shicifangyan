"""添加写作地点字段迁移脚本"""

import pymysql

def migrate():
    """执行迁移"""
    connection = pymysql.connect(
        host='localhost',
        user='root',
        password='',
        database='shicitangshi',
        charset='utf8mb4'
    )

    try:
        with connection.cursor() as cursor:
            # 添加写作地点字段 (MySQL不支持IF NOT EXISTS，用TRY...EXCEPT处理)
            try:
                sql = """
                ALTER TABLE poems
                ADD COLUMN writing_province VARCHAR(50) DEFAULT NULL COMMENT '写作省份' AFTER keywords,
                ADD COLUMN writing_city VARCHAR(50) DEFAULT NULL COMMENT '写作城市' AFTER writing_province,
                ADD COLUMN writing_specific VARCHAR(200) DEFAULT NULL COMMENT '写作具体地点' AFTER writing_city
                """
                cursor.execute(sql)
                print("新增字段成功")
            except Exception as e:
                print(f"字段可能已存在: {e}")

            # 更新示例数据
            updates = [
                (1, '江苏', '扬州', '扬州旅舍'),
                (2, '湖北', '襄阳', None),
                (3, '山西', '永济', '鹳雀楼'),
                (4, '广东', '广州', None),
                (5, '河南', '新郑', None),
            ]
            for poem_id, province, city, specific in updates:
                cursor.execute("""
                    UPDATE poems SET writing_province = %s, writing_city = %s, writing_specific = %s WHERE id = %s
                """, (province, city, specific, poem_id))

            connection.commit()
            print("迁移成功完成！")
    finally:
        connection.close()

if __name__ == '__main__':
    migrate()
