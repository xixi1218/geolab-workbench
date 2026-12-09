/* Classic 4-Color Cross Flight Chess (传统四国十字飞行棋) over Real-Vector Illustrated World & China Knowledge Map Backdrops (Subconscious Osmosis Learning!) */
(function () {
  const geoCache = {};
  async function loadGeo(type) {
    if (geoCache[type]) return geoCache[type];
    if (type === 'china') {
      const r = await fetch('./data/china_provinces.json');
      geoCache.china = (await r.json()).features || [];
    } else {
      const r = await fetch('./data/world_110m.json');
      const topo = await r.json();
      geoCache.world = (topojson.feature(topo, topo.objects.countries).features) || [];
    }
    return geoCache[type];
  }

  // Synthesized classic tabletop sound effects
  let actx = null;
  let sfxOn = true;
  function beep(freq, dur = 0.08, type = 'sine', vol = 0.06) {
    if (!sfxOn) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!actx) actx = new AC();
      const o = actx.createOscillator();
      const g = actx.createGain();
      o.type = type; o.frequency.value = freq;
      g.gain.setValueAtTime(vol, actx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, actx.currentTime + dur);
      o.connect(g); g.connect(actx.destination);
      o.start(); o.stop(actx.currentTime + dur);
    } catch {}
  }

  // ============================================================================
  // 1. AUTHENTIC 15x15 CLASSIC CHINESE FLIGHT CHESS GEOMETRY (52 Outer + 4x5 Home)
  // ============================================================================
  // Exact 4-fold symmetric, gap-free clockwise 52-tile cross perimeter on a 15x15 grid (0..14, 0..14)
  // Arms occupy cols 6..8 and rows 6..8; 4 spacious 6x6 corners host the translucent hangars & map windows!
  const OUTER_COORDS = [
    // Quadrant 0: Left-arm top edge -> Top-arm left edge (idx 0..12, 13 tiles)
    [1, 6], [2, 6], [3, 6], [4, 6], [5, 6],
    [6, 5], [6, 4], [6, 3], [6, 2], [6, 1], [6, 0], [7, 0], [8, 0],
    // Quadrant 1: Top-arm right edge -> Right-arm top edge (idx 13..25, 13 tiles)
    [8, 1], [8, 2], [8, 3], [8, 4], [8, 5],
    [9, 6], [10, 6], [11, 6], [12, 6], [13, 6], [14, 6], [14, 7], [14, 8],
    // Quadrant 2: Right-arm bottom edge -> Bottom-arm right edge (idx 26..38, 13 tiles)
    [13, 8], [12, 8], [11, 8], [10, 8], [9, 8],
    [8, 9], [8, 10], [8, 11], [8, 12], [8, 13], [8, 14], [7, 14], [6, 14],
    // Quadrant 3: Bottom-arm left edge -> Left-arm bottom edge (idx 39..51, 13 tiles)
    [6, 13], [6, 12], [6, 11], [6, 10], [6, 9],
    [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8], [0, 7], [0, 6],
  ];

  // Classic 4-color repeating cycle (Red=0, Yellow=1, Blue=2, Green=3)
  // Every startIdx matches its own color (0,13,26,39 % 4 === 0,1,2,3)
  // Every shortcutFrom -> shortcutTo is +12 tiles, exact same color, 90° rotationally symmetric!
  // Every relPos=50 lands on the exact arm midpoint ([0,7], [7,0], [14,7], [7,14]) feeding 5-step homePath (relPos 51..55) -> Center Trophy (56)!
  const COLORS = [
    { key: 'red', name: '红队', hex: '#ef4444', soft: 'rgba(239,68,68,0.80)', light: '#fee2e2', startIdx: 0, entryIdx: 50, shortcutFrom: 16, shortcutTo: 28,
      hangarBox: [0.35, 0.35, 4.4, 4.4],
      hangarWorld: { title: '🔴 美欧西风阵营', sub: '落基山 · 北大西洋暖流' },
      hangarChina: { title: '🔴 西北干旱阵营', sub: '天山 · 塔里木 · 河西' },
      hangarSlots: [[1.45, 1.85], [3.65, 1.85], [1.45, 3.45], [3.65, 3.45]],
      homePath: [[1, 7], [2, 7], [3, 7], [4, 7], [5, 7]] },
    { key: 'yellow', name: '黄队', hex: '#eab308', soft: 'rgba(234,179,8,0.84)', light: '#fef9c3', startIdx: 13, entryIdx: 11, shortcutFrom: 29, shortcutTo: 41,
      hangarBox: [10.25, 0.35, 4.4, 4.4],
      hangarWorld: { title: '🟡 亚太季风阵营', sub: '喜马拉雅 · 青藏 · 黑潮' },
      hangarChina: { title: '🟡 北方黑土阵营', sub: '大兴安岭 · 华北 · 黄土' },
      hangarSlots: [[11.35, 1.85], [13.55, 1.85], [11.35, 3.45], [13.55, 3.45]],
      homePath: [[7, 1], [7, 2], [7, 3], [7, 4], [7, 5]] },
    { key: 'blue', name: '蓝队', hex: '#3b82f6', soft: 'rgba(59,130,246,0.82)', light: '#dbeafe', startIdx: 26, entryIdx: 24, shortcutFrom: 42, shortcutTo: 2,
      hangarBox: [10.25, 10.25, 4.4, 4.4],
      hangarWorld: { title: '🔵 印太岛弧阵营', sub: '马六甲 · 大分水岭 · 澳新' },
      hangarChina: { title: '🔵 南方水乡阵营', sub: '长江珠江 · 粤港澳 · 台湾' },
      hangarSlots: [[11.35, 11.75], [13.55, 11.75], [11.35, 13.35], [13.55, 13.35]],
      homePath: [[13, 7], [12, 7], [11, 7], [10, 7], [9, 7]] },
    { key: 'green', name: '绿队', hex: '#10b981', soft: 'rgba(16,185,129,0.82)', light: '#d1fae5', startIdx: 39, entryIdx: 37, shortcutFrom: 3, shortcutTo: 15,
      hangarBox: [0.35, 10.25, 4.4, 4.4],
      hangarWorld: { title: '🟢 非美雨林阵营', sub: '撒哈拉 · 亚马孙 · 秘鲁' },
      hangarChina: { title: '🟢 青藏高寒阵营', sub: '喜马拉雅 · 三江源 · 横断' },
      hangarSlots: [[1.45, 11.75], [3.65, 11.75], [1.45, 13.35], [3.65, 13.35]],
      homePath: [[7, 13], [7, 12], [7, 11], [7, 10], [7, 9]] },
  ];

  // Subtle Geography Osmosis Tags woven right onto the 52 tiles (World & China themes!)
  const WORLD_TILE_TAGS = [
    ['伦敦', '0°本初子午线穿过伦敦格林尼治，温带海洋性气候终年温和多雨'],
    ['北海', '北海渔场（北大西洋暖流×极地冷水）与英国/挪威北海油田'],
    ['莱茵', '莱茵河是西欧黄金水道，全年流量稳定无冰期，流经鲁尔区'],
    ['阿尔卑斯', '东西走向阿尔卑斯山脉不阻挡盛行西风，利于暖湿气流深入中欧'],
    ['乌拉尔', '乌拉尔山脉是亚洲与欧洲的陆上分界线'],
    ['西伯利亚', '鄂毕/叶尼塞/勒拿河自南向北注入北冰洋，春季极易发生凌汛'],
    ['贝加尔', '贝加尔湖是世界最深淡水湖（断层陷落构造湖）'],
    ['黑河', '中国黑龙江北端，与云南腾冲连成胡焕庸人口地理分界线'],
    ['北海道', '日本暖流(黑潮)×千岛寒流(亲潮)交汇形成世界级北海道渔场'],
    ['白令', '白令海峡是亚洲与北美洲分界线，180°国际日界线穿过'],
    ['青藏', '世界屋脊青藏高原（海拔4000m+），印度洋板块北推隆升'],
    ['珠峰', '喜马拉雅南坡500m常绿林基带谱极完整，北坡4000m无森林带'],
    ['秦岭', '34°N 秦岭—淮河是中国800mm、1月0°C、南北方核心分界线'],
    ['长三角', '中国综合实力最强工业与现代服务业极核，长江口崇明岛'],
    ['广东', '23°26′N北回归线绿洲，粤港澳大湾区与顺德家具五镇协作'],
    ['台湾', '台湾山脉玉山3952m，东侧迎风多雨，西侧布袋盐场'],
    ['马六甲', '马六甲海峡沟通太平洋与印度洋，东亚石油海运生命线'],
    ['印尼', '跨赤道万岛之国，地处三大板块交汇处火山地震极为频繁'],
    ['恒河', '受7月西南季风影响降水集中，恒河三角洲盛产黄麻且多洪涝'],
    ['波斯湾', '世界最大石油宝库，霍尔木兹海峡被称为“世界油阀”'],
    ['红海', '位于非洲板块与印度洋板块生长张裂带，是世界盐度最高海域'],
    ['苏伊士', '苏伊士运河沟通红海与地中海，免绕好望角大幅缩短亚欧航程'],
    ['尼罗河', '全长6670km世界最长，定期泛滥孕育埃及绿洲长绒棉'],
    ['咸海', '中亚内陆咸水湖，阿姆河/锡尔河过度引水植棉导致剧烈萎缩'],
    ['大分水岭', '澳大利亚东部南北向山地，东侧迎风多雨、西侧雨影需东水西调'],
    ['新西兰', '温带海洋性气候乳畜业典范，板块消亡带地热火山丰富'],
    ['悉尼', '澳大利亚东南部亚热带湿润气候，南半球季节与北半球相反'],
    ['马岛', '马达加斯加东侧远离赤道却因信风迎风坡+暖流成非地带性热带雨林'],
    ['好望角', '非洲最南端，开普敦7月冬季西风多雨、1月夏季副高干燥'],
    ['东非裂谷', '东非高原赤道穿过却因海拔高成热带草原，动物随气压带南北迁徙'],
    ['撒哈拉', '20°N–30°N副热带高压下沉+信风+加那利寒流造就世界最大沙漠'],
    ['刚果河', '两次穿越赤道水量极大且出盆地落差大，水能蕴藏居世界第一'],
    ['直布罗陀', '表层大西洋水流入地中海、底层高盐地中海水流出（经典密度流）'],
    ['罗马', '典型地中海气候：夏季副高炎热干燥，冬季西风温和多雨（雨热不同期）'],
    ['冰岛', '坐落在大西洋中脊生长边界，火山地热丰富且受暖流增温冬季不冻'],
    ['纽芬兰', '墨西哥湾暖流×拉布拉多寒流交汇成渔场，春季常有冰山南下海雾'],
    ['五大湖', '北美冰川刨蚀形成世界最大淡水湖群，支撑东北部传统工业带'],
    ['密西西比', '纵贯美国中央大平原注入墨西哥湾，黄金航运与商品谷物带'],
    ['落基山', '北美西部南北纵贯山系，阻挡太平洋西风使温带海洋性仅限沿海窄带'],
    ['硅谷', '美国加州地中海气候区，背靠高校人才与风投形成全球电子科创极核'],
    ['巴拿马', '巴拿马运河沟通大西洋与太平洋，依赖加通湖淡水运行船闸'],
    ['亚马孙', '赤道低压全年多雨+三面环山集水，世界径流量最大河流与最大雨林'],
    ['安第斯', '世界最长山脉（纳斯卡板块俯冲美洲板块），南北纵贯南美西岸'],
    ['秘鲁', '东南信风离岸风引发冷水上泛补偿流成秘鲁渔场，厄尔尼诺年遭灾'],
    ['巴塔哥尼亚', '紧邻大西洋却位于安第斯西风背风坡焚风下沉，形成温带荒漠'],
    ['麦哲伦', '南美南端咽喉海峡，南临风高浪急的德雷克海峡与西风漂流'],
    ['潘帕斯', '阿根廷温带草原大牧场放牧业，优质牛肉海运出口欧洲'],
    ['长城站', '中国首个南极科考站（西经58.9°），位于南极圈外无极昼极夜'],
    ['中山站', '位于南极圈内，冬至日(12月22日)可观测24小时极昼奇观'],
    ['加那利', '非洲西北岸寒流，降温减湿多海雾并加剧撒哈拉西岸干旱'],
    ['巴黎', '塞纳河畔温带海洋性气候，欧洲西部重要陆空交通枢纽'],
    ['英吉利', '沟通北海与大西洋的世界最繁忙海峡，建有英法海底隧道'],
  ];

  const CHINA_TILE_TAGS = [
    ['新疆', '三山夹两盆，天山北坡西风迎风发育云杉林，长绒棉占全国90%'],
    ['塔里木', '中国最大内陆盆地，边缘绿洲串珠分布，西气东输轮南起点'],
    ['天山', '东西走向分隔南北疆，冰雪融水滋养绿洲农业'],
    ['河西', '祁连山冰雪融水灌溉出的丝路绿洲农业走廊'],
    ['甘肃', '外形酷似“骨头/哑铃”，跨越四大地理区域与金昌镍都'],
    ['宁夏', '贺兰山阻挡风沙、黄河灌溉造就“塞上江南”宁夏平原'],
    ['内蒙古', '温带草原牧区 + 白云鄂博世界最大稀土矿'],
    ['大兴安岭', '400mm等降水量线 + 季风/非季风界 + 二三级阶梯北段'],
    ['黑龙江', '外形神似“白天鹅”，东北肥沃黑土商品粮基地与大庆油田'],
    ['长白山', '火山天池与东北针阔混交林垂直带谱'],
    ['辽中南', '鞍山本溪铁矿与煤炭支撑的传统重工业基地'],
    ['北京', '首都★，京津冀极核，通州副中心疏解非首都功能'],
    ['曹妃甸', '渤海深水良港，承接北京首钢搬迁大幅降低铁矿石运费'],
    ['太行山', '河北与山西分界线，华北平原与黄土高原分界'],
    ['山西', '外形“平行四边形”，大同煤矿大秦线外运能源基地'],
    ['黄土高原', '千沟万壑水土流失典型区，打坝淤地与鱼鳞坑治理'],
    ['秦岭', '34°N南北分界线：800mm、1月0°C、暖温带与亚热带分界'],
    ['山东', '外形像“蹲伏骆驼”，黄河三角洲利津入海口与胜利油田'],
    ['华北', '春旱与地下水漏斗警戒区，靠南水北调东中线缓解缺水'],
    ['江苏', '长三角重要一翼，盐城沿海滩涂试种海水稻护航粮食安全'],
    ['上海', '长江口国际金融航运中心，崇明岛受地转偏向力北支淤浅'],
    ['舟山', '台湾暖流×沿岸寒流交汇+长江营养盐，我国最大渔场'],
    ['杭州', '钱塘江口涌潮奇观，数字经济与长三角南翼中心'],
    ['武夷山', '迎风坡地形抬升造就福建“沿海少、内陆山地多雨”反常'],
    ['台湾', '板块挤压隆起宝岛（玉山3952m），北回归线穿过'],
    ['广东', '外形似“大象头”，北回归线绿洲、大湾区与全国人口迁入第一省'],
    ['顺德', '本地无林却靠五镇专业协作占全国家具20%份额的区位奇迹'],
    ['珠江口', '冬春枯水期易发底层“咸潮上溯”，靠上游大藤峡水库调水压咸'],
    ['香港', '太平山半山高级住宅区环境反超中心地租，赤鱲角填海机场'],
    ['永兴岛', '南海三沙珊瑚岛，核心保护“淡水透镜体”并配海水淡化光伏'],
    ['海南', '外形像“雪梨”，全境热带季风、文昌航天城与南繁育种'],
    ['广西', '北回归线横贯，桂林喀斯特山水与红水河水电外送广东'],
    ['上高', '江西上高县凭“邻近广东+熟练返乡技工”承接珠三角制鞋转移'],
    ['鄱阳湖', '中国最大淡水湖，江西德兴铜矿与大余钨矿富集'],
    ['武汉', '汉江汇入长江九省通衢，长江沿江1km化工退搬守生态红线'],
    ['洞庭湖', '长江中游重要调蓄湖泊，退田还湖恢复防洪调蓄能力'],
    ['三峡', '长江切穿巫山形成，兼具防洪、发电、航运与补水压咸巨效'],
    ['重庆', '长江×嘉陵江朝天门交汇，平行岭谷山地多中心组团都市'],
    ['四川', '外形像“大熊猫”，紫色土天府之国与攀枝花钒钛铁矿'],
    ['贵州', '年降水1200mm+却因喀斯特裂隙漏水入暗河导致地表缺水'],
    ['云南', '外形神似“开屏孔雀”，腾冲为胡焕庸线南端，横断山垂直带谱'],
    ['横断山', '南北走向山高谷深、三江并流，一二级阶梯东段分界'],
    ['雅鲁藏布', '水能极丰富，河谷海拔较低热量较足发展青稞小麦河谷农业'],
    ['喜马拉雅', '印度洋板块撞击亚欧板块隆升，南北坡带谱极端不对称'],
    ['青海湖', '中国最大咸水湖，青藏高原东北部生态明珠'],
    ['三江源', '长江、黄河、澜沧江发源地，“中华水塔”国家公园红线'],
    ['柴达木', '第一级阶梯内陆“聚宝盆”，察尔汗盐湖锂钾资源富集'],
    ['青藏铁路', '攻克高寒缺氧、多年冻土（液氨热棒）与生态脆弱世界难题'],
    ['祁连山', '西北—东南走向，一二级阶梯界线，冰雪融水育河西绿洲'],
    ['昆仑山', '青藏高原与塔里木盆地分界，一二级阶梯西段巨屏'],
    ['西安', '渭河地堑谷地古都，陇海—兰新第二亚欧大陆桥核心枢纽'],
    ['成都', '都江堰自流灌溉造就千年天府之国，成渝双城经济圈极核'],
  ];

  // Illustrated Storybook World/China Landmarks painted subtly on the board background!
  const WORLD_BG_STICKERS = [
    [15, 22, '🏜️ 撒哈拉', '#b45309'], [-60, -6, '🌴 亚马孙', '#15803d'], [87, 30, '🏔️ 喜马拉雅', '#475569'],
    [10, 47, '⛰️ 阿尔卑斯', '#334155'], [-108, 43, '⛰️ 落基山', '#475569'], [-70, -24, '⛰️ 安第斯', '#475569'],
    [146, -27, '🦘 大分水岭', '#b45309'], [103, 2, '⚓ 马六甲', '#0369a1'], [33, 30, '🚢 苏伊士', '#0369a1'],
    [-80, 9, '🚢 巴拿马', '#0369a1'], [-6, 36, '🌊 直布罗陀', '#0369a1'], [18, -35, '🌊 好望角', '#0369a1'],
    [-79, -12, '🐟 秘鲁寒流', '#1d4ed8'], [-38, 44, '🔴 北大西洋暖流', '#dc2626'], [142, 36, '🐟 北海道', '#0f766e'],
    [36, -2, '🦓 东非裂谷', '#b45309'], [-18, 65, '🌋 冰岛中脊', '#dc2626'], [114, 23, '🌿 广东大湾区', '#059669'],
  ];

  const CHINA_BG_STICKERS = [
    [88, 33, '🏔️ 青藏高原', '#475569'], [83, 40, '🏜️ 塔里木盆地', '#b45309'], [85, 44, '🌲 天山云杉', '#15803d'],
    [108, 34, '⛰️ 秦岭(34°N)', '#7c2d12'], [125, 46, '🌾 东北黑土', '#15803d'], [116, 37, '🌾 华北平原', '#b45309'],
    [105, 30.5, '🐼 四川盆地', '#15803d'], [113.5, 23, '🌿 广东珠三角', '#059669'], [121, 24, '🏝️ 台湾宝岛', '#0284c7'],
    [110, 31, '🚢 长江三峡', '#0284c7'], [110, 38, '🌊 黄河几字弯', '#d97706'], [118, 27, '🍵 武夷山', '#15803d'],
    [122.5, 30, '🐟 舟山渔场', '#0f766e'], [112, 17, '🏝️ 三沙永兴岛', '#0284c7'],
  ];

  /** Convert real official GeoJSON into crisp charming storybook SVG backdrop for the 15x15 Ludo board! */
  function buildMapBackdropSVG(features, theme, W, H, mapOpacity) {
    const isChina = theme === 'china';
    const [lo0, lo1, la0, la1] = isChina ? [72, 137, 16, 55] : [-168, 178, -56, 74];
    const dLon = lo1 - lo0, dLat = la1 - la0;
    const proj = (lo, la) => [((lo - lo0) / dLon) * W, ((la1 - la) / dLat) * H];

    const landPalette = ['#a7f3d0', '#fde68a', '#fed7aa', '#bfdbfe', '#ddd6fe', '#bbf7d0', '#fecdd3'];
    const landPaths = [];
    features.forEach((f, fi) => {
      const g = f.geometry;
      if (!g) return;
      // Exclude Antarctica on world tabletop board so the 6 main continents fill the 1:1 board vibrantly!
      if (!isChina && (f.id === '010' || (f.properties && /Antarctica/i.test(f.properties.name || '')))) return;
      const polys = g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : [];
      const fill = landPalette[fi % landPalette.length];
      polys.forEach((poly) => {
        const ds = [];
        poly.forEach((ring) => {
          const step = isChina ? 3 : 1;
          const cmds = [];
          let prev = null;
          for (let i = 0; i < ring.length; i += step) {
            const [x, y] = proj(ring[i][0], ring[i][1]);
            if (!prev || Math.hypot(x - prev[0], y - prev[1]) > W * 0.35) cmds.push(`M${x.toFixed(1)},${y.toFixed(1)}`);
            else cmds.push(`L${x.toFixed(1)},${y.toFixed(1)}`);
            prev = [x, y];
          }
          if (cmds.length >= 3) ds.push(cmds.join('') + 'Z');
        });
        if (ds.length) {
          landPaths.push(`<path d="${ds.join(' ')}" fill="${fill}" stroke="#334155" stroke-width="0.95" stroke-linejoin="round"/>`);
        }
      });
    });

    // Subtle Graticule + Equator + Tropics
    const grat = [];
    if (!isChina) {
      for (let lo = -150; lo <= 150; lo += 30) {
        const [x] = proj(lo, 0);
        grat.push(`<line x1="${x.toFixed(1)}" y1="0" x2="${x.toFixed(1)}" y2="${H}" stroke="rgba(14,116,144,0.16)" stroke-width="1" stroke-dasharray="4 4"/>`);
      }
      [[0, '#0284c7', '0°赤道', ''], [23.43, '#d97706', '北回归线', '6 4'], [-23.43, '#d97706', '南回归线', '6 4']].forEach(([la, col, lb, dash]) => {
        const [, y] = proj(0, la);
        grat.push(`<line x1="0" y1="${y.toFixed(1)}" x2="${W}" y2="${y.toFixed(1)}" stroke="${col}" stroke-width="1.3" stroke-dasharray="${dash}" opacity="0.5"/>`);
        grat.push(`<text x="12" y="${(y - 4).toFixed(1)}" font-size="10" font-weight="700" fill="${col}" opacity="0.72">${lb}</text>`);
      });
    } else {
      const [hx1, hy1] = proj(127.5, 50.2);
      const [hx2, hy2] = proj(98.5, 25.0);
      grat.push(`<line x1="${hx1.toFixed(1)}" y1="${hy1.toFixed(1)}" x2="${hx2.toFixed(1)}" y2="${hy2.toFixed(1)}" stroke="#e11d48" stroke-width="2" stroke-dasharray="8 5" opacity="0.55"/>`);
      const [, y23] = proj(110, 23.43);
      grat.push(`<line x1="0" y1="${y23.toFixed(1)}" x2="${W}" y2="${y23.toFixed(1)}" stroke="#d97706" stroke-width="1.3" stroke-dasharray="6 4" opacity="0.55"/>`);
    }

    // Ocean Currents & Major Continent/Ocean Watermarks for subconscious visual imprinting!
    const extraArt = [];
    if (!isChina) {
      // Stylized animated-look warm/cold ocean current ribbons on the tabletop map!
      const currents = [
        { pts: [[-72, 26], [-56, 36], [-32, 46], [-10, 56]], col: '#ef4444', lb: '北大西洋暖流' },
        { pts: [[124, 22], [134, 30], [146, 37]], col: '#ef4444', lb: '日本暖流' },
        { pts: [[-78, -42], [-80, -24], [-84, -8]], col: '#2563eb', lb: '秘鲁寒流' },
        { pts: [[-18, 34], [-22, 22], [-24, 12]], col: '#2563eb', lb: '加那利寒流' },
      ];
      currents.forEach((cur) => {
        const d = cur.pts.map((p, i) => {
          const [x, y] = proj(p[0], p[1]);
          return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
        }).join(' ');
        extraArt.push(`<path d="${d}" fill="none" stroke="${cur.col}" stroke-width="3.2" stroke-linecap="round" stroke-dasharray="7 5" opacity="0.65"/>`);
      });
      [
        [98, 52, '亚 洲 ASIA'], [20, 8, '非 洲 AFRICA'], [22, 54, '欧 洲'],
        [-102, 48, '北美洲'], [-58, -18, '南美洲'], [134, -25, '大洋洲'],
        [-145, 5, '太 平 洋'], [-34, -12, '大 西 洋'], [78, -16, '印 度 洋'],
      ].forEach(([lo, la, lb]) => {
        const [x, y] = proj(lo, la);
        const isOcean = /洋$/.test(lb);
        extraArt.push(`<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle" font-size="${isOcean ? 15 : 13.5}" font-weight="900" fill="${isOcean ? '#0369a1' : '#334155'}" opacity="${isOcean ? 0.34 : 0.48}" letter-spacing="2">${lb}</text>`);
      });
    } else {
      [
        [105, 34, '中 国 地 图'], [125, 24, '东 海'], [114, 18, '南 海'], [122, 36, '黄 海'],
      ].forEach(([lo, la, lb]) => {
        const [x, y] = proj(lo, la);
        extraArt.push(`<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle" font-size="14" font-weight="900" fill="#0369a1" opacity="0.34" letter-spacing="3">${lb}</text>`);
      });
    }

    // Playful Geography Stickers woven right onto the map!
    const stickers = (isChina ? CHINA_BG_STICKERS : WORLD_BG_STICKERS).map(([lo, la, txt, col]) => {
      const [x, y] = proj(lo, la);
      const pw = Math.max(66, txt.length * 10.5);
      return `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)})">
        <rect x="${(-pw / 2).toFixed(1)}" y="-9.5" width="${pw.toFixed(1)}" height="18" rx="9" fill="rgba(255,255,255,0.88)" stroke="${col}" stroke-width="1"/>
        <text x="0" y="3.2" text-anchor="middle" font-size="9.5" font-weight="800" fill="${col}">${txt}</text>
      </g>`;
    });

    return `<g opacity="${mapOpacity.toFixed(2)}">
      <rect width="${W}" height="${H}" fill="url(#oceanGrad)"/>
      ${grat.join('')}
      ${landPaths.join('')}
      ${extraArt.join('')}
      ${stickers.join('')}
    </g>`;
  }

  window.GeoLab.registerModule({
    id: 'classic-ludo-atlas',
    title: '经典地图飞行棋 · 传统四国十字棋盘 × 潜移默化世界/中国趣味底图',
    shortTitle: '经典地图飞行棋',
    subtitle: '原味掷骰选机/同色连跳/虚线飞跃/撞机 · 世界&中国手绘知识棋盘背景',
    category: 'personal',
    icon: '🎲',
    badge: '桌游',
    badgeClass: 'gis',
    pill: '传统四国飞行棋 × 趣味地理背景潜移默化记图',
    mount({ stageEl, hudEl, inspectorEl }) {
      hudEl.innerHTML = '';

      const state = {
        theme: 'world', // 'world' | 'china'
        humanCount: 1, // 1, 2, or 4 human players
        planesPerPlayer: 2, // 2 (fast 5-min fun!) or 4 (classic full!)
        easyTakeoff: true, // true: 4/5/6 can takeoff (smoother fun!), false: classic 5/6 only
        mapOpacity: 0.88,
        peekMap: false,
        showTileLabels: true,
        turn: 0, // 0..3
        dice: 6,
        phase: 'roll', // 'roll' | 'choose' | 'moving' | 'over'
        winner: null,
        planes: [], // [{ id, pIdx, slotIdx, pos: -1(hangar) | 0..50(track steps from player's start) | 51..56(home stretch, 56=finished) }]
        ticker: '🎲 经典四国地图飞行棋就绪！掷骰子起飞——边玩原汁原味飞行棋，边把世界与中国地图样貌潜移默化印进脑海！',
        hoveredTag: null,
        logs: ['✈️ 红队先手！点击「🎲 掷骰子」（掷出 6 点可再掷一次，踩同色连跳 +4 格，踩虚线航道超级飞跃 +12 格！）'],
      };

      let features = [];
      let cachedBackdrop = '';
      let activeTimers = new Set();
      let destroyed = false;

      function safeTimeout(fn, ms) {
        const id = setTimeout(() => { activeTimers.delete(id); if (!destroyed) fn(); }, ms);
        activeTimers.add(id);
        return id;
      }
      function safeInterval(fn, ms) {
        const id = setInterval(() => { if (destroyed) { clearInterval(id); return; } fn(); }, ms);
        activeTimers.add(id);
        return id;
      }

      function initPlanes() {
        state.planes = [];
        for (let p = 0; p < 4; p++) {
          for (let s = 0; s < state.planesPerPlayer; s++) {
            state.planes.push({ id: `${p}_${s}`, pIdx: p, slotIdx: s, pos: -1 });
          }
        }
        state.turn = 0;
        state.dice = 6;
        state.phase = 'roll';
        state.winner = null;
        state.logs = [`🆕 开新局！${state.theme === 'world' ? '🌍 世界地图趣味知识盘' : '🇨🇳 中国地图四大分区盘'} · ${state.humanCount}人 + ${4 - state.humanCount}AI · 每方 ${state.planesPerPlayer} 架飞机！`];
      }
      initPlanes();

      function isHuman(pIdx) { return pIdx < state.humanCount; }
      function getTags() { return state.theme === 'world' ? WORLD_TILE_TAGS : CHINA_TILE_TAGS; }

      function globalTrackIdx(pIdx, relPos) {
        return (COLORS[pIdx].startIdx + relPos) % 52;
      }

      function getHangarSlot(pIdx, slotIdx) {
        const col = COLORS[pIdx];
        const [bx, by, bw, bh] = col.hangarBox;
        if (state.planesPerPlayer === 2) {
          return slotIdx === 0 ? [bx + bw * 0.3, by + bh * 0.56] : [bx + bw * 0.7, by + bh * 0.56];
        }
        return col.hangarSlots[slotIdx];
      }

      function planeGridXY(pl) {
        const col = COLORS[pl.pIdx];
        if (pl.pos === -1) return getHangarSlot(pl.pIdx, pl.slotIdx);
        if (pl.pos >= 56) {
          // Finished inside center 3x3 trophy!
          const off = [[6.7, 7.5], [7.5, 6.7], [8.3, 7.5], [7.5, 8.3]][pl.pIdx];
          return off;
        }
        if (pl.pos >= 51) {
          const hp = col.homePath[Math.min(4, pl.pos - 51)];
          return [hp[0] + 0.5, hp[1] + 0.5];
        }
        const gIdx = globalTrackIdx(pl.pIdx, pl.pos);
        const [gx, gy] = OUTER_COORDS[gIdx];
        return [gx + 0.5, gy + 0.5];
      }

      function canMovePlane(pl, diceVal) {
        if (pl.pos >= 56) return false;
        if (pl.pos === -1) return state.easyTakeoff ? diceVal >= 4 : diceVal >= 5;
        return true;
      }

      function getMovablePlanes(pIdx, diceVal) {
        return state.planes.filter((pl) => pl.pIdx === pIdx && canMovePlane(pl, diceVal));
      }

      function addLog(msg) {
        state.logs.unshift(msg);
        if (state.logs.length > 14) state.logs.pop();
      }

      async function refreshBackdrop() {
        features = await loadGeo(state.theme);
        cachedBackdrop = buildMapBackdropSVG(features, state.theme, 750, 750, state.mapOpacity);
        renderBoard();
      }

      function renderBoard() {
        const W = 750, H = 750, cell = W / 15;
        const tags = getTags();
        const movableIds = state.phase === 'choose' ? new Set(getMovablePlanes(state.turn, state.dice).map((x) => x.id)) : new Set();

        // 4 Corner Hangars (sleek frosted-glass cards tucked in the 4 corners so map continents shine right through!)
        const hangarRects = COLORS.map((c, i) => {
          const [bx, by, bw, bh] = c.hangarBox;
          const x = bx * cell, y = by * cell, w = bw * cell, h = bh * cell;
          const info = state.theme === 'world' ? c.hangarWorld : c.hangarChina;
          const activeTurn = state.turn === i && !state.winner;
          return `
            <g>
              <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="18"
                fill="${c.light}" fill-opacity="0.62" stroke="${c.hex}" stroke-width="${activeTurn ? 4.5 : 2.4}"/>
              <rect x="${(x + 8).toFixed(1)}" y="${(y + 8).toFixed(1)}" width="${(w - 16).toFixed(1)}" height="24" rx="10"
                fill="${c.hex}" fill-opacity="0.9"/>
              <text x="${(x + w / 2).toFixed(1)}" y="${(y + 24).toFixed(1)}" text-anchor="middle" font-size="11.5" font-weight="800" fill="#ffffff">${info.title}</text>
              <text x="${(x + w / 2).toFixed(1)}" y="${(y + h - 10).toFixed(1)}" text-anchor="middle" font-size="9.5" font-weight="700" fill="#1e293b">${info.sub}</text>
              ${Array.from({ length: state.planesPerPlayer }, (_, s) => getHangarSlot(i, s)).map(([sx, sy]) =>
                `<circle cx="${(sx * cell).toFixed(1)}" cy="${(sy * cell).toFixed(1)}" r="18" fill="#ffffff" fill-opacity="0.9" stroke="${c.hex}" stroke-width="2" stroke-dasharray="4 3"/>`
              ).join('')}
            </g>`;
        });

        // Super Shortcut Dashed Flight Lanes (+12 tiles straight across the 4 inner corners!)
        const shortcutsSvg = COLORS.map((c) => {
          const [x1, y1] = OUTER_COORDS[c.shortcutFrom];
          const [x2, y2] = OUTER_COORDS[c.shortcutTo];
          const p1x = (x1 + 0.5) * cell, p1y = (y1 + 0.5) * cell;
          const p2x = (x2 + 0.5) * cell, p2y = (y2 + 0.5) * cell;
          const mx = (p1x + p2x) / 2, my = (p1y + p2y) / 2;
          return `
            <g opacity="0.92" pointer-events="none">
              <line x1="${p1x}" y1="${p1y}" x2="${p2x}" y2="${p2y}" stroke="#ffffff" stroke-width="6.5" stroke-dasharray="8 6" opacity="0.8"/>
              <line x1="${p1x}" y1="${p1y}" x2="${p2x}" y2="${p2y}" stroke="${c.hex}" stroke-width="3.6" stroke-dasharray="8 6"/>
              <circle cx="${mx}" cy="${my}" r="12" fill="#ffffff" stroke="${c.hex}" stroke-width="2.2"/>
              <text x="${mx}" y="${my + 3.5}" text-anchor="middle" font-size="9.5" font-weight="900" fill="${c.hex}">+12</text>
            </g>`;
        }).join('');

        // 52 Outer Cross-Track Tiles (semi-translucent classic 4-color cells with crisp geography landmark labels!)
        const outerSvg = OUTER_COORDS.map(([gx, gy], idx) => {
          const c = COLORS[idx % 4];
          const isShortcutStart = COLORS.some((cl) => cl.shortcutFrom === idx);
          const isLaunch = COLORS.some((cl) => cl.startIdx === idx);
          const isHomeTurn = COLORS.some((cl) => cl.entryIdx === idx);
          const tag = tags[idx] || ['', ''];
          const x = gx * cell + 2.5, y = gy * cell + 2.5, sz = cell - 5;
          return `
            <g class="ludo-tile-g" data-tidx="${idx}" style="cursor:pointer">
              <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${sz.toFixed(1)}" height="${sz.toFixed(1)}" rx="9"
                fill="${c.soft}" stroke="${isShortcutStart ? '#fef08a' : 'rgba(255,255,255,0.92)'}" stroke-width="${isShortcutStart || isLaunch ? 2.6 : 1.5}"/>
              ${isShortcutStart ? `<text x="${(x + sz / 2).toFixed(1)}" y="${(y + 15).toFixed(1)}" text-anchor="middle" font-size="11" fill="#ffffff">✈</text>` : ''}
              ${isLaunch ? `<text x="${(x + sz / 2).toFixed(1)}" y="${(y + 15).toFixed(1)}" text-anchor="middle" font-size="10.5" fill="#ffffff">🚩</text>` : ''}
              ${isHomeTurn ? `<text x="${(x + sz / 2).toFixed(1)}" y="${(y + 15).toFixed(1)}" text-anchor="middle" font-size="10" fill="#ffffff">★</text>` : ''}
              ${state.showTileLabels ? `<text x="${(x + sz / 2).toFixed(1)}" y="${(y + sz - 9).toFixed(1)}" text-anchor="middle" font-size="${tag[0].length > 3 ? '8' : '9.2'}" font-weight="800" fill="#ffffff" style="text-shadow:0 1px 2px rgba(0,0,0,0.55)">${tag[0]}</text>` : ''}
              <title>${tag[0]}：${tag[1]}</title>
            </g>`;
        }).join('');

        // 4 Colored 5-Step Home-Stretch Runways leading straight into the 3x3 Center Trophy
        const homeSvg = COLORS.map((c) => c.homePath.map(([gx, gy], step) => {
          const x = gx * cell + 3, y = gy * cell + 3, sz = cell - 6;
          return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${sz.toFixed(1)}" height="${sz.toFixed(1)}" rx="8" fill="${c.hex}" fill-opacity="${0.62 + step * 0.06}" stroke="#ffffff" stroke-width="1.8"/>`;
        }).join('')).join('');

        // Center 3x3 Victory Trophy Star! (cols 6..9, rows 6..9)
        const centerX = 7.5 * cell, centerY = 7.5 * cell;
        const centerSvg = `
          <g>
            <polygon points="${6 * cell},${6 * cell} ${9 * cell},${6 * cell} ${centerX},${centerY}" fill="${COLORS[1].hex}" opacity="0.88" stroke="#ffffff" stroke-width="1.5"/>
            <polygon points="${9 * cell},${6 * cell} ${9 * cell},${9 * cell} ${centerX},${centerY}" fill="${COLORS[2].hex}" opacity="0.88" stroke="#ffffff" stroke-width="1.5"/>
            <polygon points="${9 * cell},${9 * cell} ${6 * cell},${9 * cell} ${centerX},${centerY}" fill="${COLORS[3].hex}" opacity="0.88" stroke="#ffffff" stroke-width="1.5"/>
            <polygon points="${6 * cell},${9 * cell} ${6 * cell},${6 * cell} ${centerX},${centerY}" fill="${COLORS[0].hex}" opacity="0.88" stroke="#ffffff" stroke-width="1.5"/>
            <circle cx="${centerX}" cy="${centerY}" r="25" fill="#0f172a" stroke="#facc15" stroke-width="3"/>
            <text x="${centerX}" y="${centerY + 8}" text-anchor="middle" font-size="22">🏆</text>
          </g>`;

        // Render all planes (offset overlapping planes neatly, highlight clickable movable planes!)
        const planesSvg = state.planes.map((pl) => {
          const [gx, gy] = planeGridXY(pl);
          const sameSpot = state.planes.filter((o) => o.pos === pl.pos && o.pIdx === pl.pIdx && pl.pos >= 0 && pl.pos < 56);
          const idxInStack = sameSpot.findIndex((o) => o.id === pl.id);
          const jitterX = sameSpot.length > 1 ? (idxInStack - (sameSpot.length - 1) / 2) * 10 : 0;
          const jitterY = sameSpot.length > 1 ? (idxInStack % 2 === 0 ? -4 : 4) : 0;
          const cx = gx * cell + jitterX;
          const cy = gy * cell + jitterY;
          const col = COLORS[pl.pIdx];
          const isMovable = movableIds.has(pl.id);
          return `
            <g class="ludo-plane-g ${isMovable ? 'movable' : ''}" data-pid="${pl.id}" style="cursor:${isMovable ? 'pointer' : 'default'}">
              ${isMovable ? `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="21" fill="rgba(250,204,21,0.35)" stroke="#facc15" stroke-width="3" class="ludo-pulse-ring"/>` : ''}
              <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="14.5" fill="${col.hex}" stroke="#ffffff" stroke-width="2.6" filter="url(#pieceShadow)"/>
              <text x="${cx.toFixed(1)}" y="${(cy + 5).toFixed(1)}" text-anchor="middle" font-size="13.5" fill="#ffffff" font-weight="800">✈</text>
              <text x="${(cx + 10).toFixed(1)}" y="${(cy - 8).toFixed(1)}" text-anchor="middle" font-size="8.5" font-weight="800" fill="#0f172a" stroke="#ffffff" stroke-width="2" paint-order="stroke">${pl.slotIdx + 1}</text>
            </g>`;
        }).join('');

        const boardLayerOpacity = state.peekMap ? 0.16 : 1;

        stageEl.innerHTML = `
          <div style="width:100%;height:100%;display:flex;flex-direction:column;background:radial-gradient(circle at 50% 40%,#1e293b,#0f172a);overflow:hidden;">
            <!-- Compact Top Toolbar -->
            <div style="padding:7px 12px;background:rgba(15,23,42,0.92);border-bottom:1px solid rgba(56,189,248,0.22);color:#e0f2fe;font-size:12px;display:flex;align-items:center;justify-content:space-between;gap:8px;flex-shrink:0;">
              <div style="font-weight:700;display:flex;align-items:center;gap:6px;">
                <span style="display:inline-block;width:9px;height:9px;border-radius:50%;background:${COLORS[state.turn].hex}"></span>
                <span>${state.theme === 'world' ? '🌍 世界地图经典飞行棋' : '🇨🇳 中国地图经典飞行棋'}</span>
                <span style="opacity:0.65;font-weight:500;font-size:11px">· 悬停任意格看冷知识</span>
              </div>
              <div style="display:flex;gap:5px;flex-shrink:0">
                <button class="btn btn-sm ${state.peekMap ? 'btn-primary' : ''}" id="cl-peek" style="padding:2px 8px;font-size:11px" title="淡化棋格，全景欣赏底图地理细节">👁️ 透视底图</button>
                <button class="btn btn-sm ${state.theme === 'world' ? 'btn-primary' : ''}" id="cl-th-world" style="padding:2px 8px;font-size:11px">🌍 世界盘</button>
                <button class="btn btn-sm ${state.theme === 'china' ? 'btn-primary' : ''}" id="cl-th-china" style="padding:2px 8px;font-size:11px">🇨🇳 中国盘</button>
              </div>
            </div>
            <!-- Exact 1:1 Responsive Square Tabletop Board (zero vertical letterbox stretch!) -->
            <div style="flex:1;min-height:0;display:flex;align-items:center;justify-content:center;padding:10px;container-type:size;overflow:hidden;">
              <svg viewBox="0 0 ${W} ${H}" style="width:min(100cqw,100cqh);height:min(100cqw,100cqh);display:block;border-radius:16px;box-shadow:0 18px 48px rgba(0,0,0,0.52);border:4px solid #ffffff;background:#bae6fd;font-family:'Microsoft YaHei','PingFang SC',sans-serif;">
                <defs>
                  <clipPath id="boardClip"><rect x="0" y="0" width="${W}" height="${H}" rx="12"/></clipPath>
                  <linearGradient id="oceanGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="#bae6fd"/>
                    <stop offset="50%" stop-color="#e0f2fe"/>
                    <stop offset="100%" stop-color="#bae6fd"/>
                  </linearGradient>
                  <filter id="pieceShadow" x="-30%" y="-30%" width="160%" height="160%">
                    <feDropShadow dx="0" dy="2" stdDeviation="2" flood-color="#0f172a" flood-opacity="0.45"/>
                  </filter>
                </defs>
                <g clip-path="url(#boardClip)">
                  ${cachedBackdrop}
                  <g opacity="${boardLayerOpacity}" style="transition:opacity 0.25s ease">
                    ${hangarRects.join('')}
                    ${outerSvg}
                    ${homeSvg}
                    ${centerSvg}
                    ${shortcutsSvg}
                    ${planesSvg}
                  </g>
                </g>
              </svg>
            </div>
            <!-- Full Non-Truncated Subconscious Geography Osmosis Banner -->
            <div style="padding:9px 14px;background:rgba(15,23,42,0.92);border-top:1px solid rgba(56,189,248,0.28);color:#e0f2fe;font-size:12.5px;line-height:1.45;flex-shrink:0;">
              <div id="cl-ticker-text" style="display:flex;align-items:flex-start;gap:6px;">${state.ticker}</div>
            </div>
          </div>`;

        stageEl.querySelector('#cl-peek').onclick = () => { state.peekMap = !state.peekMap; renderBoard(); };
        stageEl.querySelector('#cl-th-world').onclick = () => { if (state.theme !== 'world') { state.theme = 'world'; initPlanes(); refreshBackdrop(); renderInspector(); } };
        stageEl.querySelector('#cl-th-china').onclick = () => { if (state.theme !== 'china') { state.theme = 'china'; initPlanes(); refreshBackdrop(); renderInspector(); } };

        // Hover any tile -> gently preview its geographic micro-fact in the top ticker & restore on leave!
        const tickerBar = stageEl.querySelector('#cl-ticker-text');
        stageEl.querySelectorAll('.ludo-tile-g').forEach((g) => {
          g.onmouseenter = () => {
            const t = tags[Number(g.dataset.tidx)];
            if (t && tickerBar) tickerBar.textContent = `🗺️ 【${t[0]}】${t[1]}`;
          };
          g.onmouseleave = () => {
            if (tickerBar) tickerBar.textContent = state.ticker;
          };
        });

        // Click a glowing movable plane to fly it!
        stageEl.querySelectorAll('.ludo-plane-g.movable').forEach((g) => {
          g.onclick = () => {
            const pl = state.planes.find((x) => x.id === g.dataset.pid);
            if (pl && state.phase === 'choose') executePlaneMove(pl);
          };
        });
      }

      function advanceTurn(rolledSix) {
        if (state.winner !== null) {
          state.phase = 'over';
          renderBoard(); renderInspector();
          return;
        }
        if (rolledSix) {
          addLog(`🔥 ${COLORS[state.turn].name} 掷出 6 点获得【连掷奖励】！再掷一次！`);
        } else {
          state.turn = (state.turn + 1) % 4;
        }
        state.phase = 'roll';
        renderBoard(); renderInspector();
        if (!isHuman(state.turn)) {
          safeTimeout(rollDice, 500);
        }
      }

      function executePlaneMove(pl) {
        state.phase = 'moving';
        const col = COLORS[pl.pIdx];
        const rolledSix = state.dice === 6;
        const tags = getTags();

        // Takeoff from Hangar!
        if (pl.pos === -1) {
          pl.pos = 0;
          beep(580, 0.12, 'triangle', 0.08);
          const t0 = tags[col.startIdx];
          state.ticker = `🛫 ${col.name}${pl.slotIdx + 1}号起飞进入【${t0[0]}】— ${t0[1]}`;
          addLog(`🛫 ${col.name}${pl.slotIdx + 1}号从机库起飞至【${t0[0]}】！`);
          renderBoard(); renderInspector();
          safeTimeout(() => advanceTurn(rolledSix), 400);
          return;
        }

        // Step-by-step classic Ludo hop animation!
        let stepsLeft = state.dice;
        let dir = 1;
        const hopTimer = safeInterval(() => {
          if (stepsLeft <= 0) {
            clearInterval(hopTimer);
            activeTimers.delete(hopTimer);
            finalizeLanding(pl, rolledSix);
            return;
          }
          pl.pos += dir;
          if (pl.pos > 56) { pl.pos = 55; dir = -1; } // Classic Ludo exact-finish bounce!
          stepsLeft--;
          beep(420 + (state.dice - stepsLeft) * 48, 0.055, 'sine', 0.05);
          renderBoard();
        }, 140);
      }

      function captureAt(pl, gIdx, tags) {
        const hitRivals = state.planes.filter((o) => o.pIdx !== pl.pIdx && o.pos >= 0 && o.pos <= 50 && globalTrackIdx(o.pIdx, o.pos) === gIdx);
        if (hitRivals.length) {
          hitRivals.forEach((rv) => { rv.pos = -1; });
          beep(260, 0.18, 'sawtooth', 0.07);
          addLog(`💥 经典撞机！${COLORS[pl.pIdx].name}${pl.slotIdx + 1}号在【${tags[gIdx][0]}】将 ${COLORS[hitRivals[0].pIdx].name} 撞回机库！`);
        }
      }

      function finalizeLanding(pl, rolledSix) {
        const col = COLORS[pl.pIdx];
        const tags = getTags();

        // Check Finish!
        if (pl.pos === 56) {
          beep(523, 0.1); safeTimeout(() => beep(659, 0.1), 100); safeTimeout(() => beep(784, 0.22), 200);
          addLog(`🏆 ${col.name}${pl.slotIdx + 1}号成功冲线抵达终点凯旋门！`);
          const allDone = state.planes.filter((x) => x.pIdx === pl.pIdx).every((x) => x.pos === 56);
          if (allDone) {
            state.winner = pl.pIdx;
            state.ticker = `🎉🏆 恭喜【${col.name}】全员抵达终点夺得地理飞行棋总冠军！`;
            addLog(state.ticker);
          }
          advanceTurn(rolledSix && state.winner === null);
          return;
        }

        // On main 52-tile outer track (relPos 0..50): check Capture, Super Shortcut (+12), and Same-Color Jump (+4)!
        if (pl.pos >= 0 && pl.pos <= 50) {
          let gIdx = globalTrackIdx(pl.pIdx, pl.pos);
          const landTag = tags[gIdx];
          state.ticker = `✈️ ${col.name}${pl.slotIdx + 1}号抵达【${landTag[0]}】— ${landTag[1]}`;

          // 1. Capture rivals on landing spot!
          captureAt(pl, gIdx, tags);

          // 2. Super Flight Shortcut (+12 tiles straight across inner corner)!
          if (gIdx === col.shortcutFrom) {
            pl.pos = Math.min(50, pl.pos + 12);
            beep(780, 0.18, 'triangle', 0.08);
            const dstG = globalTrackIdx(pl.pIdx, pl.pos);
            const dstTag = tags[dstG];
            state.ticker = `🚀 超级飞跃 +12！${col.name}${pl.slotIdx + 1}号沿虚线航道直飞【${dstTag[0]}】— ${dstTag[1]}`;
            addLog(`🚀 ${col.name}${pl.slotIdx + 1}号触发虚线超级飞跃 +12 格直达【${dstTag[0]}】！`);
            captureAt(pl, dstG, tags);
            renderBoard();
          } else if (pl.pos > 0 && gIdx % 4 === pl.pIdx && pl.pos <= 46) {
            // 3. Classic Same-Color Jump (+4 tiles forward — and chains into +12 shortcut if it lands on shortcutFrom!)
            pl.pos = Math.min(50, pl.pos + 4);
            beep(640, 0.12, 'triangle', 0.07);
            let jG = globalTrackIdx(pl.pIdx, pl.pos);
            captureAt(pl, jG, tags);
            if (jG === col.shortcutFrom) {
              pl.pos = Math.min(50, pl.pos + 12);
              jG = globalTrackIdx(pl.pIdx, pl.pos);
              captureAt(pl, jG, tags);
              const dstTag = tags[jG];
              state.ticker = `⚡🚀 超级连击！同色+4接虚线+12直飞【${dstTag[0]}】— ${dstTag[1]}`;
              addLog(`⚡🚀 ${col.name}${pl.slotIdx + 1}号触发超级连击（同色+4 → 虚线飞跃+12）直达【${dstTag[0]}】！`);
            } else {
              const jTag = tags[jG];
              state.ticker = `⚡ 同色连跳 +4！${col.name}${pl.slotIdx + 1}号跳至【${jTag[0]}】— ${jTag[1]}`;
              addLog(`⚡ ${col.name}${pl.slotIdx + 1}号踩中同色格连跳 +4 格到达【${jTag[0]}】！`);
            }
            renderBoard();
          }
        } else {
          state.ticker = `🏁 ${col.name}${pl.slotIdx + 1}号已进入彩色冲刺跑道（距终点仅差 ${56 - pl.pos} 步）！`;
        }
        safeTimeout(() => advanceTurn(rolledSix), 360);
      }

      function rollDice() {
        if (state.phase !== 'roll' || state.winner !== null) return;
        state.phase = 'moving';
        const col = COLORS[state.turn];
        let t = 0;
        const spin = safeInterval(() => {
          state.dice = 1 + Math.floor(Math.random() * 6);
          beep(300 + t * 50, 0.04, 'sine', 0.04);
          const dEl = inspectorEl.querySelector('#cl-dice-val');
          if (dEl) dEl.textContent = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'][state.dice - 1];
          t++;
          if (t >= 6) {
            clearInterval(spin);
            activeTimers.delete(spin);
            const mov = getMovablePlanes(state.turn, state.dice);
            if (!mov.length) {
              addLog(`🎲 ${col.name} 掷出 ${state.dice} 点（无飞机可起飞，换下一队）`);
              safeTimeout(() => advanceTurn(false), 420);
              return;
            }
            // Auto-pick for AI OR when human only has 1 eligible plane!
            if (!isHuman(state.turn)) {
              const chosen = mov.find((p) => p.pos === -1) || mov.sort((a, b) => b.pos - a.pos)[0];
              safeTimeout(() => executePlaneMove(chosen), 260);
            } else if (mov.length === 1) {
              executePlaneMove(mov[0]);
            } else {
              state.phase = 'choose';
              state.ticker = `✨ ${col.name}掷出 ${state.dice} 点！请直接点击棋盘上发光的飞机出动！`;
              renderBoard(); renderInspector();
            }
          }
        }, 55);
      }

      function renderInspector() {
        const col = COLORS[state.turn];
        const diceGlyph = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'][state.dice - 1];
        const mov = state.phase === 'choose' ? getMovablePlanes(state.turn, state.dice) : [];

        inspectorEl.innerHTML = `
          <div class="panel-card" style="text-align:center;background:linear-gradient(135deg,rgba(14,165,233,0.09),rgba(16,185,129,0.08));">
            <div class="panel-title">
              <span>🎲 传统四国飞行棋控制台</span>
              <button class="btn btn-sm" id="cl-restart" style="padding:2px 7px;font-size:10.5px">↺ 重开</button>
            </div>
            ${state.winner !== null ? `
              <div style="padding:12px;border-radius:10px;background:rgba(16,185,129,0.16);border:1px solid #10b981;margin-bottom:8px;">
                <div style="font-size:15px;font-weight:800">🏆 ${COLORS[state.winner].name} 赢得总冠军！</div>
              </div>
            ` : `
              <div style="font-size:12px;font-weight:700;margin-bottom:6px">
                当前回合：<span style="color:${col.hex}">${col.name}${isHuman(state.turn) ? '（玩家）' : '（AI）'}</span>
              </div>
              <div style="display:flex;align-items:center;justify-content:center;gap:14px;margin:6px 0 10px;">
                <div id="cl-dice-val" class="gf-dice" style="border-color:${col.hex}">${diceGlyph}</div>
                <button class="btn btn-primary" id="cl-roll" ${state.phase !== 'roll' || !isHuman(state.turn) ? 'disabled' : ''} style="padding:10px 18px;font-size:14px;font-weight:800;background:${col.hex};border-color:${col.hex}">
                  ${state.phase === 'choose' ? '👆 请选发光飞机' : !isHuman(state.turn) ? '🤖 AI 掷骰中…' : '🎲 掷骰子！'}
                </button>
              </div>
              ${mov.length > 1 ? `
                <div style="display:flex;gap:6px;justify-content:center;margin-bottom:8px;flex-wrap:wrap;" id="cl-pick-btns">
                  ${mov.map((p) => `<button class="btn btn-sm" data-pick="${p.id}" style="border-color:${col.hex};color:${col.hex};font-weight:700">✈️ 走${p.slotIdx + 1}号机(${p.pos === -1 ? '起飞' : `第${p.pos}步`})</button>`).join('')}
                </div>` : ''}
            `}
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;text-align:left;">
              ${COLORS.map((c, ci) => {
                const done = state.planes.filter((p) => p.pIdx === ci && p.pos === 56).length;
                const flying = state.planes.filter((p) => p.pIdx === ci && p.pos >= 0 && p.pos < 56).length;
                return `
                  <div style="padding:6px 8px;border-radius:8px;background:var(--bg-surface);border:2px solid ${state.turn === ci ? c.hex : 'var(--border)'}">
                    <div style="font-size:11.5px;font-weight:800;color:${c.hex}">${c.name} ${isHuman(ci) ? '👤' : '🤖'}</div>
                    <div style="font-size:10.5px;color:var(--text-secondary)">✈️ 飞行:${flying} · 🏆 完赛:${done}/${state.planesPerPlayer}</div>
                  </div>`;
              }).join('')}
            </div>
          </div>

          <div class="panel-card">
            <div class="panel-title"><span>🎨 棋盘趣味底图与规则设置</span></div>
            <div class="control-row">
              <div class="control-label"><span>背景地图显眼度（潜移默化记图）</span><span class="control-val" id="cl-op-v">${Math.round(state.mapOpacity * 100)}%</span></div>
              <input type="range" id="cl-op" min="25" max="100" value="${Math.round(state.mapOpacity * 100)}"/>
            </div>
            <div class="control-row">
              <div class="control-label"><span>玩家人数 & 飞机数</span></div>
              <div class="chip-grid" id="cl-mode-chips">
                <button class="btn-chip ${state.humanCount === 1 ? 'active' : ''}" data-hc="1">1人+3AI</button>
                <button class="btn-chip ${state.humanCount === 2 ? 'active' : ''}" data-hc="2">2人+2AI</button>
                <button class="btn-chip ${state.humanCount === 4 ? 'active' : ''}" data-hc="4">4人同屏</button>
                <button class="btn-chip ${state.planesPerPlayer === 2 ? 'active' : ''}" data-pp="2">2机快局</button>
                <button class="btn-chip ${state.planesPerPlayer === 4 ? 'active' : ''}" data-pp="4">4机经典</button>
              </div>
            </div>
            <div style="display:flex;gap:10px;flex-wrap:wrap;font-size:11.5px;margin-top:6px">
              <label style="cursor:pointer"><input type="checkbox" id="cl-easy" ${state.easyTakeoff ? 'checked' : ''}/> 4/5/6点轻松起飞</label>
              <label style="cursor:pointer"><input type="checkbox" id="cl-lbls" ${state.showTileLabels ? 'checked' : ''}/> 格子显示地理地名</label>
              <label style="cursor:pointer"><input type="checkbox" id="cl-sfx" ${sfxOn ? 'checked' : ''}/> 音效</label>
            </div>
          </div>

          <div class="panel-card">
            <div class="panel-title"><span>📜 对局播报（悬停任意格可看冷知识）</span></div>
            <div style="display:flex;flex-direction:column;gap:4px;max-height:140px;overflow-y:auto;font-size:11.5px;line-height:1.45;color:var(--text-secondary)">
              ${state.logs.map((l) => `<div style="padding:3px 0;border-bottom:1px dashed var(--border)">${l}</div>`).join('')}
            </div>
          </div>`;

        const rb = inspectorEl.querySelector('#cl-roll');
        if (rb) rb.onclick = rollDice;
        inspectorEl.querySelector('#cl-restart').onclick = () => { initPlanes(); renderBoard(); renderInspector(); };
        inspectorEl.querySelectorAll('#cl-pick-btns [data-pick]').forEach((b) => {
          b.onclick = () => {
            const pl = state.planes.find((x) => x.id === b.dataset.pick);
            if (pl && state.phase === 'choose') executePlaneMove(pl);
          };
        });
        inspectorEl.querySelector('#cl-op').oninput = (e) => {
          state.mapOpacity = Number(e.target.value) / 100;
          inspectorEl.querySelector('#cl-op-v').textContent = `${e.target.value}%`;
          cachedBackdrop = buildMapBackdropSVG(features, state.theme, 750, 750, state.mapOpacity);
          renderBoard();
        };
        inspectorEl.querySelectorAll('[data-hc]').forEach((b) => { b.onclick = () => { state.humanCount = Number(b.dataset.hc); initPlanes(); renderBoard(); renderInspector(); }; });
        inspectorEl.querySelectorAll('[data-pp]').forEach((b) => { b.onclick = () => { state.planesPerPlayer = Number(b.dataset.pp); initPlanes(); renderBoard(); renderInspector(); }; });
        inspectorEl.querySelector('#cl-easy').onchange = (e) => { state.easyTakeoff = e.target.checked; };
        inspectorEl.querySelector('#cl-lbls').onchange = (e) => { state.showTileLabels = e.target.checked; renderBoard(); };
        inspectorEl.querySelector('#cl-sfx').onchange = (e) => { sfxOn = e.target.checked; };
      }

      window.GeoLab.bindLiveCustomizer({
        moduleId: 'classic-ludo-atlas',
        moduleName: '经典地图飞行棋',
        placeholder: '如：切中国底图盘 / 4人同屏 / 4机经典局 / 掷骰子 / 隐藏格子字',
        quickChips: [
          { label: '🎲 掷骰子', cmd: '掷骰子' },
          { label: '🌍 世界地图盘', cmd: '切世界地图盘' },
          { label: '🇨🇳 中国地图盘', cmd: '切中国地图盘' },
          { label: '👥 4人同屏聚会', cmd: '4人同屏' },
          { label: '✈️ 4机完整经典', cmd: '4机经典' },
        ],
        onReset: () => { state.theme = 'world'; state.humanCount = 1; state.planesPerPlayer = 2; initPlanes(); refreshBackdrop(); renderInspector(); },
        onCommand: (text) => {
          if (/中国/.test(text)) { state.theme = 'china'; initPlanes(); refreshBackdrop(); renderInspector(); return { handled: true, msg: '🇨🇳 已切换为「中国四大分区」经典飞行棋盘！' }; }
          if (/世界/.test(text)) { state.theme = 'world'; initPlanes(); refreshBackdrop(); renderInspector(); return { handled: true, msg: '🌍 已切换为「世界地图趣味知识」经典飞行棋盘！' }; }
          if (/4人/.test(text)) { state.humanCount = 4; initPlanes(); renderBoard(); renderInspector(); return { handled: true, msg: '👥 已切换为 4 人同屏对战！' }; }
          if (/2人/.test(text)) { state.humanCount = 2; initPlanes(); renderBoard(); renderInspector(); return { handled: true, msg: '👥 已切换为 2 人 + 2 AI 对战！' }; }
          if (/4机/.test(text)) { state.planesPerPlayer = 4; initPlanes(); renderBoard(); renderInspector(); return { handled: true, msg: '✈️ 已切换为每方 4 架飞机完整经典局！' }; }
          if (/隐藏.*字|隐字/.test(text)) { state.showTileLabels = false; renderBoard(); renderInspector(); return { handled: true, msg: '已隐藏格子地名，纯看底图记忆！' }; }
          if (/骰子/.test(text)) { rollDice(); return { handled: true, msg: '🎲 已掷骰子！' }; }
          return { handled: false };
        },
      });

      refreshBackdrop();
      renderInspector();
      return () => {
        destroyed = true;
        activeTimers.forEach((id) => { clearTimeout(id); clearInterval(id); });
        activeTimers.clear();
      };
    },
  });
})();
