/* Smart Beidou Atlas Comprehensive Cartographic Dataset (Modeled on 北斗地图高中地理图文详解·广东专版)
 * All coordinates in true WGS84 [lat, lon] for seamless Leaflet georeferencing on real basemaps.
 */
(function () {
  // 1. China 34 Provinces: Full Name, Short Name (简称), Capital (省会) & Exact WGS84 Coordinates
  const CHINA_CAPITALS = [
    { prov: '北京市', abbr: '京', cap: '北京', lat: 39.90, lon: 116.40, star: true },
    { prov: '天津市', abbr: '津', cap: '天津', lat: 39.13, lon: 117.20 },
    { prov: '上海市', abbr: '沪', cap: '上海', lat: 31.23, lon: 121.47 },
    { prov: '重庆市', abbr: '渝', cap: '重庆', lat: 29.56, lon: 106.55 },
    { prov: '河北省', abbr: '冀', cap: '石家庄', lat: 38.04, lon: 114.51 },
    { prov: '山西省', abbr: '晋', cap: '太原', lat: 37.87, lon: 112.55 },
    { prov: '辽宁省', abbr: '辽', cap: '沈阳', lat: 41.80, lon: 123.43 },
    { prov: '吉林省', abbr: '吉', cap: '长春', lat: 43.88, lon: 125.32 },
    { prov: '黑龙江省', abbr: '黑', cap: '哈尔滨', lat: 45.75, lon: 126.64 },
    { prov: '江苏省', abbr: '苏', cap: '南京', lat: 32.06, lon: 118.80 },
    { prov: '浙江省', abbr: '浙', cap: '杭州', lat: 30.27, lon: 120.15 },
    { prov: '安徽省', abbr: '皖', cap: '合肥', lat: 31.82, lon: 117.23 },
    { prov: '福建省', abbr: '闽', cap: '福州', lat: 26.07, lon: 119.30 },
    { prov: '江西省', abbr: '赣', cap: '南昌', lat: 28.68, lon: 115.86 },
    { prov: '山东省', abbr: '鲁', cap: '济南', lat: 36.65, lon: 117.12 },
    { prov: '河南省', abbr: '豫', cap: '郑州', lat: 34.75, lon: 113.62 },
    { prov: '湖北省', abbr: '鄂', cap: '武汉', lat: 30.59, lon: 114.31 },
    { prov: '湖南省', abbr: '湘', cap: '长沙', lat: 28.23, lon: 112.94 },
    { prov: '广东省', abbr: '粤', cap: '广州', lat: 23.13, lon: 113.26 },
    { prov: '海南省', abbr: '琼', cap: '海口', lat: 20.04, lon: 110.20 },
    { prov: '四川省', abbr: '川/蜀', cap: '成都', lat: 30.66, lon: 104.06 },
    { prov: '贵州省', abbr: '贵/黔', cap: '贵阳', lat: 26.65, lon: 106.63 },
    { prov: '云南省', abbr: '云/滇', cap: '昆明', lat: 25.04, lon: 102.71 },
    { prov: '陕西省', abbr: '陕/秦', cap: '西安', lat: 34.34, lon: 108.94 },
    { prov: '甘肃省', abbr: '甘/陇', cap: '兰州', lat: 36.06, lon: 103.83 },
    { prov: '青海省', abbr: '青', cap: '西宁', lat: 36.62, lon: 101.78 },
    { prov: '台湾省', abbr: '台', cap: '台北', lat: 25.03, lon: 121.56 },
    { prov: '内蒙古自治区', abbr: '内蒙古', cap: '呼和浩特', lat: 40.84, lon: 111.75 },
    { prov: '广西壮族自治区', abbr: '桂', cap: '南宁', lat: 22.82, lon: 108.37 },
    { prov: '西藏自治区', abbr: '藏', cap: '拉萨', lat: 29.65, lon: 91.11 },
    { prov: '宁夏回族自治区', abbr: '宁', cap: '银川', lat: 38.49, lon: 106.23 },
    { prov: '新疆维吾尔自治区', abbr: '新', cap: '乌鲁木齐', lat: 43.83, lon: 87.62 },
    { prov: '香港特别行政区', abbr: '港', cap: '香港', lat: 22.32, lon: 114.17 },
    { prov: '澳门特别行政区', abbr: '澳', cap: '澳门', lat: 22.20, lon: 113.54 },
  ];

  // 2. China 18 Detailed Rivers (Exorheic / Endorheic / Grand Canal) & 7 Major Lakes
  const CHINA_RIVERS_FULL = [
    { name: '长江干流', type: 'main', color: '#0284c7', w: 3.4, note: '我国第一大河(6300km)，发源唐古拉山，横贯三级阶梯，黄金水道', pts: [[33.4, 91.1], [31.5, 97.2], [28.0, 99.6], [27.2, 100.1], [28.8, 104.6], [29.56, 106.55], [31.0, 109.9], [30.7, 111.3], [29.4, 113.0], [30.6, 114.3], [29.7, 116.0], [32.0, 118.8], [31.5, 121.6]] },
    { name: '雅砻江', type: 'trib', color: '#38bdf8', w: 1.7, note: '长江上游重要支流，水能资源极其丰富（二滩/锦屏水电站）', pts: [[33.5, 97.5], [31.0, 100.8], [26.6, 101.8]] },
    { name: '岷江', type: 'trib', color: '#38bdf8', w: 1.8, note: '流经都江堰灌溉成都平原，于宜宾汇入长江', pts: [[32.9, 103.6], [31.0, 103.6], [28.8, 104.6]] },
    { name: '嘉陵江', type: 'trib', color: '#38bdf8', w: 1.9, note: '发源秦岭南麓，于重庆朝天门汇入长江', pts: [[33.8, 106.0], [31.6, 106.0], [29.56, 106.55]] },
    { name: '乌江', type: 'trib', color: '#38bdf8', w: 1.6, note: '贵州第一大河，流经喀斯特峡谷于涪陵汇入长江', pts: [[26.8, 105.2], [27.8, 107.8], [29.7, 107.4]] },
    { name: '汉江', type: 'trib', color: '#0ea5e9', w: 2.1, note: '长江最长支流，丹江口水库为南水北调中线水源地，于武汉汇入长江', pts: [[33.1, 107.0], [32.7, 111.5], [31.8, 112.2], [30.59, 114.3]] },
    { name: '湘江', type: 'trib', color: '#38bdf8', w: 1.8, note: '湖南母亲河，经长沙北流入洞庭湖汇入长江', pts: [[25.5, 111.2], [27.0, 112.6], [28.23, 112.94], [29.3, 113.0]] },
    { name: '赣江', type: 'trib', color: '#38bdf8', w: 1.8, note: '江西母亲河，经南昌北流入鄱阳湖汇入长江', pts: [[25.8, 114.9], [27.1, 115.0], [28.68, 115.86], [29.5, 116.2]] },

    { name: '黄河干流', type: 'main', color: '#ca8a04', w: 3.2, note: '我国第二长河(5464km)，中游流经黄土高原含沙量大，下游成地上悬河', pts: [[35.0, 96.0], [36.0, 103.8], [38.5, 106.3], [40.7, 107.5], [40.2, 111.2], [34.6, 110.3], [34.9, 113.6], [36.7, 117.0], [37.75, 118.9]] },
    { name: '渭河', type: 'trib', color: '#eab308', w: 1.9, note: '黄河最大支流，沿地堑谷地塑造关中平原', pts: [[34.6, 104.5], [34.35, 108.9], [34.6, 110.3]] },
    { name: '汾河', type: 'trib', color: '#eab308', w: 1.7, note: '山西第一大河，流经太原沿地堑谷地南汇黄河', pts: [[38.8, 112.0], [37.87, 112.55], [35.6, 110.6]] },

    { name: '珠江（西江-北江-东江）', type: 'main', color: '#0ea5e9', w: 2.7, note: '汛期最长、径流量第二，西江/北江/东江汇流塑造珠江三角洲', pts: [[24.8, 104.0], [23.8, 109.2], [23.4, 111.3], [23.1, 112.9], [22.6, 113.6]] },
    { name: '北江 / 东江', type: 'trib', color: '#38bdf8', w: 1.7, note: '广东珠江重要支流，东江保障香港与深莞惠淡水供给', pts: [[24.8, 113.6], [23.1, 113.1], [23.0, 113.8], [24.2, 115.2]] },

    { name: '淮河', type: 'main', color: '#0284c7', w: 2.2, note: '与秦岭共构我国最重要南北地理分界线（800mm / 1月0°C）', pts: [[32.4, 113.4], [32.6, 116.5], [33.2, 118.8], [34.0, 120.2]] },
    { name: '黑龙江', type: 'main', color: '#0369a1', w: 2.5, note: '中俄界河，结冰期长，具春汛(积雪融水)+夏汛双汛期', pts: [[53.3, 121.5], [51.0, 126.8], [48.5, 134.8]] },
    { name: '松花江', type: 'trib', color: '#38bdf8', w: 2.1, note: '东北最大支流，典型春汛+夏汛双峰流量（选必1案例）', pts: [[42.2, 127.8], [45.75, 126.64], [47.7, 132.5]] },
    { name: '雅鲁藏布江', type: 'main', color: '#0284c7', w: 2.4, note: '世界海拔最高大河，大拐弯水汽通道与水能富库，下游称布拉马普特拉河', pts: [[29.5, 84.0], [29.3, 91.0], [29.6, 95.0], [27.8, 95.2]] },
    { name: '澜沧江', type: 'main', color: '#0ea5e9', w: 2.1, note: '横断山区三江并流之一，出境后称湄公河', pts: [[32.0, 96.5], [27.5, 99.0], [21.8, 100.8]] },
    { name: '塔里木河（内流河）', type: 'endorheic', color: '#06b6d4', w: 2.2, dash: '6 4', note: '我国最长内流河，以高山冰雪融水补给为主，夏季汛期冬季断流', pts: [[40.5, 79.0], [41.1, 82.8], [41.2, 86.2], [40.2, 88.2]] },
    { name: '额尔齐斯河（北冰洋水系）', type: 'main', color: '#0ea5e9', w: 1.9, note: '【高考高频】我国唯一注入北冰洋的外流河！', pts: [[47.0, 89.5], [47.8, 86.2]] },
    { name: '京杭大运河', type: 'canal', color: '#7c3aed', w: 2.1, dash: '4 3', note: '世界最长人工运河，今作南水北调东线重要输水通道', pts: [[39.9, 116.7], [39.1, 117.2], [36.9, 116.0], [34.3, 117.8], [32.4, 119.4], [30.3, 120.2]] },
  ];

  const CHINA_LAKES = [
    { name: '鄱阳湖(最大淡水湖)', lat: 29.1, lon: 116.3, salt: false },
    { name: '洞庭湖', lat: 29.3, lon: 112.9, salt: false },
    { name: '太湖', lat: 31.2, lon: 120.2, salt: false },
    { name: '洪泽湖', lat: 33.3, lon: 118.7, salt: false },
    { name: '巢湖', lat: 31.6, lon: 117.5, salt: false },
    { name: '青海湖(最大咸水湖)', lat: 36.9, lon: 100.2, salt: true },
    { name: '纳木错', lat: 30.7, lon: 90.6, salt: true },
  ];

  // 3. China 24 Major Mountain Ranges (Beidou Atlas Orientation Classification)
  const CHINA_MOUNTAINS = [
    // East-West 3 chains
    { name: '天山山脉', group: '东西走向', pts: [[42.2, 79.5], [43.5, 85.0], [43.2, 93.5]], note: '南北疆分界线；北坡西风迎风阴坡发育山地云杉林！' },
    { name: '阴山山脉', group: '东西走向', pts: [[41.2, 107.0], [41.1, 112.5]], note: '季风区与非季风区、农牧交错带界线' },
    { name: '昆仑山脉', group: '东西走向', pts: [[36.0, 77.0], [36.8, 84.0], [36.2, 94.0]], note: '第一/二级阶梯西段分界，青藏与塔里木界线' },
    { name: '秦岭', group: '东西走向', pts: [[34.0, 104.8], [33.9, 108.5], [33.6, 111.8]], note: '34°N 南北地理分界核心（800mm、1月0°C、暖温/亚热带）' },
    { name: '南岭', group: '东西走向', pts: [[25.2, 111.2], [25.3, 114.2]], note: '长江水系与珠江水系分水岭，广东北部阻挡冬季寒潮屏障' },
    // NE-SW 3 chains
    { name: '大兴安岭', group: '东北-西南', pts: [[52.5, 123.5], [48.0, 121.0], [43.5, 118.2]], note: '二/三级阶梯北段 + 400mm等降水量线 + 季风/非季风界' },
    { name: '太行山脉', group: '东北-西南', pts: [[40.0, 114.6], [37.5, 114.0], [35.4, 113.2]], note: '华北平原与黄土高原、河北与山西分界线' },
    { name: '巫山', group: '东北-西南', pts: [[31.5, 110.1], [30.4, 109.6]], note: '四川盆地与长江中下游平原分界，长江切穿成三峡' },
    { name: '雪峰山', group: '东北-西南', pts: [[28.5, 110.6], [26.2, 110.0]], note: '云贵高原与东南丘陵、二/三级阶梯南段界线' },
    { name: '长白山', group: '东北-西南', pts: [[44.0, 129.5], [41.8, 127.5]], note: '火山天池与垂直自然带谱，东北林区核心' },
    { name: '武夷山', group: '东北-西南', pts: [[27.9, 118.0], [25.6, 116.4]], note: '闽赣界山；迎风坡抬升造就福建降水沿海向内陆递增反常！' },
    { name: '台湾山脉', group: '东北-西南', pts: [[24.8, 121.4], [22.6, 120.8]], note: '板块挤压隆起，玉山(3952m)为我国东部最高峰' },
    // NW-SE & N-S & Arc
    { name: '阿尔泰山', group: '西北-东南', pts: [[49.0, 87.2], [46.8, 90.8]], note: '新疆北部，西风迎风降水较丰，额尔齐斯河发源地' },
    { name: '祁连山脉', group: '西北-东南', pts: [[39.5, 95.5], [37.6, 102.2]], note: '青藏与河西走廊分界，冰雪融水滋养河西绿洲' },
    { name: '贺兰山', group: '南北走向', pts: [[39.3, 106.0], [38.0, 105.8]], note: '200mm等降水量线，阻挡腾格里风沙护卫宁夏平原“塞上江南”' },
    { name: '横断山脉', group: '南北走向', pts: [[31.8, 99.0], [26.2, 99.8]], note: '一/二级阶梯东缘，山高谷深、三江并流、垂直带谱极丰富' },
    { name: '喜马拉雅山脉', group: '弧形山脉', pts: [[31.5, 79.0], [28.0, 86.9], [29.0, 95.2]], note: '印度洋×亚欧板块碰撞形成；珠峰8848.86m；南北坡带谱极端不对称' },
  ];

  // 4. China "五纵三横" + Qinghai-Tibet Railway Backbone (Beidou Transport Map!)
  const CHINA_RAILWAYS = [
    { name: '京哈—京广线（第一纵）', pts: [[45.75, 126.64], [41.8, 123.4], [39.9, 116.4], [38.0, 114.5], [34.75, 113.6], [30.6, 114.3], [28.2, 112.9], [23.1, 113.3], [22.3, 114.2]], note: '贯通南北大动脉，直连京津冀、中原、武汉、长株潭与粤港澳大湾区' },
    { name: '京沪线（东部黄金纵线）', pts: [[39.9, 116.4], [39.1, 117.2], [36.65, 117.1], [34.3, 117.2], [32.06, 118.8], [31.23, 121.47]], note: '连接京津冀与长三角两大经济极核' },
    { name: '京九线', pts: [[39.9, 116.4], [34.4, 115.6], [29.7, 116.0], [28.68, 115.86], [25.8, 114.9], [22.5, 114.1]], note: '缓解京广压力，振兴革命老区直抵香港九龙' },
    { name: '宝成—成昆线（西南纵线）', pts: [[34.37, 107.2], [30.66, 104.06], [26.6, 101.7], [25.04, 102.71]], note: '克服秦岭与横断山区高差与地质灾害（选必1/必修二交通工程典范）' },
    { name: '陇海—兰新线（第二亚欧大陆桥）', pts: [[34.6, 119.2], [34.3, 117.2], [34.75, 113.6], [34.34, 108.9], [36.06, 103.8], [39.8, 98.5], [43.83, 87.62], [45.2, 82.6]], note: '连云港→阿拉山口，横贯东西陆路开放核心干线' },
    { name: '沪昆线（南方横向大动脉）', pts: [[31.23, 121.47], [30.27, 120.15], [28.68, 115.86], [27.8, 113.1], [26.65, 106.63], [25.04, 102.71]], note: '串联长三角、湘赣、贵阳与昆明' },
    { name: '青藏铁路', pts: [[36.62, 101.78], [36.4, 94.9], [29.65, 91.11]], note: '克服高寒缺氧、多年冻土与生态脆弱三大世界级难题（以桥代路）' },
  ];

  // 5. China Major Mineral & Energy Symbols (Beidou Legend Standard: ⬛煤 🔺铁 🛢️油 💎有色/稀土)
  const CHINA_MINERALS = [
    { icon: '⬛', type: '煤', name: '山西大同煤矿', lat: 40.08, lon: 113.30, note: '晋陕蒙能源基地核心，“煤都”经大秦线外运秦皇岛海运' },
    { icon: '⬛', type: '煤', name: '陕蒙神府-东胜煤田', lat: 39.2, lon: 110.2, note: '世界级优质动力煤基地，西电东送北通道坑口电站源头' },
    { icon: '⬛', type: '煤', name: '贵州六盘水煤矿', lat: 26.6, lon: 104.8, note: '“江南煤海”，支撑珠三角西电东送南通道火电补给' },
    { icon: '🔺', type: '铁', name: '辽宁鞍山-本溪铁矿', lat: 41.1, lon: 123.0, note: '支撑辽中南传统钢铁重工业基地' },
    { icon: '🔺', type: '铁', name: '河北迁安铁矿', lat: 40.0, lon: 118.7, note: '邻近曹妃甸深水港与京津唐工业区' },
    { icon: '🔺', type: '铁', name: '四川攀枝花铁矿(伴生钒钛)', lat: 26.58, lon: 101.72, note: '煤铁与雅砻江水电匹配形成西南钢铁基地' },
    { icon: '💎', type: '稀土', name: '内蒙古白云鄂博(稀土+铁)', lat: 41.8, lon: 110.0, note: '世界最大稀土矿，国家战略性关键矿产安全核心（选必3）' },
    { icon: '💎', type: '有色', name: '江西德兴铜矿 / 大余钨矿', lat: 28.95, lon: 117.58, note: '江南丘陵有色金属富集带，配套水电发展冶金' },
    { icon: '💎', type: '有色', name: '甘肃金昌镍矿', lat: 38.5, lon: 102.2, note: '“中国镍都”，依托黄河上游水电发展有色冶炼' },
    { icon: '🛢️', type: '油气', name: '黑龙江大庆油田', lat: 46.59, lon: 125.10, note: '选必3资源安全与资源型城市转型经典教材案例' },
    { icon: '🛢️', type: '油气', name: '山东胜利油田', lat: 37.45, lon: 118.67, note: '黄河三角洲东营滨海油田' },
    { icon: '🛢️', type: '油气', name: '新疆塔里木/克拉玛依油气', lat: 41.6, lon: 84.2, note: '西气东输核心气源地，保障东部清洁能源安全' },
  ];

  // 6. China Agriculture & Pastoral Regions (Beidou Agriculture Layer)
  const CHINA_AGRI = [
    { lat: 46.8, lon: 127.0, icon: '🌾', title: '东北商品粮基地(黑土)', note: '一年一熟：春小麦、玉米、大豆、甜菜；机械化程度最高、商品率高' },
    { lat: 36.2, lon: 115.5, icon: '🌾', title: '华北旱作粮棉区', note: '两年三熟：冬小麦、棉花、花生；春旱与盐碱化为核心制约' },
    { lat: 30.5, lon: 116.5, icon: '🍚', title: '长江中下游鱼米之乡', note: '一年两熟：水稻、油菜、淡水养殖；伏旱与洪涝为主要气象灾害' },
    { lat: 22.8, lon: 112.2, icon: '🍊', title: '华南/广东热带亚热带农业', note: '一年三熟：双季稻、甘蔗、荔枝龙眼、珠三角基塘生态农业转型花卉蔬菜' },
    { lat: 40.8, lon: 81.0, icon: '☁️', title: '新疆优质长绒棉与瓜果', note: '光照充足、昼夜温差大、冰雪融水灌溉，占全国棉花总产约90%' },
    { lat: 43.2, lon: 115.5, icon: '🐑', title: '内蒙古温带草原牧区', note: '三河马、三河牛，严防过度放牧草场退化与沙化' },
    { lat: 33.5, lon: 93.0, icon: '🐃', title: '青海/西藏高寒牧区', note: '牦牛、藏绵羊；河谷农业种青稞小麦（海拔低、热量较足）' },
  ];

  // 7. WORLD BEIDOU DATA: 20 Major Rivers, 7 Lakes, 20 Landforms, Seas/Peninsulas, 6 Agricultural Regions
  const WORLD_RIVERS = [
    { name: '尼罗河 (6670km 世界最长)', pts: [[-1.5, 33.0], [4.8, 31.6], [15.6, 32.5], [24.1, 32.9], [31.2, 31.2]], note: '流经东非高原与热带草原定期泛滥，孕育埃及绿洲长绒棉' },
    { name: '亚马孙河 (径流量世界最大)', pts: [[-10.0, -76.0], [-4.0, -70.0], [-3.1, -60.0], [0.0, -50.0]], note: '赤道低压全年多雨+三面环山集水面积广，塑造世界最大雨林' },
    { name: '密西西比河 (北美第一大河)', pts: [[47.0, -95.0], [38.6, -90.2], [35.0, -90.0], [29.2, -89.2]], note: '纵贯中央大平原注入墨西哥湾，黄金航运与商品谷物灌溉动脉' },
    { name: '刚果河 (水能最丰富)', pts: [[-9.0, 26.0], [2.0, 22.0], [-4.3, 15.3], [-6.0, 12.4]], note: '两次穿越赤道、水量极大且出盆地落差巨大，水能蕴藏居世界首位' },
    { name: '莱茵河 (西欧黄金水道)', pts: [[46.8, 9.5], [49.5, 8.4], [51.4, 6.7], [52.0, 4.1]], note: '温海气候全年流量稳定无冰期、流经鲁尔区注入北海鹿特丹港' },
    { name: '多瑙河 (流经国家最多)', pts: [[48.0, 8.5], [48.2, 16.4], [44.8, 20.5], [45.2, 29.6]], note: '自西向东流经10国注入黑海' },
    { name: '伏尔加河 (欧洲最长内流河)', pts: [[57.2, 32.5], [56.3, 44.0], [48.7, 44.5], [46.0, 48.0]], note: '俄罗斯母亲河，自北向南注入世界最大内陆湖——里海' },
    { name: '恒河', pts: [[30.5, 79.0], [26.5, 80.5], [25.3, 86.0], [22.2, 89.5]], note: '西南季风降水集中，恒河三角洲为世界最大黄麻产区且易发洪涝' },
    { name: '印度河', pts: [[32.0, 81.0], [34.0, 72.5], [28.0, 68.5], [24.2, 67.5]], note: '源自青藏高原，流经干旱塔尔沙漠西侧成为巴基斯坦生命线' },
    { name: '湄公河', pts: [[21.8, 100.8], [18.0, 102.6], [11.5, 105.0], [9.8, 106.5]], note: '上游为澜沧江，与洞里萨湖水体互补（选必1经典水文案例）' },
    { name: '两河（幼发拉底/底格里斯）', pts: [[38.0, 39.0], [34.5, 42.5], [33.3, 44.4], [30.0, 48.4]], note: '塑造美索不达米亚平原绿洲，注入波斯湾' },
    { name: '阿姆河 / 锡尔河（注入咸海）', pts: [[37.5, 72.0], [40.5, 62.5], [44.5, 59.5]], note: '中亚内流河，沿途过度引水植棉导致咸海生态灾难（选必1）' },
    { name: '鄂毕河 / 叶尼塞河 / 勒拿河', pts: [[53.0, 84.0], [61.0, 72.0], [66.5, 68.0]], note: '西伯利亚三大河自南向北注入北冰洋，春季极易发生“凌汛”！' },
    { name: '叶尼塞河', pts: [[52.0, 95.0], [61.0, 90.0], [70.0, 83.5]], note: '西西伯利亚平原与中西伯利亚高原分界河，有凌汛' },
    { name: '勒拿河', pts: [[54.0, 108.0], [62.0, 129.7], [72.5, 127.0]], note: '流经东西伯利亚冻土区注入北冰洋' },
    { name: '墨累—达令河', pts: [[-29.0, 149.0], [-34.0, 142.0], [-35.5, 139.0]], note: '大分水岭西侧背风坡水源偏少，靠东水西调发展小麦牧羊混合农业' },
    { name: '巴拉那河', pts: [[-20.0, -51.0], [-27.5, -58.5], [-34.6, -58.4]], note: '流经南美巴西高原与潘帕斯草原，建有伊泰普巨型水电站' },
    { name: '长江 / 黄河', pts: [[31.0, 97.5], [29.6, 106.5], [31.5, 121.6]], note: '东亚太平洋水系代表大河' },
  ];

  const WORLD_LANDFORMS = [
    { lat: 46.5, lon: 10.0, icon: '⛰️', title: '阿尔卑斯山脉(东西向)' },
    { lat: 60.0, lon: 60.0, icon: '⛰️', title: '乌拉尔山(亚欧界)' },
    { lat: 28.0, lon: 87.0, icon: '⛰️', title: '喜马拉雅山 & 青藏高原' },
    { lat: 44.0, lon: -110.0, icon: '⛰️', title: '落基山脉(南北纵贯)' },
    { lat: -22.0, lon: -68.5, icon: '⛰️', title: '安第斯山脉(世界最长)' },
    { lat: -28.0, lon: 151.0, icon: '⛰️', title: '大分水岭(阻挡东水汽)' },
    { lat: 23.0, lon: 12.0, icon: '🏜️', title: '撒哈拉沙漠' },
    { lat: -3.5, lon: -62.0, icon: '🌴', title: '亚马孙平原(最大雨林)' },
    { lat: -15.0, lon: -48.0, icon: '🏔️', title: '巴西高原(最大高原)' },
    { lat: -2.0, lon: 35.5, icon: '🏔️', title: '东非高原 & 大裂谷' },
    { lat: 18.0, lon: 77.0, icon: '🏔️', title: '德干高原(黑土棉花)' },
    { lat: 40.0, lon: -96.0, icon: '🌾', title: '北美中央大平原' },
    { lat: 55.0, lon: 38.0, icon: '🌾', title: '东欧平原' },
    { lat: 60.0, lon: 74.0, icon: '🌲', title: '西西伯利亚平原(沼泽)' },
    { lat: -25.0, lon: 141.0, icon: '💧', title: '澳大利亚大自流盆地' },
    { lat: 44.5, lon: 59.5, icon: '💧', title: '咸海(剧烈萎缩警示)' },
    { lat: 53.5, lon: 108.0, icon: '💧', title: '贝加尔湖(世界最深)' },
    { lat: 42.0, lon: 50.5, icon: '💧', title: '里海(世界最大咸水湖)' },
    { lat: 45.0, lon: -84.0, icon: '💧', title: '北美五大湖(冰川侵蚀)' },
  ];

  // World Continent, Ocean, Key Seas & Country Chinese Labels (Toggleable for study vs blank test!)
  const WORLD_TEXT_LABELS = [
    // Continents & Oceans
    { lat: 46, lon: 92, text: '亚 洲', kind: 'continent' },
    { lat: 52, lon: 20, text: '欧 洲', kind: 'continent' },
    { lat: 6, lon: 20, text: '非 洲', kind: 'continent' },
    { lat: 46, lon: -102, text: '北美洲', kind: 'continent' },
    { lat: -16, lon: -58, text: '南美洲', kind: 'continent' },
    { lat: -25, lon: 134, text: '大洋洲', kind: 'continent' },
    { lat: -76, lon: 25, text: '南极洲', kind: 'continent' },
    { lat: 8, lon: -150, text: '太 平 洋', kind: 'ocean' },
    { lat: 24, lon: -42, text: '大 西 洋', kind: 'ocean' },
    { lat: -18, lon: 78, text: '印 度 洋', kind: 'ocean' },
    { lat: 78, lon: 20, text: '北 冰 洋', kind: 'ocean' },
    // Key Seas, Gulfs & Peninsulas (High-frequency Gaokao names!)
    { lat: 35, lon: 18, text: '地中海', kind: 'sea' },
    { lat: 20, lon: 39, text: '红海', kind: 'sea' },
    { lat: 27, lon: 51, text: '波斯湾', kind: 'sea' },
    { lat: 15, lon: 65, text: '阿拉伯海', kind: 'sea' },
    { lat: 14, lon: 88, text: '孟加拉湾', kind: 'sea' },
    { lat: 14, lon: 114, text: '南海', kind: 'sea' },
    { lat: 40, lon: 135, text: '日本海', kind: 'sea' },
    { lat: 25, lon: -90, text: '墨西哥湾', kind: 'sea' },
    { lat: 16, lon: -75, text: '加勒比海', kind: 'sea' },
    { lat: 2, lon: 3, text: '几内亚湾', kind: 'sea' },
    { lat: 56, lon: 4, text: '北海', kind: 'sea' },
    { lat: 43, lon: 34, text: '黑海', kind: 'sea' },
    // Key Countries (Chinese on-map labels)
    { lat: 36, lon: 104, text: '中国', kind: 'country' },
    { lat: 36.5, lon: 138, text: '日本', kind: 'country' },
    { lat: 22, lon: 79, text: '印度', kind: 'country' },
    { lat: -2, lon: 114, text: '印度尼西亚', kind: 'country' },
    { lat: 48, lon: 67, text: '哈萨克斯坦', kind: 'country' },
    { lat: 24, lon: 45, text: '沙特阿拉伯', kind: 'country' },
    { lat: 27, lon: 30, text: '埃及', kind: 'country' },
    { lat: -30, lon: 24, text: '南非', kind: 'country' },
    { lat: 62, lon: 95, text: '俄罗斯', kind: 'country' },
    { lat: 54, lon: -2, text: '英国', kind: 'country' },
    { lat: 47, lon: 2, text: '法国', kind: 'country' },
    { lat: 51, lon: 10.5, text: '德国', kind: 'country' },
    { lat: 42, lon: 12.5, text: '意大利', kind: 'country' },
    { lat: 39, lon: -98, text: '美国', kind: 'country' },
    { lat: 56, lon: -106, text: '加拿大', kind: 'country' },
    { lat: 23, lon: -102, text: '墨西哥', kind: 'country' },
    { lat: -10, lon: -53, text: '巴西', kind: 'country' },
    { lat: -36, lon: -64, text: '阿根廷', kind: 'country' },
    { lat: -10, lon: -75, text: '秘鲁', kind: 'country' },
    { lat: -26, lon: 134, text: '澳大利亚', kind: 'country' },
    { lat: -42, lon: 173, text: '新西兰', kind: 'country' },
  ];

  const WORLD_AGRI_TYPES = [
    { lat: 24, lon: 108, icon: '🍚', title: '季风水田农业（东亚/东南亚/南亚）', note: '雨热同期+劳动力丰富；小农经营、单产高、商品率较低、水利工程量大' },
    { lat: 41.5, lon: -93, icon: '🌽', title: '商品谷物农业（美国中央大平原）', note: '玉米带/小麦区：生产规模大、机械化与专业化水平世界顶尖' },
    { lat: -35, lon: -61, icon: '🐄', title: '大牧场放牧业（阿根廷潘帕斯草原）', note: '温带草原优良牧草+地广人稀+冷冻船海运与良种培育' },
    { lat: 52, lon: 5, icon: '🥛', title: '乳畜业（西欧 & 北美五大湖）', note: '温海气候多雨寡照适宜多汁牧草 + 城市人口密集市场广阔' },
    { lat: -34.5, lon: 145, icon: '🐑', title: '混合农业（澳大利亚墨累-达令盆地）', note: '小麦+牧羊良性生态循环、忙闲错开、灵活应对市场；东水西调补水' },
    { lat: 40, lon: 14, icon: '🍇', title: '地中海式园艺农业（南欧沿岸）', note: '夏季光热充足昼夜温差大，盛产葡萄、柑橘、油橄榄（须夏季灌溉）' },
  ];

  // Unified search builder so user can search ANY province, river, mountain, mineral, country, strait!
  function buildChinaSearchIndex() {
    const idx = [];
    CHINA_CAPITALS.forEach((c) => idx.push({ label: `${c.prov} (${c.abbr} · 省会:${c.cap})`, lat: c.lat, lon: c.lon, zoom: 6, layer: 'labels', info: `${c.prov}，简称“${c.abbr}”，行政中心 ${c.cap}` }));
    CHINA_RIVERS_FULL.forEach((r) => {
      const mid = r.pts[Math.floor(r.pts.length / 2)];
      idx.push({ label: `🌊 ${r.name}`, lat: mid[0], lon: mid[1], zoom: 5, layer: 'rivers', info: r.note });
    });
    CHINA_LAKES.forEach((l) => idx.push({ label: `💧 ${l.name}`, lat: l.lat, lon: l.lon, zoom: 6, layer: 'rivers', info: `${l.name}（${l.salt ? '咸水湖' : '淡水湖'}）` }));
    CHINA_MOUNTAINS.forEach((m) => {
      const mid = m.pts[Math.floor(m.pts.length / 2)];
      idx.push({ label: `⛰️ ${m.name} (${m.group})`, lat: mid[0], lon: mid[1], zoom: 5, layer: 'steps', info: m.note });
    });
    CHINA_RAILWAYS.forEach((rw) => {
      const mid = rw.pts[Math.floor(rw.pts.length / 2)];
      idx.push({ label: `🚆 ${rw.name}`, lat: mid[0], lon: mid[1], zoom: 5, layer: 'railways', info: rw.note });
    });
    CHINA_MINERALS.forEach((mn) => idx.push({ label: `${mn.icon} ${mn.name}`, lat: mn.lat, lon: mn.lon, zoom: 6, layer: 'minerals', info: mn.note }));
    CHINA_AGRI.forEach((ag) => idx.push({ label: `${ag.icon} ${ag.title}`, lat: ag.lat, lon: ag.lon, zoom: 5, layer: 'agri', info: ag.note }));
    return idx;
  }

  function buildWorldSearchIndex() {
    const idx = [];
    WORLD_TEXT_LABELS.forEach((t) => idx.push({ label: `🏷️ ${t.text}`, lat: t.lat, lon: t.lon, zoom: t.kind === 'country' ? 4 : 3, layer: 'labels', info: `世界重要${t.kind === 'country' ? '国家' : t.kind === 'sea' ? '海域/海湾' : '大洲/大洋'}：${t.text}` }));
    WORLD_RIVERS.forEach((r) => {
      const mid = r.pts[Math.floor(r.pts.length / 2)];
      idx.push({ label: `🌊 ${r.name}`, lat: mid[0], lon: mid[1], zoom: 4, layer: 'rivers', info: r.note });
    });
    WORLD_LANDFORMS.forEach((lf) => idx.push({ label: `${lf.icon} ${lf.title}`, lat: lf.lat, lon: lf.lon, zoom: 4, layer: 'landforms', info: lf.title }));
    WORLD_AGRI_TYPES.forEach((ag) => idx.push({ label: `${ag.icon} ${ag.title}`, lat: ag.lat, lon: ag.lon, zoom: 4, layer: 'agri', info: ag.note }));
    return idx;
  }

  window.BEIDOU_DATA = {
    CHINA_CAPITALS,
    CHINA_RIVERS_FULL,
    CHINA_LAKES,
    CHINA_MOUNTAINS,
    CHINA_RAILWAYS,
    CHINA_MINERALS,
    CHINA_AGRI,
    WORLD_RIVERS,
    WORLD_LANDFORMS,
    WORLD_TEXT_LABELS,
    WORLD_AGRI_TYPES,
    buildChinaSearchIndex,
    buildWorldSearchIndex,
  };
})();
