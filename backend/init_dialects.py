#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
方言数据初始化脚本
初始化中国方言大类和小类数据
"""

import sys
import os
sys.path.insert(0, os.path.dirname(__file__))

from main import Base, engine, SessionLocal, DialectGroup, Dialect

# 10大方言大类和子方言数据
DIALECT_DATA = [
    # 1. 官话方言
    {
        "code": "guanhua",
        "name": "官话方言",
        "color": "#667eea",
        "region": "长江以北及西南广大区域（70%以上）",
        "description": "官话方言是汉语中使用人数最多、分布最广的方言，主要分布在中国北方和西南地区。",
        "population_ratio": "约70%",
        "dialects": [
            {"code": "beijing", "name": "北京话", "sub_name": "京片子", "province": "北京", "city": "北京", "features": "儿化音多，声调简单"},
            {"code": "northeast", "name": "东北话", "sub_name": "东北官话", "province": "辽宁,吉林,黑龙江", "city": "沈阳,哈尔滨,长春", "features": "语调直爽，翘舌音发达"},
            {"code": "shandong", "name": "山东话", "sub_name": "齐鲁方言", "province": "山东", "city": "济南,青岛,烟台", "features": "声母平翘舌分明，声调丰富"},
            {"code": "henan", "name": "河南话", "sub_name": "中原官话", "province": "河南", "city": "郑州,洛阳,开封", "features": "声调平稳，易于理解"},
            {"code": "sichuan", "name": "四川话", "sub_name": "西南官话", "province": "四川,重庆", "city": "成都,重庆", "features": "语调柔和，词汇独特"},
            {"code": "yunnan", "name": "云南话", "sub_name": "西南官话云南片", "province": "云南", "city": "昆明,大理,丽江", "features": "语调平缓，保留古汉语特点"},
            {"code": "guizhou", "name": "贵州话", "sub_name": "西南官话贵黔片", "province": "贵州", "city": "贵阳,遵义", "features": "声母简化，声调较少"},
            {"code": "hubei", "name": "湖北话", "sub_name": "西南官话武天片", "province": "湖北", "city": "武汉,宜昌", "features": "语调较快，平翘舌混用"},
            {"code": "huabei", "name": "华北官话", "sub_name": "北方方言", "province": "河北,山西,内蒙古", "city": "石家庄,太原,呼和浩特", "features": "标准普通话基础"},
        ]
    },
    # 2. 吴方言
    {
        "code": "wu",
        "name": "吴方言",
        "color": "#4facfe",
        "region": "上海、浙江、江苏南部（8.4%）",
        "description": "吴方言主要分布在江浙沪地区，保留了很多古汉语特点，尤其是浊音系统。",
        "population_ratio": "约8.4%",
        "dialects": [
            {"code": "shanghai", "name": "上海话", "sub_name": "沪语", "province": "上海", "city": "上海", "features": "声调复杂，保留入声"},
            {"code": "suzhou", "name": "苏州话", "sub_name": "苏白", "province": "江苏", "city": "苏州,无锡", "features": "语调婉转，声母清浊分明"},
            {"code": "hangzhou", "name": "杭州话", "sub_name": "杭绍话", "province": "浙江", "city": "杭州,绍兴", "features": "受官话影响较大"},
            {"code": "ningbo", "name": "宁波话", "sub_name": "甬语", "province": "浙江", "city": "宁波,舟山", "features": "声调保留完整入声"},
            {"code": "wenzhou", "name": "温州话", "sub_name": "瓯语", "province": "浙江", "city": "温州", "features": "语音复杂，被称为'鬼话'"},
            {"code": "shaoxing", "name": "绍兴话", "sub_name": "越语", "province": "浙江", "city": "绍兴", "features": "语调软糯，声母丰富"},
        ]
    },
    # 3. 粤方言
    {
        "code": "yue",
        "name": "粤方言",
        "color": "#f5576c",
        "region": "广东、广西东南部（5%）",
        "description": "粤方言主要分布在广东、广西、香港、澳门等地，保留了较多古汉语成分。",
        "population_ratio": "约5%",
        "dialects": [
            {"code": "guangzhou", "name": "广州话", "sub_name": "粤语、广府话", "province": "广东", "city": "广州,佛山,深圳", "features": "六声九调，保留入声"},
            {"code": "hongkong", "name": "香港话", "sub_name": "港式粤语", "province": "香港", "city": "香港", "features": "融合英语词汇"},
            {"code": "macau", "name": "澳门话", "sub_name": "澳门粤语", "province": "澳门", "city": "澳门", "features": "与广州话相近"},
            {"code": "taishan", "name": "台山话", "sub_name": "四邑话", "province": "广东", "city": "江门,台山", "features": "语音独特，难懂"},
            {"code": "nanning", "name": "南宁话", "sub_name": "邕浔话", "province": "广西", "city": "南宁,梧州", "features": "受桂柳官话影响"},
        ]
    },
    # 4. 闽方言
    {
        "code": "min",
        "name": "闽方言",
        "color": "#4fd1c5",
        "region": "福建、台湾、广东潮汕（5-6%）",
        "description": "闽方言主要分布在福建、台湾和潮汕地区，是汉语中语音系统最复杂的方言之一。",
        "population_ratio": "约5-6%",
        "dialects": [
            {"code": "fuzhou", "name": "福州话", "sub_name": "闽东话", "province": "福建", "city": "福州,宁德", "features": "声母保留古音特点"},
            {"code": "xiamen", "name": "厦门话", "sub_name": "闽南话", "province": "福建,台湾", "city": "厦门,泉州,漳州", "features": "声调复杂，保留古汉语"},
            {"code": "taiwan", "name": "台湾话", "sub_name": "台语", "province": "台湾", "city": "台北,高雄", "features": "融合闽南语与本地方言"},
            {"code": "chaoshan", "name": "潮汕话", "sub_name": "潮州话、闽南语", "province": "广东", "city": "潮州,汕头,揭阳", "features": "语音独特，词汇丰富"},
            {"code": "putian", "name": "莆仙话", "sub_name": "闽南语分支", "province": "福建", "city": "莆田,仙游", "features": "介于闽东闽南之间"},
        ]
    },
    # 5. 客家方言
    {
        "code": "kejia",
        "name": "客家方言",
        "color": "#ed8936",
        "region": "粤东、闽西、赣南、台湾（4%）",
        "description": "客家方言主要分布在华南客家地区，是客家人的主要语言，保留了较多古汉语特点。",
        "population_ratio": "约4%",
        "dialects": [
            {"code": "meizhou", "name": "梅州话", "sub_name": "客家话", "province": "广东", "city": "梅州,惠州", "features": "客家话的代表口音"},
            {"code": "huizhou", "name": "惠州话", "sub_name": "客家话", "province": "广东", "city": "惠州", "features": "接近梅州话"},
            {"code": "ganxi", "name": "赣南客家话", "sub_name": "客家话", "province": "江西", "city": "赣州,龙南", "features": "受赣语影响"},
            {"code": "minxi", "name": "闽西客家话", "sub_name": "客家话", "province": "福建", "city": "龙岩,三明", "features": "保留较多古音"},
            {"code": "taiwan_hakka", "name": "台湾客家话", "sub_name": "客语", "province": "台湾", "city": "桃园,新竹,苗栗", "features": "融合多地客家话特点"},
            {"code": "sichuan_hakka", "name": "四川客家话", "sub_name": "客家话", "province": "四川", "city": "成都,内江", "features": "湖广填川移民带来"},
        ]
    },
    # 6. 湘方言
    {
        "code": "xiang",
        "name": "湘方言",
        "color": "#9b59b6",
        "region": "湖南大部（5%）",
        "description": "湘方言主要分布在湖南省境内，受官话影响较大，内部差异明显。",
        "population_ratio": "约5%",
        "dialects": [
            {"code": "changsha", "name": "长沙话", "sub_name": "湘语长益片", "province": "湖南", "city": "长沙,株洲,湘潭", "features": "湘方言的代表"},
            {"code": "xiangyin", "name": "湘乡话", "sub_name": "湘语娄邵片", "province": "湖南", "city": "湘乡,娄底,邵阳", "features": "语音与长益片差异大"},
            {"code": "yueyang", "name": "岳阳话", "sub_name": "湘语长益片", "province": "湖南", "city": "岳阳", "features": "受赣语影响"},
            {"code": "hengyang", "name": "衡阳话", "sub_name": "湘语衡州片", "province": "湖南", "city": "衡阳", "features": "声调特点明显"},
        ]
    },
    # 7. 赣方言
    {
        "code": "gan",
        "name": "赣方言",
        "color": "#34495e",
        "region": "江西大部、湖南东部（2.4%）",
        "description": "赣方言主要分布在江西省境内，与湘方言、客家话有密切关系。",
        "population_ratio": "约2.4%",
        "dialects": [
            {"code": "nanchang", "name": "南昌话", "sub_name": "赣语昌都片", "province": "江西", "city": "南昌,九江", "features": "赣方言的代表"},
            {"code": "yichun", "name": "宜春话", "sub_name": "赣语宜浏片", "province": "江西", "city": "宜春,萍乡", "features": "声母保留入声"},
            {"code": "jian", "name": "吉安话", "sub_name": "赣语吉茶片", "province": "江西", "city": "吉安", "features": "语调独特"},
            {"code": "fuzhou_gan", "name": "抚州话", "sub_name": "赣语抚广片", "province": "江西", "city": "抚州", "features": "保留较多古音"},
            {"code": "shanghai_gan", "name": "上海赣语", "sub_name": "赣语", "province": "上海", "city": "上海", "features": "移民带来的方言"},
        ]
    },
    # 8. 晋语
    {
        "code": "jin",
        "name": "晋语",
        "color": "#e74c3c",
        "region": "山西、内蒙古西部、陕西北部",
        "description": "晋语主要分布在山西省及周边地区，保留了入声，是北方地区唯一保留入声的方言。",
        "population_ratio": "约1.5%",
        "dialects": [
            {"code": "taiyuan", "name": "太原话", "sub_name": "晋语并州片", "province": "山西", "city": "太原,晋中", "features": "晋语的代表"},
            {"code": "datong", "name": "大同话", "sub_name": "晋语五台片", "province": "山西", "city": "大同,朔州", "features": "声调独特"},
            {"code": "linfen", "name": "临汾话", "sub_name": "晋语吕梁片", "province": "山西", "city": "临汾,吕梁", "features": "保留入声"},
            {"code": "yuncheng", "name": "运城话", "sub_name": "晋语汾河片", "province": "山西", "city": "运城", "features": "受中原官话影响"},
            {"code": "hohhot_jin", "name": "呼和浩特晋语", "sub_name": "晋语", "province": "内蒙古", "city": "呼和浩特", "features": "移民带来的晋语"},
        ]
    },
    # 9. 徽语
    {
        "code": "hui",
        "name": "徽语",
        "color": "#1abc9c",
        "region": "安徽南部、浙江西部",
        "description": "徽语主要分布在古徽州地区，包括安徽黄山、浙江杭州等地，语音系统复杂。",
        "population_ratio": "约0.5%",
        "dialects": [
            {"code": "huangshan", "name": "黄山话", "sub_name": "徽语祁婺片", "province": "安徽", "city": "黄山,宣城", "features": "徽语的代表"},
            {"code": "she", "name": "歙县话", "sub_name": "徽语歙绩片", "province": "安徽", "city": "歙县", "features": "语音复杂"},
            {"code": "qimen", "name": "祁门话", "sub_name": "徽语祁婺片", "province": "安徽", "city": "祁门", "features": "保留古音特点"},
            {"code": "jixi", "name": "绩溪话", "sub_name": "徽语歙绩片", "province": "安徽", "city": "绩溪", "features": "胡适的家乡话"},
            {"code": "chunnan", "name": "淳安话", "sub_name": "徽语严州片", "province": "浙江", "city": "淳安", "features": "受吴语影响"},
        ]
    },
    # 10. 平话
    {
        "code": "pinghua",
        "name": "平话",
        "color": "#95a5a6",
        "region": "广西部分地区",
        "description": "平话主要分布在广西桂南地区，是一种独立的汉语方言，与粤语有密切关系。",
        "population_ratio": "约0.2%",
        "dialects": [
            {"code": "nanning_ping", "name": "南宁平话", "sub_name": "桂南平话", "province": "广西", "city": "南宁,贵港", "features": "平话的代表"},
            {"code": "guilin_ping", "name": "桂林平话", "sub_name": "桂北平话", "province": "广西", "city": "桂林,柳州", "features": "受官话影响"},
            {"code": "liuzhou", "name": "柳州平话", "sub_name": "桂北平话", "province": "广西", "city": "柳州", "features": "语音独特"},
            {"code": "guigang", "name": "贵港平话", "sub_name": "桂南平话", "province": "广西", "city": "贵港", "features": "保留平话特点"},
        ]
    },
]


def init_dialects():
    """初始化方言数据"""
    db = SessionLocal()
    try:
        # 检查是否已有数据
        existing_count = db.query(DialectGroup).count()
        if existing_count > 0:
            print(f"方言数据已存在，共 {existing_count} 个大类")
            return

        print("开始初始化方言数据...")

        for group_data in DIALECT_DATA:
            # 创建方言大类
            group = DialectGroup(
                code=group_data["code"],
                name=group_data["name"],
                color=group_data.get("color", "#667eea"),
                region=group_data.get("region", ""),
                description=group_data.get("description", ""),
                population_ratio=group_data.get("population_ratio", ""),
                sort_order=DIALECT_DATA.index(group_data)
            )
            db.add(group)
            db.flush()  # 获取group.id

            # 创建子方言
            for i, dialect_data in enumerate(group_data.get("dialects", [])):
                dialect = Dialect(
                    group_id=group.id,
                    code=dialect_data["code"],
                    name=dialect_data["name"],
                    sub_name=dialect_data.get("sub_name"),
                    color=group.color,
                    province=dialect_data.get("province"),
                    city=dialect_data.get("city"),
                    features=dialect_data.get("features", ""),
                    sort_order=i
                )
                db.add(dialect)

        db.commit()
        print(f"方言数据初始化成功！共导入 {len(DIALECT_DATA)} 个大类")

        # 验证数据
        group_count = db.query(DialectGroup).count()
        dialect_count = db.query(Dialect).count()
        print(f"大类: {group_count}, 小类: {dialect_count}")

    except Exception as e:
        db.rollback()
        print(f"初始化方言数据失败: {e}")
        raise
    finally:
        db.close()


if __name__ == "__main__":
    init_dialects()
