/* GeoLab Dynamic White-Map Vector Engine: On-Demand Cutouts + Multi-Panel Contrast Composer + Cross-Continent Topics + Persistent Library */
(function () {
  const LIB_STORAGE_KEY = 'geolab_blank_library_v1';
  const dataCache = {};

  async function ensureGeoData(source) {
    if (dataCache[source]) return dataCache[source];
    if (source === 'world') {
      const res = await fetch('./data/world_110m.json');
      const topo = await res.json();
      const fc = topojson.feature(topo, topo.objects.countries);
      dataCache.world = fc.features || [];
    } else if (source === 'china') {
      const res = await fetch('./data/china_provinces.json');
      const fc = await res.json();
      dataCache.china = fc.features || [];
    } else if (source === 'guangdong') {
      const res = await fetch('./data/guangdong_cities.json');
      const fc = await res.json();
      dataCache.guangdong = fc.features || [];
    } else if (source === 'chongqing') {
      const res = await fetch('./data/chongqing_districts.json');
      const fc = await res.json();
      dataCache.chongqing = fc.features || [];
    }
    return dataCache[source] || [];
  }

  // World & China Mountain Chains (Real WGS84 ridge polylines for Mountain Thematic Cutouts!)
  const WORLD_MOUNTAIN_CHAINS = [
    // Asia
    { name: '喜马拉雅山脉', pts: [[31.5, 79], [28.0, 86.9], [29.0, 95.2]] },
    { name: '天山山脉', pts: [[42.2, 74], [43.5, 85], [43.0, 94]] },
    { name: '昆仑山脉', pts: [[36.0, 77], [36.8, 84], [36.2, 95]] },
    { name: '阿尔泰山', pts: [[49.5, 86], [46.5, 92]] },
    { name: '乌拉尔山', pts: [[67, 65], [60, 60], [52, 58]] },
    { name: '大兴安岭', pts: [[52.5, 123.5], [47.5, 120.5], [43.5, 118]] },
    { name: '秦岭', pts: [[34.0, 105], [33.9, 108.5], [33.6, 111.8]] },
    { name: '横断山脉', pts: [[31.8, 99], [26.2, 99.8]] },
    { name: '高加索山', pts: [[43.5, 40], [41.5, 47]] },
    { name: '伊朗/扎格罗斯山', pts: [[36, 46], [30, 52], [27, 57]] },
    // Europe
    { name: '阿尔卑斯山脉', pts: [[44.5, 6.5], [46.5, 10], [47.2, 15]] },
    { name: '斯堪的纳维亚山', pts: [[69, 19], [64, 13], [59.5, 7.5]] },
    { name: '比利牛斯山', pts: [[43.0, -1.5], [42.4, 3.0]] },
    { name: '亚平宁山脉', pts: [[44.2, 10.2], [41.8, 13.8], [39.2, 16.2]] },
    { name: '喀尔巴阡山', pts: [[49.2, 20], [47.5, 25], [45.2, 24.5]] },
    // Africa
    { name: '阿特拉斯山脉', pts: [[31.5, -7.5], [34.5, -2.0], [36.5, 6.5]] },
    { name: '埃塞俄比亚高原', pts: [[13.5, 38.5], [9.5, 39.5], [7.0, 38.0]] },
    { name: '东非大裂谷带', pts: [[9, 40], [0, 36], [-8, 34], [-15, 35]] },
    { name: '德拉肯斯山脉', pts: [[-26.5, 30.5], [-29.5, 29.2], [-32.0, 27.5]] },
    // North America
    { name: '落基山脉', pts: [[60, -128], [51, -116], [42, -109], [35, -106]] },
    { name: '海岸山脉/内华达', pts: [[56, -130], [45, -122], [36, -118.5]] },
    { name: '阿巴拉契亚山', pts: [[44, -71], [39, -78], [34.5, -84]] },
    // South America
    { name: '安第斯山脉', pts: [[8, -75], [-2, -78.5], [-16, -70], [-33, -70], [-50, -73]] },
    { name: '巴西高原东南缘', pts: [[-14, -42], [-20, -44], [-25, -49]] },
    // Oceania
    { name: '大分水岭', pts: [[-16, 145], [-26, 151], [-36, 148.5]] },
    { name: '新西兰南阿尔卑斯', pts: [[-42, 171.5], [-45.5, 167.5]] },
  ];

  // Rich Catalog of 40+ Instant Cutout Regions (Continents, Straits, Countries, China Regions!)
  const REGION_PRESETS = [
    // --- 6 Continents (Mountains/Rivers/Hydrography ready) ---
    { id: 'asia', name: '亚洲全境（山脉与放射状水系）', group: '大洲专题', source: 'world', bounds: [26, 154, -10, 75], stepLon: 20, stepLat: 15, showMtn: true, showRiv: true },
    { id: 'europe', name: '欧洲全境（阿尔卑斯/平原/西风）', group: '大洲专题', source: 'world', bounds: [-12, 62, 34, 72], stepLon: 10, stepLat: 10, showMtn: true, showRiv: true },
    { id: 'africa', name: '非洲全境（高原大陆/裂谷/阿特拉斯）', group: '大洲专题', source: 'world', bounds: [-20, 54, -36, 38], stepLon: 15, stepLat: 15, showMtn: true, showRiv: true },
    { id: 'namerica', name: '北美洲全境（落基/阿巴拉契亚/平原）', group: '大洲专题', source: 'world', bounds: [-165, -52, 10, 74], stepLon: 20, stepLat: 15, showMtn: true, showRiv: true },
    { id: 'samerica', name: '南美洲全境（安第斯/亚马孙/巴塔哥尼亚）', group: '大洲专题', source: 'world', bounds: [-84, -34, -56, 14], stepLon: 10, stepLat: 15, showMtn: true, showRiv: true },
    { id: 'oceania', name: '大洋洲（澳大利亚大分水岭/新西兰）', group: '大洲专题', source: 'world', bounds: [110, 180, -48, -8], stepLon: 15, stepLat: 10, showMtn: true, showRiv: true },

    // --- 6 Strategic Straits & Canals ---
    { id: 'strait_malacca', name: '马六甲海峡与东南亚', group: '海峡运河', source: 'world', bounds: [93, 126, -10, 22], stepLon: 10, stepLat: 10, showMtn: false, showRiv: true },
    { id: 'strait_hormuz', name: '波斯湾与霍尔木兹海峡', group: '海峡运河', source: 'world', bounds: [44, 64, 18, 34], stepLon: 5, stepLat: 5, showMtn: true, showRiv: true },
    { id: 'strait_suez', name: '红海·苏伊士运河·曼德海峡', group: '海峡运河', source: 'world', bounds: [28, 52, 10, 36], stepLon: 5, stepLat: 5, showMtn: false, showRiv: true },
    { id: 'strait_gibraltar', name: '地中海西段与直布罗陀海峡', group: '海峡运河', source: 'world', bounds: [-12, 22, 30, 48], stepLon: 10, stepLat: 5, showMtn: true, showRiv: false },
    { id: 'strait_panama', name: '巴拿马运河与中美洲', group: '海峡运河', source: 'world', bounds: [-100, -64, 4, 26], stepLon: 10, stepLat: 5, showMtn: false, showRiv: false },
    { id: 'strait_bering', name: '白令海峡与北太平洋高纬', group: '海峡运河', source: 'world', bounds: [148, 222, 52, 74], stepLon: 15, stepLat: 5, wrapCenter: 180, showMtn: false, showRiv: false },
    { id: 'strait_goodhope', name: '非洲南端好望角与莫桑比克海峡', group: '海峡运河', source: 'world', bounds: [12, 52, -37, -12], stepLon: 10, stepLat: 5, showMtn: true, showRiv: false },
    { id: 'strait_magellan', name: '南美南端麦哲伦与德雷克海峡', group: '海峡运河', source: 'world', bounds: [-80, -54, -62, -36], stepLon: 5, stepLat: 5, showMtn: true, showRiv: false },

    // --- World Countries, Rivers & Hotspots ---
    { id: 'japan_korea', name: '日本列岛与朝鲜半岛', group: '世界热点国', source: 'world', bounds: [122, 148, 29, 46], stepLon: 5, stepLat: 5, showMtn: false, showRiv: false },
    { id: 'india_southasia', name: '印度半岛与南亚（喜马拉雅/恒河）', group: '世界热点国', source: 'world', bounds: [65, 98, 5, 36], stepLon: 10, stepLat: 10, showMtn: true, showRiv: true },
    { id: 'italy_med', name: '意大利与地中海沿岸', group: '世界热点国', source: 'world', bounds: [4, 24, 35, 48], stepLon: 5, stepLat: 5, showMtn: true, showRiv: false },
    { id: 'uk_northsea', name: '英国·北海与西欧（英吉利海峡）', group: '世界热点国', source: 'world', bounds: [-11, 14, 46, 62], stepLon: 5, stepLat: 5, showMtn: false, showRiv: true },
    { id: 'usa_core', name: '美国本土与五大湖/密西西比河', group: '世界热点国', source: 'world', bounds: [-128, -66, 24, 51], stepLon: 15, stepLat: 10, showMtn: true, showRiv: true },
    { id: 'nile_basin', name: '尼罗河流域与撒哈拉北非', group: '世界热点国', source: 'world', bounds: [-16, 44, -4, 36], stepLon: 10, stepLat: 10, showMtn: true, showRiv: true },
    { id: 'amazon_basin', name: '亚马孙河流域与巴西高原', group: '世界热点国', source: 'world', bounds: [-80, -34, -26, 8], stepLon: 10, stepLat: 10, showMtn: true, showRiv: true },
    { id: 'rhine_danube', name: '莱茵河·多瑙河与中欧鲁尔区', group: '世界热点国', source: 'world', bounds: [0, 32, 42, 56], stepLon: 10, stepLat: 5, showMtn: true, showRiv: true },
    { id: 'central_asia', name: '中亚内陆与咸海流域', group: '世界热点国', source: 'world', bounds: [46, 88, 35, 55], stepLon: 10, stepLat: 5, showMtn: true, showRiv: true },
    { id: 'siberia_russia', name: '俄罗斯与西伯利亚三大河', group: '世界热点国', source: 'world', bounds: [28, 170, 46, 76], stepLon: 20, stepLat: 10, showMtn: true, showRiv: true },
    { id: 'peru_fishery', name: '秘鲁寒流渔场与安第斯西岸', group: '世界热点国', source: 'world', bounds: [-86, -64, -30, 4], stepLon: 5, stepLat: 10, showMtn: true, showRiv: false },
    { id: 'newfoundland', name: '纽芬兰渔场与北美东北岸', group: '世界热点国', source: 'world', bounds: [-74, -44, 38, 56], stepLon: 10, stepLat: 5, showMtn: false, showRiv: false },

    // --- China Full & Regional Cutouts (Real 34-Province / 21-City / 38-District GeoJSON!) ---
    { id: 'china_all', name: '中国 34 省全图（含精细河网与山脉）', group: '中国专题', source: 'china', bounds: [73, 136, 18, 54], stepLon: 10, stepLat: 10, showMtn: true, showRiv: true },
    { id: 'cn_yangtze', name: '长江流域与南方经济带', group: '中国专题', source: 'china', bounds: [94, 124, 21, 35], stepLon: 5, stepLat: 5, showMtn: true, showRiv: true },
    { id: 'cn_yellow', name: '黄河流域与北方/黄土高原', group: '中国专题', source: 'china', bounds: [95, 123, 32, 43], stepLon: 5, stepLat: 5, showMtn: true, showRiv: true },
    { id: 'cn_northeast', name: '东北三省与辽中南重工业基地', group: '中国专题', source: 'china', bounds: [116, 136, 38, 54], stepLon: 5, stepLat: 5, showMtn: true, showRiv: true },
    { id: 'cn_jjj', name: '京津冀工业基地与华北平原', group: '中国专题', source: 'china', bounds: [112, 122, 35, 43], stepLon: 2, stepLat: 2, showMtn: true, showRiv: true },
    { id: 'cn_yrd', name: '长三角工业基地（沪苏浙皖）', group: '中国专题', source: 'china', bounds: [114, 123.5, 27, 35.5], stepLon: 2, stepLat: 2, showMtn: false, showRiv: true },
    { id: 'cn_prd', name: '珠三角与粤港澳大湾区', group: '中国专题', source: 'guangdong', bounds: [111.6, 115.6, 21.6, 24.3], stepLon: 1, stepLat: 1, showMtn: false, showRiv: true },
    { id: 'cn_guangdong', name: '广东省 21 地市（北回归线专版）', group: '中国专题', source: 'guangdong', bounds: [109.4, 117.6, 20.0, 25.8], stepLon: 2, stepLat: 1, showMtn: false, showRiv: true },
    { id: 'cn_chongqing', name: '重庆市 38 区县（山地河谷专版）', group: '中国专题', source: 'chongqing', bounds: [105.1, 110.3, 28.0, 32.3], stepLon: 1, stepLat: 1, showMtn: false, showRiv: true },
    { id: 'cn_south_23n', name: '华南北回归线绿洲（滇桂粤闽台）', group: '中国专题', source: 'china', bounds: [98, 124, 18, 29], stepLon: 5, stepLat: 5, showMtn: true, showRiv: true },
    { id: 'cn_xinjiang', name: '新疆「三山夹两盆」与塔里木', group: '中国专题', source: 'china', bounds: [73, 97, 34, 49.5], stepLon: 5, stepLat: 5, showMtn: true, showRiv: true },
    { id: 'cn_tibet', name: '青藏高原与喜马拉雅/三江源', group: '中国专题', source: 'china', bounds: [78, 104, 26, 40], stepLon: 5, stepLat: 5, showMtn: true, showRiv: true },
    { id: 'cn_taiwan', name: '台湾岛与台湾海峡（闽台）', group: '中国专题', source: 'china', bounds: [116, 123.5, 21.5, 27.5], stepLon: 2, stepLat: 2, showMtn: true, showRiv: false },

    // --- Hybrid Blank Principle Diagrams & Contrast Note Blocks (Mix with ANY Map on 1 Page!) ---
    { id: 'diag_climograph', name: '🌡️ 12个月气温降水柱折图空白框', group: '原理图与答题格', source: 'diagram', diagramType: 'climograph' },
    { id: 'diag_circulation', name: '🌀 全球三圈环流与七带六风空白球', group: '原理图与答题格', source: 'diagram', diagramType: 'circulation' },
    { id: 'diag_geology_soil', name: '⛰️ 地质构造 / 土壤六层剖面手绘框', group: '原理图与答题格', source: 'diagram', diagramType: 'geology_soil' },
    { id: 'diag_notes_grid', name: '📝 高考四步因果链与对比答题栏', group: '原理图与答题格', source: 'diagram', diagramType: 'notes_grid' },
  ];

  // Built-in Cross-Continent & Multi-Panel Thematic Comparison Templates!
  const THEMATIC_COMPOSITIONS = [
    {
      id: 'topic_6continents_mtns',
      title: '世界六大洲核心山脉专题对比白底图（六宫格全集）',
      subtitle: '按大洲独立截块对比山脉走向、板块成因与地形对气候的阻挡差异',
      layout: '2x3',
      mode: 'worksheet',
      tasks: ['在六大洲格内描粗核心山脉并标走向（东西/南北）', '对比欧洲阿尔卑斯(东西向) vs 北美落基山(南北向)对西风的不同影响', '标出喜马拉雅/安第斯消亡造山带 vs 东非大裂谷生长张裂带', '标出安第斯背风坡(巴塔哥尼亚)与大分水岭西侧雨影区'],
      slots: [
        { regionId: 'asia', title: '① 亚洲（喜马拉雅/天山/昆仑/乌拉尔）', showMtn: true, showRiv: true },
        { regionId: 'europe', title: '② 欧洲（阿尔卑斯/斯堪的纳维亚/比利牛斯）', showMtn: true, showRiv: false },
        { regionId: 'africa', title: '③ 非洲（阿特拉斯/德拉肯斯/东非裂谷）', showMtn: true, showRiv: false },
        { regionId: 'namerica', title: '④ 北美洲（落基山/海岸山/阿巴拉契亚）', showMtn: true, showRiv: false },
        { regionId: 'samerica', title: '⑤ 南美洲（世界最长安第斯山脉/巴西高原）', showMtn: true, showRiv: false },
        { regionId: 'oceania', title: '⑥ 大洋洲（大分水岭/新西兰南阿尔卑斯）', showMtn: true, showRiv: false },
      ],
    },
    {
      id: 'topic_6straits_grid',
      title: '世界六大战略咽喉海峡与运河一页速查对比图（六宫格）',
      subtitle: '马六甲 · 霍尔木兹 · 苏伊士/曼德 · 直布罗陀 · 巴拿马 · 白令海峡 同页对比',
      layout: '2x3',
      mode: 'worksheet',
      tasks: ['在各格中用红笔圈出海峡/运河咽喉并写出两侧大洋/海域名称', '标出直布罗陀海峡表层与底层密度流方向', '标出沟通亚欧能源命脉的三连咽喉（霍尔木兹→曼德→苏伊士）', '标出穿过白令海峡的国际日界线与洲界线'],
      slots: [
        { regionId: 'strait_malacca', title: '① 马六甲海峡（太平洋↔印度洋）', showMtn: false, showRiv: true },
        { regionId: 'strait_hormuz', title: '② 霍尔木兹海峡（世界油阀）', showMtn: false, showRiv: true },
        { regionId: 'strait_suez', title: '③ 苏伊士运河 & 曼德海峡', showMtn: false, showRiv: true },
        { regionId: 'strait_gibraltar', title: '④ 直布罗陀海峡（经典密度流）', showMtn: false, showRiv: false },
        { regionId: 'strait_panama', title: '⑤ 巴拿马运河（船闸/加通湖）', showMtn: false, showRiv: false },
        { regionId: 'strait_bering', title: '⑥ 白令海峡（180°日界线/亚美界）', showMtn: false, showRiv: false },
      ],
    },
    {
      id: 'topic_4great_rivers',
      title: '世界四大母亲河流域水文与农业对比白底图（四宫格）',
      subtitle: '尼罗河 · 亚马孙河 · 密西西比河 · 莱茵-多瑙河 同页水系对比',
      layout: '2x2',
      mode: 'worksheet',
      tasks: ['描粗四大水系干支流并标注注入海域', '对比尼罗河定期泛滥(热草) vs 莱茵河全年稳定无冰期(温海)', '标出密西西比商品谷物带与鲁尔工业区黄金水道', '分析亚马孙河流量最大但航运价值偏低的人文原因'],
      slots: [
        { regionId: 'nile_basin', title: '① 尼罗河流域（6670km · 绿洲长绒棉）', showMtn: false, showRiv: true },
        { regionId: 'amazon_basin', title: '② 亚马孙河流域（径流量世界最大）', showMtn: true, showRiv: true },
        { regionId: 'usa_core', title: '③ 密西西比河与五大湖航运网', showMtn: true, showRiv: true },
        { regionId: 'rhine_danube', title: '④ 莱茵河·多瑙河（西欧黄金水道）', showMtn: true, showRiv: true },
      ],
    },
    {
      id: 'topic_cn_4industries',
      title: '中国四大工业基地同页精细对比白底图（四宫格）',
      subtitle: '辽中南 · 京津唐 · 长三角 · 珠三角（粤港澳大湾区）真实省市矢量对比',
      layout: '2x2',
      mode: 'worksheet',
      tasks: ['标出各基地核心城市、港口与煤铁矿产/水能依托条件', '对比辽中南(重工业资源型) vs 珠三角(外向轻型/科创转型)', '标出首钢迁曹妃甸、顺德家具五镇、上海陆家嘴/崇明岛', '总结四大工业基地各自面临的资源/水资源制约与调配工程'],
      slots: [
        { regionId: 'cn_northeast', title: '① 辽中南重工业基地（鞍本铁/抚顺煤）', showMtn: false, showRiv: true },
        { regionId: 'cn_jjj', title: '② 京津唐工业基地（曹妃甸/雄安/长芦盐场）', showMtn: false, showRiv: true },
        { regionId: 'cn_yrd', title: '③ 长三角综合工业基地（沪宁杭/盐城）', showMtn: false, showRiv: true },
        { regionId: 'cn_prd', title: '④ 珠三角与粤港澳大湾区（广深佛莞港澳）', showMtn: false, showRiv: true },
      ],
    },
    {
      id: 'topic_23n_contrast',
      title: '北回归线同纬度反差专题：撒哈拉荒漠 vs 华南绿洲（左右对比）',
      subtitle: '23°26′N 同纬度海陆热力性质差异 × 副高与季风经典高考对比页',
      layout: '1x2',
      mode: 'worksheet',
      tasks: ['在两图中描粗 23°26′N 北回归线', '左图标出副热带高压下沉气流、东北信风与加那利寒流', '右图标出7月东南/西南夏季风、北回归线穿过的滇桂粤台四省', '用四步因果链解释“同处回归线，一荒漠一绿洲”成因'],
      slots: [
        { regionId: 'nile_basin', title: '左图：北非撒哈拉热带沙漠带（23.5°N 副高控制）', showMtn: false, showRiv: true },
        { regionId: 'cn_south_23n', title: '右图：中国华南回归线绿洲（23.5°N 季风润泽）', showMtn: true, showRiv: true },
      ],
    },
    {
      id: 'topic_4fisheries',
      title: '世界四大渔场形成机理同页对比白底图（四宫格）',
      subtitle: '北海道 · 北海 · 纽芬兰（寒暖流交汇） vs 秘鲁（上升补偿流）',
      layout: '2x2',
      mode: 'worksheet',
      tasks: ['用红蓝双色箭头分别画出各渔场的暖流与寒流方向', '重点区分秘鲁渔场“东南信风离岸风 → 冷水上泛”非交汇成因', '标注拉布拉多寒流南下冰山对纽芬兰航线的威胁', '分析厄尔尼诺年对右下角秘鲁渔场的灾难性冲击'],
      slots: [
        { regionId: 'japan_korea', title: '① 北海道渔场（日本暖流 × 千岛寒流）', showMtn: false, showRiv: false },
        { regionId: 'uk_northsea', title: '② 北海渔场（北大西洋暖流 × 北冰洋冷水）', showMtn: false, showRiv: true },
        { regionId: 'newfoundland', title: '③ 纽芬兰渔场（墨西哥湾暖流 × 拉布拉多寒流）', showMtn: false, showRiv: false },
        { regionId: 'peru_fishery', title: '④ 秘鲁渔场（离岸信风上升补偿流）', showMtn: true, showRiv: false },
      ],
    },
  ];

  function escXml(s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function makeEquirectProj(lonMin, lonMax, latMin, latMax, box, wrapCenter) {
    const [x0, y0, w, h] = box;
    const midLat = (latMin + latMax) / 2;
    const cosLat = Math.max(0.32, Math.cos((midLat * Math.PI) / 180));
    const dLon = lonMax - lonMin;
    const dLat = latMax - latMin;
    const geoAspect = (dLon * cosLat) / Math.max(1e-6, dLat);
    const boxAspect = w / h;
    let dw, dh;
    if (geoAspect > boxAspect) { dw = w; dh = w / geoAspect; }
    else { dh = h; dw = h * geoAspect; }
    const ox = x0 + (w - dw) / 2;
    const oy = y0 + (h - dh) / 2;
    const proj = (lon, lat) => {
      let lo = lon;
      if (wrapCenter != null) {
        lo = ((((lo - wrapCenter + 180) % 360) + 360) % 360) - 180 + wrapCenter;
      }
      return [ox + ((lo - lonMin) / dLon) * dw, oy + ((latMax - lat) / dLat) * dh];
    };
    return { proj, fitBox: [ox, oy, dw, dh] };
  }

  function ringToPathD(ring, proj, maxJump, stride = 1) {
    const parts = [];
    let prev = null;
    for (let i = 0; i < ring.length; i += stride) {
      const [lon, lat] = ring[i];
      const [x, y] = proj(lon, lat);
      if (!prev || Math.hypot(x - prev[0], y - prev[1]) > maxJump) parts.push(`M${x.toFixed(1)},${y.toFixed(1)}`);
      else parts.push(`L${x.toFixed(1)},${y.toFixed(1)}`);
      prev = [x, y];
    }
    return parts.length >= 3 ? parts.join('') + 'Z' : '';
  }

  function polyLineToD(pts, proj, maxJump, isLatLon = true) {
    const parts = [];
    let prev = null;
    pts.forEach((p) => {
      const lon = isLatLon ? p[1] : p[0];
      const lat = isLatLon ? p[0] : p[1];
      const [x, y] = proj(lon, lat);
      if (!prev || Math.hypot(x - prev[0], y - prev[1]) > maxJump) parts.push(`M${x.toFixed(1)},${y.toFixed(1)}`);
      else parts.push(`L${x.toFixed(1)},${y.toFixed(1)}`);
      prev = [x, y];
    });
    return parts.join('');
  }

  function collectAnswerLabels(source, bounds, features) {
    const [lo0, lo1, la0, la1] = bounds;
    const inBox = (lo, la) => lo >= lo0 - 1 && lo <= lo1 + 1 && la >= la0 - 1 && la <= la1 + 1;
    const BD = window.BEIDOU_DATA;
    const out = [];
    if (source === 'guangdong' || source === 'chongqing') {
      features.forEach((f) => {
        const p = f.properties || {};
        const c = p.centroid || p.center;
        if (c && p.name && inBox(c[0], c[1])) {
          out.push([c[0], c[1], p.name.replace(/市|区|县|土家族苗族自治/g, '')]);
        }
      });
      return out;
    }
    if (source === 'china' && BD) {
      (BD.CHINA_CAPITALS || []).forEach((c) => {
        if (inBox(c.lon, c.lat)) out.push([c.lon, c.lat, c.prov.replace(/省|市|自治区|回族|壮族|维吾尔|特别行政区/g, '')]);
      });
      (BD.CHINA_MOUNTAINS || []).forEach((m) => {
        const mid = m.pts[Math.floor(m.pts.length / 2)];
        if (inBox(mid[1], mid[0])) out.push([mid[1], mid[0], '▲' + m.name.replace('山脉', '')]);
      });
      return out;
    }
    // World source: Beidou text labels + mountains
    if (BD && BD.WORLD_TEXT_LABELS) {
      BD.WORLD_TEXT_LABELS.forEach((lb) => {
        if (inBox(lb.lon, lb.lat)) out.push([lb.lon, lb.lat, lb.text]);
      });
    }
    WORLD_MOUNTAIN_CHAINS.forEach((m) => {
      const mid = m.pts[Math.floor(m.pts.length / 2)];
      if (inBox(mid[1], mid[0])) out.push([mid[1], mid[0], '▲' + m.name.replace('山脉', '')]);
    });
    return out;
  }

  function renderDiagramPanel(diagramType, title, cellBox) {
    const [cx, cy, cw, ch] = cellBox;
    const x = cx + 22, y = cy + 32, w = cw - 36, h = ch - 44;
    const out = [
      `<text x="${(x + w / 2).toFixed(1)}" y="${(y - 10).toFixed(1)}" text-anchor="middle" font-size="12" font-weight="700" fill="#0f172a">${escXml(title)}</text>`,
      `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" fill="#ffffff" stroke="#0f172a" stroke-width="1.3" rx="3"/>`,
    ];
    if (diagramType === 'climograph') {
      const gx = x + 36, gy = y + 26, gw = w - 72, gh = h - 68;
      for (let r = 0; r <= 6; r++) {
        const ly = gy + (gh / 6) * r;
        out.push(`<line x1="${gx.toFixed(1)}" y1="${ly.toFixed(1)}" x2="${(gx + gw).toFixed(1)}" y2="${ly.toFixed(1)}" stroke="${r % 2 === 0 ? '#334155' : '#cbd5e1'}" stroke-width="${r % 2 === 0 ? '0.9' : '0.6'}"/>`);
        if (r % 2 === 0) {
          out.push(`<text x="${(gx - 5).toFixed(1)}" y="${(ly + 3.5).toFixed(1)}" text-anchor="end" font-size="9.5" fill="#334155">${40 - r * 10}°C</text>`);
          out.push(`<text x="${(gx + gw + 5).toFixed(1)}" y="${(ly + 3.5).toFixed(1)}" font-size="9.5" fill="#334155">${300 - r * 50}mm</text>`);
        }
      }
      for (let m = 0; m <= 12; m++) {
        const lx = gx + (gw / 12) * m;
        out.push(`<line x1="${lx.toFixed(1)}" y1="${gy.toFixed(1)}" x2="${lx.toFixed(1)}" y2="${(gy + gh).toFixed(1)}" stroke="#cbd5e1" stroke-width="0.65"/>`);
        if (m < 12) out.push(`<text x="${(lx + gw / 24).toFixed(1)}" y="${(gy + gh + 14).toFixed(1)}" text-anchor="middle" font-size="9">${m + 1}</text>`);
      }
      out.push(`<text x="${(x + w / 2).toFixed(1)}" y="${(y + h - 10).toFixed(1)}" text-anchor="middle" font-size="10" fill="#475569">气候类型：__________　成因：________________</text>`);
    } else if (diagramType === 'circulation') {
      const rad = Math.min(w, h) * 0.38;
      const ccx = x + w * 0.48, ccy = y + h * 0.5;
      out.push(`<circle cx="${ccx.toFixed(1)}" cy="${ccy.toFixed(1)}" r="${rad.toFixed(1)}" fill="#ffffff" stroke="#0f172a" stroke-width="1.6"/>`);
      [0, 30, -30, 60, -60].forEach((lat) => {
        const dy = -Math.sin((lat * Math.PI) / 180) * rad;
        const dx = Math.cos((lat * Math.PI) / 180) * rad;
        out.push(`<line x1="${(ccx - dx).toFixed(1)}" y1="${(ccy + dy).toFixed(1)}" x2="${(ccx + dx).toFixed(1)}" y2="${(ccy + dy).toFixed(1)}" stroke="${lat === 0 ? '#0f172a' : '#475569'}" stroke-width="${lat === 0 ? '1.3' : '0.9'}" stroke-dasharray="${lat === 0 ? '' : '5 3'}"/>`);
        out.push(`<text x="${(ccx + dx + 6).toFixed(1)}" y="${(ccy + dy + 3.5).toFixed(1)}" font-size="9.5" font-weight="700" fill="#0f172a">${lat === 0 ? '0°' : Math.abs(lat) + '°' + (lat > 0 ? 'N' : 'S')}</text>`);
      });
      out.push(`<text x="${(x + w / 2).toFixed(1)}" y="${(y + h - 8).toFixed(1)}" text-anchor="middle" font-size="10" fill="#475569">绘出七气压带、六风带偏转箭头与右侧三圈环流</text>`);
    } else if (diagramType === 'geology_soil') {
      const midX = x + w * 0.52;
      out.push(`<line x1="${midX.toFixed(1)}" y1="${y.toFixed(1)}" x2="${midX.toFixed(1)}" y2="${(y + h).toFixed(1)}" stroke="#64748b" stroke-width="1" stroke-dasharray="5 3"/>`);
      out.push(`<text x="${(x + w * 0.26).toFixed(1)}" y="${(y + 18).toFixed(1)}" text-anchor="middle" font-size="10.5" font-weight="700">地质构造(褶皱/断层)手绘区</text>`);
      out.push(`<text x="${(midX + w * 0.24).toFixed(1)}" y="${(y + 18).toFixed(1)}" text-anchor="middle" font-size="10.5" font-weight="700">O/A/E/B/C/R 土壤剖面</text>`);
      const sh = (h - 40) / 6;
      ['O', 'A', 'E', 'B', 'C', 'R'].forEach((code, i) => {
        const sy = y + 28 + i * sh;
        out.push(`<rect x="${(midX + 12).toFixed(1)}" y="${sy.toFixed(1)}" width="${(w * 0.16).toFixed(1)}" height="${sh.toFixed(1)}" fill="none" stroke="#0f172a" stroke-width="0.9"/>`);
        out.push(`<text x="${(midX + w * 0.16 + 18).toFixed(1)}" y="${(sy + sh * 0.62).toFixed(1)}" font-size="10" fill="#334155">${code}层：________</text>`);
      });
    } else {
      const labels = ['① 主导要素（地形/气候/洋流/区位）：', '② 时空过程（演变与对比差异）：', '③ 空间结果（特征/灾害/反常）：', '④ 人地协调（对策/治理/规划）：'];
      const rowH = (h - 24) / 4;
      labels.forEach((lb, i) => {
        const ry = y + 24 + i * rowH;
        out.push(`<text x="${(x + 14).toFixed(1)}" y="${ry.toFixed(1)}" font-size="11" font-weight="700" fill="#0f172a">${lb}</text>`);
        out.push(`<line x1="${(x + 14).toFixed(1)}" y1="${(ry + rowH * 0.42).toFixed(1)}" x2="${(x + w - 14).toFixed(1)}" y2="${(ry + rowH * 0.42).toFixed(1)}" stroke="#94a3b8" stroke-width="0.8" stroke-dasharray="3 3"/>`);
        out.push(`<line x1="${(x + 14).toFixed(1)}" y1="${(ry + rowH * 0.78).toFixed(1)}" x2="${(x + w - 14).toFixed(1)}" y2="${(ry + rowH * 0.78).toFixed(1)}" stroke="#94a3b8" stroke-width="0.8" stroke-dasharray="3 3"/>`);
      });
    }
    return out.join('\n');
  }

  async function renderSinglePanel(slot, cellBox, panelIdx, globalOpts) {
    const preset = REGION_PRESETS.find((r) => r.id === slot.regionId) || REGION_PRESETS[0];
    if (preset.source === 'diagram' || slot.source === 'diagram') {
      return renderDiagramPanel(slot.diagramType || preset.diagramType, slot.title || preset.name, cellBox);
    }
    const source = slot.source || preset.source || 'world';
    const bounds = slot.bounds || preset.bounds;
    const [lo0, lo1, la0, la1] = bounds;
    const wrapCenter = slot.wrapCenter !== undefined ? slot.wrapCenter : preset.wrapCenter;
    const features = slot.customGeo ? slot.customGeo : await ensureGeoData(source);

    const [cx, cy, cw, ch] = cellBox;
    const titleH = slot.hidePanelTitle ? 0 : 28;
    const padL = 36, padR = 14, padT = titleH + 20, padB = 10;
    const mapArea = [cx + padL, cy + padT, cw - padL - padR, ch - padT - padB];
    const { proj, fitBox } = makeEquirectProj(lo0, lo1, la0, la1, mapArea, wrapCenter);
    const [ox, oy, dw, dh] = fitBox;
    const clipId = `dynClip_${panelIdx}_${Math.floor(Math.random() * 99999)}`;

    const stepLon = slot.stepLon || preset.stepLon || Math.max(2, Math.round((lo1 - lo0) / 5));
    const stepLat = slot.stepLat || preset.stepLat || Math.max(2, Math.round((la1 - la0) / 4));
    const lonTicks = [];
    for (let lo = Math.ceil(lo0 / stepLon) * stepLon; lo <= lo1; lo += stepLon) lonTicks.push(lo);
    const latTicks = [];
    for (let la = Math.ceil(la0 / stepLat) * stepLat; la <= la1; la += stepLat) latTicks.push(la);

    const out = [];
    if (!slot.hidePanelTitle) {
      out.push(`<text x="${(ox + dw / 2).toFixed(1)}" y="${(oy - 22).toFixed(1)}" text-anchor="middle" font-size="12" font-weight="700" fill="#0f172a">${escXml(slot.title || preset.name)}</text>`);
    }
    out.push(`<defs><clipPath id="${clipId}"><rect x="${ox.toFixed(1)}" y="${oy.toFixed(1)}" width="${dw.toFixed(1)}" height="${dh.toFixed(1)}"/></clipPath></defs>`);
    out.push(`<rect x="${ox.toFixed(1)}" y="${oy.toFixed(1)}" width="${dw.toFixed(1)}" height="${dh.toFixed(1)}" fill="#ffffff" stroke="#0f172a" stroke-width="1.25"/>`);

    // Graticule
    out.push(`<g class="layer-graticule" clip-path="url(#${clipId})">`);
    lonTicks.forEach((lo) => {
      const d = polyLineToD([[la0 - 5, lo], [la1 + 5, lo]], proj, 500, true);
      out.push(`<path d="${d}" fill="none" stroke="${lo % 360 === 0 ? '#334155' : '#94a3b8'}" stroke-width="${lo % 360 === 0 ? '0.9' : '0.55'}" stroke-dasharray="3 3"/>`);
    });
    latTicks.forEach((la) => {
      const d = polyLineToD([[la, lo0 - 5], [la, lo1 + 5]], proj, 500, true);
      out.push(`<path d="${d}" fill="none" stroke="${Math.abs(la) < 0.01 ? '#0f172a' : '#94a3b8'}" stroke-width="${Math.abs(la) < 0.01 ? '1.1' : '0.55'}" stroke-dasharray="${Math.abs(la) < 0.01 ? '' : '3 3'}"/>`);
    });
    // Special latitudes (Tropics / Polar Circles)
    [23.43, -23.43, 66.56, -66.56].forEach((la) => {
      if (la > la0 && la < la1) {
        const d = polyLineToD([[la, lo0], [la, lo1]], proj, 500, true);
        out.push(`<path d="${d}" fill="none" stroke="#334155" stroke-width="0.9" stroke-dasharray="6 4"/>`);
      }
    });
    out.push('</g>');

    // Pure-White Vector Landmass Polygons
    const stride = source === 'china' ? 2 : 1;
    out.push(`<g class="layer-borders" clip-path="url(#${clipId})">`);
    features.forEach((f) => {
      const g = f.geometry;
      if (!g) return;
      const polys = g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : [];
      polys.forEach((poly) => {
        const ds = [];
        poly.forEach((ring) => {
          const d = ringToPathD(ring, proj, Math.min(dw, dh) * 0.48, stride);
          if (d) ds.push(d);
        });
        if (ds.length) {
          out.push(`<path d="${ds.join(' ')}" fill="#ffffff" stroke="#0f172a" stroke-width="0.95" stroke-linejoin="round"/>`);
        }
      });
    });
    out.push('</g>');

    // Optional Rivers Layer
    const showRiv = slot.showRiv !== undefined ? slot.showRiv : globalOpts.showRivers;
    if (showRiv && window.BEIDOU_DATA) {
      const rivList = source === 'world' ? (window.BEIDOU_DATA.WORLD_RIVERS || []) : (window.BEIDOU_DATA.CHINA_RIVERS_FULL || []);
      out.push(`<g class="layer-rivers" clip-path="url(#${clipId})">`);
      rivList.forEach((rv) => {
        const d = polyLineToD(rv.pts, proj, Math.min(dw, dh) * 0.45, true);
        if (d) out.push(`<path d="${d}" fill="none" stroke="#475569" stroke-width="1.25" stroke-dasharray="4 2"/>`);
      });
      out.push('</g>');
    }

    // Optional Mountain Chains Ridge Symbols Layer! (Core feature for 6-Continent Mountains topic!)
    const showMtn = slot.showMtn !== undefined ? slot.showMtn : globalOpts.showMountains;
    if (showMtn) {
      const mtnList = source === 'china' && window.BEIDOU_DATA ? (window.BEIDOU_DATA.CHINA_MOUNTAINS || []) : WORLD_MOUNTAIN_CHAINS;
      out.push(`<g class="layer-mountains" clip-path="url(#${clipId})">`);
      mtnList.forEach((m) => {
        const d = polyLineToD(m.pts, proj, Math.min(dw, dh) * 0.45, true);
        if (d) {
          out.push(`<path d="${d}" fill="none" stroke="#1e293b" stroke-width="2.1" stroke-linecap="round"/>`);
          // Crisp Beidou triangular peak tick marks along ridge
          m.pts.forEach(([la, lo]) => {
            const [px, py] = proj(lo, la);
            if (px >= ox + 3 && px <= ox + dw - 3 && py >= oy + 3 && py <= oy + dh - 3) {
              out.push(`<polygon points="${px.toFixed(1)},${(py - 4).toFixed(1)} ${(px - 3.5).toFixed(1)},${(py + 2.5).toFixed(1)} ${(px + 3.5).toFixed(1)},${(py + 2.5).toFixed(1)}" fill="#0f172a"/>`);
            }
          });
        }
      });
      out.push('</g>');
    }

    // Graticule Border Ticks
    out.push('<g class="layer-ticks" font-size="9.5" fill="#334155">');
    lonTicks.forEach((lo) => {
      const [px] = proj(lo, la1);
      if (px >= ox + 10 && px <= ox + dw - 10) {
        const nLo = ((((lo + 180) % 360) + 360) % 360) - 180;
        const txt = Math.abs(nLo) < 0.01 ? '0°' : Math.abs(Math.abs(nLo) - 180) < 0.01 ? '180°' : `${Math.round(Math.abs(nLo))}°${nLo > 0 ? 'E' : 'W'}`;
        out.push(`<text x="${px.toFixed(1)}" y="${(oy - 4).toFixed(1)}" text-anchor="middle">${txt}</text>`);
      }
    });
    latTicks.forEach((la) => {
      const [, py] = proj(lo0, la);
      if (py >= oy + 8 && py <= oy + dh - 8) {
        const txt = Math.abs(la) < 0.01 ? '0°' : `${Math.round(Math.abs(la))}°${la > 0 ? 'N' : 'S'}`;
        out.push(`<text x="${(ox - 4).toFixed(1)}" y="${(py + 3).toFixed(1)}" text-anchor="end">${txt}</text>`);
      }
    });
    out.push('</g>');

    // Teacher Reference Answer Labels (hidden by default; 1-click toggle!)
    const ansLabels = collectAnswerLabels(source, bounds, features);
    out.push(`<g class="layer-answer-labels" clip-path="url(#${clipId})" style="display:${globalOpts.showAnswers ? 'inline' : 'none'}" font-size="10" font-weight="700" fill="#be123c">`);
    ansLabels.forEach(([lo, la, txt]) => {
      const [px, py] = proj(lo, la);
      if (px >= ox + 5 && px <= ox + dw - 5 && py >= oy + 5 && py <= oy + dh - 5) {
        out.push(`<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="2" fill="#be123c"/>`);
        out.push(`<text x="${(px + 3.5).toFixed(1)}" y="${(py + 3).toFixed(1)}" paint-order="stroke" stroke="#ffffff" stroke-width="2.4">${escXml(txt)}</text>`);
      }
    });
    out.push('</g>');

    return out.join('\n');
  }

  /** Render ANY 1x1 / 1x2 / 2x2 / 2x3 White-Map Composition in either Worksheet Mode OR Pure Asset Cutout Mode! */
  async function renderCompositionSVG(spec, opts = {}) {
    const mode = opts.mode || spec.mode || 'worksheet'; // 'worksheet' | 'asset'
    const layout = spec.layout || '1x1';
    const W = 1200;
    const H = mode === 'asset' ? 760 : 850;

    const topY = mode === 'asset' ? 22 : 88;
    const botY = mode === 'asset' ? H - 16 : 762;
    const leftX = mode === 'asset' ? 16 : 34;
    const rightX = W - leftX;
    const areaW = rightX - leftX;
    const areaH = botY - topY;

    const gridMap = { '1x1': [1, 1], '1x2': [1, 2], '2x2': [2, 2], '2x3': [2, 3] };
    const [rows, cols] = gridMap[layout] || [1, 1];
    const cellW = areaW / cols;
    const cellH = areaH / rows;

    const panelsSvg = [];
    const total = rows * cols;
    for (let i = 0; i < total; i++) {
      const r = Math.floor(i / cols);
      const c = i % cols;
      const slot = (spec.slots && spec.slots[i]) || { regionId: 'china_all', title: `模块 ${i + 1}` };
      const cellBox = [leftX + c * cellW, topY + r * cellH, cellW, cellH];
      panelsSvg.push(await renderSinglePanel(slot, cellBox, i, {
        showRivers: opts.showRivers !== false,
        showMountains: opts.showMountains !== false,
        showAnswers: !!opts.showAnswers,
      }));
    }

    const tasks = spec.tasks || ['描出主要山脉、河流与经纬线交点', '对比不同图幅间的地形、气候与人文区位差异'];
    const taskSvg = tasks.slice(0, 4).map((t, i) => {
      const x = i % 2 === 0 ? 38 : 610;
      const y = i < 2 ? 796 : 816;
      return `<text x="${x}" y="${y}" font-size="11.5" fill="#1e293b">□ ${i + 1}. ${escXml(t)}</text>`;
    }).join('');

    const headerSvg = mode === 'worksheet' ? `
      <rect x="20" y="18" width="1160" height="814" fill="none" stroke="#0f172a" stroke-width="1.6" rx="4"/>
      <g class="print-header">
        <line x1="20" y1="74" x2="1180" y2="74" stroke="#0f172a" stroke-width="1.2"/>
        <rect x="34" y="30" width="48" height="30" rx="5" fill="#0f172a"/>
        <text x="58" y="50" text-anchor="middle" font-size="13" font-weight="700" fill="#ffffff">${escXml(spec.badge || '专题')}</text>
        <text x="94" y="47" font-size="18" font-weight="700" fill="#0f172a">${escXml(spec.title || '自定义白底地理填图')}</text>
        <text x="94" y="65" font-size="11.5" fill="#475569">${escXml(spec.subtitle || 'GeoLab 动态实时矢量白底制图 · 纯白省墨')}</text>
        <text x="805" y="50" font-size="12.5" fill="#334155">班级：___________   姓名：___________   日期：______</text>
      </g>` : '';

    const footerSvg = mode === 'worksheet' ? `
      <g class="print-footer">
        <line x1="20" y1="772" x2="1180" y2="772" stroke="#0f172a" stroke-width="1.2"/>
        ${taskSvg}
        <text x="1164" y="822" text-anchor="end" font-size="10" fill="#64748b">GeoLab 动态白底素材工坊 · 可自由拼版沉淀</text>
      </g>` : '';

    return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" style="background:#ffffff;font-family:'Microsoft YaHei','PingFang SC',sans-serif;">
  <rect width="${W}" height="${H}" fill="#ffffff"/>
  ${headerSvg}
  ${panelsSvg.join('\n')}
  ${footerSvg}
</svg>`;
  }

  // Natural-Language Plain-Chinese Request -> Instant Dynamic Blank Map Spec!
  const KEYWORD_TO_REGION = [
    ['亚洲', 'asia'], ['欧洲', 'europe'], ['非洲', 'africa'], ['北美', 'namerica'], ['南美', 'samerica'], ['大洋洲', 'oceania'], ['澳洲', 'oceania'], ['澳大利亚', 'oceania'],
    ['马六甲', 'strait_malacca'], ['东南亚', 'strait_malacca'], ['霍尔木兹', 'strait_hormuz'], ['波斯湾', 'strait_hormuz'], ['中东', 'strait_hormuz'],
    ['苏伊士', 'strait_suez'], ['红海', 'strait_suez'], ['曼德', 'strait_suez'], ['直布罗陀', 'strait_gibraltar'], ['巴拿马', 'strait_panama'],
    ['白令', 'strait_bering'], ['好望角', 'strait_goodhope'], ['麦哲伦', 'strait_magellan'], ['德雷克', 'strait_magellan'],
    ['日本', 'japan_korea'], ['朝鲜', 'japan_korea'], ['韩国', 'japan_korea'], ['印度', 'india_southasia'], ['南亚', 'india_southasia'],
    ['意大利', 'italy_med'], ['地中海', 'italy_med'], ['英国', 'uk_northsea'], ['北海', 'uk_northsea'], ['英吉利', 'uk_northsea'],
    ['美国', 'usa_core'], ['五大湖', 'usa_core'], ['密西西比', 'usa_core'], ['尼罗河', 'nile_basin'], ['撒哈拉', 'nile_basin'], ['埃及', 'nile_basin'],
    ['亚马孙', 'amazon_basin'], ['巴西', 'amazon_basin'], ['莱茵', 'rhine_danube'], ['多瑙', 'rhine_danube'], ['中亚', 'central_asia'], ['咸海', 'central_asia'],
    ['俄罗斯', 'siberia_russia'], ['西伯利亚', 'siberia_russia'], ['秘鲁', 'peru_fishery'], ['纽芬兰', 'newfoundland'],
    ['大湾区', 'cn_prd'], ['珠三角', 'cn_prd'], ['广东', 'cn_guangdong'], ['重庆', 'cn_chongqing'], ['长三角', 'cn_yrd'], ['京津冀', 'cn_jjj'],
    ['东北', 'cn_northeast'], ['辽中南', 'cn_northeast'], ['长江', 'cn_yangtze'], ['黄河', 'cn_yellow'], ['黄土高原', 'cn_yellow'],
    ['新疆', 'cn_xinjiang'], ['塔里木', 'cn_xinjiang'], ['青藏', 'cn_tibet'], ['西藏', 'cn_tibet'], ['台湾', 'cn_taiwan'], ['华南', 'cn_south_23n'], ['中国', 'china_all'],
    ['气候图', 'diag_climograph'], ['柱折图', 'diag_climograph'], ['三圈环流', 'diag_circulation'], ['土壤剖面', 'diag_geology_soil'], ['地质构造', 'diag_geology_soil'], ['笔记', 'diag_notes_grid'], ['答题格', 'diag_notes_grid'],
  ];

  function parseBlankMapRequest(rawText) {
    const text = (rawText || '').trim();
    if (!text) return null;
    const isAsset = /素材|去框|无标题|纯净/.test(text);

    // 1. Custom exact bounding box: "裁剪 10,40,30,50 地中海东"
    const boxM = text.match(/(-?\d+(?:\.\d+)?)\s*[,，\s]+\s*(-?\d+(?:\.\d+)?)\s*[,，\s]+\s*(-?\d+(?:\.\d+)?)\s*[,，\s]+\s*(-?\d+(?:\.\d+)?)\s*(.*)$/);
    if (boxM) {
      const lo0 = parseFloat(boxM[1]), lo1 = parseFloat(boxM[2]), la0 = parseFloat(boxM[3]), la1 = parseFloat(boxM[4]);
      const title = (boxM[5] || `自定义经纬截块 (${lo0}°–${lo1}°, ${la0}°–${la1}°)`).trim();
      const isChinaBox = lo0 >= 70 && lo1 <= 140 && la0 >= 15 && la1 <= 56 && /中国|省/.test(text);
      return {
        id: 'custom_' + Date.now(),
        title,
        subtitle: `即时按经纬度精确截块：${lo0}°–${lo1}° / ${la0}°–${la1}°`,
        badge: '自制',
        layout: '1x1',
        mode: isAsset ? 'asset' : 'worksheet',
        slots: [{ regionId: 'custom', source: isChinaBox ? 'china' : 'world', bounds: [lo0, lo1, la0, la1], title, showMtn: /山/.test(text), showRiv: !/无河/.test(text) }],
      };
    }

    // 2. Built-in Thematic Multi-Panel Matches!
    if (/大洲.*山|山脉.*大洲|世界山脉|六大洲山/.test(text)) {
      return { ...JSON.parse(JSON.stringify(THEMATIC_COMPOSITIONS[0])), id: 'dyn_' + Date.now(), mode: isAsset ? 'asset' : 'worksheet' };
    }
    if (/海峡.*对比|六大海峡|海峡专题|所有海峡|世界海峡/.test(text)) {
      return { ...JSON.parse(JSON.stringify(THEMATIC_COMPOSITIONS[1])), id: 'dyn_' + Date.now(), mode: isAsset ? 'asset' : 'worksheet' };
    }
    if (/母亲河|四大河|世界河流对比/.test(text)) {
      return { ...JSON.parse(JSON.stringify(THEMATIC_COMPOSITIONS[2])), id: 'dyn_' + Date.now(), mode: isAsset ? 'asset' : 'worksheet' };
    }
    if (/四大工业|工业基地/.test(text)) {
      return { ...JSON.parse(JSON.stringify(THEMATIC_COMPOSITIONS[3])), id: 'dyn_' + Date.now(), mode: isAsset ? 'asset' : 'worksheet' };
    }
    if (/四大渔场|渔场对比/.test(text)) {
      return { ...JSON.parse(JSON.stringify(THEMATIC_COMPOSITIONS[5])), id: 'dyn_' + Date.now(), mode: isAsset ? 'asset' : 'worksheet' };
    }

    // 3. Multi-region detection preserving EXACT user text order (e.g. "广东 对比 意大利" -> Left=广东, Right=意大利!)
    const matchedPairs = [];
    KEYWORD_TO_REGION.forEach(([kw, rid]) => {
      const pos = text.indexOf(kw);
      if (pos >= 0 && !matchedPairs.some((p) => p.rid === rid)) matchedPairs.push({ pos, rid });
    });
    matchedPairs.sort((a, b) => a.pos - b.pos);
    const matchedIds = matchedPairs.map((p) => p.rid);
    if (matchedIds.length) {
      const wantMtn = /山|地形|高原|盆地/.test(text);
      const wantRiv = !/无河|不含河/.test(text);
      const layout = matchedIds.length === 1 ? '1x1' : matchedIds.length === 2 ? '1x2' : matchedIds.length <= 4 ? '2x2' : '2x3';
      const slots = matchedIds.slice(0, 6).map((rid, idx) => {
        const p = REGION_PRESETS.find((r) => r.id === rid);
        return { regionId: rid, title: `${matchedIds.length > 1 ? `(${idx + 1}) ` : ''}${p.name}`, showMtn: wantMtn || p.showMtn, showRiv: wantRiv && p.showRiv };
      });
      const names = slots.map((s) => s.title.replace(/^\(\d+\)\s*/, '').split('（')[0]);
      return {
        id: 'dyn_' + Date.now(),
        title: matchedIds.length > 1 ? `专题对比白底图：${names.join(' vs ')}` : `${names[0]} 专项白底填图`,
        subtitle: `由自然语言需求「${text}」实时矢量生成 · 支持随时二次排版与沉淀入库`,
        badge: matchedIds.length > 1 ? '对比' : '定制',
        layout,
        mode: isAsset ? 'asset' : 'worksheet',
        slots,
      };
    }
    return null;
  }

  // Persistent Personal Blank-Map Library (Grows over time!)
  function loadLibrary() {
    try { return JSON.parse(localStorage.getItem(LIB_STORAGE_KEY) || '[]'); } catch { return []; }
  }
  function saveToLibrary(item) {
    const list = loadLibrary().filter((x) => x.id !== item.id);
    list.unshift({ ...item, savedAt: new Date().toLocaleString('zh-CN') });
    localStorage.setItem(LIB_STORAGE_KEY, JSON.stringify(list));
    return list;
  }
  function removeFromLibrary(id) {
    const list = loadLibrary().filter((x) => x.id !== id);
    localStorage.setItem(LIB_STORAGE_KEY, JSON.stringify(list));
    return list;
  }

  /** Export ALL accumulated custom library items as a standalone multi-page A4 Printable Booklet HTML! */
  async function exportLibraryPackHTML(items) {
    const pages = [];
    for (const it of items) {
      const svg = it.svgCache || await renderCompositionSVG(it.spec, { mode: it.spec.mode || 'worksheet', showAnswers: false });
      pages.push(`<section class="print-page">${svg}</section>`);
    }
    return `<!DOCTYPE html><html lang="zh-CN"><head><meta charset="UTF-8"/><title>我的沉淀地理白底资料包（${items.length}套）</title>
      <style>@page{size:A4 landscape;margin:6mm;}body{margin:0;background:#e2e8f0;font-family:"Microsoft YaHei",sans-serif;}
      .bar{position:sticky;top:0;background:#0f172a;color:#fff;padding:10px 18px;display:flex;justify-content:space-between;align-items:center;}
      .bar button{background:#0284c7;color:#fff;border:none;padding:7px 14px;border-radius:7px;cursor:pointer;font-weight:700;}
      .pages{padding:16px;display:flex;flex-direction:column;align-items:center;gap:16px;}
      .print-page{width:285mm;background:#fff;page-break-after:always;box-shadow:0 6px 20px rgba(0,0,0,0.15);}
      .print-page svg{width:100%;height:auto;display:block;}
      body.show-ans .layer-answer-labels{display:inline!important;}
      @media print{body{background:#fff;}.bar{display:none;}.pages{padding:0;gap:0;}.print-page{width:100%;box-shadow:none;}}</style></head>
      <body><div class="bar"><strong>📦 我的沉淀地理白底资料包（共 ${items.length} 套自建专题）</strong>
      <div><label style="margin-right:12px;font-size:13px"><input type="checkbox" onchange="document.body.classList.toggle('show-ans',this.checked)"/> 显示参考地名答案</label>
      <button onclick="window.print()">🖨️ 一键打印 / 导出 PDF</button></div></div>
      <div class="pages">${pages.join('\n')}</div></body></html>`;
  }

  window.GeoLabBlankEngine = {
    REGION_PRESETS,
    THEMATIC_COMPOSITIONS,
    renderCompositionSVG,
    parseBlankMapRequest,
    loadLibrary,
    saveToLibrary,
    removeFromLibrary,
    exportLibraryPackHTML,
  };
})();
