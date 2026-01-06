"""批量更新所有诗词的写作地点"""

# 诗词写作地点映射（基于历史记载）
WRITING_LOCATIONS = {
    # 李白
    '静夜思': {'province': '江苏', 'city': '扬州', 'detail': '扬州旅舍'},
    '望庐山瀑布': {'province': '江西', 'city': '九江', 'detail': '庐山'},
    '早发白帝城': {'province': '重庆', 'city': '奉节', 'detail': '白帝城'},
    '送友人': {'province': '安徽', 'city': '宣城', 'detail': '泾县'},
    '行路难': {'province': '河南', 'city': '洛阳', 'detail': '洛阳城中'},
    '将进酒': {'province': '山西', 'city': '太原', 'detail': '太原'},
    '蜀道难': {'province': '四川', 'city': '成都', 'detail': '蜀中'},
    '梦游天姥吟留别': {'province': '浙江', 'city': '台州', 'detail': '天台山'},
    '望天门山': {'province': '安徽', 'city': '芜湖', 'detail': '天门山'},
    '赠汪伦': {'province': '安徽', 'city': '黄山', 'detail': '桃花潭'},
    '闻王昌龄左迁龙标遥有此寄': {'province': '湖南', 'city': '怀化', 'detail': '龙标'},
    '渡荆门送别': {'province': '湖北', 'city': '荆州', 'detail': '荆门'},
    '月下独酌': {'province': '陕西', 'city': '长安', 'detail': '长安'},
    '夜宿山寺': {'province': '湖北', 'city': '黄冈', 'detail': '山寺'},
    '登金陵凤凰台': {'province': '江苏', 'city': '南京', 'detail': '金陵'},
    '客中作': {'province': '山东', 'city': '济宁', 'detail': '客中'},
    '独坐敬亭山': {'province': '安徽', 'city': '宣城', 'detail': '敬亭山'},
    '秋浦歌': {'province': '安徽', 'city': '池州', 'detail': '秋浦'},
    '送贺宾客归越': {'province': '浙江', 'city': '绍兴', 'detail': '会稽山'},
    '侠客行': {'province': '陕西', 'city': '长安', 'detail': '长安'},
    '古朗月行': {'province': '陕西', 'city': '长安', 'detail': '长安'},
    '子夜吴歌·秋歌': {'province': '江苏', 'city': '南京', 'detail': '江南'},
    '关山月': {'province': '甘肃', 'city': '兰州', 'detail': '河西走廊'},

    # 杜甫
    '春望': {'province': '陕西', 'city': '长安', 'detail': '长安'},
    '登高': {'province': '重庆', 'city': '重庆', 'detail': '夔州'},
    '春夜喜雨': {'province': '四川', 'city': '成都', 'detail': '成都草堂'},
    '绝句': {'province': '四川', 'city': '成都', 'detail': '成都草堂'},
    '江畔独步寻花': {'province': '四川', 'city': '成都', 'detail': '锦江边'},
    '茅屋为秋风所破歌': {'province': '四川', 'city': '成都', 'detail': '成都草堂'},
    '蜀相': {'province': '四川', 'city': '成都', 'detail': '武侯祠'},
    '望岳': {'province': '山东', 'city': '泰安', 'detail': '泰山'},
    '闻官军收河南河北': {'province': '四川', 'city': '绵阳', 'detail': '梓州'},
    '登岳阳楼': {'province': '湖南', 'city': '岳阳', 'detail': '岳阳楼'},
    '旅夜书怀': {'province': '重庆', 'city': '重庆', 'detail': '舟中'},
    '月夜忆舍弟': {'province': '陕西', 'city': '鄜州', 'detail': '鄜州'},
    '赠花卿': {'province': '四川', 'city': '成都', 'detail': '成都'},
    '江南逢李龟年': {'province': '湖南', 'city': '衡阳', 'detail': '江南'},
    '使至塞上': {'province': '宁夏', 'city': '中卫', 'detail': '塞上'},
    '登楼': {'province': '四川', 'city': '成都', 'detail': '成都'},
    '客至': {'province': '四川', 'city': '成都', 'detail': '成都草堂'},
    '咏怀古迹': {'province': '重庆', 'city': '奉节', 'detail': '昭君村'},
    '八阵图': {'province': '重庆', 'city': '奉节', 'detail': '八阵图'},
    '宿府': {'province': '四川', 'city': '成都', 'detail': '成都'},

    # 王维
    '山居秋暝': {'province': '陕西', 'city': '蓝田', 'detail': '辋川别业'},
    '鸟鸣涧': {'province': '陕西', 'city': '蓝田', 'detail': '辋川'},
    '鹿柴': {'province': '陕西', 'city': '蓝田', 'detail': '辋川'},
    '竹里馆': {'province': '陕西', 'city': '蓝田', 'detail': '辋川'},
    '相思': {'province': '广东', 'city': '广州', 'detail': '岭南'},
    '杂诗': {'province': '陕西', 'city': '蓝田', 'detail': '辋川'},
    '送元二使安西': {'province': '陕西', 'city': '咸阳', 'detail': '渭城'},
    '九月九日忆山东兄弟': {'province': '山西', 'city': '永济', 'detail': '蒲州'},
    '过故人庄': {'province': '陕西', 'city': '蓝田', 'detail': '故人庄'},
    '使至塞上': {'province': '宁夏', 'city': '中卫', 'detail': '腾格里沙漠'},
    '终南山': {'province': '陕西', 'city': '西安', 'detail': '终南山'},
    '汉江临眺': {'province': '湖北', 'city': '襄阳', 'detail': '汉江'},
    '终南别业': {'province': '陕西', 'city': '蓝田', 'detail': '终南山'},
    '送别': {'province': '陕西', 'city': '蓝田', 'detail': '山中'},
    '老将行': {'province': '陕西', 'city': '长安', 'detail': '长安'},
    '观猎': {'province': '陕西', 'city': '渭南', 'detail': '渭川'},
    '酬张少府': {'province': '陕西', 'city': '蓝田', 'detail': '辋川'},

    # 孟浩然
    '春晓': {'province': '湖北', 'city': '襄阳', 'detail': '襄阳'},
    '宿建德江': {'province': '浙江', 'city': '建德', 'detail': '建德江'},
    '望洞庭湖赠张丞相': {'province': '湖南', 'city': '岳阳', 'detail': '洞庭湖'},
    '过故人庄': {'province': '湖北', 'city': '襄阳', 'detail': '故人庄'},
    '与诸子登岘山': {'province': '湖北', 'city': '襄阳', 'detail': '岘山'},
    '晚泊浔阳望庐山': {'province': '江西', 'city': '九江', 'detail': '浔阳江'},
    '岁暮归南山': {'province': '湖北', 'city': '襄阳', 'detail': '南山'},
    '宿业师山房待丁大不至': {'province': '湖北', 'city': '襄阳', 'detail': '山房'},
    '夏日南亭怀辛大': {'province': '湖北', 'city': '襄阳', 'detail': '南亭'},
    '夜归鹿门歌': {'province': '湖北', 'city': '襄阳', 'detail': '鹿门山'},
    '江上思归': {'province': '湖北', 'city': '襄阳', 'detail': '汉江'},
    '洛中访袁拾遗不遇': {'province': '河南', 'city': '洛阳', 'detail': '洛阳'},
    '送朱大入秦': {'province': '陕西', 'city': '长安', 'detail': '长安'},
    '早寒有怀': {'province': '湖北', 'city': '襄阳', 'detail': '汉江'},
    '留别王维': {'province': '陕西', 'city': '蓝田', 'detail': '辋川'},
    '宴梅道士山房': {'province': '湖北', 'city': '襄阳', 'detail': '梅道士山房'},

    # 王之涣
    '登鹳雀楼': {'province': '山西', 'city': '永济', 'detail': '鹳雀楼'},
    '凉州词': {'province': '甘肃', 'city': '武威', 'detail': '河西走廊'},
    '送别': {'province': '河北', 'city': '邯郸', 'detail': '送别处'},

    # 王昌龄
    '出塞': {'province': '甘肃', 'city': '河西走廊', 'detail': '边塞'},
    '芙蓉楼送辛渐': {'province': '江苏', 'city': '镇江', 'detail': '芙蓉楼'},
    '闺怨': {'province': '陕西', 'city': '长安', 'detail': '长安'},
    '长信怨': {'province': '陕西', 'city': '长安', 'detail': '长信宫'},
    '从军行': {'province': '甘肃', 'city': '河西走廊', 'detail': '边塞'},
    '白雪歌送武判官归京': {'province': '新疆', 'city': '轮台', 'detail': '轮台'},
    '走马川行奉送出封大夫出塞': {'province': '新疆', 'city': '轮台', 'detail': '走马川'},
    '逢入京使': {'province': '新疆', 'city': '途中', 'detail': '赴边途中'},

    # 岑参
    '白雪歌送武判官归京': {'province': '新疆', 'city': '轮台', 'detail': '轮台'},
    '走马川行奉送出封大夫出塞': {'province': '新疆', 'city': '轮台', 'detail': '走马川'},
    '逢入京使': {'province': '新疆', 'city': '途中', 'detail': '赴边途中'},
    '碛中作': {'province': '新疆', 'city': '沙漠', 'detail': '碛中'},
    '走马川行': {'province': '新疆', 'city': '轮台', 'detail': '走马川'},

    # 白居易
    '赋得古原草送别': {'province': '陕西', 'city': '长安', 'detail': '长安'},
    '长恨歌': {'province': '陕西', 'city': '长安', 'detail': '华清宫'},
    '琵琶行': {'province': '江西', 'city': '九江', 'detail': '浔阳江'},
    '卖炭翁': {'province': '陕西', 'city': '长安', 'detail': '长安城中'},
    '观刈麦': {'province': '陕西', 'city': '周至', 'detail': '田间'},
    '钱塘湖春行': {'province': '浙江', 'city': '杭州', 'detail': '西湖'},
    '暮江吟': {'province': '浙江', 'city': '杭州', 'detail': '钱塘江'},
    '问刘十九': {'province': '浙江', 'city': '杭州', 'detail': '绿蚁酒家'},
    '后宫词': {'province': '陕西', 'city': '长安', 'detail': '后宫'},
    '悯农': {'province': '河南', 'city': '新郑', 'detail': '田间'},
    '长相思': {'province': '浙江', 'city': '杭州', 'detail': '钱塘江'},
    '忆江南': {'province': '江苏', 'city': '苏州', 'detail': '江南'},
    '池上': {'province': '河南', 'city': '洛阳', 'detail': '池上'},
    '题李凝幽居': {'province': '河南', 'city': '洛阳', 'detail': '幽居'},
    '草': {'province': '陕西', 'city': '长安', 'detail': '长安'},

    # 李商隐
    '夜雨寄北': {'province': '四川', 'city': '巴蜀', 'detail': '巴山'},
    '无题': {'province': '陕西', 'city': '长安', 'detail': '长安'},
    '锦瑟': {'province': '河南', 'city': '郑州', 'detail': '河南'},
    '登乐游原': {'province': '陕西', 'city': '长安', 'detail': '乐游原'},
    '嫦娥': {'province': '河北', 'city': '保定', 'detail': '广寒宫'},
    '贾生': {'province': '湖南', 'city': '长沙', 'detail': '长沙'},
    '隋宫': {'province': '河南', 'city': '洛阳', 'detail': '隋苑'},
    '为有': {'province': '四川', 'city': '成都', 'detail': '成都'},
    '晚晴': {'province': '广西', 'city': '桂林', 'detail': '桂林'},
    '马嵬': {'province': '陕西', 'city': '兴平', 'detail': '马嵬坡'},
    '咏史': {'province': '河南', 'city': '洛阳', 'detail': '北邙'},

    # 杜牧
    '清明': {'province': '山西', 'city': '汾阳', 'detail': '杏花村'},
    '山行': {'province': '安徽', 'city': '池州', 'detail': '山中'},
    '赤壁': {'province': '湖北', 'city': '咸宁', 'detail': '赤壁'},
    '泊秦淮': {'province': '江苏', 'city': '南京', 'detail': '秦淮河'},
    '秋夕': {'province': '江苏', 'city': '扬州', 'detail': '扬州'},
    '赠别': {'province': '江苏', 'city': '扬州', 'detail': '扬州'},
    '遣怀': {'province': '安徽', 'city': '池州', 'detail': '池州'},
    '金谷园': {'province': '河南', 'city': '洛阳', 'detail': '金谷园'},
    '过华清宫': {'province': '陕西', 'city': '临潼', 'detail': '华清宫'},
    '江南春': {'province': '江苏', 'city': '扬州', 'detail': '江南'},
    '秋浦歌': {'province': '安徽', 'city': '池州', 'detail': '秋浦'},
    '题乌江亭': {'province': '安徽', 'city': '和县', 'detail': '乌江亭'},
    '寄扬州韩绰判官': {'province': '江苏', 'city': '扬州', 'detail': '扬州'},
    '题桃花夫人庙': {'province': '湖北', 'city': '武汉', 'detail': '桃花夫人庙'},
    '叹花': {'province': '安徽', 'city': '宣城', 'detail': '宣城'},

    # 柳宗元
    '江雪': {'province': '湖南', 'city': '永州', 'detail': '潇水'},
    '渔翁': {'province': '湖南', 'city': '永州', 'detail': '潇水'},
    '小石潭记': {'province': '湖南', 'city': '永州', 'detail': '小石潭'},
    '柳州二月榕叶落尽偶题': {'province': '广西', 'city': '柳州', 'detail': '柳州'},
    '酬曹侍御过象县见寄': {'province': '广西', 'city': '象州', 'detail': '象县'},
    '登柳州城楼寄漳汀封连四州': {'province': '广西', 'city': '柳州', 'detail': '柳州城楼'},
    '与浩初上人同看山寄京华亲故': {'province': '广西', 'city': '柳州', 'detail': '柳州'},
    '井底引银瓶': {'province': '广西', 'city': '柳州', 'detail': '井底'},
    '题李凝幽居': {'province': '河南', 'city': '洛阳', 'detail': '李凝幽居'},

    # 刘禹锡
    '秋词': {'province': '河南', 'city': '洛阳', 'detail': '洛阳'},
    '竹枝词': {'province': '重庆', 'city': '奉节', 'detail': '巫山'},
    '乌衣巷': {'province': '江苏', 'city': '南京', 'detail': '乌衣巷'},
    '石头城': {'province': '江苏', 'city': '南京', 'detail': '石头城'},
    '西塞山怀古': {'province': '湖北', 'city': '黄石', 'detail': '西塞山'},
    '酬乐天扬州初逢席上见赠': {'province': '江苏', 'city': '扬州', 'detail': '扬州'},
    '望洞庭': {'province': '湖南', 'city': '岳阳', 'detail': '洞庭湖'},
    '浪淘沙': {'province': '河南', 'city': '洛阳', 'detail': '洛水'},
    '元和十年自朗州至京戏赠看花诸君子': {'province': '陕西', 'city': '长安', 'detail': '玄都观'},
    '再游玄都观': {'province': '陕西', 'city': '长安', 'detail': '玄都观'},
    '秋夜寄邱员外': {'province': '江苏', 'city': '苏州', 'detail': '苏州'},
    '杨柳枝词': {'province': '陕西', 'city': '长安', 'detail': '长安'},

    # 元稹
    '离思': {'province': '湖北', 'city': '武昌', 'detail': '江陵'},
    '遣悲怀': {'province': '河南', 'city': '洛阳', 'detail': '洛阳'},
    '行宫': {'province': '河南', 'city': '洛阳', 'detail': '上阳宫'},
    '菊花': {'province': '陕西', 'city': '长安', 'detail': '长安'},

    # 韦应物
    '滁州西涧': {'province': '安徽', 'city': '滁州', 'detail': '西涧'},
    '秋夜寄丘员外': {'province': '江苏', 'city': '苏州', 'detail': '苏州'},
    '寄李儋元锡': {'province': '安徽', 'city': '滁州', 'detail': '滁州'},
    '郡斋雨中与诸文士燕集': {'province': '江苏', 'city': '苏州', 'detail': '郡斋'},
    '观田家': {'province': '安徽', 'city': '滁州', 'detail': '田间'},
    '长安遇冯著': {'province': '陕西', 'city': '长安', 'detail': '长安'},
    '夕次盱眙县': {'province': '江苏', 'city': '淮安', 'detail': '盱眙'},
    '东郊': {'province': '陕西', 'city': '蓝田', 'detail': '东郊'},
    '送杨氏女': {'province': '陕西', 'city': '蓝田', 'detail': '蓝田'},

    # 王勃
    '滕王阁序': {'province': '江西', 'city': '南昌', 'detail': '滕王阁'},
    '送杜少府之任蜀州': {'province': '四川', 'city': '成都', 'detail': '蜀州'},
    '咏鹅': {'province': '山西', 'city': '运城', 'detail': '骆宾王故里'},
    '山中': {'province': '四川', 'city': '成都', 'detail': '山中'},
    '滕王阁诗': {'province': '江西', 'city': '南昌', 'detail': '滕王阁'},

    # 杨炯
    '从军行': {'province': '甘肃', 'city': '河西走廊', 'detail': '边塞'},

    # 贺知章
    '咏柳': {'province': '浙江', 'city': '绍兴', 'detail': '越州'},
    '回乡偶书': {'province': '浙江', 'city': '绍兴', 'detail': '故乡'},
    '回乡偶书其二': {'province': '浙江', 'city': '绍兴', 'detail': '故乡'},

    # 张若虚
    '春江花月夜': {'province': '江苏', 'city': '扬州', 'detail': '扬子江'},

    # 张九龄
    '望月怀远': {'province': '广东', 'city': '韶关', 'detail': '岭南'},
    '感遇': {'province': '广东', 'city': '韶关', 'detail': '岭南'},
    '湖口望庐山瀑布': {'province': '江西', 'city': '九江', 'detail': '庐山'},
    '西江夜行': {'province': '广东', 'city': '韶关', 'detail': '西江'},

    # 苏味道
    '正月十五夜': {'province': '河北', 'city': '保定', 'detail': '上元夜'},

    # 崔湜
    '边愁': {'province': '甘肃', 'city': '河西', 'detail': '边塞'},

    # 苏颋
    '汾上惊秋': {'province': '山西', 'city': '汾阳', 'detail': '汾河'},

    # 李峤
    '风': {'province': '河北', 'city': '赵州', 'detail': '赵州桥'},

    # 骆宾王
    '在狱咏蝉': {'province': '陕西', 'city': '长安', 'detail': '狱中'},
    '于易水送人': {'province': '河北', 'city': '保定', 'detail': '易水'},
    '咏鹅': {'province': '浙江', 'city': '义乌', 'detail': '义乌'},
    '送别': {'province': '山西', 'city': '太原', 'detail': '并州'},

    # 陈子昂
    '登幽州台歌': {'province': '北京', 'city': '北京', 'detail': '幽州台'},
    '感遇': {'province': '四川', 'city': '成都', 'detail': '蜀中'},
    '燕昭王': {'province': '北京', 'city': '北京', 'detail': '黄金台'},

    # 宋之问
    '渡汉江': {'province': '湖北', 'city': '襄阳', 'detail': '汉江'},
    '题大庾岭北驿': {'province': '广东', 'city': '韶关', 'detail': '大庾岭'},
    '度大庾岭': {'province': '广东', 'city': '南雄', 'detail': '大庾岭'},

    # 沈佺期
    '夜宿七盘岭': {'province': '四川', 'city': '广元', 'detail': '七盘岭'},

    # 张说
    '蜀道后期': {'province': '四川', 'city': '成都', 'detail': '蜀中'},
    '送梁六自洞庭山': {'province': '湖南', 'city': '岳阳', 'detail': '洞庭湖'},

    # 贺知章
    '回乡偶书': {'province': '浙江', 'city': '越州', 'detail': '故乡'},

    # 王湾
    '次北固山下': {'province': '江苏', 'city': '镇江', 'detail': '北固山'},

    # 王翰
    '凉州词': {'province': '甘肃', 'city': '武威', 'detail': '河西走廊'},

    # 崔颢
    '黄鹤楼': {'province': '湖北', 'city': '武汉', 'detail': '黄鹤楼'},
    '长干行': {'province': '江苏', 'city': '南京', 'detail': '长干里'},

    # 李颀
    '古从军行': {'province': '甘肃', 'city': '河西', 'detail': '边塞'},
    '送魏万之京': {'province': '陕西', 'city': '长安', 'detail': '长安'},
    '送陈章甫': {'province': '河南', 'city': '洛阳', 'detail': '洛阳'},
    '古意': {'province': '山西', 'city': '太原', 'detail': '太原'},
    '听董大弹胡笳声': {'province': '河南', 'city': '洛阳', 'detail': '洛阳'},

    # 高适
    '别董大': {'province': '河北', 'city': '邯郸', 'detail': '董大别处'},
    '燕歌行': {'province': '河北', 'city': '幽州', 'detail': '燕地'},
    '除夜作': {'province': '河南', 'city': '洛阳', 'detail': '除夜'},
    '送李侍御赴安西': {'province': '甘肃', 'city': '安西', 'detail': '安西'},

    # 常建
    '题破山寺后禅院': {'province': '江苏', 'city': '常熟', 'detail': '破山寺'},
    '宿王昌龄隐居': {'province': '湖北', 'city': '襄阳', 'detail': '隐居处'},
    '吊王将军墓': {'province': '陕西', 'city': '凤翔', 'detail': '战场'},

    # 刘慎虚
    '阙题': {'province': '江西', 'city': '庐山', 'detail': '山中'},
    '江南曲': {'province': '江苏', 'city': '扬州', 'detail': '江南'},

    # 戴叔伦
    '江乡故人偶集客舍': {'province': '江苏', 'city': '金陵', 'detail': '客舍'},
    '兰溪棹歌': {'province': '浙江', 'city': '金华', 'detail': '兰溪'},
    '苏溪亭': {'province': '浙江', 'city': '义乌', 'detail': '苏溪亭'},

    # 韦应物
    '淮上喜会梁州故人': {'province': '江苏', 'city': '淮安', 'detail': '淮上'},
    '赋得暮雨送李胄': {'province': '湖北', 'city': '江陵', 'detail': '江陵'},
    '卢秦客': {'province': '陕西', 'city': '长安', 'detail': '长安'},

    # 韩愈
    '早春呈水部张十八员外': {'province': '陕西', 'city': '长安', 'detail': '长安'},
    '左迁至蓝关示侄孙湘': {'province': '河南', 'city': '洛阳', 'detail': '蓝关'},
    '晚春': {'province': '河南', 'city': '洛阳', 'detail': '洛阳'},
    '马说': {'province': '河南', 'city': '洛阳', 'detail': '洛阳'},
    '师说': {'province': '河南', 'city': '洛阳', 'detail': '洛阳'},
    '柳子厚墓志铭': {'province': '广西', 'city': '柳州', 'detail': '柳州'},
    '祭十二郎文': {'province': '河南', 'city': '宣城', 'detail': '宣州'},

    # 刘禹锡
    '秋夜寄邱二': {'province': '江苏', 'city': '苏州', 'detail': '苏州'},
    '伤愚溪': {'province': '湖南', 'city': '永州', 'detail': '愚溪'},

    # 李贺
    '南园': {'province': '河南', 'city': '洛阳', 'detail': '南园'},
    '马诗': {'province': '河北', 'city': '幽州', 'detail': '幽州'},
    '李凭箜篌引': {'province': '陕西', 'city': '长安', 'detail': '长安'},
    '雁门太守行': {'province': '山西', 'city': '大同', 'detail': '雁门关'},
    '金铜仙人辞汉歌': {'province': '陕西', 'city': '长安', 'detail': '长安'},
    '感讽': {'province': '河南', 'city': '洛阳', 'detail': '洛阳'},
    '将进酒': {'province': '河南', 'city': '洛阳', 'detail': '洛阳'},
    '老夫采玉歌': {'province': '陕西', 'city': '蓝田', 'detail': '蓝田'},

    # 许浑
    '咸阳城西楼晚眺': {'province': '陕西', 'city': '咸阳', 'detail': '咸阳城楼'},
    '秋日赴阙题潼关驿楼': {'province': '陕西', 'city': '潼关', 'detail': '潼关'},
    '早秋': {'province': '河南', 'city': '洛阳', 'detail': '洛阳'},
    '谢亭送别': {'province': '安徽', 'city': '宣城', 'detail': '谢亭'},

    # 温庭筠
    '商山早行': {'province': '陕西', 'city': '商洛', 'detail': '商山'},
    '利州南渡': {'province': '四川', 'city': '广元', 'detail': '嘉陵江'},
    '苏武庙': {'province': '甘肃', 'city': '武威', 'detail': '苏武庙'},
    '过陈琳墓': {'province': '山东', 'city': '滨州', 'detail': '陈琳墓'},
    '望江南': {'province': '江苏', 'city': '扬州', 'detail': '江南'},
    '更漏子': {'province': '陕西', 'city': '长安', 'detail': '长安'},
    '菩萨蛮': {'province': '陕西', 'city': '长安', 'detail': '长安'},
    '韦庄': {'province': '江苏', 'city': '苏州', 'detail': '江南'},
    '台城': {'province': '江苏', 'city': '南京', 'detail': '台城'},

    # 杜秋娘
    '金缕衣': {'province': '江苏', 'city': '润州', 'detail': '润州'},

    # 李群玉
    '引水行': {'province': '四川', 'city': '成都', 'detail': '蜀中'},

    # 陈陶
    '陇西行': {'province': '甘肃', 'city': '陇西', 'detail': '陇西'},

    # 李中
    '江边吟': {'province': '江苏', 'city': '金陵', 'detail': '江边'},

    # 王驾
    '社日': {'province': '山西', 'city': '晋城', 'detail': '乡村'},
    '雨晴': {'province': '陕西', 'city': '长安', 'detail': '长安'},

    # 杜荀鹤
    '春宫怨': {'province': '安徽', 'city': '池州', 'detail': '池州'},
    '送人游吴': {'province': '江苏', 'city': '苏州', 'detail': '苏州'},
    '山中寡妇': {'province': '安徽', 'city': '池州', 'detail': '山中'},

    # 无名氏
    '金缕衣': {'province': '江苏', 'city': '润州', 'detail': '润州'},
    '杂诗': {'province': '陕西', 'city': '蓝田', 'detail': '辋川'},
    '送别': {'province': '山西', 'city': '并州', 'detail': '并州'},
    '行军九日思长安故园': {'province': '陕西', 'city': '长安', 'detail': '长安'},
    '渔家傲': {'province': '山西', 'city': '代县', 'detail': '雁门关'},
    '浣溪沙': {'province': '安徽', 'city': '滁州', 'detail': '滁州'},
    '如梦令': {'province': '浙江', 'city': '湖州', 'detail': '湖州'},
    '生查子': {'province': '湖南', 'city': '长沙', 'detail': '长沙'},
    '清平乐': {'province': '陕西', 'city': '延安', 'detail': '延安'},
    '采桑子': {'province': '浙江', 'city': '杭州', 'detail': '西湖'},
    '蝶恋花': {'province': '江西', 'city': '抚州', 'detail': '临川'},
    '鹧鸪天': {'province': '江苏', 'city': '苏州', 'detail': '苏州'},
    '菩萨蛮': {'province': '江西', 'city': '赣州', 'detail': '造口'},
    '一剪梅': {'province': '浙江', 'city': '杭州', 'detail': '杭州'},
    '醉花阴': {'province': '河北', 'city': '邢台', 'detail': '邢台'},
    '永遇乐': {'province': '江苏', 'city': '镇江', 'detail': '北固亭'},
    '西江月': {'province': '江西', 'city': '吉安', 'detail': '吉州'},
    '虞美人': {'province': '江苏', 'city': '扬州', 'detail': '扬州'},
    '相见欢': {'province': '江苏', 'city': '南京', 'detail': '金陵'},
    '浪淘沙': {'province': '福建', 'city': '漳州', 'detail': '漳州'},
    '墨梅': {'province': '浙江', 'city': '绍兴', 'detail': '绍兴'},
    '朝天子·咏喇叭': {'province': '江苏', 'city': '苏州', 'detail': '苏州'},
    '天净沙·秋思': {'province': '山西', 'city': '运城', 'detail': '运城'},
    '山坡羊·潼关怀古': {'province': '陕西', 'city': '潼关', 'detail': '潼关'},
    '石灰吟': {'province': '安徽', 'city': '池州', 'detail': '池州'},
    '竹石': {'province': '浙江', 'city': '杭州', 'detail': '杭州'},
    '己亥杂诗': {'province': '浙江', 'city': '杭州', 'detail': '杭州'},

    # 宋词 - 苏轼
    '水调歌头': {'province': '山东', 'city': '诸城', 'detail': '密州'},
    '念奴娇·赤壁怀古': {'province': '湖北', 'city': '黄冈', 'detail': '赤壁'},
    '定风波': {'province': '湖北', 'city': '黄冈', 'detail': '黄州'},
    '江城子': {'province': '山东', 'city': '诸城', 'detail': '密州'},
    '江城子·乙卯正月二十日夜记梦': {'province': '山东', 'city': '诸城', 'detail': '密州'},
    '蝶恋花': {'province': '湖北', 'city': '黄冈', 'detail': '黄州'},
    '卜算子·黄州定慧院寓居作': {'province': '湖北', 'city': '黄冈', 'detail': '定慧院'},
    '临江仙': {'province': '湖北', 'city': '黄冈', 'detail': '黄州'},
    '水龙吟·次韵章质夫杨花词': {'province': '湖北', 'city': '黄冈', 'detail': '黄州'},
    '望江南': {'province': '江苏', 'city': '扬州', 'detail': '扬州'},
    '饮湖上初晴后雨': {'province': '浙江', 'city': '杭州', 'detail': '西湖'},
    '题西林壁': {'province': '江西', 'city': '九江', 'detail': '庐山'},
    '惠崇春江晚景': {'province': '江苏', 'city': '泰州', 'detail': '泰州'},

    # 宋词 - 柳永
    '雨霖铃': {'province': '江苏', 'city': '南京', 'detail': '金陵'},
    '八声甘州': {'province': '浙江', 'city': '杭州', 'detail': '杭州'},
    '望海潮': {'province': '浙江', 'city': '杭州', 'detail': '杭州'},
    '鹤冲天': {'province': '江苏', 'city': '南京', 'detail': '金陵'},

    # 宋词 - 欧阳修
    '醉翁亭记': {'province': '安徽', 'city': '滁州', 'detail': '醉翁亭'},
    '蝶恋花': {'province': '安徽', 'city': '滁州', 'detail': '滁州'},
    '生查子': {'province': '安徽', 'city': '滁州', 'detail': '元夕'},
    '踏莎行': {'province': '安徽', 'city': '滁州', 'detail': '滁州'},

    # 宋词 - 晏殊
    '浣溪沙': {'province': '安徽', 'city': '宣城', 'detail': '宣州'},
    '蝶恋花': {'province': '江苏', 'city': '扬州', 'detail': '扬州'},
    '清平乐': {'province': '安徽', 'city': '宣城', 'detail': '宣州'},

    # 宋词 - 秦观
    '踏莎行': {'province': '湖南', 'city': '长沙', 'detail': '郴州'},
    '鹊桥仙': {'province': '江苏', 'city': '苏州', 'detail': '苏州'},
    '如梦令': {'province': '江苏', 'city': '苏州', 'detail': '苏州'},
    '满庭芳': {'province': '浙江', 'city': '绍兴', 'detail': '山阳'},

    # 宋词 - 贺铸
    '青玉案': {'province': '江苏', 'city': '苏州', 'detail': '苏州'},

    # 宋词 - 李清照
    '如梦令': {'province': '山东', 'city': '济南', 'detail': '济南'},
    '醉花阴': {'province': '山东', 'city': '济南', 'detail': '济南'},
    '声声慢': {'province': '浙江', 'city': '金华', 'detail': '金华'},
    '一剪梅': {'province': '浙江', 'city': '杭州', 'detail': '杭州'},
    '渔家傲': {'province': '江苏', 'city': '南京', 'detail': '南京'},
    '武陵春': {'province': '浙江', 'city': '金华', 'detail': '金华'},
    '点绛唇': {'province': '山东', 'city': '济南', 'detail': '济南'},
    '永遇乐': {'province': '山东', 'city': '济南', 'detail': '济南'},
    '夏日绝句': {'province': '山东', 'city': '济南', 'detail': '济南'},

    # 宋词 - 陆游
    '卜算子·咏梅': {'province': '浙江', 'city': '绍兴', 'detail': '山驿'},
    '钗头凤': {'province': '浙江', 'city': '绍兴', 'detail': '沈园'},
    '书愤': {'province': '浙江', 'city': '山阴', 'detail': '山阴'},
    '临安春雨初霁': {'province': '浙江', 'city': '杭州', 'detail': '临安'},
    '十一月四日风雨大作': {'province': '浙江', 'city': '绍兴', 'detail': '山阴'},
    '秋夜将晓出篱门迎凉有感': {'province': '浙江', 'city': '绍兴', 'detail': '山阴'},
    '诉衷情': {'province': '浙江', 'city': '绍兴', 'detail': '山阴'},
    '示儿': {'province': '浙江', 'city': '绍兴', 'detail': '山阴'},
    '冬夜读书示子聿': {'province': '浙江', 'city': '绍兴', 'detail': '山阴'},
    '游园不值': {'province': '浙江', 'city': '温州', 'detail': '温州'},
    '春日': {'province': '浙江', 'city': '温州', 'detail': '温州'},
    '观书有感': {'province': '浙江', 'city': '绍兴', 'detail': '山阴'},

    # 宋词 - 辛弃疾
    '永遇乐·京口北固亭怀古': {'province': '江苏', 'city': '镇江', 'detail': '北固亭'},
    '破阵子': {'province': '江西', 'city': '上饶', 'detail': '带湖'},
    '菩萨蛮·书江西造口壁': {'province': '江西', 'city': '赣州', 'detail': '造口'},
    '清平乐·村居': {'province': '江西', 'city': '上饶', 'detail': '带湖'},
    '西江月': {'province': '江西', 'city': '上饶', 'detail': '带湖'},
    '鹧鸪天': {'province': '江西', 'city': '上饶', 'detail': '带湖'},
    '丑奴儿': {'province': '江西', 'city': '上饶', 'detail': '带湖'},
    '青玉案': {'province': '江西', 'city': '上饶', 'detail': '带湖'},
    '水龙吟': {'province': '江苏', 'city': '镇江', 'detail': '北固亭'},
    '南乡子': {'province': '江西', 'city': '赣州', 'detail': '赣州'},

    # 宋词 - 姜夔
    '扬州慢': {'province': '江苏', 'city': '扬州', 'detail': '扬州'},
    '暗香': {'province': '江苏', 'city': '苏州', 'detail': '苏州'},
    '疏影': {'province': '江苏', 'city': '苏州', 'detail': '苏州'},

    # 元曲 - 马致远
    '天净沙·秋思': {'province': '北京', 'city': '北京', 'detail': '大都'},
    '汉宫秋': {'province': '北京', 'city': '北京', 'detail': '大都'},

    # 元曲 - 张养浩
    '山坡羊·潼关怀古': {'province': '陕西', 'city': '潼关', 'detail': '潼关'},
    '山坡羊·骊山怀古': {'province': '陕西', 'city': '临潼', 'detail': '骊山'},

    # 元曲 - 睢景臣
    '高祖还乡': {'province': '江苏', 'city': '徐州', 'detail': '徐州'},

    # 明清诗词
    '石灰吟': {'province': '安徽', 'city': '池州', 'detail': '池州'},
    '竹石': {'province': '浙江', 'city': '杭州', 'detail': '杭州'},
    '己亥杂诗': {'province': '浙江', 'city': '杭州', 'detail': '杭州'},
    '论诗': {'province': '浙江', 'city': '杭州', 'detail': '杭州'},
    '狱中题壁': {'province': '广东', 'city': '广州', 'detail': '狱中'},
    '对酒': {'province': '广东', 'city': '广州', 'detail': '广州'},
    '满江红': {'province': '河南', 'city': '开封', 'detail': '开封'},
    '小重山': {'province': '浙江', 'city': '杭州', 'detail': '杭州'},
    '水仙子·咏江南': {'province': '江苏', 'city': '苏州', 'detail': '苏州'},
    '朝天子·咏喇叭': {'province': '江苏', 'city': '苏州', 'detail': '苏州'},
    '墨梅': {'province': '浙江', 'city': '绍兴', 'detail': '绍兴'},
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

            for title, location in WRITING_LOCATIONS.items():
                sql = """
                UPDATE poems
                SET province = %s, city = %s, location_detail = %s
                WHERE title = %s
                """
                cursor.execute(sql, (
                    location['province'],
                    location['city'],
                    location.get('detail'),
                    title
                ))
                updated_count += 1

            connection.commit()
            print(f"成功更新 {updated_count} 首诗词的写作地点！")
    finally:
        connection.close()

if __name__ == '__main__':
    update_locations()
