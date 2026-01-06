-- 写作地点迁移SQL (手动执行)
-- 数据库: shicitangshi

-- 1. 添加写作地点字段
ALTER TABLE poems
ADD COLUMN writing_province VARCHAR(50) DEFAULT NULL COMMENT '写作省份' AFTER keywords,
ADD COLUMN writing_city VARCHAR(50) DEFAULT NULL COMMENT '写作城市' AFTER writing_province,
ADD COLUMN writing_specific VARCHAR(200) DEFAULT NULL COMMENT '写作具体地点' AFTER writing_city;

-- 2. 更新示例数据
UPDATE poems SET writing_province = '江苏', writing_city = '扬州', writing_specific = '扬州旅舍' WHERE id = 1;
UPDATE poems SET writing_province = '湖北', writing_city = '襄阳' WHERE id = 2;
UPDATE poems SET writing_province = '山西', writing_city = '永济', writing_specific = '鹳雀楼' WHERE id = 3;
UPDATE poems SET writing_province = '广东', writing_city = '广州' WHERE id = 4;
UPDATE poems SET writing_province = '河南', writing_city = '新郑' WHERE id = 5;

-- 3. 验证数据
SELECT id, title, writing_province, writing_city, writing_specific FROM poems;
