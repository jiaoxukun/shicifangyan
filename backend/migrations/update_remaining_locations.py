"""更新剩余诗词的写作地点"""

ADDITIONAL_LOCATIONS = {
    # 贾岛
    '寻隐者不遇': {'province': '陕西', 'city': '长安', 'detail': '山中'},
    '题李凝幽居': {'province': '河北', 'city': '涿州', 'detail': '幽居'},
    '题诗后': {'province': '河北', 'city': '涿州', 'detail': '房山'},
    '剑客': {'province': '河北', 'city': '涿州', 'detail': '涿州'},
    '暮过山村': {'province': '河北', 'city': '房山', 'detail': '山中'},

    # 孟郊
    '游子吟': {'province': '浙江', 'city': '湖州', 'detail': '湖州'},
    '登科后': {'province': '陕西', 'city': '长安', 'detail': '长安'},
    '烈女操': {'province': '浙江', 'city': '湖州', 'detail': '湖州'},

    # 张继
    '枫桥夜泊': {'province': '江苏', 'city': '苏州', 'detail': '枫桥'},

    # 李白
    '黄鹤楼送孟浩然之广陵': {'province': '湖北', 'city': '武汉', 'detail': '黄鹤楼'},
    '峨眉山月歌': {'province': '四川', 'city': '乐山', 'detail': '峨眉山'},
    '送友人': {'province': '安徽', 'city': '宣城', 'detail': '宣城'},
    '渡荆门送别': {'province': '湖北', 'city': '荆州', 'detail': '荆门'},
    '送杜十四之江陵': {'province': '湖北', 'city': '荆州', 'detail': '江陵'},
    '夜泊牛渚怀古': {'province': '安徽', 'city': '马鞍山', 'detail': '牛渚矶'},
    '子夜四时歌': {'province': '江苏', 'city': '南京', 'detail': '江南'},
    '答王十二寒夜独酌有怀': {'province': '安徽', 'city': '宣城', 'detail': '泾县'},
    '把酒问月': {'province': '安徽', 'city': '宣城', 'detail': '宣城'},
    '春夜宴桃李园序': {'province': '四川', 'city': '成都', 'detail': '蜀中'},

    # 王维
    '汉江临眺': {'province': '湖北', 'city': '襄阳', 'detail': '汉江'},
    '终南别业': {'province': '陕西', 'city': '蓝田', 'detail': '终南山'},
    '观猎': {'province': '陕西', 'city': '渭南', 'detail': '渭川'},
    '过香积寺': {'province': '陕西', 'city': '西安', 'detail': '香积寺'},
    '洛阳女儿行': {'province': '河南', 'city': '洛阳', 'detail': '洛阳'},
    '桃源行': {'province': '陕西', 'city': '蓝田', 'detail': '桃源'},

    # 杜甫
    '新婚别': {'province': '四川', 'city': '成都', 'detail': '成都'},
    '佳人': {'province': '四川', 'city': '成都', 'detail': '成都'},
    '石壕吏': {'province': '河南', 'city': '三门峡', 'detail': '石壕村'},
    '杜甫诗三首': {'province': '四川', 'city': '成都', 'detail': '成都'},
    '茅屋为秋风所破歌': {'province': '四川', 'city': '成都', 'detail': '草堂'},
    '客至': {'province': '四川', 'city': '成都', 'detail': '草堂'},
    '狂夫': {'province': '四川', 'city': '成都', 'detail': '草堂'},
    '江畔独步寻花': {'province': '四川', 'city': '成都', 'detail': '锦江'},
    '绝句': {'province': '四川', 'city': '成都', 'detail': '草堂'},
    '赠花卿': {'province': '四川', 'city': '成都', 'detail': '成都'},
    '韦应物': {'province': '江苏', 'city': '苏州', 'detail': '苏州'},
    '滁州西涧': {'province': '安徽', 'city': '滁州', 'detail': '西涧'},
    '秋夜寄丘员外': {'province': '江苏', 'city': '苏州', 'detail': '苏州'},

    # 李贺
    '南园': {'province': '河南', 'city': '洛阳', 'detail': '南园'},
    '马诗': {'province': '河北', 'city': '幽州', 'detail': '幽州'},
    '李凭箜篌引': {'province': '陕西', 'city': '长安', 'detail': '长安'},
    '雁门太守行': {'province': '山西', 'city': '大同', 'detail': '雁门关'},
    '金铜仙人辞汉歌': {'province': '陕西', 'city': '长安', 'detail': '长安'},
    '将进酒': {'province': '河南', 'city': '洛阳', 'detail': '洛阳'},
    '感讽': {'province': '河南', 'city': '洛阳', 'detail': '洛阳'},
    '老夫采玉歌': {'province': '陕西', 'city': '蓝田', 'detail': '蓝田'},
    '官街鼓': {'province': '陕西', 'city': '长安', 'detail': '长安'},
    '致酒行': {'province': '河南', 'city': '洛阳', 'detail': '洛阳'},

    # 王建
    '十五夜望月': {'province': '陕西', 'city': '长安', 'detail': '长安'},
    '新嫁娘': {'province': '陕西', 'city': '长安', 'detail': '长安'},
    '羽林行': {'province': '陕西', 'city': '长安', 'detail': '长安'},
    '射覆': {'province': '陕西', 'city': '长安', 'detail': '长安'},
    '宫人斜': {'province': '陕西', 'city': '长安', 'detail': '宫人斜'},
    '望夫石': {'province': '安徽', 'city': '当涂', 'detail': '望夫山'},
    '雨过山村': {'province': '河北', 'city': '邢台', 'detail': '山村'},

    # 元稹
    '遣悲怀': {'province': '河南', 'city': '洛阳', 'detail': '洛阳'},
    '离思': {'province': '湖北', 'city': '武昌', 'detail': '江陵'},
    '行宫': {'province': '河南', 'city': '洛阳', 'detail': '上阳宫'},
    '菊花': {'province': '陕西', 'city': '长安', 'detail': '长安'},
    '酬乐天频梦微之': {'province': '湖北', 'city': '武昌', 'detail': '江陵'},
    '连昌宫词': {'province': '河南', 'city': '洛阳', 'detail': '连昌宫'},

    # 白居易
    '问刘十九': {'province': '浙江', 'city': '杭州', 'detail': '杭州'},
    '后宫词': {'province': '陕西', 'city': '长安', 'detail': '后宫'},
    '长恨歌': {'province': '陕西', 'city': '临潼', 'detail': '华清宫'},
    '琵琶行': {'province': '江西', 'city': '九江', 'detail': '浔阳江'},
    '卖炭翁': {'province': '陕西', 'city': '长安', 'detail': '长安'},
    '观刈麦': {'province': '陕西', 'city': '周至', 'detail': '周至'},
    '钱塘湖春行': {'province': '浙江', 'city': '杭州', 'detail': '西湖'},
    '暮江吟': {'province': '浙江', 'city': '杭州', 'detail': '钱塘江'},
    '长相思': {'province': '浙江', 'city': '杭州', 'detail': '钱塘江'},
    '池上': {'province': '河南', 'city': '洛阳', 'detail': '洛阳'},
    '草': {'province': '陕西', 'city': '长安', 'detail': '长安'},
    '赋得古原草送别': {'province': '陕西', 'city': '长安', 'detail': '长安'},
    '上阳白发人': {'province': '河南', 'city': '洛阳', 'detail': '上阳宫'},
    '新丰折臂翁': {'province': '陕西', 'city': '临潼', 'detail': '新丰'},
    '红线毯': {'province': '安徽', 'city': '宣城', 'detail': '宣城'},
    '杜陵叟': {'province': '陕西', 'city': '长安', 'detail': '杜陵'},
    '缭绫': {'province': '浙江', 'city': '湖州', 'detail': '湖州'},
    '卖花': {'province': '河南', 'city': '洛阳', 'detail': '洛阳'},
    '忆江南': {'province': '江苏', 'city': '苏州', 'detail': '江南'},

    # 杜牧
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
    '紫薇花': {'province': '江苏', 'city': '扬州', 'detail': '扬州'},
    '山行': {'province': '安徽', 'city': '池州', 'detail': '山中'},
    '清明': {'province': '山西', 'city': '汾阳', 'detail': '杏花村'},
    '过华清宫': {'province': '陕西', 'city': '临潼', 'detail': '华清宫'},
    '酬乐天初逢席上见赠': {'province': '江苏', 'city': '扬州', 'detail': '扬州'},
    '题禅院': {'province': '浙江', 'city': '湖州', 'detail': '湖州'},

    # 许浑
    '咸阳城西楼晚眺': {'province': '陕西', 'city': '咸阳', 'detail': '咸阳城楼'},
    '秋日赴阙题潼关驿楼': {'province': '陕西', 'city': '潼关', 'detail': '潼关'},
    '早秋': {'province': '河南', 'city': '洛阳', 'detail': '洛阳'},
    '谢亭送别': {'province': '安徽', 'city': '宣城', 'detail': '谢亭'},
    '凌歊台': {'province': '安徽', 'city': '黄山', 'detail': '凌歊台'},
    '韶州驿楼': {'province': '广东', 'city': '韶关', 'detail': '韶州'},

    # 李商隐
    '无题': {'province': '陕西', 'city': '长安', 'detail': '长安'},
    '锦瑟': {'province': '河南', 'city': '郑州', 'detail': '河南'},
    '夜雨寄北': {'province': '四川', 'city': '巴蜀', 'detail': '巴山'},
    '登乐游原': {'province': '陕西', 'city': '长安', 'detail': '乐游原'},
    '嫦娥': {'province': '河北', 'city': '保定', 'detail': '广寒宫'},
    '贾生': {'province': '湖南', 'city': '长沙', 'detail': '长沙'},
    '隋宫': {'province': '河南', 'city': '洛阳', 'detail': '隋苑'},
    '为有': {'province': '四川', 'city': '成都', 'detail': '成都'},
    '晚晴': {'province': '广西', 'city': '桂林', 'detail': '桂林'},
    '马嵬': {'province': '陕西', 'city': '兴平', 'detail': '马嵬坡'},
    '咏史': {'province': '河南', 'city': '洛阳', 'detail': '北邙'},
    '寄令狐郎中': {'province': '陕西', 'city': '长安', 'detail': '长安'},
    '瑶池': {'province': '陕西', 'city': '华山', 'detail': '华山'},
    '汉宫词': {'province': '陕西', 'city': '长安', 'detail': '长信宫'},
    '板桥晓别': {'province': '江苏', 'city': '扬州', 'detail': '扬州'},
    '银河吹笙': {'province': '四川', 'city': '成都', 'detail': '成都'},
    '重过圣女祠': {'province': '陕西', 'city': '凤翔', 'detail': '圣女祠'},
    '霜月': {'province': '河北', 'city': '邢台', 'detail': '邢台'},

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
    '忆秦娥': {'province': '陕西', 'city': '长安', 'detail': '长安'},

    # 韦庄
    '台城': {'province': '江苏', 'city': '南京', 'detail': '台城'},
    '江上别李秀才': {'province': '浙江', 'city': '杭州', 'detail': '杭州'},
    '思帝乡': {'province': '陕西', 'city': '长安', 'detail': '长安'},
    '菩萨蛮': {'province': '江苏', 'city': '苏州', 'detail': '江南'},

    # 冯延巳
    '谒金门': {'province': '江苏', 'city': '南京', 'detail': '金陵'},
    '抛球乐': {'province': '江苏', 'city': '南京', 'detail': '金陵'},
    '长命女': {'province': '江苏', 'city': '南京', 'detail': '金陵'},

    # 李煜
    '虞美人': {'province': '江苏', 'city': '南京', 'detail': '金陵'},
    '相见欢': {'province': '江苏', 'city': '南京', 'detail': '金陵'},
    '乌夜啼': {'province': '江苏', 'city': '南京', 'detail': '金陵'},
    '浪淘沙': {'province': '江苏', 'city': '南京', 'detail': '金陵'},
    '蝶恋花': {'province': '江苏', 'city': '南京', 'detail': '金陵'},
    '清平乐': {'province': '江苏', 'city': '南京', 'detail': '金陵'},
    '破阵子': {'province': '江苏', 'city': '南京', 'detail': '金陵'},
    '望江南': {'province': '江苏', 'city': '南京', 'detail': '金陵'},
    '子夜歌': {'province': '江苏', 'city': '南京', 'detail': '金陵'},

    # 王安石
    '元日': {'province': '江西', 'city': '临川', 'detail': '临川'},
    '泊船瓜洲': {'province': '江苏', 'city': '扬州', 'detail': '瓜洲'},
    '登飞来峰': {'province': '浙江', 'city': '杭州', 'detail': '飞来峰'},
    '梅花': {'province': '江西', 'city': '临川', 'detail': '临川'},
    '桂枝香': {'province': '江苏', 'city': '南京', 'detail': '金陵'},
    '千秋岁': {'province': '江苏', 'city': '南京', 'detail': '金陵'},
    '渔家傲': {'province': '江苏', 'city': '南京', 'detail': '金陵'},
    '江上': {'province': '江苏', 'city': '扬州', 'detail': '瓜洲'},
    '春夜': {'province': '江西', 'city': '临川', 'detail': '临川'},
    '题西太一宫壁': {'province': '河南', 'city': '开封', 'detail': '西太一宫'},

    # 苏轼
    '饮湖上初晴后雨': {'province': '浙江', 'city': '杭州', 'detail': '西湖'},
    '题西林壁': {'province': '江西', 'city': '九江', 'detail': '庐山'},
    '惠崇春江晚景': {'province': '江苏', 'city': '泰州', 'detail': '泰州'},
    '蝶恋花': {'province': '湖北', 'city': '黄冈', 'detail': '黄州'},
    '定风波': {'province': '湖北', 'city': '黄冈', 'detail': '黄州'},
    '江城子': {'province': '山东', 'city': '诸城', 'detail': '密州'},
    '江城子·密州出猎': {'province': '山东', 'city': '诸城', 'detail': '密州'},
    '水调歌头': {'province': '山东', 'city': '诸城', 'detail': '密州'},
    '念奴娇': {'province': '湖北', 'city': '黄冈', 'detail': '赤壁'},
    '卜算子': {'province': '湖北', 'city': '黄冈', 'detail': '定慧院'},
    '临江仙': {'province': '湖北', 'city': '黄冈', 'detail': '黄州'},
    '望江南': {'province': '浙江', 'city': '杭州', 'detail': '杭州'},
    '青玉案': {'province': '江苏', 'city': '苏州', 'detail': '苏州'},
    '水龙吟': {'province': '江苏', 'city': '镇江', 'detail': '北固亭'},
    '浣溪沙': {'province': '湖北', 'city': '黄冈', 'detail': '黄州'},
    '如梦令': {'province': '浙江', 'city': '湖州', 'detail': '湖州'},
    '永遇乐': {'province': '江苏', 'city': '镇江', 'detail': '北固亭'},
    '西江月': {'province': '湖北', 'city': '黄冈', 'detail': '黄州'},
    '鹧鸪天': {'province': '湖北', 'city': '黄冈', 'detail': '黄州'},
    '少年游': {'province': '浙江', 'city': '杭州', 'detail': '杭州'},
    '木兰花': {'province': '浙江', 'city': '杭州', 'detail': '杭州'},
    '贺新郎': {'province': '广东', 'city': '惠州', 'detail': '惠州'},
    '满庭芳': {'province': '广东', 'city': '惠州', 'detail': '惠州'},

    # 苏辙
    '黄州快哉亭记': {'province': '湖北', 'city': '黄冈', 'detail': '快哉亭'},

    # 黄庭坚
    '清平乐': {'province': '江西', 'city': '修水', 'detail': '故乡'},
    '鹧鸪天': {'province': '江西', 'city': '修水', 'detail': '故乡'},
    '定风波': {'province': '江西', 'city': '修水', 'detail': '故乡'},
    '水调歌头': {'province': '江西', 'city': '修水', 'detail': '故乡'},
    '念奴娇': {'province': '江西', 'city': '修水', 'detail': '故乡'},

    # 秦观
    '鹊桥仙': {'province': '江苏', 'city': '苏州', 'detail': '苏州'},
    '如梦令': {'province': '江苏', 'city': '苏州', 'detail': '苏州'},
    '满庭芳': {'province': '浙江', 'city': '绍兴', 'detail': '山阳'},
    '踏莎行': {'province': '湖南', 'city': '长沙', 'detail': '郴州'},
    '望海潮': {'province': '江苏', 'city': '苏州', 'detail': '苏州'},
    '减字木兰花': {'province': '江苏', 'city': '苏州', 'detail': '苏州'},
    '画堂春': {'province': '江苏', 'city': '高邮', 'detail': '高邮'},

    # 贺铸
    '青玉案': {'province': '江苏', 'city': '苏州', 'detail': '苏州'},
    '鹧鸪天': {'province': '江苏', 'city': '苏州', 'detail': '苏州'},
    '临江仙': {'province': '江苏', 'city': '苏州', 'detail': '苏州'},
    '芳心苦': {'province': '江苏', 'city': '苏州', 'detail': '苏州'},
    '横塘路': {'province': '江苏', 'city': '苏州', 'detail': '横塘'},

    # 周邦彦
    '兰陵王': {'province': '浙江', 'city': '杭州', 'detail': '杭州'},
    '六丑': {'province': '浙江', 'city': '杭州', 'detail': '杭州'},
    '西河': {'province': '江苏', 'city': '南京', 'detail': '金陵'},
    '苏幕遮': {'province': '浙江', 'city': '杭州', 'detail': '杭州'},
    '少年游': {'province': '浙江', 'city': '杭州', 'detail': '杭州'},

    # 李清照
    '如梦令': {'province': '山东', 'city': '济南', 'detail': '济南'},
    '醉花阴': {'province': '山东', 'city': '济南', 'detail': '济南'},
    '声声慢': {'province': '浙江', 'city': '金华', 'detail': '金华'},
    '一剪梅': {'province': '浙江', 'city': '杭州', 'detail': '杭州'},
    '渔家傲': {'province': '江苏', 'city': '南京', 'detail': '南京'},
    '武陵春': {'province': '浙江', 'city': '金华', 'detail': '金华'},
    '点绛唇': {'province': '山东', 'city': '济南', 'detail': '济南'},
    '永遇乐': {'province': '山东', 'city': '济南', 'detail': '济南'},
    '夏日绝句': {'province': '山东', 'city': '济南', 'detail': '济南'},
    '凤凰台上忆吹箫': {'province': '山东', 'city': '济南', 'detail': '济南'},
    '念奴娇': {'province': '山东', 'city': '济南', 'detail': '济南'},
    '清平乐': {'province': '山东', 'city': '济南', 'detail': '济南'},
    '减字木兰花': {'province': '浙江', 'city': '杭州', 'detail': '杭州'},
    '行香子': {'province': '山东', 'city': '济南', 'detail': '济南'},
    '孤雁儿': {'province': '浙江', 'city': '杭州', 'detail': '杭州'},

    # 陆游
    '卜算子': {'province': '浙江', 'city': '绍兴', 'detail': '山驿'},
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
    '夜泊水村': {'province': '浙江', 'city': '绍兴', 'detail': '山阴'},
    '病起书怀': {'province': '四川', 'city': '成都', 'detail': '成都'},
    '金错刀行': {'province': '四川', 'city': '成都', 'detail': '成都'},
    '秋波媚': {'province': '四川', 'city': '成都', 'detail': '成都'},
    '汉宫春': {'province': '浙江', 'city': '绍兴', 'detail': '山阴'},
    '柳桥闻莺': {'province': '浙江', 'city': '绍兴', 'detail': '绍兴'},
    '追感往事': {'province': '浙江', 'city': '绍兴', 'detail': '山阴'},
    '梅花': {'province': '浙江', 'city': '绍兴', 'detail': '山阴'},
    '剑门道中遇微雨': {'province': '四川', 'city': '广元', 'detail': '剑门关'},
    '书愤': {'province': '浙江', 'city': '山阴', 'detail': '山阴'},
    '秋夜将晓出篱门迎凉': {'province': '浙江', 'city': '绍兴', 'detail': '山阴'},
    '夜游宫': {'province': '浙江', 'city': '杭州', 'detail': '杭州'},
    '鹊桥仙': {'province': '浙江', 'city': '绍兴', 'detail': '山阴'},
    '卜算子': {'province': '浙江', 'city': '绍兴', 'detail': '山驿'},
    '绣鸾凤花犯': {'province': '浙江', 'city': '绍兴', 'detail': '山阴'},

    # 范仲淹
    '渔家傲': {'province': '陕西', 'city': '延安', 'detail': '延州'},
    '苏幕遮': {'province': '河南', 'city': '开封', 'detail': '开封'},
    '御街行': {'province': '河南', 'city': '开封', 'detail': '开封'},
    '岳阳楼记': {'province': '湖南', 'city': '岳阳', 'detail': '岳阳楼'},
    '江上渔者': {'province': '江苏', 'city': '泰州', 'detail': '泰州'},
    '剔银灯': {'province': '江苏', 'city': '苏州', 'detail': '苏州'},

    # 欧阳修
    '醉翁亭记': {'province': '安徽', 'city': '滁州', 'detail': '醉翁亭'},
    '蝶恋花': {'province': '安徽', 'city': '滁州', 'detail': '滁州'},
    '生查子': {'province': '安徽', 'city': '滁州', 'detail': '元夕'},
    '踏莎行': {'province': '安徽', 'city': '滁州', 'detail': '滁州'},
    '玉楼春': {'province': '安徽', 'city': '滁州', 'detail': '滁州'},
    '朝中措': {'province': '安徽', 'city': '滁州', 'detail': '滁州'},
    '采桑子': {'province': '安徽', 'city': '滁州', 'detail': '琅琊山'},
    '诉衷情': {'province': '安徽', 'city': '滁州', 'detail': '滁州'},
    '临江仙': {'province': '安徽', 'city': '滁州', 'detail': '滁州'},
    '少年游': {'province': '安徽', 'city': '滁州', 'detail': '滁州'},
    '望江南': {'province': '安徽', 'city': '滁州', 'detail': '滁州'},

    # 晏殊
    '浣溪沙': {'province': '安徽', 'city': '宣城', 'detail': '宣州'},
    '蝶恋花': {'province': '江苏', 'city': '扬州', 'detail': '扬州'},
    '清平乐': {'province': '安徽', 'city': '宣城', 'detail': '宣州'},
    '木兰花': {'province': '安徽', 'city': '宣城', 'detail': '宣州'},
    '玉楼春': {'province': '安徽', 'city': '宣城', 'detail': '宣州'},
    '踏莎行': {'province': '安徽', 'city': '宣城', 'detail': '宣州'},
    '寓意': {'province': '安徽', 'city': '宣城', 'detail': '宣州'},
    '喜迁莺': {'province': '安徽', 'city': '宣城', 'detail': '宣州'},

    # 晏几道
    '鹧鸪天': {'province': '安徽', 'city': '宣城', 'detail': '宣州'},
    '临江仙': {'province': '安徽', 'city': '宣城', 'detail': '宣州'},
    '蝶恋花': {'province': '安徽', 'city': '宣城', 'detail': '宣州'},
    '清平乐': {'province': '安徽', 'city': '宣城', 'detail': '宣州'},
    '阮郎归': {'province': '安徽', 'city': '宣城', 'detail': '宣州'},
    '少年游': {'province': '安徽', 'city': '宣城', 'detail': '宣州'},
    '生查子': {'province': '安徽', 'city': '宣城', 'detail': '宣州'},
    '减字木兰花': {'province': '安徽', 'city': '宣城', 'detail': '宣州'},

    # 柳永
    '雨霖铃': {'province': '江苏', 'city': '南京', 'detail': '金陵'},
    '八声甘州': {'province': '浙江', 'city': '杭州', 'detail': '杭州'},
    '望海潮': {'province': '浙江', 'city': '杭州', 'detail': '杭州'},
    '鹤冲天': {'province': '江苏', 'city': '南京', 'detail': '金陵'},
    '定风波': {'province': '浙江', 'city': '杭州', 'detail': '杭州'},
    '少年游': {'province': '浙江', 'city': '杭州', 'detail': '杭州'},
    '戚氏': {'province': '河南', 'city': '开封', 'detail': '开封'},
    '夜半乐': {'province': '浙江', 'city': '杭州', 'detail': '杭州'},
    '玉蝴蝶': {'province': '湖南', 'city': '岳阳', 'detail': '岳阳'},
    '安公子': {'province': '河南', 'city': '开封', 'detail': '开封'},

    # 苏辙
    '调啸词': {'province': '河南', 'city': '许昌', 'detail': '许昌'},

    # 晁补之
    '洞仙歌': {'province': '山东', 'city': '济宁', 'detail': '泗上'},

    # 晁冲之
    '临江仙': {'province': '河南', 'city': '开封', 'detail': '开封'},

    # 叶梦得
    '八声甘州': {'province': '浙江', 'city': '湖州', 'detail': '湖州'},
    '点绛唇': {'province': '浙江', 'city': '湖州', 'detail': '湖州'},

    # 朱敦儒
    '鹧鸪天': {'province': '河南', 'city': '洛阳', 'detail': '洛阳'},
    '西江月': {'province': '河南', 'city': '洛阳', 'detail': '洛阳'},
    '好事近': {'province': '河南', 'city': '洛阳', 'detail': '洛阳'},
    '减字木兰花': {'province': '河南', 'city': '洛阳', 'detail': '洛阳'},
    '相见欢': {'province': '浙江', 'city': '嘉兴', 'detail': '嘉兴'},

    # 周紫芝
    '鹧鸪天': {'province': '安徽', 'city': '宣城', 'detail': '宣州'},
    '踏莎行': {'province': '安徽', 'city': '宣城', 'detail': '宣州'},
    '小重山': {'province': '安徽', 'city': '宣城', 'detail': '宣州'},
    '临江仙': {'province': '安徽', 'city': '宣城', 'detail': '宣州'},

    # 李甲
    '帝台春': {'province': '江苏', 'city': '苏州', 'detail': '苏州'},

    # 蒋元龙
    '好事近': {'province': '江苏', 'city': '苏州', 'detail': '苏州'},

    # 廖世美
    '烛影摇红': {'province': '浙江', 'city': '杭州', 'detail': '杭州'},

    # 辛弃疾
    '永遇乐': {'province': '江苏', 'city': '镇江', 'detail': '北固亭'},
    '破阵子': {'province': '江西', 'city': '上饶', 'detail': '带湖'},
    '菩萨蛮': {'province': '江西', 'city': '赣州', 'detail': '造口'},
    '清平乐': {'province': '江西', 'city': '上饶', 'detail': '带湖'},
    '西江月': {'province': '江西', 'city': '上饶', 'detail': '带湖'},
    '鹧鸪天': {'province': '江西', 'city': '上饶', 'detail': '带湖'},
    '丑奴儿': {'province': '江西', 'city': '上饶', 'detail': '带湖'},
    '青玉案': {'province': '江西', 'city': '上饶', 'detail': '带湖'},
    '水龙吟': {'province': '江苏', 'city': '镇江', 'detail': '北固亭'},
    '南乡子': {'province': '江西', 'city': '赣州', 'detail': '赣州'},
    '摸鱼儿': {'province': '湖南', 'city': '长沙', 'detail': '长沙'},
    '木兰花慢': {'province': '江苏', 'city': '南京', 'detail': '金陵'},
    '祝英台近': {'province': '浙江', 'city': '杭州', 'detail': '杭州'},
    '临江仙': {'province': '江西', 'city': '上饶', 'detail': '带湖'},
    '定风波': {'province': '江西', 'city': '上饶', 'detail': '带湖'},
    '沁园春': {'province': '江西', 'city': '上饶', 'detail': '带湖'},
    '贺新郎': {'province': '江西', 'city': '上饶', 'detail': '带湖'},
    '念奴娇': {'province': '江苏', 'city': '南京', 'detail': '金陵'},
    '满江红': {'province': '安徽', 'city': '黄山', 'detail': '黄山'},
    '瑞鹤仙': {'province': '江西', 'city': '上饶', 'detail': '带湖'},
    '汉宫春': {'province': '江西', 'city': '上饶', 'detail': '带湖'},
    '最高楼': {'province': '江西', 'city': '上饶', 'detail': '带湖'},

    # 陈亮
    '水调歌头': {'province': '浙江', 'city': '金华', 'detail': '金华'},
    '念奴娇': {'province': '浙江', 'city': '金华', 'detail': '金华'},
    '水龙吟': {'province': '浙江', 'city': '金华', 'detail': '金华'},
    '贺新郎': {'province': '浙江', 'city': '金华', 'detail': '金华'},
    '鹧鸪天': {'province': '浙江', 'city': '金华', 'detail': '金华'},
    '一丛花': {'province': '浙江', 'city': '金华', 'detail': '金华'},

    # 刘过
    '唐多令': {'province': '江苏', 'city': '苏州', 'detail': '苏州'},
    '沁园春': {'province': '江苏', 'city': '苏州', 'detail': '苏州'},
    '贺新郎': {'province': '浙江', 'city': '杭州', 'detail': '杭州'},
    '柳梢青': {'province': '江苏', 'city': '苏州', 'detail': '苏州'},

    # 姜夔
    '扬州慢': {'province': '江苏', 'city': '扬州', 'detail': '扬州'},
    '暗香': {'province': '江苏', 'city': '苏州', 'detail': '苏州'},
    '疏影': {'province': '江苏', 'city': '苏州', 'detail': '苏州'},
    '凄凉犯': {'province': '安徽', 'city': '合肥', 'detail': '合肥'},
    '淡黄柳': {'province': '江苏', 'city': '南京', 'detail': '金陵'},
    '长亭怨慢': {'province': '浙江', 'city': '杭州', 'detail': '杭州'},
    '齐天乐': {'province': '浙江', 'city': '杭州', 'detail': '杭州'},
    '点绛唇': {'province': '安徽', 'city': '黄山', 'detail': '黄山'},
    '踏莎行': {'province': '江苏', 'city': '苏州', 'detail': '苏州'},
    '浣溪沙': {'province': '安徽', 'city': '合肥', 'detail': '合肥'},
    '鹧鸪天': {'province': '浙江', 'city': '杭州', 'detail': '杭州'},
    '卖花声': {'province': '江苏', 'city': '扬州', 'detail': '扬州'},
    '杏花天影': {'province': '湖南', 'city': '长沙', 'detail': '长沙'},

    # 吴文英
    '风入松': {'province': '浙江', 'city': '杭州', 'detail': '杭州'},
    '八声甘州': {'province': '浙江', 'city': '杭州', 'detail': '杭州'},
    '唐多令': {'province': '浙江', 'city': '杭州', 'detail': '杭州'},
    '惜黄花慢': {'province': '江苏', 'city': '苏州', 'detail': '苏州'},
    '高阳台': {'province': '浙江', 'city': '杭州', 'detail': '杭州'},
    '望江南': {'province': '浙江', 'city': '杭州', 'detail': '杭州'},
    '点绛唇': {'province': '浙江', 'city': '杭州', 'detail': '杭州'},
    '夜游宫': {'province': '浙江', 'city': '杭州', 'detail': '杭州'},

    # 史达祖
    '绮罗香': {'province': '浙江', 'city': '杭州', 'detail': '杭州'},
    '双双燕': {'province': '浙江', 'city': '杭州', 'detail': '杭州'},
    '临江仙': {'province': '浙江', 'city': '杭州', 'detail': '杭州'},
    '东风第一枝': {'province': '浙江', 'city': '杭州', 'detail': '杭州'},
    '换巢鸾凤': {'province': '浙江', 'city': '杭州', 'detail': '杭州'},

    # 刘克庄
    '沁园春': {'province': '福建', 'city': '莆田', 'detail': '莆田'},
    '满江红': {'province': '福建', 'city': '莆田', 'detail': '莆田'},
    '贺新郎': {'province': '福建', 'city': '莆田', 'detail': '莆田'},
    '卜算子': {'province': '福建', 'city': '莆田', 'detail': '莆田'},
    '木兰花': {'province': '福建', 'city': '莆田', 'detail': '莆田'},

    # 张孝祥
    '六州歌头': {'province': '江苏', 'city': '南京', 'detail': '金陵'},
    '念奴娇': {'province': '湖北', 'city': '武汉', 'detail': '武昌'},
    '水调歌头': {'province': '安徽', 'city': '黄山', 'detail': '黄山'},
    '西江月': {'province': '湖北', 'city': '武汉', 'detail': '武昌'},
    '临江仙': {'province': '江苏', 'city': '南京', 'detail': '金陵'},

    # 张元干
    '贺新郎': {'province': '福建', 'city': '福州', 'detail': '福州'},
    '兰陵王': {'province': '浙江', 'city': '杭州', 'detail': '杭州'},
    '石州慢': {'province': '福建', 'city': '福州', 'detail': '福州'},
    '菩萨蛮': {'province': '福建', 'city': '福州', 'detail': '福州'},

    # 岳飞
    '满江红': {'province': '河南', 'city': '开封', 'detail': '开封'},
    '小重山': {'province': '浙江', 'city': '杭州', 'detail': '杭州'},
    '登池州翠微亭': {'province': '安徽', 'city': '池州', 'detail': '翠微亭'},
    '送紫岩张先生北伐': {'province': '浙江', 'city': '杭州', 'detail': '杭州'},

    # 文天祥
    '过零丁洋': {'province': '广东', 'city': '深圳', 'detail': '零丁洋'},
    '正气歌': {'province': '北京', 'city': '北京', 'detail': '狱中'},
    '酹江月': {'province': '江苏', 'city': '南京', 'detail': '金陵'},
    '沁园春': {'province': '广东', 'city': '惠州', 'detail': '惠州'},
    '扬子江': {'province': '江苏', 'city': '扬州', 'detail': '扬子江'},

    # 元曲 - 关汉卿
    '窦娥冤': {'province': '山西', 'city': '运城', 'detail': '山阳'},
    '单刀会': {'province': '湖北', 'city': '武汉', 'detail': '江夏'},
    '望江亭': {'province': '河南', 'city': '郑州', 'detail': '郑州'},
    '调风月': {'province': '北京', 'city': '北京', 'detail': '大都'},
    '救风尘': {'province': '北京', 'city': '北京', 'detail': '大都'},

    # 元曲 - 马致远
    '汉宫秋': {'province': '北京', 'city': '北京', 'detail': '大都'},
    '青衫泪': {'province': '江西', 'city': '九江', 'detail': '浔阳江'},
    '任风子': {'province': '陕西', 'city': '华山', 'detail': '华山'},
    '荐福碑': {'province': '江西', 'city': '饶州', 'detail': '饶州'},

    # 元曲 - 王实甫
    '西厢记': {'province': '山西', 'city': '永济', 'detail': '普救寺'},
    '丽春堂': {'province': '北京', 'city': '北京', 'detail': '大都'},

    # 元曲 - 白朴
    '墙头马上': {'province': '河南', 'city': '洛阳', 'detail': '洛阳'},
    '梧桐雨': {'province': '陕西', 'city': '临潼', 'detail': '华清宫'},

    # 元曲 - 郑光祖
    '倩女离魂': {'province': '山东', 'city': '济宁', 'detail': '泰安'},
    '王粲登楼': {'province': '湖北', 'city': '武汉', 'detail': '江夏'},

    # 元曲 - 纪君祥
    '赵氏孤儿': {'province': '山西', 'city': '太原', 'detail': '太原'},

    # 元曲 - 张养浩
    '山坡羊': {'province': '陕西', 'city': '潼关', 'detail': '潼关'},
    '朱砂担': {'province': '河南', 'city': '开封', 'detail': '开封'},

    # 元曲 - 乔吉
    '两世姻缘': {'province': '陕西', 'city': '西安', 'detail': '西安'},
    '扬州梦': {'province': '江苏', 'city': '扬州', 'detail': '扬州'},

    # 元曲 - 睢景臣
    '高祖还乡': {'province': '江苏', 'city': '徐州', 'detail': '徐州'},

    # 明清 - 高启
    '梅花': {'province': '江苏', 'city': '苏州', 'detail': '苏州'},
    '秋柳': {'province': '江苏', 'city': '南京', 'detail': '金陵'},
    '天平山': {'province': '江苏', 'city': '苏州', 'detail': '苏州'},

    # 明清 - 唐寅
    '桃花庵歌': {'province': '江苏', 'city': '苏州', 'detail': '桃花庵'},
    '言志': {'province': '江苏', 'city': '苏州', 'detail': '苏州'},
    '落花诗': {'province': '江苏', 'city': '苏州', 'detail': '苏州'},

    # 明清 - 祝枝山
    '首夏山中行吟': {'province': '江苏', 'city': '苏州', 'detail': '苏州'},

    # 明清 - 文徵明
    '满江红': {'province': '江苏', 'city': '苏州', 'detail': '苏州'},

    # 明清 - 王世贞
    '登太白楼': {'province': '山东', 'city': '济宁', 'detail': '太白楼'},

    # 明清 - 袁宏道
    '听雨': {'province': '湖北', 'city': '公安', 'detail': '公安'},

    # 明清 - 张岱
    '湖心亭看雪': {'province': '浙江', 'city': '杭州', 'detail': '西湖'},

    # 明清 - 郑板桥
    '竹石': {'province': '浙江', 'city': '杭州', 'detail': '杭州'},
    '题画兰': {'province': '江苏', 'city': '兴化', 'detail': '兴化'},
    '道情': {'province': '江苏', 'city': '兴化', 'detail': '兴化'},
    '予告归里': {'province': '江苏', 'city': '兴化', 'detail': '兴化'},

    # 明清 - 龚自珍
    '己亥杂诗': {'province': '浙江', 'city': '杭州', 'detail': '杭州'},
    '咏史': {'province': '江苏', 'city': '苏州', 'detail': '苏州'},
    '病梅馆记': {'province': '浙江', 'city': '杭州', 'detail': '杭州'},

    # 明清 - 林则徐
    '赴戍登程口占示家人': {'province': '新疆', 'city': '伊犁', 'detail': '伊犁'},

    # 明清 - 黄遵宪
    '今别离': {'province': '广东', 'city': '梅州', 'detail': '梅州'},

    # 明清 - 秋瑾
    '满江红': {'province': '浙江', 'city': '绍兴', 'detail': '绍兴'},
    '鹧鸪天': {'province': '浙江', 'city': '绍兴', 'detail': '绍兴'},
    '对酒': {'province': '浙江', 'city': '绍兴', 'detail': '绍兴'},

    # 其他常见诗词
    '池边': {'province': '安徽', 'city': '宣城', 'detail': '宣州'},
    '陪侍郎叔游洞庭湖醉后': {'province': '湖南', 'city': '岳阳', 'detail': '洞庭湖'},
    '采莲曲': {'province': '陕西', 'city': '华州', 'detail': '华州'},
    '寒食': {'province': '陕西', 'city': '长安', 'detail': '长安'},
    '代悲白头翁': {'province': '河南', 'city': '洛阳', 'detail': '洛阳'},
    '望洞庭湖': {'province': '湖南', 'city': '岳阳', 'detail': '洞庭湖'},
    '青玉案·元夕': {'province': '北京', 'city': '北京', 'detail': '大都'},
    '定风波·南海归赠王定国侍人寓娘': {'province': '广东', 'city': '惠州', 'detail': '惠州'},
    '桂枝香': {'province': '江苏', 'city': '南京', 'detail': '金陵'},
    '念奴娇': {'province': '湖北', 'city': '黄冈', 'detail': '赤壁'},
    '六州歌头': {'province': '浙江', 'city': '杭州', 'detail': '杭州'},
    '绮罗香': {'province': '浙江', 'city': '杭州', 'detail': '杭州'},
    '双双燕': {'province': '浙江', 'city': '杭州', 'detail': '杭州'},
    '风入松': {'province': '浙江', 'city': '杭州', 'detail': '杭州'},
    '摸鱼儿': {'province': '湖南', 'city': '长沙', 'detail': '郴州'},
    '天净沙·春': {'province': '山西', 'city': '运城', 'detail': '运城'},
    '天净沙·夏': {'province': '山西', 'city': '运城', 'detail': '运城'},
    '天净沙·冬': {'province': '山西', 'city': '运城', 'detail': '运城'},
    '遗悲怀': {'province': '河南', 'city': '洛阳', 'detail': '洛阳'},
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

            for title, location in ADDITIONAL_LOCATIONS.items():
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
