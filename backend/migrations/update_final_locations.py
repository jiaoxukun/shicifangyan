"""更新剩余诗词的写作地点"""

FINAL_LOCATIONS = {
    '乐游原': {'province': '陕西', 'city': '长安', 'detail': '乐游原'},
    '柳州榕叶落尽偶题': {'province': '广西', 'city': '柳州', 'detail': '柳州'},
    '秦中感秋寄远上人': {'province': '陕西', 'city': '长安', 'detail': '长安'},
    '和晋陵陆丞早春游望': {'province': '江苏', 'city': '常州', 'detail': '晋陵'},
    '宣州谢朓楼饯别校书叔云': {'province': '安徽', 'city': '宣城', 'detail': '谢朓楼'},
    '山中问答': {'province': '安徽', 'city': '宣城', 'detail': '山中'},
    '与史郎中钦听黄鹤楼上吹笛': {'province': '湖北', 'city': '武汉', 'detail': '黄鹤楼'},
    '春夜洛城闻笛': {'province': '河南', 'city': '洛阳', 'detail': '洛阳'},
    '客中行': {'province': '山东', 'city': '济宁', 'detail': '客中'},
    '塞下曲': {'province': '甘肃', 'city': '河西', 'detail': '边塞'},
    '子夜吴歌': {'province': '江苏', 'city': '南京', 'detail': '江南'},
    '阁夜': {'province': '四川', 'city': '成都', 'detail': '成都'},
    '梦李白': {'province': '四川', 'city': '成都', 'detail': '成都'},
    '走马川行奉送封大夫出塞': {'province': '新疆', 'city': '轮台', 'detail': '走马川'},
    '已亥杂诗': {'province': '浙江', 'city': '杭州', 'detail': '杭州'},
    '送孟浩然之广陵': {'province': '湖北', 'city': '武汉', 'detail': '黄鹤楼'},
    '天仙子': {'province': '陕西', 'city': '长安', 'detail': '长安'},
    '花非花': {'province': '河南', 'city': '洛阳', 'detail': '洛阳'},
    '鹊踏枝': {'province': '湖北', 'city': '荆州', 'detail': '荆州'},
    '摊破浣溪沙': {'province': '山东', 'city': '济南', 'detail': '济南'},
    '应天长': {'province': '江苏', 'city': '苏州', 'detail': '苏州'},
    '渔父': {'province': '浙江', 'city': '湖州', 'detail': '苕溪'},
    '春宫曲': {'province': '陕西', 'city': '长安', 'detail': '长安'},
    '子夜四时歌·春歌': {'province': '江苏', 'city': '南京', 'detail': '江南'},
    '子夜四时歌·夏歌': {'province': '江苏', 'city': '南京', 'detail': '江南'},
    '子夜四时歌·秋歌': {'province': '江苏', 'city': '南京', 'detail': '江南'},
    '子夜四时歌·冬歌': {'province': '江苏', 'city': '南京', 'detail': '江南'},
    '轻肥': {'province': '河南', 'city': '洛阳', 'detail': '洛阳'},
}

def update_locations():
    """更新数据库中的写作地点"""
    import pymysql

    connection = pymysql.connect(
        host='localhost',
        user='root',
        password='',
        database='shicitangshi',
        charset='utf8mb4'
    )

    try:
        with connection.cursor() as cursor:
            updated_count = 0

            for title, location in FINAL_LOCATIONS.items():
                sql = """
                UPDATE poems
                SET province = %s, city = %s, location_detail = %s
                WHERE title = %s AND (province IS NULL OR province = '')
                """
                cursor.execute(sql, (
                    location['province'],
                    location['city'],
                    location.get('detail'),
                    title
                ))
                if cursor.rowcount > 0:
                    updated_count += 1

            connection.commit()
            print(f"成功更新 {updated_count} 首诗词的写作地点！")
    finally:
        connection.close()

if __name__ == '__main__':
    update_locations()
