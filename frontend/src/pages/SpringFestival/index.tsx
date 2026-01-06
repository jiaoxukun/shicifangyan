// 春节方言朗诵活动页面
import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Row,
  Col,
  Card,
  Typography,
  Button,
  Space,
  Tag,
  Modal,
  Select,
  Input,
  Radio,
  Progress,
  App,
} from 'antd';
import {
  AudioOutlined,
  PlayCircleOutlined,
  SoundOutlined,
  EnvironmentOutlined,
  DownloadOutlined,
  GiftOutlined,
  FireOutlined,
  LeftOutlined,
  CheckOutlined,
  CloseOutlined,
  StarOutlined,
} from '@ant-design/icons';
import { QRCodeSVG } from 'qrcode.react';
import { generatePoster } from '@/components/Poster/posterUtils';
import { useUserStore, useCardStore } from '@/store';
import { type GeneratedCard } from '@/types';
import styles from './SpringFestival.module.css';

const { Title, Text, Paragraph } = Typography;
const { TextArea } = Input;

// 春节主题诗词列表
const SPRING_FESTIVAL_POEMS = [
  {
    id: 1,
    title: '元日',
    author: '王安石',
    dynasty: '宋',
    content: '爆竹声中一岁除，春风送暖入屠苏。\n千门万户曈曈日，总把新桃换旧符。',
    tags: ['春节', '新年', '爆竹'],
  },
  {
    id: 1210,
    title: '除夜',
    author: '文天祥',
    dynasty: '宋',
    content: '乾坤空落落，岁月去堂堂。\n末路惊风雨，穷边饱雪霜。\n命随年欲尽，身与世俱忘。\n无复屠苏梦，挑灯夜未央。',
    tags: ['除夕', '春节', '团圆'],
  },
  {
    id: 1203,
    title: '拜年',
    author: '白朴',
    dynasty: '元',
    content: '不求见面惟通谒，名纸朝来满敝庐。\n我亦随人投数纸，世情嫌简不嫌虚。',
    tags: ['拜年', '春节', '习俗'],
  },
  {
    id: 1211,
    title: '甲午元旦',
    author: '孔尚任',
    dynasty: '清',
    content: '萧疏白发不盈颠，守岁围炉竟废眠。\n剪烛催干消夜酒，倾囊分遍买春钱。\n听烧爆竹童心在，看换桃符老兴偏。\n鼓角梅花添一部，五更欢笑拜新年。',
    tags: ['元旦', '春节', '守岁'],
  },
  {
    id: 1212,
    title: '田家元日',
    author: '孟浩然',
    dynasty: '唐',
    content: '昨夜斗回北，今朝岁起东。\n我年已强仕，无禄尚忧农。\n桑野就耕父，荷锄随牧童。\n田家占气候，共说此年丰。',
    tags: ['元日', '春节', '农事'],
  },
  {
    id: 1213,
    title: '新年作',
    author: '刘长卿',
    dynasty: '唐',
    content: '乡心新岁切，天畔独潸然。\n老至居人下，春归在客先。\n岭猿同旦暮，江柳共风烟。\n已似长沙傅，从今又几年。',
    tags: ['新年', '思乡', '春节'],
  },
];

// 省份列表
const PROVINCE_OPTIONS = [
  { value: '北京', label: '北京市' },
  { value: '上海', label: '上海市' },
  { value: '天津', label: '天津市' },
  { value: '重庆', label: '重庆市' },
  { value: '河北', label: '河北省' },
  { value: '山西', label: '山西省' },
  { value: '辽宁', label: '辽宁省' },
  { value: '吉林', label: '吉林省' },
  { value: '黑龙江', label: '黑龙江省' },
  { value: '江苏', label: '江苏省' },
  { value: '浙江', label: '浙江省' },
  { value: '安徽', label: '安徽省' },
  { value: '福建', label: '福建省' },
  { value: '江西', label: '江西省' },
  { value: '山东', label: '山东省' },
  { value: '河南', label: '河南省' },
  { value: '湖北', label: '湖北省' },
  { value: '湖南', label: '湖南省' },
  { value: '广东', label: '广东省' },
  { value: '海南', label: '海南省' },
  { value: '四川', label: '四川省' },
  { value: '贵州', label: '贵州省' },
  { value: '云南', label: '云南省' },
  { value: '陕西', label: '陕西省' },
  { value: '甘肃', label: '甘肃省' },
  { value: '青海', label: '青海省' },
  { value: '内蒙古', label: '内蒙古自治区' },
  { value: '广西', label: '广西壮族自治区' },
  { value: '西藏', label: '西藏自治区' },
  { value: '宁夏', label: '宁夏回族自治区' },
  { value: '新疆', label: '新疆维吾尔自治区' },
  { value: '香港', label: '香港特别行政区' },
  { value: '澳门', label: '澳门特别行政区' },
  { value: '台湾', label: '台湾省' },
];

// 城市列表（按省份分组）
const CITY_OPTIONS: Record<string, { value: string; label: string }[]> = {
  北京: [
    { value: '北京市', label: '北京市' },
  ],
  上海: [
    { value: '上海市', label: '上海市' },
  ],
  天津: [
    { value: '天津市', label: '天津市' },
  ],
  重庆: [
    { value: '重庆市', label: '重庆市' },
  ],
  河北: [
    { value: '石家庄', label: '石家庄市' },
    { value: '唐山', label: '唐山市' },
    { value: '秦皇岛', label: '秦皇岛市' },
    { value: '邯郸', label: '邯郸市' },
    { value: '邢台', label: '邢台市' },
    { value: '保定', label: '保定市' },
    { value: '张家口', label: '张家口市' },
    { value: '承德', label: '承德市' },
    { value: '沧州', label: '沧州市' },
    { value: '廊坊', label: '廊坊市' },
    { value: '衡水', label: '衡水市' },
  ],
  山西: [
    { value: '太原', label: '太原市' },
    { value: '大同', label: '大同市' },
    { value: '阳泉', label: '阳泉市' },
    { value: '长治', label: '长治市' },
    { value: '晋城', label: '晋城市' },
    { value: '朔州', label: '朔州市' },
    { value: '晋中', label: '晋中市' },
    { value: '运城', label: '运城市' },
    { value: '忻州', label: '忻州市' },
    { value: '临汾', label: '临汾市' },
    { value: '吕梁', label: '吕梁市' },
  ],
  辽宁: [
    { value: '沈阳', label: '沈阳市' },
    { value: '大连', label: '大连市' },
    { value: '鞍山', label: '鞍山市' },
    { value: '抚顺', label: '抚顺市' },
    { value: '本溪', label: '本溪市' },
    { value: '丹东', label: '丹东市' },
    { value: '锦州', label: '锦州市' },
    { value: '营口', label: '营口市' },
    { value: '阜新', label: '阜新市' },
    { value: '辽阳', label: '辽阳市' },
    { value: '盘锦', label: '盘锦市' },
    { value: '铁岭', label: '铁岭市' },
    { value: '朝阳', label: '朝阳市' },
    { value: '葫芦岛', label: '葫芦岛市' },
  ],
  吉林: [
    { value: '长春', label: '长春市' },
    { value: '吉林', label: '吉林市' },
    { value: '四平', label: '四平市' },
    { value: '辽源', label: '辽源市' },
    { value: '通化', label: '通化市' },
    { value: '白山', label: '白山市' },
    { value: '松原', label: '松原市' },
    { value: '白城', label: '白城市' },
    { value: '延边', label: '延边朝鲜族自治州' },
  ],
  黑龙江: [
    { value: '哈尔滨', label: '哈尔滨市' },
    { value: '齐齐哈尔', label: '齐齐哈尔市' },
    { value: '鸡西', label: '鸡西市' },
    { value: '鹤岗', label: '鹤岗市' },
    { value: '双鸭山', label: '双鸭山市' },
    { value: '大庆', label: '大庆市' },
    { value: '伊春', label: '伊春市' },
    { value: '佳木斯', label: '佳木斯市' },
    { value: '七台河', label: '七台河市' },
    { value: '牡丹江', label: '牡丹江市' },
    { value: '黑河', label: '黑河市' },
    { value: '绥化', label: '绥化市' },
    { value: '大兴安岭', label: '大兴安岭地区' },
  ],
  江苏: [
    { value: '南京', label: '南京市' },
    { value: '无锡', label: '无锡市' },
    { value: '徐州', label: '徐州市' },
    { value: '常州', label: '常州市' },
    { value: '苏州', label: '苏州市' },
    { value: '南通', label: '南通市' },
    { value: '连云港', label: '连云港市' },
    { value: '淮安', label: '淮安市' },
    { value: '盐城', label: '盐城市' },
    { value: '扬州', label: '扬州市' },
    { value: '镇江', label: '镇江市' },
    { value: '泰州', label: '泰州市' },
    { value: '宿迁', label: '宿迁市' },
  ],
  浙江: [
    { value: '杭州', label: '杭州市' },
    { value: '宁波', label: '宁波市' },
    { value: '温州', label: '温州市' },
    { value: '嘉兴', label: '嘉兴市' },
    { value: '湖州', label: '湖州市' },
    { value: '绍兴', label: '绍兴市' },
    { value: '金华', label: '金华市' },
    { value: '衢州', label: '衢州市' },
    { value: '舟山', label: '舟山市' },
    { value: '台州', label: '台州市' },
    { value: '丽水', label: '丽水市' },
  ],
  安徽: [
    { value: '合肥', label: '合肥市' },
    { value: '芜湖', label: '芜湖市' },
    { value: '蚌埠', label: '蚌埠市' },
    { value: '淮南', label: '淮南市' },
    { value: '马鞍山', label: '马鞍山市' },
    { value: '淮北', label: '淮北市' },
    { value: '铜陵', label: '铜陵市' },
    { value: '安庆', label: '安庆市' },
    { value: '黄山', label: '黄山市' },
    { value: '滁州', label: '滁州市' },
    { value: '阜阳', label: '阜阳市' },
    { value: '宿州', label: '宿州市' },
    { value: '六安', label: '六安市' },
    { value: '亳州', label: '亳州市' },
    { value: '池州', label: '池州市' },
    { value: '宣城', label: '宣城市' },
  ],
  福建: [
    { value: '福州', label: '福州市' },
    { value: '厦门', label: '厦门市' },
    { value: '莆田', label: '莆田市' },
    { value: '三明', label: '三明市' },
    { value: '泉州', label: '泉州市' },
    { value: '漳州', label: '漳州市' },
    { value: '南平', label: '南平市' },
    { value: '龙岩', label: '龙岩市' },
    { value: '宁德', label: '宁德市' },
  ],
  江西: [
    { value: '南昌', label: '南昌市' },
    { value: '景德镇', label: '景德镇市' },
    { value: '萍乡', label: '萍乡市' },
    { value: '九江', label: '九江市' },
    { value: '新余', label: '新余市' },
    { value: '鹰潭', label: '鹰潭市' },
    { value: '赣州', label: '赣州市' },
    { value: '吉安', label: '吉安市' },
    { value: '宜春', label: '宜春市' },
    { value: '抚州', label: '抚州市' },
    { value: '上饶', label: '上饶市' },
  ],
  山东: [
    { value: '济南', label: '济南市' },
    { value: '青岛', label: '青岛市' },
    { value: '淄博', label: '淄博市' },
    { value: '枣庄', label: '枣庄市' },
    { value: '东营', label: '东营市' },
    { value: '烟台', label: '烟台市' },
    { value: '潍坊', label: '潍坊市' },
    { value: '济宁', label: '济宁市' },
    { value: '泰安', label: '泰安市' },
    { value: '威海', label: '威海市' },
    { value: '日照', label: '日照市' },
    { value: '临沂', label: '临沂市' },
    { value: '德州', label: '德州市' },
    { value: '聊城', label: '聊城市' },
    { value: '滨州', label: '滨州市' },
    { value: '菏泽', label: '菏泽市' },
  ],
  河南: [
    { value: '郑州', label: '郑州市' },
    { value: '开封', label: '开封市' },
    { value: '洛阳', label: '洛阳市' },
    { value: '平顶山', label: '平顶山市' },
    { value: '安阳', label: '安阳市' },
    { value: '鹤壁', label: '鹤壁市' },
    { value: '新乡', label: '新乡市' },
    { value: '焦作', label: '焦作市' },
    { value: '濮阳', label: '濮阳市' },
    { value: '许昌', label: '许昌市' },
    { value: '漯河', label: '漯河市' },
    { value: '三门峡', label: '三门峡市' },
    { value: '南阳', label: '南阳市' },
    { value: '商丘', label: '商丘市' },
    { value: '信阳', label: '信阳市' },
    { value: '周口', label: '周口市' },
    { value: '驻马店', label: '驻马店市' },
    { value: '济源', label: '济源市' },
  ],
  湖北: [
    { value: '武汉', label: '武汉市' },
    { value: '黄石', label: '黄石市' },
    { value: '十堰', label: '十堰市' },
    { value: '宜昌', label: '宜昌市' },
    { value: '襄阳', label: '襄阳市' },
    { value: '鄂州', label: '鄂州市' },
    { value: '荆门', label: '荆门市' },
    { value: '孝感', label: '孝感市' },
    { value: '荆州', label: '荆州市' },
    { value: '黄冈', label: '黄冈市' },
    { value: '咸宁', label: '咸宁市' },
    { value: '随州', label: '随州市' },
    { value: '恩施', label: '恩施土家族苗族自治州' },
    { value: '仙桃', label: '仙桃市' },
    { value: '潜江', label: '潜江市' },
    { value: '天门', label: '天门市' },
    { value: '神农架', label: '神农架林区' },
  ],
  湖南: [
    { value: '长沙', label: '长沙市' },
    { value: '株洲', label: '株洲市' },
    { value: '湘潭', label: '湘潭市' },
    { value: '衡阳', label: '衡阳市' },
    { value: '邵阳', label: '邵阳市' },
    { value: '岳阳', label: '岳阳市' },
    { value: '常德', label: '常德市' },
    { value: '张家界', label: '张家界市' },
    { value: '益阳', label: '益阳市' },
    { value: '郴州', label: '郴州市' },
    { value: '永州', label: '永州市' },
    { value: '怀化', label: '怀化市' },
    { value: '娄底', label: '娄底市' },
    { value: '湘西', label: '湘西土家族苗族自治州' },
  ],
  广东: [
    { value: '广州', label: '广州市' },
    { value: '韶关', label: '韶关市' },
    { value: '深圳', label: '深圳市' },
    { value: '珠海', label: '珠海市' },
    { value: '汕头', label: '汕头市' },
    { value: '佛山', label: '佛山市' },
    { value: '江门', label: '江门市' },
    { value: '湛江', label: '湛江市' },
    { value: '茂名', label: '茂名市' },
    { value: '肇庆', label: '肇庆市' },
    { value: '惠州', label: '惠州市' },
    { value: '梅州', label: '梅州市' },
    { value: '汕尾', label: '汕尾市' },
    { value: '河源', label: '河源市' },
    { value: '阳江', label: '阳江市' },
    { value: '清远', label: '清远市' },
    { value: '东莞', label: '东莞市' },
    { value: '中山', label: '中山市' },
    { value: '潮州', label: '潮州市' },
    { value: '揭阳', label: '揭阳市' },
    { value: '云浮', label: '云浮市' },
  ],
  海南: [
    { value: '海口', label: '海口市' },
    { value: '三亚', label: '三亚市' },
    { value: '三沙', label: '三沙市' },
    { value: '儋州', label: '儋州市' },
  ],
  四川: [
    { value: '成都', label: '成都市' },
    { value: '自贡', label: '自贡市' },
    { value: '攀枝花', label: '攀枝花市' },
    { value: '泸州', label: '泸州市' },
    { value: '德阳', label: '德阳市' },
    { value: '绵阳', label: '绵阳市' },
    { value: '广元', label: '广元市' },
    { value: '遂宁', label: '遂宁市' },
    { value: '内江', label: '内江市' },
    { value: '乐山', label: '乐山市' },
    { value: '南充', label: '南充市' },
    { value: '眉山', label: '眉山市' },
    { value: '宜宾', label: '宜宾市' },
    { value: '广安', label: '广安市' },
    { value: '达州', label: '达州市' },
    { value: '雅安', label: '雅安市' },
    { value: '巴中', label: '巴中市' },
    { value: '资阳', label: '资阳市' },
    { value: '阿坝', label: '阿坝藏族羌族自治州' },
    { value: '甘孜', label: '甘孜藏族自治州' },
    { value: '凉山', label: '凉山彝族自治州' },
  ],
  贵州: [
    { value: '贵阳', label: '贵阳市' },
    { value: '六盘水', label: '六盘水市' },
    { value: '遵义', label: '遵义市' },
    { value: '安顺', label: '安顺市' },
    { value: '毕节', label: '毕节市' },
    { value: '铜仁', label: '铜仁市' },
    { value: '黔西南', label: '黔西南布依族苗族自治州' },
    { value: '黔东南', label: '黔东南苗族侗族自治州' },
    { value: '黔南', label: '黔南布依族苗族自治州' },
  ],
  云南: [
    { value: '昆明', label: '昆明市' },
    { value: '曲靖', label: '曲靖市' },
    { value: '玉溪', label: '玉溪市' },
    { value: '保山', label: '保山市' },
    { value: '昭通', label: '昭通市' },
    { value: '丽江', label: '丽江市' },
    { value: '普洱', label: '普洱市' },
    { value: '临沧', label: '临沧市' },
    { value: '楚雄', label: '楚雄彝族自治州' },
    { value: '红河', label: '红河哈尼族彝族自治州' },
    { value: '文山', label: '文山壮族苗族自治州' },
    { value: '西双版纳', label: '西双版纳傣族自治州' },
    { value: '大理', label: '大理白族自治州' },
    { value: '德宏', label: '德宏傣族景颇族自治州' },
    { value: '怒江', label: '怒江傈僳族自治州' },
    { value: '迪庆', label: '迪庆藏族自治州' },
  ],
  陕西: [
    { value: '西安', label: '西安市' },
    { value: '铜川', label: '铜川市' },
    { value: '宝鸡', label: '宝鸡市' },
    { value: '咸阳', label: '咸阳市' },
    { value: '渭南', label: '渭南市' },
    { value: '延安', label: '延安市' },
    { value: '汉中', label: '汉中市' },
    { value: '榆林', label: '榆林市' },
    { value: '安康', label: '安康市' },
    { value: '商洛', label: '商洛市' },
  ],
  甘肃: [
    { value: '兰州', label: '兰州市' },
    { value: '嘉峪关', label: '嘉峪关市' },
    { value: '金昌', label: '金昌市' },
    { value: '白银', label: '白银市' },
    { value: '天水', label: '天水市' },
    { value: '武威', label: '武威市' },
    { value: '张掖', label: '张掖市' },
    { value: '平凉', label: '平凉市' },
    { value: '酒泉', label: '酒泉市' },
    { value: '庆阳', label: '庆阳市' },
    { value: '定西', label: '定西市' },
    { value: '陇南', label: '陇南市' },
    { value: '临夏', label: '临夏回族自治州' },
    { value: '甘南', label: '甘南藏族自治州' },
  ],
  青海: [
    { value: '西宁', label: '西宁市' },
    { value: '海东', label: '海东市' },
    { value: '海北', label: '海北藏族自治州' },
    { value: '黄南', label: '黄南藏族自治州' },
    { value: '海南', label: '海南藏族自治州' },
    { value: '果洛', label: '果洛藏族自治州' },
    { value: '玉树', label: '玉树藏族自治州' },
    { value: '海西', label: '海西蒙古族藏族自治州' },
  ],
  内蒙古: [
    { value: '呼和浩特', label: '呼和浩特市' },
    { value: '包头', label: '包头市' },
    { value: '乌海', label: '乌海市' },
    { value: '赤峰', label: '赤峰市' },
    { value: '通辽', label: '通辽市' },
    { value: '鄂尔多斯', label: '鄂尔多斯市' },
    { value: '呼伦贝尔', label: '呼伦贝尔市' },
    { value: '巴彦淖尔', label: '巴彦淖尔市' },
    { value: '乌兰察布', label: '乌兰察布市' },
    { value: '兴安', label: '兴安盟' },
    { value: '锡林郭勒', label: '锡林郭勒盟' },
    { value: '阿拉善', label: '阿拉善盟' },
  ],
  广西: [
    { value: '南宁', label: '南宁市' },
    { value: '柳州', label: '柳州市' },
    { value: '桂林', label: '桂林市' },
    { value: '梧州', label: '梧州市' },
    { value: '北海', label: '北海市' },
    { value: '防城港', label: '防城港市' },
    { value: '钦州', label: '钦州市' },
    { value: '贵港', label: '贵港市' },
    { value: '玉林', label: '玉林市' },
    { value: '百色', label: '百色市' },
    { value: '贺州', label: '贺州市' },
    { value: '河池', label: '河池市' },
    { value: '来宾', label: '来宾市' },
    { value: '崇左', label: '崇左市' },
  ],
  西藏: [
    { value: '拉萨', label: '拉萨市' },
    { value: '日喀则', label: '日喀则市' },
    { value: '昌都', label: '昌都市' },
    { value: '林芝', label: '林芝市' },
    { value: '山南', label: '山南市' },
    { value: '那曲', label: '那曲市' },
    { value: '阿里', label: '阿里地区' },
  ],
  宁夏: [
    { value: '银川', label: '银川市' },
    { value: '石嘴山', label: '石嘴山市' },
    { value: '吴忠', label: '吴忠市' },
    { value: '固原', label: '固原市' },
    { value: '中卫', label: '中卫市' },
  ],
  新疆: [
    { value: '乌鲁木齐', label: '乌鲁木齐市' },
    { value: '克拉玛依', label: '克拉玛依市' },
    { value: '吐鲁番', label: '吐鲁番市' },
    { value: '哈密', label: '哈密市' },
    { value: '昌吉', label: '昌吉回族自治州' },
    { value: '博尔塔拉', label: '博尔塔拉蒙古自治州' },
    { value: '巴音郭楞', label: '巴音郭楞蒙古自治州' },
    { value: '阿克苏', label: '阿克苏地区' },
    { value: '克孜勒苏', label: '克孜勒苏柯尔克孜自治州' },
    { value: '喀什', label: '喀什地区' },
    { value: '和田', label: '和田地区' },
    { value: '伊犁', label: '伊犁哈萨克自治州' },
    { value: '塔城', label: '塔城地区' },
    { value: '阿勒泰', label: '阿勒泰地区' },
  ],
  香港: [{ value: '香港', label: '香港特别行政区' }],
  澳门: [{ value: '澳门', label: '澳门特别行政区' }],
  台湾: [
    { value: '台北', label: '台北市' },
    { value: '高雄', label: '高雄市' },
    { value: '台南', label: '台南市' },
    { value: '台中', label: '台中市' },
    { value: '其他', label: '其他地区' },
  ],
};

// 方言列表
const DIALECT_OPTIONS = [
  { value: 'mandarin', label: '普通话' },
  { value: 'sichuan', label: '四川话' },
  { value: 'cantonese', label: '粤语' },
  { value: 'wu', label: '吴语' },
  { value: 'minnan', label: '闽南语' },
  { value: 'shanghai', label: '上海话' },
  { value: 'dongbei', label: '东北话' },
  { value: 'shandong', label: '山东话' },
  { value: 'tianjin', label: '天津话' },
  { value: 'henan', label: '河南话' },
  { value: 'hunan', label: '湖南话' },
  { value: 'jiangsu', label: '江苏话' },
  { value: 'shaanxi', label: '陕西话' },
  { value: 'chongqing', label: '重庆话' },
  { value: 'other', label: '其他方言' },
];

// 获取方言名称
const getDialectName = (code: string): string => {
  const found = DIALECT_OPTIONS.find((d) => d.value === code);
  return found ? found.label : code;
};

interface Recording {
  id: number;
  poemId: number;
  poemTitle: string;
  dialect: string;
  dialectName: string;
  province: string;
  city: string;
  audioUrl: string;
  createdAt: string;
}

const SpringFestivalPage: React.FC = () => {
  const navigate = useNavigate();
  const { message } = App.useApp();
  const { isAuthenticated, token, user } = useUserStore();
  const { addCard } = useCardStore();

  // 状态
  const [recordings, setRecordings] = useState<Recording[]>([]);
  const [selectedPoem, setSelectedPoem] = useState<typeof SPRING_FESTIVAL_POEMS[0] | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [posterModalVisible, setPosterModalVisible] = useState(false);

  // 录制相关状态
  const [selectedDialect, setSelectedDialect] = useState('mandarin');
  const [selectedDialectName, setSelectedDialectName] = useState('普通话');
  const [selectedProvince, setSelectedProvince] = useState<string | null>(null);
  const [selectedCity, setSelectedCity] = useState<string | null>(null);
  const [dialectAddress, setDialectAddress] = useState('');
  const [voiceName, setVoiceName] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isRecordingComplete, setIsRecordingComplete] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [dialectGroups, setDialectGroups] = useState<any[]>([]);

  // 海报相关状态
  const [posterStyle, setPosterStyle] = useState<'red' | 'gold' | 'green'>('red');
  const [blessingText, setBlessingText] = useState('新春快乐，万事如意！');
  const [generatingPoster, setGeneratingPoster] = useState(false);
  const [isCardGenerated, setIsCardGenerated] = useState(false); // 卡片是否已确认生成
  const [generatedImageUrl, setGeneratedImageUrl] = useState<string>(''); // 生成的卡片图片URL
  const posterRef = useRef<HTMLDivElement>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // 获取方言分组
  useEffect(() => {
    const fetchDialectGroups = async () => {
      try {
        const response = await fetch('/api/v1/dialect-groups');
        const data = await response.json();
        if (data.code === 0 && data.data) {
          setDialectGroups(data.data);
        }
      } catch (error) {
        console.error('获取方言分组失败:', error);
      }
    };
    fetchDialectGroups();
  }, []);

  // 录音定时器
  useEffect(() => {
    if (isRecording) {
      timerRef.current = setInterval(() => {
        setRecordingTime((prev) => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    }
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [isRecording]);

  // 格式化时间
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // 打开录制弹窗
  const openRecordingModal = (poem: typeof SPRING_FESTIVAL_POEMS[0]) => {
    setSelectedPoem(poem);
    setModalVisible(true);
    setSelectedDialect('mandarin');
    setSelectedDialectName('普通话');
    setSelectedProvince(null);
    setSelectedCity(null);
    setDialectAddress('');
    setVoiceName('');
    setIsRecording(false);
    setIsRecordingComplete(false);
    setRecordingTime(0);
    setAudioBlob(null);
    setAudioUrl(null);
    // 重置卡片生成状态
    setIsCardGenerated(false);
    setGeneratedImageUrl('');
  };

  // 开始录音
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      const chunks: BlobPart[] = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunks.push(e.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'audio/webm' });
        setAudioBlob(blob);
        const url = URL.createObjectURL(blob);
        setAudioUrl(url);
        setIsRecordingComplete(true);
        stream.getTracks().forEach((track) => track.stop());
      };

      mediaRecorderRef.current = mediaRecorder;
      mediaRecorder.start();
      setIsRecording(true);
      setRecordingTime(0);
    } catch (error) {
      message.error('无法访问麦克风，请确保已授予权限');
    }
  };

  // 停止录音
  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  // 上传录音
  const uploadRecording = async () => {
    if (!audioBlob || !selectedPoem || !isAuthenticated) {
      message.warning('请先登录后上传录音');
      return;
    }

    if (!selectedProvince || !selectedCity) {
      message.warning('请选择您所在的省市');
      return;
    }

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append('poem_id', String(selectedPoem.id));
      formData.append('poem_title', selectedPoem.title);
      formData.append('recitation_type', 'human');
      formData.append('dialect_code', selectedDialect);
      formData.append('dialect_name', selectedDialectName);
      formData.append('dialect_province', selectedProvince);
      formData.append('dialect_city', selectedCity);
      if (dialectAddress) {
        formData.append('dialect_address', dialectAddress);
      }
      if (voiceName) {
        formData.append('voice_name', voiceName);
      }
      formData.append('audio', audioBlob, 'recording.mp3');

      const response = await fetch('/api/v1/recitations/upload', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await response.json();

      if (data.code === 0) {
        message.success('朗诵上传成功！');
        setModalVisible(false);
        // 自动打开制作卡片界面
        setTimeout(() => {
          setPosterModalVisible(true);
        }, 500);
      } else {
        message.error(data.message || '上传失败，请稍后重试');
      }
    } catch (error) {
      console.error('上传失败:', error);
      message.error('上传失败，请稍后重试');
    } finally {
      setIsUploading(false);
    }
  };

  // 确认生成卡片 - 生成并保存到数据库
  const handleConfirmGenerateCard = async () => {
    if (!posterRef.current || !selectedPoem) return;

    setGeneratingPoster(true);
    try {
      // 生成图片数据
      const dataUrl = await generatePoster({
        element: posterRef.current as unknown as HTMLElement,
        scale: 2,
      });

      // 保存生成的图片URL
      setGeneratedImageUrl(dataUrl);
      setIsCardGenerated(true);

      // 如果已登录，上传到服务器
      if (isAuthenticated && token) {
        // 转换base64为Blob
        const base64 = dataUrl.split(',')[1];
        const binaryString = atob(base64);
        const bytes = new Uint8Array(binaryString.length);
        for (let i = 0; i < binaryString.length; i++) {
          bytes[i] = binaryString.charCodeAt(i);
        }
        const blob = new Blob([bytes], { type: 'image/png' });

        const formData = new FormData();
        formData.append('poem_id', String(selectedPoem.id));
        formData.append('poem_title', selectedPoem.title);
        formData.append('dialect_code', selectedDialect);
        formData.append('dialect_name', selectedDialectName);
        formData.append('style', posterStyle);
        if (voiceName) {
          formData.append('voice_name', voiceName);
        }
        if (selectedProvince) {
          formData.append('province', selectedProvince);
        }
        if (selectedCity) {
          formData.append('city', selectedCity);
        }
        if (blessingText) {
          formData.append('blessing_text', blessingText);
        }
        formData.append('image', blob, 'card.png');

        // 上传到服务器
        const response = await fetch('/api/v1/cards/upload', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
          },
          body: formData,
        });

        const uploadResult = await response.json();
        if (uploadResult.code === 0) {
          message.success('卡片已生成并保存到"我的卡片"！');
        } else {
          console.warn('卡片保存到服务器失败:', uploadResult.message);
          // 即使服务器保存失败，也保存到本地
          saveCardToLocal(dataUrl);
        }
      } else {
        // 未登录时保存到本地
        saveCardToLocal(dataUrl);
      }
    } catch (error) {
      console.error('生成卡片失败:', error);
      message.error('生成卡片失败，请稍后重试');
    } finally {
      setGeneratingPoster(false);
    }
  };

  // 下载卡片 - 仅用于下载已生成的卡片
  const handleDownloadCard = () => {
    if (!generatedImageUrl || !selectedPoem) {
      message.warning('请先确认生成卡片');
      return;
    }

    const link = document.createElement('a');
    link.download = `春节祝福_${selectedPoem.title}_${Date.now()}.png`;
    link.href = generatedImageUrl;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    message.success('卡片下载成功！');
  };

  // 保存卡片到本地存储
  const saveCardToLocal = (imageUrl: string = '') => {
    const newCard: GeneratedCard = {
      id: Date.now(),
      userId: null,
      poemId: selectedPoem!.id,
      dialectCode: selectedDialect,
      style: posterStyle,
      templateData: {
        blessingText,
        poemTitle: selectedPoem!.title,
        poemAuthor: selectedPoem!.author,
        poemDynasty: selectedPoem!.dynasty,
        poemContent: selectedPoem!.content,
        voiceName: voiceName || undefined,
        dialectName: selectedDialectName,
        province: selectedProvince || undefined,
        city: selectedCity || undefined,
      },
      imageUrl: imageUrl,
      audioUrl: audioUrl || null,
      isAiAudio: false,
      shareCount: 0,
      createdAt: new Date().toISOString(),
    };
    addCard(newCard);
    message.success('卡片已保存到"我的卡片"！');
  };

  return (
    <div className={styles.container}>
      {/* 头部 */}
      <div className={styles.header}>
        <Button
          icon={<LeftOutlined />}
          onClick={() => navigate('/')}
          className={styles.backBtn}
        >
          返回
        </Button>
        <div className={styles.headerContent}>
          <div className={styles.headerIcon}>
            <GiftOutlined />
          </div>
          <Title level={2} className={styles.headerTitle}>
            春节方言朗诵活动
          </Title>
          <Text className={styles.headerSubtitle}>
            用您的家乡话朗诵春节诗词，传递新春祝福！
          </Text>
        </div>
        <div className={styles.headerDecorations}>
          <FireOutlined className={styles.decorationFire} />
          <StarOutlined className={styles.decorationStar} />
          <FireOutlined className={styles.decorationFire} />
        </div>
      </div>

      {/* 活动说明 */}
      <Card className={styles.introCard}>
        <Row gutter={[24, 16]} align="middle">
          <Col xs={24} md={16}>
            <Title level={4}>
              <GiftOutlined style={{ marginRight: 8, color: '#cf1322' }} />
              活动说明
            </Title>
            <Paragraph className={styles.introText}>
              春节期间，用您的家乡方言朗诵春节主题诗词，生成专属祝福卡片！
              参与活动可体验多种方言魅力，感受千年诗韵与地方乡音的完美融合。
            </Paragraph>
          </Col>
          <Col xs={24} md={8}>
            <div className={styles.stats}>
              <div className={styles.statItem}>
                <span className={styles.statNumber}>{SPRING_FESTIVAL_POEMS.length}</span>
                <span className={styles.statLabel}>首春节诗词</span>
              </div>
              <div className={styles.statItem}>
                <span className={styles.statNumber}>{DIALECT_OPTIONS.length}</span>
                <span className={styles.statLabel}>种方言选择</span>
              </div>
            </div>
          </Col>
        </Row>
      </Card>

      {/* 诗词列表 */}
      <div className={styles.sectionTitle}>
        <Title level={4}>
          <FireOutlined style={{ marginRight: 8, color: '#cf1322' }} />
          春节主题诗词
        </Title>
      </div>

      <Row gutter={[24, 24]}>
        {SPRING_FESTIVAL_POEMS.map((poem) => (
          <Col xs={24} sm={12} lg={8} key={poem.id}>
            <Card
              className={styles.poemCard}
              hoverable
              onClick={() => openRecordingModal(poem)}
            >
              <div className={styles.poemHeader}>
                <Title level={4} className={styles.poemTitle}>
                  {poem.title}
                </Title>
                <Text className={styles.poemAuthor}>{poem.author} · {poem.dynasty}</Text>
              </div>
              <Paragraph className={styles.poemContent} ellipsis={{ rows: 3 }}>
                {poem.content}
              </Paragraph>
              <div className={styles.poemFooter}>
                <Space wrap>
                  {poem.tags.map((tag) => (
                    <Tag key={tag} color="red">{tag}</Tag>
                  ))}
                </Space>
                <Button
                  type="primary"
                  icon={<AudioOutlined />}
                  className={styles.recordBtn}
                >
                  立即朗诵
                </Button>
              </div>
            </Card>
          </Col>
        ))}
      </Row>

      {/* 朗诵展示区 */}
      {recordings.length > 0 && (
        <>
          <div className={styles.sectionTitle}>
            <Title level={4}>
              <SoundOutlined style={{ marginRight: 8, color: '#cf1322' }} />
              大家朗诵的春节祝福
            </Title>
          </div>
          <Row gutter={[24, 24]}>
            {recordings.map((recording) => (
              <Col xs={24} sm={12} lg={8} key={recording.id}>
                <Card className={styles.recordingCard}>
                  <div className={styles.recordingHeader}>
                    <Text strong>{recording.poemTitle}</Text>
                    <Tag color="red">{recording.dialectName}</Tag>
                  </div>
                  <div className={styles.recordingInfo}>
                    <EnvironmentOutlined /> {recording.province}{recording.city}
                  </div>
                  <div className={styles.recordingActions}>
                    <Button
                      icon={<PlayCircleOutlined />}
                      onClick={() => {
                        const audio = new Audio(recording.audioUrl);
                        audio.play();
                      }}
                    >
                      播放
                    </Button>
                    <Button
                      icon={<DownloadOutlined />}
                      onClick={() => setPosterModalVisible(true)}
                    >
                      生成卡片
                    </Button>
                  </div>
                </Card>
              </Col>
            ))}
          </Row>
        </>
      )}

      {/* 录制弹窗 */}
      <Modal
        title={
          <Space>
            <AudioOutlined style={{ color: '#cf1322' }} />
            <span>方言朗诵 - {selectedPoem?.title}</span>
          </Space>
        }
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
        width={520}
        destroyOnHidden
      >
        <div style={{ padding: '20px 0' }}>
          {/* 诗词信息 */}
          {selectedPoem && (
            <Card size="small" style={{ marginBottom: 16, background: '#fff5f5' }}>
              <Text strong>{selectedPoem.title}</Text>
              <Text type="secondary"> - {selectedPoem.author}</Text>
              <div style={{ marginTop: 8 }}>
                <Text style={{ fontFamily: 'var(--font-title)' }}>
                  {selectedPoem.content.split('\n')[0]}
                </Text>
              </div>
            </Card>
          )}

          {/* 方言所在地 */}
          <div style={{ marginBottom: 20 }}>
            <Text strong style={{ display: 'block', marginBottom: 8, color: '#cf1322' }}>
              方言所在地 <Text type="danger">*</Text>
            </Text>
            <Space.Compact style={{ width: '100%' }}>
              <Select
                placeholder="省"
                value={selectedProvince}
                onChange={(value) => {
                  setSelectedProvince(value);
                  setSelectedCity(null);
                }}
                style={{ width: '50%' }}
                options={PROVINCE_OPTIONS}
              />
              <Select
                placeholder="市"
                value={selectedCity}
                onChange={setSelectedCity}
                style={{ width: '50%' }}
                options={selectedProvince ? CITY_OPTIONS[selectedProvince] || [] : []}
                disabled={!selectedProvince}
              />
            </Space.Compact>
            <Input
              placeholder="具体地址（选填）"
              value={dialectAddress}
              onChange={(e) => setDialectAddress(e.target.value)}
              style={{ marginTop: 8 }}
            />
          </div>

          {/* 方言选择 */}
          <div style={{ marginBottom: 20 }}>
            <Text strong style={{ display: 'block', marginBottom: 12 }}>选择方言：</Text>
            {dialectGroups.length > 0 ? (
              <div style={{ maxHeight: 200, overflowY: 'auto' }}>
                {dialectGroups.map((group: any, groupIndex: number) => (
                  <div key={group.group_code || `group-${groupIndex}`} style={{ marginBottom: 12 }}>
                    <div
                      style={{
                        fontSize: 12,
                        fontWeight: 'bold',
                        color: group.group_color || '#cf1322',
                        marginBottom: 6,
                        paddingLeft: 4,
                        borderLeft: `3px solid ${group.group_color || '#cf1322'}`,
                      }}
                    >
                      {group.group_name}
                    </div>
                    <Space wrap size={4}>
                      {group.dialects.map((dialect: any) => (
                        <Tag
                          key={dialect.code}
                          color={selectedDialect === dialect.code ? (dialect.color || '#cf1322') : undefined}
                          style={{
                            cursor: 'pointer',
                            margin: 0,
                            padding: '4px 12px',
                            borderRadius: 4,
                            border: selectedDialect === dialect.code
                              ? `1px solid ${dialect.color || '#cf1322'}`
                              : '1px solid #d9d9d9',
                          }}
                          onClick={() => {
                            setSelectedDialect(dialect.code);
                            setSelectedDialectName(dialect.name);
                          }}
                        >
                          {dialect.name}
                        </Tag>
                      ))}
                    </Space>
                  </div>
                ))}
              </div>
            ) : (
              <Select
                value={selectedDialect}
                onChange={(val, option: any) => {
                  setSelectedDialect(val);
                  setSelectedDialectName(option?.label?.toString() || val);
                }}
                style={{ width: '100%' }}
                options={DIALECT_OPTIONS}
              />
            )}
            {selectedDialect && (
              <Text type="secondary" style={{ fontSize: 12, marginTop: 8, display: 'block' }}>
                已选择：{selectedDialectName}
              </Text>
            )}
          </div>

          {/* 朗读人 */}
          <div style={{ marginBottom: 20 }}>
            <Text strong style={{ display: 'block', marginBottom: 8 }}>
              朗读人 <Text type="secondary">(选填)</Text>
            </Text>
            <Input
              placeholder="请输入您的称呼"
              value={voiceName}
              onChange={(e) => setVoiceName(e.target.value)}
            />
          </div>

          {/* 录音区域 */}
          <div style={{ textAlign: 'center', padding: '20px 0' }}>
            {isRecording ? (
              <div>
                <div style={{ fontSize: 48, color: '#ff4d4f', marginBottom: 16 }}>
                  <AudioOutlined />
                </div>
                <div style={{ fontSize: 36, fontWeight: 'bold', marginBottom: 16 }}>
                  {formatTime(recordingTime)}
                </div>
                <Progress percent={Math.min((recordingTime / 60) * 100, 100)} showInfo={false} strokeColor="#cf1322" />
                <Button
                  type="primary"
                  danger
                  icon={<CloseOutlined />}
                  onClick={stopRecording}
                  size="large"
                  style={{ marginTop: 16 }}
                >
                  停止录音
                </Button>
              </div>
            ) : isRecordingComplete ? (
              <div>
                <div style={{ fontSize: 24, color: '#52c41a', marginBottom: 16 }}>
                  <CheckOutlined /> 录音完成
                </div>
                <div style={{ marginBottom: 16 }}>
                  <audio src={audioUrl || ''} controls style={{ width: '100%' }} />
                </div>
                <Space>
                  <Button
                    type="primary"
                    icon={<CheckOutlined />}
                    onClick={uploadRecording}
                    loading={isUploading}
                    style={{ background: '#cf1322', borderColor: '#cf1322' }}
                  >
                    上传录音
                  </Button>
                  <Button
                    icon={<CloseOutlined />}
                    onClick={() => {
                      setIsRecordingComplete(false);
                      setAudioBlob(null);
                      if (audioUrl) URL.revokeObjectURL(audioUrl);
                      setAudioUrl(null);
                    }}
                  >
                    重新录音
                  </Button>
                </Space>
              </div>
            ) : (
              <div>
                <div style={{ fontSize: 48, color: '#cf1322', marginBottom: 16 }}>
                  <AudioOutlined />
                </div>
                <Button
                  type="primary"
                  icon={<AudioOutlined />}
                  onClick={startRecording}
                  size="large"
                  style={{ background: '#cf1322', borderColor: '#cf1322', padding: '0 32px' }}
                >
                  开始录音
                </Button>
                <div style={{ marginTop: 16 }}>
                  <Text type="secondary" style={{ fontSize: 12 }}>
                    朗诵上方诗词内容，录音将自动转换为 MP3 格式
                  </Text>
                </div>
              </div>
            )}
          </div>

          {!isAuthenticated && (
            <div style={{ textAlign: 'center', marginTop: 16 }}>
              <Text type="warning">请先登录后再上传录音</Text>
            </div>
          )}
        </div>
      </Modal>

      {/* 海报弹窗 */}
      <Modal
        title={
          <Space>
            <GiftOutlined style={{ color: '#cf1322' }} />
            <span>制作新春祝福卡片</span>
          </Space>
        }
        open={posterModalVisible}
        onCancel={() => setPosterModalVisible(false)}
        footer={null}
        width={520}
        destroyOnHidden
      >
        <div style={{ padding: '16px 0' }}>
          {/* 祝福语输入 */}
          <div style={{ marginBottom: 20 }}>
            <Text strong style={{ display: 'block', marginBottom: 8 }}>
              祝福语 <Text type="secondary">(选填)</Text>
            </Text>
            <Input
              placeholder="输入您的新春祝福语"
              value={blessingText}
              onChange={(e) => setBlessingText(e.target.value)}
              maxLength={20}
              showCount
            />
          </div>

          {/* 样式选择 */}
          <div style={{ marginBottom: 24 }}>
            <Text strong style={{ display: 'block', marginBottom: 12 }}>
              选择卡片主题
            </Text>
            <Radio.Group
              value={posterStyle}
              onChange={(e) => setPosterStyle(e.target.value)}
              buttonStyle="solid"
              style={{ width: '100%' }}
            >
              <Radio.Button value="red" key="red" style={{ width: '33.33%', textAlign: 'center' }}>
                红色喜庆
              </Radio.Button>
              <Radio.Button value="gold" key="gold" style={{ width: '33.33%', textAlign: 'center' }}>
                金色祥瑞
              </Radio.Button>
              <Radio.Button value="green" key="green" style={{ width: '33.33%', textAlign: 'center' }}>
                绿色春意
              </Radio.Button>
            </Radio.Group>
          </div>

          {/* 海报预览 */}
          <div style={{ textAlign: 'center', marginBottom: 24 }}>
            <div
              style={{
                display: 'inline-block',
                border: '1px solid #d9d9d9',
                borderRadius: 8,
                overflow: 'hidden',
                transform: 'scale(0.75)',
                transformOrigin: 'top center',
              }}
            >
              <div
                ref={posterRef}
                style={{
                  width: 375,
                  minHeight: 580,
                  padding: '40px 28px',
                  background:
                    posterStyle === 'red'
                      ? 'linear-gradient(135deg, #fff1f0 0%, #ffccc7 50%, #ffa39e 100%)'
                      : posterStyle === 'gold'
                      ? 'linear-gradient(135deg, #fffbe6 0%, #ffe7ba 50%, #ffd591 100%)'
                      : 'linear-gradient(135deg, #f6ffed 0%, #b7eb8f 50%, #95de64 100%)',
                  color: '#333',
                  // macOS 系统字体：Songti（宋体）优先
                  fontFamily: '"Songti SC", "Songti TC", "STSong", "SimSun", "宋体", "PingFang SC", "PingFang TC", "Heiti SC", "Heiti TC", "黑体", serif',
                  textAlign: 'center',
                  // 确保字体渲染清晰
                  WebkitFontSmoothing: 'antialiased',
                  MozOsxFontSmoothing: 'grayscale',
                }}
              >
                {/* 春节装饰 */}
                <div style={{ fontSize: 40, marginBottom: 12 }}>
                  {posterStyle === 'red' ? '🧧✨' : posterStyle === 'gold' ? '🐉💰' : '🌸🎋'}
                </div>

                {/* 标题 */}
                <h1
                  style={{
                    fontSize: 26,
                    fontWeight: 'bold',
                    margin: '0 0 6px 0',
                    color: posterStyle === 'red' ? '#cf1322' : posterStyle === 'gold' ? '#ad6800' : '#135200',
                    fontFamily: '"Songti SC", "Songti TC", "STSong", "SimSun", "宋体", serif',
                    letterSpacing: 2,
                  }}
                >
                  {selectedPoem?.title || '新春祝福'}
                </h1>
                <div
                  style={{
                    fontSize: 13,
                    color: '#666',
                    marginBottom: 16,
                  }}
                >
                  【{selectedPoem?.dynasty}】{selectedPoem?.author}
                </div>

                {/* 诗词内容 */}
                <div
                  style={{
                    background: 'rgba(255, 255, 255, 0.8)',
                    borderRadius: 12,
                    padding: 16,
                    marginBottom: 16,
                    border: `1px solid ${posterStyle === 'red' ? '#ffccc7' : posterStyle === 'gold' ? '#ffe7ba' : '#b7eb8f'}`,
                  }}
                >
                  {selectedPoem?.content.split('\n').map((line, lineIdx) => (
                    <p
                      key={`line-${lineIdx}`}
                      style={{
                        margin: '4px 0',
                        lineHeight: 1.8,
                        fontSize: 15,
                        fontFamily: '"Songti SC", "Songti TC", "STSong", "SimSun", "宋体", serif',
                      }}
                    >
                      {line}
                    </p>
                  ))}
                </div>

                {/* 祝福语 */}
                {blessingText && (
                  <div
                    style={{
                      background: 'rgba(255, 255, 255, 0.6)',
                      borderRadius: 8,
                      padding: '10px 16px',
                      marginBottom: 12,
                      fontSize: 16,
                      fontWeight: 'bold',
                      color: posterStyle === 'red' ? '#cf1322' : posterStyle === 'gold' ? '#ad6800' : '#135200',
                      fontFamily: '"Songti SC", "Songti TC", "STSong", "SimSun", "宋体", serif',
                    }}
                  >
                    {blessingText}
                  </div>
                )}

                {/* 朗读人和方言标签 */}
                <div
                  style={{
                    marginBottom: 12,
                    display: 'flex',
                    justifyContent: 'center',
                    flexWrap: 'wrap',
                    gap: 8,
                  }}
                >
                  {voiceName && (
                    <Tag color={posterStyle === 'red' ? 'red' : posterStyle === 'gold' ? 'gold' : 'green'}>
                      👤 {voiceName}
                    </Tag>
                  )}
                  <Tag color={posterStyle === 'red' ? 'red' : posterStyle === 'gold' ? 'gold' : 'green'}>
                    🎵 {selectedDialectName || getDialectName(selectedDialect)}
                  </Tag>
                  {selectedProvince && selectedCity && (
                    <Tag color={posterStyle === 'red' ? 'red' : posterStyle === 'gold' ? 'gold' : 'green'}>
                      📍 {selectedProvince}{selectedCity}
                    </Tag>
                  )}
                </div>

                {/* 二维码 */}
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 6,
                  }}
                >
                  <div
                    style={{
                      padding: 8,
                      background: '#fff',
                      borderRadius: 8,
                      boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                    }}
                  >
                    <QRCodeSVG
                      value={`${window.location.origin}/spring-festival`}
                      size={64}
                      level="M"
                      bgColor="#ffffff"
                      fgColor={posterStyle === 'red' ? '#cf1322' : posterStyle === 'gold' ? '#ad6800' : '#135200'}
                    />
                  </div>
                  <span style={{ fontSize: 11, color: '#666' }}>扫码参与活动</span>
                </div>

                {/* 水印 */}
                <div
                  style={{
                    marginTop: 16,
                    fontSize: 11,
                    color: '#999',
                  }}
                >
                  诗词方言 · {'新春贺卡'}
                </div>
              </div>
            </div>
          </div>

          {/* 操作按钮 */}
          <div style={{ textAlign: 'center', marginTop: 24, paddingTop: 16, borderTop: '1px solid #f0f0f0' }}>
            <Space size={16}>
              {!isCardGenerated ? (
                <Button
                  type="primary"
                  icon={<CheckOutlined />}
                  onClick={handleConfirmGenerateCard}
                  loading={generatingPoster}
                  style={{ background: '#52c41a', borderColor: '#52c41a', height: 40, padding: '0 24px' }}
                >
                  确认生成
                </Button>
              ) : (
                <Button
                  type="primary"
                  icon={<DownloadOutlined />}
                  onClick={handleDownloadCard}
                  style={{ background: '#cf1322', borderColor: '#cf1322', height: 40, padding: '0 24px' }}
                >
                  下载卡片
                </Button>
              )}
              <Button
                icon={<GiftOutlined />}
                onClick={() => {
                  // 分享功能
                  if (navigator.share) {
                    navigator.share({
                      title: `新春祝福 - ${selectedPoem?.title}`,
                      text: `我用${selectedDialectName || getDialectName(selectedDialect)}为您朗诵《${selectedPoem?.title}》，祝您新春快乐！`,
                      url: window.location.origin + '/spring-festival',
                    });
                  } else {
                    message.info('分享功能，请在移动设备上使用');
                  }
                }}
                style={{ height: 40, padding: '0 24px' }}
              >
                分享
              </Button>
              <Button
                onClick={() => {
                  setPosterModalVisible(false);
                  // 重置状态
                  setIsCardGenerated(false);
                  setGeneratedImageUrl('');
                }}
                style={{ height: 40, padding: '0 24px' }}
              >
                完成
              </Button>
            </Space>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default SpringFestivalPage;
