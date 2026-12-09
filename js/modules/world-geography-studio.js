/* Module 1B: World Geography Panorama × 12 Gaokao Regions × Plates / Currents / Straits / Interactive Climographs */
(function () {
  // Country Chinese name, major climate & exam highlight mapping for key world_110m countries
  const COUNTRY_INFO = {
    'China': { cn: '中国', climate: '季风/大陆/高原山地', color: '#22c55e', note: '海陆热力性质差异最显著；东亚核心与北回归线上的绿洲' },
    'Japan': { cn: '日本', climate: '海洋性季风气候', color: '#16a34a', note: '太平洋与亚欧板块消亡边界多火山地震；太平洋沿岸“加工贸易”工业带；北海道渔场' },
    'South Korea': { cn: '韩国', climate: '温带/亚热带季风', color: '#22c55e', note: '东亚外向型半导体与造船制造业核心' },
    'Indonesia': { cn: '印度尼西亚', climate: '热带雨林气候', color: '#047857', note: '千岛之国，板块交界火山灰肥土；厄尔尼诺年易发大旱山火' },
    'Thailand': { cn: '泰国', climate: '热带季风气候', color: '#dc2626', note: '湄南河平原水稻种植与天然橡胶出口核心' },
    'Vietnam': { cn: '越南', climate: '热带季风气候', color: '#dc2626', note: '红河与湄公河三角洲水稻产区，承接劳动密集型产业转移' },
    'Malaysia': { cn: '马来西亚', climate: '热带雨林气候', color: '#047857', note: '扼守马六甲海峡东岸，棕榈油与锡矿重要产区' },
    'India': { cn: '印度', climate: '热带季风气候', color: '#dc2626', note: '西南季风进退异常易致旱涝；德干高原黑土棉花、恒河三角洲黄麻、班加罗尔IT硅谷' },
    'Kazakhstan': { cn: '哈萨克斯坦', climate: '温带大陆性气候', color: '#eab308', note: '世界最大内陆国，深居亚欧腹地；咸海萎缩警示与中欧班列枢纽' },
    'Uzbekistan': { cn: '乌兹别克斯坦', climate: '温带大陆性气候', color: '#eab308', note: '“白金之国”，阿姆河/锡尔河绿洲灌溉植棉（过度引水加剧咸海干涸）' },
    'Saudi Arabia': { cn: '沙特阿拉伯', climate: '热带沙漠气候', color: '#f59e0b', note: '副高与信风控制，无流国；波斯湾巨型油气库、海水淡化与光伏转型' },
    'Iran': { cn: '伊朗', climate: '温带大陆性/沙漠', color: '#f59e0b', note: '伊朗高原扼守霍尔木兹海峡北岸，中东能源与地缘要冲' },
    'Egypt': { cn: '埃及', climate: '热带沙漠/地中海', color: '#f59e0b', note: '尼罗河定期泛滥孕育长绒棉绿洲；阿斯旺大坝利弊；苏伊士运河联通两洋' },
    'Kenya': { cn: '肯尼亚', climate: '热带草原气候(非地带性)', color: '#84cc16', note: '【非地带性】赤道穿过但因东非高原海拔高对流弱，未成雨林而成热带草原；马萨伊马拉动物迁徙' },
    'Tanzania': { cn: '坦桑尼亚', climate: '热带草原气候', color: '#84cc16', note: '塞伦盖蒂动物大迁徙起点、乞力马扎罗赤道雪峰与东非大裂谷' },
    'Dem. Rep. Congo': { cn: '刚果(金)', climate: '热带雨林气候', color: '#047857', note: '刚果盆地世界第二大热带雨林，赤道低压终年控制，水能与钴矿极富' },
    'Madagascar': { cn: '马达加斯加', climate: '东雨林/西草原', color: '#059669', note: '【非地带性经典】东岸位于东南信风迎风坡 + 马达加斯加暖流增温增湿，远离赤道仍成热带雨林！' },
    'South Africa': { cn: '南非', climate: '热带草原/地中海', color: '#84cc16', note: '好望角海上石油航线要冲；开普敦为南半球典型地中海气候（7月多雨！）' },
    'United Kingdom': { cn: '英国', climate: '温带海洋性气候', color: '#38bdf8', note: '盛行西风+北大西洋暖流终年温和多雨；北海油田与北海渔场；乳畜业发达' },
    'France': { cn: '法国', climate: '温带海洋/地中海', color: '#38bdf8', note: '巴黎盆地小麦区 + 地中海沿岸葡萄园；核电占比全球领先' },
    'Germany': { cn: '德国', climate: '温带海洋性过渡', color: '#38bdf8', note: '莱茵河黄金水道与鲁尔区传统重工业转型升级教材范本' },
    'Norway': { cn: '挪威', climate: '温带海洋/极地', color: '#0284c7', note: '冰川侵蚀峡湾海岸；受北大西洋暖流影响高纬港口冬季不冻；水电与油气富集' },
    'Italy': { cn: '意大利', climate: '地中海气候', color: '#fb7185', note: '夏季副高控制炎热干燥、冬季西风控制温和多雨（雨热不同期）；新兴工业区典范' },
    'Russia': { cn: '俄罗斯', climate: '温带大陆/亚寒带针叶林', color: '#6366f1', note: '世界面积最大；西伯利亚冻土与油气；摩尔曼斯克(69°N)因北大西洋暖流成终年不冻港！' },
    'Canada': { cn: '加拿大', climate: '亚寒带针叶林/大陆性', color: '#6366f1', note: '纽芬兰渔场（墨西哥湾暖流×拉布拉多寒流交汇）；五大湖与人口集中南部边境带' },
    'United States of America': { cn: '美国', climate: '多元气候(西岸狭长)', color: '#3b82f6', note: '三大纵列地形；科迪勒拉阻挡西风致温海气候狭长；农业专业化带、五大湖铁锈带与加州硅谷' },
    'Mexico': { cn: '墨西哥', climate: '热带草原/沙漠', color: '#d97706', note: '墨西哥高原气候凉爽（首都墨西哥城避开湿热低地布局于高原）' },
    'Brazil': { cn: '巴西', climate: '热带雨林/热带草原', color: '#10b981', note: '亚马孙平原“地球之肺”；巴西高原热带草原；人口集中东南沿海，迁都巴西利亚平衡内陆开发' },
    'Peru': { cn: '秘鲁', climate: '热带沙漠/高山', color: '#f59e0b', note: '秘鲁寒流上升补偿流造就世界级渔场与直逼赤道的狭长荒漠；厄尔尼诺年暴雨重灾区' },
    'Chile': { cn: '智利', climate: '沙漠/地中海/温海', color: '#f97316', note: '世界最狭长国家；安第斯山造就显著东西气候分异；铜矿与反季节车厘子出口大国' },
    'Argentina': { cn: '阿根廷', climate: '温带草原/巴塔哥尼亚荒漠', color: '#a3e635', note: '潘帕斯草原大牧场放牧业；【非地带性】南部巴塔哥尼亚紧靠大西洋却处安第斯山背风坡成温带荒漠！' },
    'Australia': { cn: '澳大利亚', climate: '半环状气候与自然带', color: '#f97316', note: '大分水岭东迎风多雨、西侧墨累-达令盆地背风缺水（东水西调+小麦牧羊混合农业）；西岸铁矿' },
    'New Zealand': { cn: '新西兰', climate: '温带海洋性气候', color: '#38bdf8', note: '南北二岛位于板块消亡边界多地热温泉；盛行西风造就优质乳畜业' },
    'Antarctica': { cn: '南极洲', climate: '冰原气候(酷寒干燥烈风)', color: '#cbd5e1', note: '平均海拔最高的大洲；极地东风强劲；中国长城/中山/昆仑/泰山/秦岭五座科考站' },
    'Greenland': { cn: '格陵兰岛', climate: '极地冰原气候', color: '#cbd5e1', note: '世界最大岛屿，全球变暖导致冰盖加速消融与海平面上升监测重点' },
  };

  // 12 Gaokao World Regions (Aligned with 北斗地图册(广东专版) p.260-288)
  const WORLD_REGIONS = [
    {
      id: 'east_asia', name: '① 东亚与日本', center: [35, 128], zoom: 4,
      terrain: '地势西高东低；日本多山地丘陵、位于亚欧与太平洋板块消亡边界多火山地震。',
      climate: '世界最典型季风区；日本因四面环海具显著海洋性（冬季西岸日本海迎风坡多暴雪！）。',
      economy: '日本“临海型”太平洋沿岸工业带（濑户内海/京滨/阪神）；北海道渔场（日本暖流×千岛寒流）。',
      exam: '常考日本冬季西北季风经日本海增温增湿→西海岸（本州西侧）豪雪地形雨成因！',
    },
    {
      id: 'se_asia', name: '② 东南亚', center: [6, 112], zoom: 4,
      terrain: '中南半岛“山河相间、纵列分布”；马来群岛多火山地震（火山灰土壤极肥沃）。',
      climate: '中南半岛热带季风气候（雨旱分明）；马来群岛热带雨林气候（终年对流雨）。',
      economy: '“东方十字路口”马六甲海峡；季风水田农业 + 热带经济作物（橡胶/棕榈油/蕉麻）；中老铁路。',
      exam: '常考湄公河-洞里萨湖水体互补调节（选必1案例）及印尼爪哇岛人口极度密集的火山灰肥土原因！',
    },
    {
      id: 'south_asia', name: '③ 南亚与印度', center: [21, 79], zoom: 4,
      terrain: '北部喜马拉雅山脉屏障、中部印度河-恒河平原、南部德干高原（西高东低）。',
      climate: '典型热带季风气候（北有高大山脉阻挡寒潮，冬季比同纬度偏暖）；6–9月西南季风极不稳定易致旱涝。',
      economy: '德干高原西北部火山岩风化黑土种棉花（孟买棉纺）；恒河三角洲种黄麻（加尔各答）；班加罗尔软件外包。',
      exam: '常考乞拉朋齐（西南季风迎风坡）世界雨极、以及气压带风带北移南半球东南信风越过赤道右偏成西南季风！',
    },
    {
      id: 'central_asia', name: '④ 中亚', center: [44, 65], zoom: 4,
      terrain: '以丘陵和平原（图兰平原）为主，东南部帕米尔高原高山冰雪融水补给内流河。',
      climate: '深居亚欧大陆腹地，典型温带大陆性气候，冬冷夏热、降水稀少、昼夜温差大。',
      economy: '阿姆河/锡尔河绿洲灌溉农业（世界优质长绒棉）；里海油气外输与中国能源陆路通道（选必3）。',
      exam: '必考“咸海面积剧烈萎缩”案例（选必1）：上游过度引水灌溉+气候变暖→湖水盐度飙升、盐尘暴、生态崩溃！',
    },
    {
      id: 'west_asia_na', name: '⑤ 西亚与北非', center: [26, 36], zoom: 4,
      terrain: '高原为主（阿拉伯高原、伊朗高原、撒哈拉高原），“两洋三洲五海”战略枢纽。',
      climate: '北回归线穿过，副热带高压+东北信风控制形成全球最大热带沙漠带；地中海沿岸为地中海气候。',
      economy: '波斯湾世界石油宝库（霍尔木兹海峡咽喉）；以色列滴灌节水农业、尼罗河谷地长绒棉、海水淡化。',
      exam: '常考“撒哈拉荒漠 vs 华南绿洲”同纬度对比、苏伊士运河航运价值与直布罗陀海峡底层/表层密度流！',
    },
    {
      id: 'sub_sahara', name: '⑥ 撒哈拉以南非洲', center: [-5, 24], zoom: 4,
      terrain: '“高原大陆”（东非高原、南非高原、埃塞俄比亚高原），世界最长东非大裂谷（板块张裂）。',
      climate: '以赤道为轴南北对称分布（热带雨林→热带草原→热带沙漠→地中海），东非高原呈非地带性草原。',
      economy: '矿产与初级农产品出口为主；正借力中非基建（蒙内铁路、亚吉铁路）加速工业化。',
      exam: '必考东非高原塞伦盖蒂—马萨伊马拉野生动物随赤道低压带/信风带南北周期迁徙（选必1原题案例）！',
    },
    {
      id: 'west_europe', name: '⑦ 欧洲西部', center: [50, 9], zoom: 4,
      terrain: '平原广阔（西欧/波德平原），阿尔卑斯山脉呈近东西走向不阻挡西风；斯堪的纳维亚多冰川峡湾。',
      climate: '温带海洋性气候深延中欧腹地（盛行西风+北大西洋暖流+东西向平原）；南欧地中海气候。',
      economy: '多雨弱光照适宜多汁牧草→高度发达乳畜业；莱茵河航运网；鲁尔区由煤钢向高新服务转型。',
      exam: '必考西欧与北美太平洋西岸温带海洋性气候面积悬殊对比（阿尔卑斯东西向 vs 科迪勒拉南北纵贯）！',
    },
    {
      id: 'russia_ee', name: '⑧ 欧洲东部与俄罗斯', center: [61, 88], zoom: 3,
      terrain: '东欧平原、西西伯利亚平原（沼泽广布）、中西伯利亚高原、东西伯利亚山地；三大河自南向北流。',
      climate: '高纬温带大陆性与亚寒带针叶林气候，冬季漫长严寒、冻土广布。',
      economy: '自然资源自给率极高，重工业与能源出口主导；人口与铁路集中在欧洲部分与西伯利亚南部。',
      exam: '常考①西伯利亚河流春季“凌汛”成因；②69°N 摩尔曼斯克受北大西洋暖流影响成终年不冻港！',
    },
    {
      id: 'north_america', name: '⑨ 北美与美国', center: [41, -98], zoom: 4,
      terrain: '三大纵列地形：西部高大科迪勒拉山系、中部广阔中央大平原（密西西比河）、东部低缓阿巴拉契亚山。',
      climate: '中部平原贯通南北→冬季北冰洋寒潮直抵墨西哥湾，夏季暖湿气流北上致龙卷风频发；西岸气候呈狭长带状。',
      economy: '高度机械化与地区专业化农业带（乳畜带/玉米带/小麦区）；东北部老工业区人口向“阳光地带”西南迁移。',
      exam: '常考五大湖冰川侵蚀成因与“大湖效应”暴雪、美国国内人口迁移流向（必修二原图）及硅谷微电子区位！',
    },
    {
      id: 'latin_america', name: '⑩ 拉丁美洲与巴西', center: [-18, -62], zoom: 3,
      terrain: '西部世界最长安第斯山脉（南极洲×美洲板块消亡挤压）；东部平原与高原相间（亚马孙平原、巴西高原）。',
      climate: '以湿热热带气候为主；西岸受秘鲁寒流影响沙漠直逼赤道；南部巴塔哥尼亚因安第斯山阻挡西风成温带荒漠。',
      economy: '亚马孙雨林全球碳汇与水循环调节；潘帕斯大牧场放牧；巴西人口集中东南沿海（气候凉爽/海运便利）。',
      exam: '必考①秘鲁寒流与厄尔尼诺海温异常（选必1）；②巴塔哥尼亚紧靠大西洋却干旱的背风坡焚风陷阱！',
    },
    {
      id: 'oceania', name: '⑪ 大洋洲与澳大利亚', center: [-26, 136], zoom: 4,
      terrain: '西部高原、中部大自流盆地与墨累-达令盆地、东部大分水岭（南北纵贯阻挡太平洋水汽）。',
      climate: '独特“半环状”气候与自然带结构（中西部副高+西澳寒流干旱，东北部信风迎风+东澳暖流雨林）。',
      economy: '“骑在羊背上”（墨累-达令小麦牧羊混合农业+东水西调）与“坐在矿车上”（西部铁矿海运中国）。',
      exam: '常考澳大利亚半环状气候成因、墨累-达令盆地灌溉水源短缺与“东水西调”跨流域工程！',
    },
    {
      id: 'polar', name: '⑫ 两极地区与全球变暖', center: [-68, 45], zoom: 2,
      terrain: '北极以北冰洋海域为主（浮冰）；南极以冰雪覆盖大陆高原为主（平均海拔 2350m，冰雪厚度 2000m+）。',
      climate: '南极比北极更冷（陆地比热容小+海拔高+冰面强反射+西风漂流阻隔热量），具“酷寒、干燥、烈风”特征。',
      economy: '北极海冰融化开辟东北/西北航道；南极长城/中山/昆仑/泰山/秦岭五站科研与极地生态保护（选必3）。',
      exam: '常考“为何南极比北极更冷？”及全球变暖对北极航道通航与冰川反照率正反馈的影响！',
    },
  ];

  // 10 Representative World Climate Stations (real 12-month avg temp °C & precip mm for interactive Climograph!)
  const CLIMATE_STATIONS = [
    {
      id: 'singapore', name: '新加坡', lat: 1.35, lon: 103.82, type: '热带雨林气候',
      rule: '最冷月 26.2°C (>15°C → 热带) + 全年各月多雨 >150mm (年雨型)',
      cause: '终年受赤道低气压带控制，盛行上升气流，全年高温多雨。',
      temp: [26.2, 26.8, 27.3, 27.8, 28.1, 28.0, 27.6, 27.5, 27.4, 27.3, 26.8, 26.2],
      rain: [238, 165, 185, 178, 171, 162, 158, 175, 170, 193, 256, 288],
    },
    {
      id: 'bamako', name: '巴马科(马里)', lat: 12.64, lon: -8.0, type: '热带草原气候',
      rule: '最冷月 25.1°C (>15°C → 热带) + 干湿季分明、年降水 ~950mm (夏雨型)',
      cause: '赤道低气压带（湿季）与信风带（干季）随季节交替控制。',
      temp: [25.1, 27.8, 30.5, 31.6, 31.1, 28.7, 26.6, 25.9, 26.4, 27.4, 26.9, 25.3],
      rain: [1, 1, 4, 22, 58, 128, 232, 295, 196, 66, 8, 1],
    },
    {
      id: 'mumbai', name: '孟买(印度)', lat: 19.08, lon: 72.88, type: '热带季风气候',
      rule: '最冷月 23.7°C (>15°C → 热带) + 6–9月降水爆发 >2000mm (突变夏雨型)',
      cause: '海陆热力性质差异 + 气压带风带季节移动（夏季西南季风迎风坡暴雨）。',
      temp: [23.7, 24.5, 26.8, 28.9, 30.1, 29.2, 27.6, 27.3, 27.6, 28.4, 27.5, 25.2],
      rain: [1, 1, 0, 2, 18, 520, 840, 560, 312, 85, 14, 2],
    },
    {
      id: 'aswan', name: '阿斯旺(埃及)', lat: 24.09, lon: 32.9, type: '热带沙漠气候',
      rule: '最冷月 15.8°C (>15°C → 热带) + 全年极少雨 <10mm (少雨型)',
      cause: '常年受副热带高气压带下沉气流或干燥东北信风控制，酷热干旱。',
      temp: [15.8, 17.8, 22.1, 27.2, 31.4, 33.8, 33.9, 33.7, 31.5, 28.1, 22.3, 17.4],
      rain: [0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0],
    },
    {
      id: 'shanghai', name: '上海(中国)', lat: 31.23, lon: 121.47, type: '亚热带季风气候',
      rule: '最冷月 4.6°C (0–15°C → 亚热带) + 夏季多雨、雨热同期 (夏雨型)',
      cause: '海陆热力性质差异显著，夏季东南季风高温多雨，冬季西北季风温和少雨。',
      temp: [4.6, 6.1, 9.8, 15.1, 20.4, 24.2, 28.4, 28.1, 24.1, 18.8, 13.1, 7.0],
      rain: [56, 64, 98, 92, 112, 185, 148, 165, 138, 68, 55, 44],
    },
    {
      id: 'rome', name: '罗马(意大利)', lat: 41.9, lon: 12.5, type: '地中海气候',
      rule: '最冷月 7.5°C (0–15°C → 亚热带) + 冬季多雨夏季干燥 (唯一冬雨型！)',
      cause: '夏季副热带高压北移炎热干燥；冬季盛行西风南移温和多雨（雨热不同期）。',
      temp: [7.5, 8.2, 10.6, 13.4, 17.8, 21.8, 24.6, 24.5, 21.1, 16.6, 11.8, 8.6],
      rain: [82, 74, 65, 62, 48, 28, 16, 24, 68, 106, 112, 95],
    },
    {
      id: 'london', name: '伦敦(英国)', lat: 51.51, lon: -0.13, type: '温带海洋性气候',
      rule: '最冷月 4.8°C (>0°C 温和) + 气温年较差小 + 各月降水均匀 (年雨型)',
      cause: '终年受盛行西风与北大西洋暖流增温增湿影响，温和多雨、光照较弱。',
      temp: [4.8, 5.1, 7.2, 9.4, 12.8, 15.8, 18.1, 17.8, 15.1, 11.4, 7.6, 5.4],
      rain: [55, 42, 41, 44, 49, 46, 45, 50, 49, 68, 59, 55],
    },
    {
      id: 'beijing', name: '北京(中国)', lat: 39.9, lon: 116.4, type: '温带季风气候',
      rule: '最冷月 -3.5°C (<0°C → 温带) + 降水高度集中在7–8月 (夏雨型)',
      cause: '海陆热力性质差异；冬季受亚洲高压(1036hPa)控制寒冷干燥，夏季东南季风集中降水。',
      temp: [-3.5, -0.5, 6.2, 14.3, 20.5, 24.8, 26.6, 25.4, 20.3, 13.1, 4.6, -1.5],
      rain: [3, 6, 9, 22, 35, 76, 178, 152, 48, 21, 9, 3],
    },
    {
      id: 'moscow', name: '莫斯科(俄罗斯)', lat: 55.75, lon: 37.62, type: '温带大陆性气候',
      rule: '最冷月 -7.8°C (<0°C) + 年较差达 27°C + 年降水偏少偏夏',
      cause: '深居大陆内部受海洋水汽影响弱，冬长严寒、夏短温暖。',
      temp: [-7.8, -7.2, -1.6, 6.5, 13.6, 17.5, 19.2, 17.1, 11.4, 5.2, -1.4, -5.6],
      rain: [46, 38, 35, 40, 52, 76, 85, 78, 65, 59, 54, 52],
    },
    {
      id: 'capetown', name: '开普敦(南非)', lat: -33.92, lon: 18.42, type: '南半球地中海气候',
      rule: '【南北半球陷阱！】7月最冷(12°C)且最多雨，1月最热(21°C)却干燥！',
      cause: '南半球季节与北半球相反：6–8月冬季受西风带控制多雨，12–2月夏季受副高控制干燥。',
      temp: [21.2, 21.4, 20.1, 17.6, 15.1, 13.2, 12.4, 12.9, 14.4, 16.5, 18.5, 20.2],
      rain: [15, 17, 20, 41, 69, 93, 82, 77, 40, 30, 14, 17],
    },
  ];

  // Global Strategic Straits & Canals (12 High-Frequency Gaokao Chokepoints)
  const STRAITS = [
    [1.4, 102.9, '⚓ 马六甲海峡', '沟通太平洋与印度洋，东亚/中国石油进口“海上生命线”'],
    [26.5, 56.3, '🛢️ 霍尔木兹海峡', '波斯湾唯一出海口，“世界油阀”（全球约1/5海运石油通道）'],
    [30.5, 32.3, '🚢 苏伊士运河', '连接红海与地中海，大幅缩短亚欧海运航程（无需绕行好望角）'],
    [35.9, -5.6, '🌊 直布罗陀海峡', '【密度流经典】表层大西洋水流入地中海，底层高盐地中海水流出大西洋！'],
    [12.6, 43.3, '⚓ 曼德海峡', '连接红海与亚丁湾（印度洋），苏伊士航线南咽喉'],
    [41.1, 29.0, '⚓ 土耳其海峡', '亚欧分界线，黑海通往地中海唯一出口'],
    [9.1, -79.7, '🚢 巴拿马运河', '南北美洲分界，缩短大西洋与太平洋航程（船闸式运河，依赖加通湖淡水）'],
    [65.7, -168.9, '❄️ 白令海峡', '亚洲与北美洲分界线、国际日界线穿过，连接北冰洋与太平洋'],
    [50.9, 1.4, '⚓ 英吉利海峡', '沟通大西洋与北海，世界最繁忙海上航道之一'],
    [-34.35, 18.47, '🌊 好望角航线', '超大型油轮（无法通过苏伊士运河）绕行南非的能源动脉，冬季西风巨浪'],
    [-58.5, -65.0, '💨 德雷克海峡', '南美与南极洲之间，受强劲西风漂流控制风高浪急'],
    [-53.5, -70.9, '⚓ 麦哲伦海峡', '南美南端天然通道（麦哲伦环球航行教材气象案例）'],
  ];

  // 6 Major Non-Zonal Traps (Global)
  const NONZONAL_TRAPS = [
    { lat: 24, lon: 15, title: '① 撒哈拉荒漠 vs 华南绿洲 (23.5°N)', note: '同处北回归线：北非副高下沉+信风成荒漠；华南海陆热力切断副高成亚热带季风绿洲。' },
    { lat: 51, lon: 8, title: '② 西欧平原 vs 北美科迪勒拉', note: '阿尔卑斯东西向+北大西洋暖流让西欧温带海洋性深入中欧；北美西部南北向落基山把西风挡在沿海窄带。' },
    { lat: -19, lon: 48.5, title: '③ 马达加斯加东侧非地带性热带雨林', note: '远离赤道（20°S），却因处于东南信风迎风坡地形雨 + 马达加斯加暖流增温增湿发育热带雨林！（澳东北、巴西东南同理）' },
    { lat: -1.5, lon: 36.8, title: '④ 东非赤道高原非地带性热带草原', note: '赤道穿过却因海拔高(1500m+)、气温偏低、上升对流弱，未成雨林而成热带草原，孕育野生动物大迁徙。' },
    { lat: -46, lon: -69, title: '⑤ 巴塔哥尼亚温带荒漠（背风坡陷阱）', note: '紧邻大西洋却极度干旱！根因是高大安第斯山脉阻挡了太平洋盛行西风，位于背风坡焚风下沉增温减湿。' },
    { lat: -10, lon: -78, title: '⑥ 南美西岸热带沙漠直逼赤道(3°S)', note: '强大秘鲁寒流降温减湿 + 东南信风离岸风 + 安第斯山阻挡，使干旱沙漠沿海岸向北一直延伸到赤道附近！' },
  ];

  const WORLD_PRESETS = [
    { id: 'currents', label: '🌊 洋流 × 四大渔场', layers: ['countries', 'currents', 'stations'], focus: [22, 15, 2] },
    { id: 'pressure', label: '💨 气压带风带 × 1月/7月季风', layers: ['countries', 'pressure', 'currents'], focus: [20, 75, 3] },
    { id: 'plates', label: '🌋 六大板块 × 火山地震带', layers: ['countries', 'plates'], focus: [15, 115, 2] },
    { id: 'straits', label: '🚢 12大咽喉海峡 × 能源航线', layers: ['countries', 'straits'], focus: [22, 55, 3] },
    { id: 'nonzonal', label: '⚠️ 全球 6 大非地带性陷阱', layers: ['countries', 'currents', 'nonzonal'], focus: [12, 10, 2] },
  ];

  let worldGeoCache = null;
  async function getWorldGeo() {
    if (worldGeoCache) return worldGeoCache;
    const res = await fetch('./data/world_110m.json');
    const topo = await res.json();
    worldGeoCache = topojson.feature(topo, topo.objects.countries);
    return worldGeoCache;
  }

  // Draw standard Gaokao Climograph (12-month temp red line + precip blue bars) on Canvas
  function drawClimograph(canvas, st) {
    if (!canvas || !st) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    const pad = { l: 34, r: 34, t: 22, b: 24 };
    const cw = W - pad.l - pad.r;
    const ch = H - pad.t - pad.b;

    // Background grid
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(148,163,184,0.2)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = pad.t + (ch / 4) * i;
      ctx.beginPath(); ctx.moveTo(pad.l, y); ctx.lineTo(W - pad.r, y); ctx.stroke();
    }

    const maxRain = Math.max(300, Math.ceil(Math.max(...st.rain) / 100) * 100);
    const minT = -15;
    const maxT = 35;

    // Precipitation bars (blue)
    const barW = (cw / 12) * 0.62;
    st.rain.forEach((r, idx) => {
      const x = pad.l + (idx + 0.5) * (cw / 12) - barW / 2;
      const bh = (r / maxRain) * ch;
      ctx.fillStyle = 'rgba(56, 189, 248, 0.78)';
      ctx.fillRect(x, pad.t + ch - bh, barW, bh);
    });

    // 0°C reference dashed line
    const yZero = pad.t + ((maxT - 0) / (maxT - minT)) * ch;
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.55)';
    ctx.setLineDash([4, 3]);
    ctx.beginPath(); ctx.moveTo(pad.l, yZero); ctx.lineTo(W - pad.r, yZero); ctx.stroke();
    ctx.setLineDash([]);

    // Temperature red polyline
    ctx.strokeStyle = '#f43f5e';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    st.temp.forEach((t, idx) => {
      const x = pad.l + (idx + 0.5) * (cw / 12);
      const y = pad.t + ((maxT - t) / (maxT - minT)) * ch;
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    st.temp.forEach((t, idx) => {
      const x = pad.l + (idx + 0.5) * (cw / 12);
      const y = pad.t + ((maxT - t) / (maxT - minT)) * ch;
      ctx.fillStyle = '#fda4af';
      ctx.beginPath(); ctx.arc(x, y, 2.8, 0, Math.PI * 2); ctx.fill();
    });

    // Axes labels
    ctx.fillStyle = '#94a3b8';
    ctx.font = '10px sans-serif';
    ctx.textAlign = 'center';
    for (let m = 1; m <= 12; m++) {
      const x = pad.l + (m - 0.5) * (cw / 12);
      ctx.fillText(String(m), x, H - 8);
    }

    // Left axis: Temp °C
    ctx.fillStyle = '#fda4af';
    ctx.textAlign = 'right';
    [35, 15, 0, -15].forEach((tv) => {
      const y = pad.t + ((maxT - tv) / (maxT - minT)) * ch + 3;
      ctx.fillText(`${tv}°`, pad.l - 4, y);
    });
    ctx.textAlign = 'left';
    ctx.fillText('气温°C', 4, 13);

    // Right axis: Precip mm
    ctx.fillStyle = '#7dd3fc';
    ctx.textAlign = 'left';
    [maxRain, Math.round(maxRain / 2), 0].forEach((rv) => {
      const y = pad.t + ch - (rv / maxRain) * ch + 3;
      ctx.fillText(`${rv}`, W - pad.r + 3, y);
    });
    ctx.textAlign = 'right';
    ctx.fillText('降水mm', W - 4, 13);
  }

  window.GeoLab.registerModule({
    id: 'world-geography',
    title: '世界地理全景 × 12大分区 × 洋流/板块/气候站/海峡工作台',
    shortTitle: '世界地理 12分区',
    subtitle: '177国真边界 · 六大板块 · 16条洋流与渔场 · 10站气候柱折图',
    category: 'gis',
    icon: '🌐',
    badge: '世界',
    badgeClass: 'gis',
    pill: '世界12大分区 × 真底图 × 交互气候图',
    mount({ stageEl, hudEl, inspectorEl }) {
      stageEl.innerHTML = `
        <div id="world-map-canvas" style="width:100%;height:100%;min-height:520px;"></div>
        <div class="stage-overlay-top">
          <div class="stage-toolbar-card" id="wg-base-bar">
            <span style="font-size:11px;font-weight:700;color:var(--text-muted)">世界底图:</span>
            <button class="btn-chip active" data-base="physical">🏔️ 地形晕渲</button>
            <button class="btn-chip" data-base="satellite">🛰️ 卫星影像</button>
            <button class="btn-chip" data-base="voyager">🗺️ 清爽政区</button>
            <button class="btn-chip" data-base="blank">📄 高考白底</button>
          </div>
          <div class="stage-toolbar-card" id="wg-season-bar">
            <button class="btn-chip active" data-s="july">☀️ 7月 (北夏 · 北印度洋顺时针)</button>
            <button class="btn-chip" data-s="jan">❄️ 1月 (北冬 · 北印度洋逆时针)</button>
            <button class="btn-chip active" id="wg-anim-toggle" style="border-color:#0ea5e9">🌊 动态流场:开</button>
          </div>
        </div>
      `;

      const mapEl = stageEl.querySelector('#world-map-canvas');
      const map = L.map(mapEl, {
        center: [18, 22],
        zoom: 2,
        minZoom: 2,
        maxZoom: 9,
        zoomControl: false,
        worldCopyJump: true,
      });
      L.control.zoom({ position: 'bottomright' }).addTo(map);
      L.control.scale({ position: 'bottomleft', imperial: false, maxWidth: 160 }).addTo(map);

      function syncWorldZoom() {
        mapEl.classList.toggle('zoom-low', map.getZoom() <= 2);
      }
      map.on('zoomend', syncWorldZoom);
      syncWorldZoom();

      const basemaps = {
        physical: L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Physical_Map/MapServer/tile/{z}/{y}/{x}', { maxZoom: 8, opacity: 0.92 }),
        satellite: L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', { maxZoom: 14, opacity: 0.92 }),
        voyager: L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{y}/{x}{r}.png', { subdomains: 'abcd', maxZoom: 16, opacity: 0.95 }),
        blank: null,
      };
      const startOffline = !!(window.__GEOLAB_FULL_OFFLINE__ || window.location.protocol === 'file:' || navigator.onLine === false);
      let activeBase = startOffline ? 'blank' : 'physical';
      if (!startOffline && basemaps.physical) {
        basemaps.physical.addTo(map);
      } else {
        const bar = stageEl.querySelector('#wg-base-bar');
        if (bar) {
          bar.querySelectorAll('[data-base]').forEach((b) => b.classList.toggle('active', b.dataset.base === 'blank'));
        }
      }

      const state = {
        season: 'july',
        gratOn: true,
        gratStep: 30,
        quizMode: false,
        searchQuery: '',
        activeRegion: WORLD_REGIONS[6], // Europe default showcase
        activeStation: CLIMATE_STATIONS[5], // Rome Mediterranean default
        layers: {
          labels: { on: true, op: 1.0 },
          countries: { on: true, op: 0.34 },
          rivers: { on: true, op: 0.92 },
          landforms: { on: false, op: 0.92 },
          agri: { on: false, op: 0.92 },
          plates: { on: false, op: 0.92 },
          pressure: { on: false, op: 0.88 },
          currents: { on: true, op: 0.92 },
          stations: { on: true, op: 1.0 },
          straits: { on: false, op: 0.95 },
          nonzonal: { on: true, op: 0.95 },
        },
      };

      const groups = {
        countries: L.layerGroup().addTo(map),
        rivers: L.layerGroup().addTo(map),
        landforms: L.layerGroup(),
        agri: L.layerGroup(),
        plates: L.layerGroup(),
        pressure: L.layerGroup(),
        currents: L.layerGroup().addTo(map),
        stations: L.layerGroup().addTo(map),
        straits: L.layerGroup(),
        nonzonal: L.layerGroup().addTo(map),
        labels: L.layerGroup().addTo(map),
        graticule: L.layerGroup().addTo(map),
      };

      // --- 1. World Graticule & 24 Timezone Lines ---
      function rebuildGraticule() {
        groups.graticule.clearLayers();
        if (!state.gratOn) return;
        const step = state.gratStep;

        for (let lon = -180; lon <= 180; lon += step) {
          const isPrime = lon === 0 || Math.abs(lon) === 180;
          L.polyline([[-82, lon], [82, lon]], {
            color: isPrime ? '#d97706' : '#0284c7',
            weight: isPrime ? 1.8 : 0.8,
            dashArray: isPrime ? '6 4' : '2 4',
            opacity: isPrime ? 0.9 : 0.45,
            interactive: false,
          }).addTo(groups.graticule);
          if (lon > -180 && lon < 180) {
            const tz = Math.round(lon / 15);
            const txt = lon === 0 ? '0° 本初子午线' : `${Math.abs(lon)}°${lon > 0 ? 'E' : 'W'}${step === 15 ? ` (${tz >= 0 ? '东' : '西'}${Math.abs(tz)}区)` : ''}`;
            L.marker([72, lon], {
              interactive: false,
              icon: L.divIcon({ className: '', html: `<span class="graticule-label ${isPrime ? 'major' : ''}">${txt}</span>` }),
            }).addTo(groups.graticule);
          }
        }

        const specialLats = [
          { lat: 0, label: '0° 赤道', col: '#0284c7', major: true },
          { lat: 23.43, label: '23°26′N 北回归线', col: '#e11d48', major: true },
          { lat: -23.43, label: '23°26′S 南回归线', col: '#e11d48', major: true },
          { lat: 66.56, label: '66°34′N 北极圈', col: '#7c3aed', major: true },
          { lat: -66.56, label: '66°34′S 南极圈', col: '#7c3aed', major: true },
        ];
        specialLats.forEach((s) => {
          L.polyline([[s.lat, -180], [s.lat, 180]], {
            color: s.col, weight: 1.7, dashArray: s.lat === 0 ? null : '7 4', opacity: 0.88, interactive: false,
          }).addTo(groups.graticule);
          L.marker([s.lat, -162], {
            interactive: false,
            icon: L.divIcon({ className: '', html: `<span class="graticule-label major">${s.label}</span>` }),
          }).addTo(groups.graticule);
        });
      }

      // --- 2. 177 Real Countries Layer ---
      async function renderCountries() {
        groups.countries.clearLayers();
        if (!state.layers.countries.on && activeBase !== 'blank') return;
        const geo = await getWorldGeo();
        const op = state.layers.countries.op;
        L.geoJSON(geo, {
          style(feat) {
            const nm = feat.properties && feat.properties.name;
            const info = COUNTRY_INFO[nm];
            return {
              color: '#334155',
              weight: 0.9,
              opacity: 0.75,
              fillColor: info ? info.color : (activeBase === 'blank' ? '#f8fafc' : '#94a3b8'),
              fillOpacity: state.layers.countries.on ? (info ? op : op * 0.35) : (activeBase === 'blank' ? 0.92 : 0),
            };
          },
          onEachFeature(feat, lyr) {
            const nm = (feat.properties && feat.properties.name) || 'Unknown';
            const info = COUNTRY_INFO[nm];
            const tip = info
              ? `<div style="min-width:200px;font-size:12px;line-height:1.5">
                   <div style="font-weight:700;font-size:13px;color:#0284c7">${info.cn} (${nm})</div>
                   <div><b>主导气候：</b>${info.climate}</div>
                   <div style="margin-top:3px;color:#b45309"><b>高考核心：</b>${info.note}</div>
                 </div>`
              : `<strong>${nm}</strong>`;
            lyr.bindTooltip(tip, { sticky: true });
            lyr.on('mouseover', () => lyr.setStyle({ weight: 2.2, color: '#0284c7' }));
            lyr.on('mouseout', () => lyr.setStyle({ weight: 0.9, color: '#334155' }));
          },
        }).addTo(groups.countries);
      }

      // --- 3. Six Tectonic Plates, Pressure/Monsoon, 16 Currents + 4 Fisheries, 10 Climate Stations, 12 Straits, 6 Non-Zonal Traps ---
      function rebuildGlobalLayers() {
        // PLATES (Growth vs Convergent boundaries)
        groups.plates.clearLayers();
        const opP = state.layers.plates.op;
        const divergent = [
          { name: '大西洋中脊（生长边界 · 张裂扩张/冰岛）', pts: [[66, -18], [50, -30], [30, -42], [10, -40], [-10, -14], [-35, -15], [-55, -5]] },
          { name: '东非大裂谷 & 红海（生长边界雏形）', pts: [[30, 33], [15, 41], [5, 38], [-6, 35], [-16, 35]] },
          { name: '印度洋中脊（生长边界）', pts: [[12, 46], [0, 66], [-25, 70], [-42, 82], [-50, 115]] },
          { name: '东太平洋海隆（生长边界）', pts: [[20, -106], [0, -102], [-20, -114], [-40, -112], [-56, -125]] },
        ];
        divergent.forEach((d) => {
          L.polyline(d.pts, { color: '#f59e0b', weight: 3.4, opacity: opP, className: 'geo-flow-plate-div' }).bindTooltip(`<b>🟠 动态张裂生长边界：</b>${d.name}`).addTo(groups.plates);
        });
        const convergent = [
          { name: '环太平洋消亡边界（西岸：海沟+日本/台湾/印尼岛弧）', pts: [[58, 163], [44, 148], [35, 141], [23, 122], [10, 126], [-8, 115], [-8, 102], [2, 95]] },
          { name: '环太平洋消亡边界（东岸：落基山 + 安第斯山脉）', pts: [[60, -150], [48, -125], [34, -120], [16, -98], [0, -80], [-20, -71], [-45, -75]] },
          { name: '地中海—喜马拉雅消亡边界（阿尔卑斯/喜马拉雅造山带）', pts: [[36, -6], [44, 10], [38, 28], [34, 48], [30, 74], [28, 88], [22, 96]] },
          { name: '新西兰—汤加消亡边界', pts: [[-15, -173], [-36, 178], [-46, 166]] },
        ];
        convergent.forEach((c) => {
          L.polyline(c.pts, { color: '#dc2626', weight: 3.5, opacity: opP, className: 'geo-flow-plate-sub' }).bindTooltip(`<b>🔴 动态俯冲消亡边界：</b>${c.name}`).addTo(groups.plates);
        });
        // Pulsing global seismic / volcanic hotspots along plate margins
        [
          [35.4, 139.0, '🌋 日本火山地震带（太平洋板块俯冲）'],
          [-7.5, 110.4, '🌋 印度尼西亚岛弧火山带（三大板块交汇）'],
          [28.0, 86.9, '⛰️ 喜马拉雅板块碰撞造山核心（印度洋板块北推）'],
          [-33.0, -71.0, '🌋 智利安第斯消亡俯冲强震带（纳斯卡板块俯冲）'],
          [37.0, -122.0, '⚠️ 圣安德烈亚斯转换断层带'],
          [64.5, -18.5, '🌋 冰岛（大西洋中脊张裂火山岛）'],
          [-1.5, 36.2, '⚡ 东非大裂谷（板块大陆张裂雏形）'],
          [-38.5, 176.0, '🌋 新西兰陶波地热火山带'],
        ].forEach(([lat, lon, tip]) => {
          L.marker([lat, lon], {
            icon: L.divIcon({ className: '', html: '<div class="geo-quake-ring"></div>', iconSize: [18, 18], iconAnchor: [9, 9] }),
          }).bindTooltip(`<b>${tip}</b>`).addTo(groups.plates);
        });

        // PRESSURE BELTS & SEASONAL CENTERS (Shifts N in July, S in Jan!)
        groups.pressure.clearLayers();
        const opPr = state.layers.pressure.op;
        const shift = state.season === 'july' ? 6 : -6;
        const belts = [
          { lat: 0 + shift, label: `赤道低气压带 (${state.season === 'july' ? '北移' : '南移'})`, col: '#ef4444' },
          { lat: 30 + shift, label: '北副热带高气压带（下沉干燥）', col: '#f59e0b' },
          { lat: -30 + shift, label: '南副热带高气压带', col: '#f59e0b' },
          { lat: 60 + shift * 0.6, label: '北副极地低气压带', col: '#38bdf8' },
          { lat: -60 + shift * 0.6, label: '南副极地低气压带', col: '#38bdf8' },
        ];
        belts.forEach((b) => {
          L.rectangle([[b.lat - 3.5, -180], [b.lat + 3.5, 180]], {
            color: b.col, weight: 0.8, fillColor: b.col, fillOpacity: opPr * 0.16, interactive: false,
          }).addTo(groups.pressure);
          L.marker([b.lat, -35], {
            icon: L.divIcon({ className: '', html: `<span class="map-feature-label" style="color:${b.col};opacity:${opPr}">${b.label}</span>` }),
          }).addTo(groups.pressure);
        });

        // Seasonal Pressure Centers (1月 vs 7月)
        const centers = state.season === 'july'
          ? [
              [28, 72, '🔴 印度低压 (996hPa)', '切断北副高，吸引海洋湿润季风'],
              [34, -150, '🔵 夏威夷高压', '向东亚输送东南夏季风'],
              [34, -32, '🔵 亚速尔高压', '控制地中海沿岸导致夏季炎热干燥'],
              [1.5, 36, '🦓 东非动物北迁 → 马萨伊马拉', '7月赤道低压北移，北部草原水草丰美！'],
            ]
          : [
              [48, 102, '🔵 亚洲/蒙古高压 (1036hPa)', '冬季强冷高压源地，吹寒冷干燥西北/东北季风'],
              [52, -172, '🔴 阿留申低压', '副极地低压被大陆冷高压切断保留于太平洋'],
              [62, -26, '🔴 冰岛低压', '驱动强劲北大西洋暖湿西风进入西欧'],
              [-3.5, 35, '🦓 东非动物南迁 → 塞伦盖蒂', '1月赤道低压南移，南部草原进入湿季！'],
            ];
        centers.forEach(([lat, lon, title, desc]) => {
          L.marker([lat, lon], {
            icon: L.divIcon({ className: '', html: `<span class="map-feature-label" style="font-size:11.5px;border-color:#0284c7">${title}</span>` }),
          }).bindTooltip(`<b>${title}</b><br/>${desc}`).addTo(groups.pressure);
        });

        // LIVE ANIMATED 6 PLANETARY WIND BELTS + SEASONAL MONSOON STREAMS!
        const animatedWinds = [
          // North-East Trade Winds (NE -> SW)
          { pts: [[24 + shift * 0.5, -25], [16 + shift * 0.5, -45], [8 + shift * 0.5, -62]], name: '东北信风带（大西洋段：副高吹向赤道，向右偏转）', cls: 'geo-flow-wind', col: '#10b981' },
          { pts: [[24 + shift * 0.5, -125], [16 + shift * 0.5, -150], [8 + shift * 0.5, -172]], name: '东北信风带（太平洋段：驱动北赤道暖流）', cls: 'geo-flow-wind', col: '#10b981' },
          // South-East Trade Winds (SE -> NW)
          { pts: [[-24 + shift * 0.5, -10], [-16 + shift * 0.5, -28], [-8 + shift * 0.5, -44]], name: '东南信风带（南大西洋：向左偏转，马岛/巴西东岸迎风雨）', cls: 'geo-flow-wind', col: '#059669' },
          { pts: [[-24 + shift * 0.5, -88], [-16 + shift * 0.5, -112], [-8 + shift * 0.5, -135]], name: '东南信风带（南太平洋：吹离南美引发秘鲁寒流上升流）', cls: 'geo-flow-wind', col: '#059669' },
          // Northern Prevailing Westerlies (SW -> NE)
          { pts: [[40 + shift * 0.4, -50], [48 + shift * 0.4, -22], [54 + shift * 0.4, 8]], name: '北半球盛行西风带（带入暖湿水汽塑造西欧温带海洋性气候！）', cls: 'geo-flow-wind', col: '#0284c7' },
          { pts: [[40 + shift * 0.4, 150], [46 + shift * 0.4, 175], [50 + shift * 0.4, -150]], name: '北太平洋盛行西风带（受落基山阻挡仅限美加西岸窄带）', cls: 'geo-flow-wind', col: '#0284c7' },
          // Southern Furious Westerlies (NW -> SE)
          { pts: [[-42 + shift * 0.3, -95], [-46 + shift * 0.3, -65], [-48 + shift * 0.3, -30]], name: '南半球咆哮西风带（翻越安第斯成巴塔哥尼亚背风荒漠！）', cls: 'geo-flow-wind', col: '#0284c7' },
          { pts: [[-44 + shift * 0.3, 20], [-46 + shift * 0.3, 65], [-45 + shift * 0.3, 115]], name: '南印度洋西风带（驱动绕极西风漂流）', cls: 'geo-flow-wind', col: '#0284c7' },
          // Asian Seasonal Monsoons
          ...(state.season === 'july' ? [
            { pts: [[5, 62], [14, 72], [22, 82]], name: '7月南亚西南季风（东南信风越赤道右偏！孟买/乞拉朋齐暴雨）', cls: 'geo-flow-wind', col: '#16a34a' },
            { pts: [[16, 130], [26, 120], [36, 116]], name: '7月东亚东南季风（太平洋暖湿气流深入中国东部）', cls: 'geo-flow-wind', col: '#16a34a' },
          ] : [
            { pts: [[48, 102], [36, 114], [24, 118]], name: '1月东亚西北冬季风（蒙古高压强冷空气南下）', cls: 'geo-flow-wind-winter', col: '#2563eb' },
            { pts: [[28, 84], [18, 76], [8, 66]], name: '1月南亚东北冬季风（干燥少雨，驱动北印度洋逆时针流）', cls: 'geo-flow-wind-winter', col: '#2563eb' },
          ]),
        ];
        animatedWinds.forEach((w) => {
          L.polyline(w.pts, { color: w.col, weight: 3.4, opacity: opPr * 0.92, className: w.cls })
            .bindTooltip(`<b>💨 动态风带/季风：</b>${w.name}`).addTo(groups.pressure);
        });

        // GLOBAL OCEAN CURRENTS (16 Currents + North Indian Monsoon Reversal + 4 Fisheries!)
        groups.currents.clearLayers();
        const opCu = state.layers.currents.op;
        const warmCurrents = [
          { name: '墨西哥湾暖流 → 北大西洋暖流（世界最强暖流！西欧增温+摩尔曼斯克不冻）', pts: [[24, -82], [35, -72], [44, -45], [56, -15], [68, 16]] },
          { name: '日本暖流（黑潮：东亚增温增湿，与千岛寒流交汇成北海道渔场）', pts: [[18, 124], [28, 130], [36, 142], [41, 152]] },
          { name: '北太平洋暖流', pts: [[41, 152], [44, 178], [46, -152], [48, -130]] },
          { name: '巴西暖流（南美东岸增温增湿）', pts: [[-8, -33], [-22, -38], [-36, -50]] },
          { name: '东澳大利亚暖流（澳东北非地带性热带雨林推手）', pts: [[-14, 148], [-26, 155], [-38, 152]] },
          { name: '马达加斯加 / 厄加勒斯暖流（马岛东岸热带雨林推手）', pts: [[-14, 51], [-26, 46], [-35, 25]] },
          { name: '北赤道暖流（信风吹拂自东向西）', pts: [[14, -110], [14, -160], [14, 150], [14, 128]] },
        ];
        const coldCurrents = [
          { name: '秘鲁寒流（上升补偿流 → 秘鲁渔场 + 南美西岸荒漠直逼赤道）', pts: [[-44, -76], [-28, -73], [-12, -79], [-2, -88]] },
          { name: '加利福尼亚寒流（北美西岸降温减湿/多海雾）', pts: [[46, -127], [34, -123], [22, -114]] },
          { name: '千岛寒流（亲潮：与黑潮交汇成北海道渔场）', pts: [[52, 160], [45, 151], [40, 145]] },
          { name: '拉布拉多寒流（与墨西哥湾暖流交汇成纽芬兰渔场 + 冰山南下）', pts: [[62, -60], [52, -52], [44, -50]] },
          { name: '加那利寒流（加剧撒哈拉西岸干旱与海雾）', pts: [[38, -12], [26, -17], [15, -20]] },
          { name: '本格拉寒流（非洲西南岸纳米布沙漠推手）', pts: [[-34, 16], [-22, 12], [-10, 10]] },
          { name: '西澳大利亚寒流（加剧澳大利亚西岸干旱）', pts: [[-36, 112], [-24, 111], [-14, 114]] },
          { name: '西风漂流（南半球绕极寒流，风高浪急）', pts: [[-52, -65], [-52, 0], [-52, 70], [-52, 140], [-52, -140]] },
        ];
        warmCurrents.forEach((c) => {
          L.polyline(c.pts, { color: '#ef4444', weight: 3.5, opacity: opCu, className: 'geo-flow-warm' }).bindTooltip(`<b>🔴 动态暖流：</b>${c.name}`).addTo(groups.currents);
        });
        coldCurrents.forEach((c) => {
          L.polyline(c.pts, { color: '#2563eb', weight: 3.4, opacity: opCu, className: 'geo-flow-cold' }).bindTooltip(`<b>🔵 动态寒流：</b>${c.name}`).addTo(groups.currents);
        });

        // North Indian Ocean Monsoon Current (Winter Counter-Clockwise vs Summer Clockwise — Animated!)
        const indPts = state.season === 'july'
          ? [[4, 52], [12, 58], [16, 68], [8, 82], [2, 75]]
          : [[10, 82], [15, 68], [10, 56], [2, 52], [2, 72]];
        const indColor = state.season === 'july' ? '#f97316' : '#0ea5e9';
        L.polyline(indPts, { color: indColor, weight: 4.0, opacity: opCu, className: state.season === 'july' ? 'geo-flow-warm' : 'geo-flow-cold' })
          .bindTooltip(`<b>北印度洋季风洋流（${state.season === 'july' ? '7月夏季顺时针：西南季风驱动，索马里沿岸冷水上泛成寒流！' : '1月冬季逆时针：东北季风驱动！'}）</b>`)
          .addTo(groups.currents);
        L.marker([11, 66], {
          icon: L.divIcon({ className: '', html: `<span class="map-feature-label" style="color:${indColor}">北印度洋:${state.season === 'july' ? '夏顺↻' : '冬逆↺'}</span>` }),
        }).addTo(groups.currents);

        // 4 World-Class Fisheries!
        const fisheries = [
          [42.5, 147.0, '🐟 北海道渔场', '日本暖流(黑潮) × 千岛寒流(亲潮) 交汇搅动营养盐'],
          [56.5, 3.5, '🐟 北海渔场', '北大西洋暖流 × 北冰洋南下冷海水交汇'],
          [45.5, -51.5, '🐟 纽芬兰渔场', '墨西哥湾暖流 × 拉布拉多寒流交汇'],
          [-12.0, -78.5, '🐟 秘鲁渔场', '【唯一非交汇型！】东南信风离岸风引发深层冷水上泛补偿流'],
        ];
        fisheries.forEach(([lat, lon, t, d]) => {
          L.circleMarker([lat, lon], { radius: 8, color: '#0f766e', fillColor: '#2dd4bf', fillOpacity: 0.9, weight: 2 })
            .bindTooltip(`<b>${t}</b><br/>${d}`).addTo(groups.currents);
          L.marker([lat + 2.5, lon], {
            icon: L.divIcon({ className: '', html: `<span class="map-feature-label" style="color:#0f766e;border-color:#5eead4">${t}</span>` }),
          }).addTo(groups.currents);
        });

        // 10 INTERACTIVE CLIMATE STATIONS
        groups.stations.clearLayers();
        CLIMATE_STATIONS.forEach((st) => {
          const isSel = state.activeStation.id === st.id;
          const m = L.circleMarker([st.lat, st.lon], {
            radius: isSel ? 9 : 6.5,
            color: isSel ? '#f43f5e' : '#0f172a',
            fillColor: isSel ? '#fb7185' : '#facc15',
            fillOpacity: 0.95,
            weight: 2,
          });
          m.bindTooltip(`<b>📊 ${st.name} · ${st.type}</b><br/>点击查看 12 个月气温降水柱折图`);
          m.on('click', () => {
            state.activeStation = st;
            rebuildGlobalLayers();
            renderInspector();
            window.GeoLab.toast(`已切换气候柱折图：${st.name} (${st.type})`);
          });
          m.addTo(groups.stations);
        });

        // 12 STRATEGIC STRAITS & OIL ROUTES
        groups.straits.clearLayers();
        const opSt = state.layers.straits.op;
        // Persian Gulf -> East Asia & Europe oil routes
        L.polyline([[26.5, 56.3], [15, 65], [6, 80], [1.4, 102.9], [14, 114], [30, 124]], { color: '#b45309', weight: 3.0, dashArray: '6 5', opacity: opSt })
          .bindTooltip('<b>波斯湾 → 马六甲海峡 → 东亚石油海运主航线</b>').addTo(groups.straits);
        L.polyline([[26.5, 56.3], [12.6, 43.3], [22, 38], [30.5, 32.3], [35, 18], [35.9, -5.6], [50.9, 1.4]], { color: '#ea580c', weight: 2.8, dashArray: '6 5', opacity: opSt })
          .bindTooltip('<b>波斯湾 → 曼德海峡 → 苏伊士运河 → 直布罗陀 → 西欧航线</b>').addTo(groups.straits);
        L.polyline([[26.5, 56.3], [0, 50], [-25, 38], [-35, 18], [0, -16], [35, -12], [50.9, 1.4]], { color: '#9a3412', weight: 2.2, dashArray: '3 5', opacity: opSt * 0.85 })
          .bindTooltip('<b>超大型油轮绕行好望角航线</b>').addTo(groups.straits);

        STRAITS.forEach(([lat, lon, title, desc]) => {
          L.marker([lat, lon], {
            icon: L.divIcon({ className: '', html: `<span class="map-feature-label" style="color:#9a3412;border-color:#fdba74;opacity:${opSt}">${title}</span>` }),
          }).bindTooltip(`<b>${title}</b><br/>${desc}`).addTo(groups.straits);
        });

        // 6 NON-ZONAL TRAPS (Pulse markers!)
        groups.nonzonal.clearLayers();
        NONZONAL_TRAPS.forEach((tr) => {
          L.marker([tr.lat, tr.lon], {
            icon: L.divIcon({ className: '', html: '<div class="geo-pulse-marker"></div>', iconSize: [24, 24], iconAnchor: [12, 12] }),
          })
            .bindPopup(`<div style="font-size:12.5px;line-height:1.55"><strong style="color:#e11d48">⚠️ ${tr.title}</strong><br/>${tr.note}</div>`)
            .bindTooltip(`<b>⚠️ 非地带性陷阱：</b>${tr.title}`)
            .addTo(groups.nonzonal);
        });

        // BEIDOU WORLD RIVERS (18 Major Rivers — top 6 at Z<=2; all 18 at Z>=3!)
        const BD = window.BEIDOU_DATA;
        const WORLD_T1_RIVERS = new Set(['尼罗河', '亚马孙河', '密西西比河', '刚果河', '莱茵河', '伏尔加河', '恒河', '墨累—达令河']);
        groups.rivers.clearLayers();
        if (BD && BD.WORLD_RIVERS) {
          BD.WORLD_RIVERS.forEach((rv) => {
            L.polyline(rv.pts, { color: '#0284c7', weight: 2.3, opacity: 0.9 })
              .bindTooltip(`<b>🌊 ${rv.name}</b><br/>${rv.note}`).addTo(groups.rivers);
            const mid = rv.pts[Math.floor(rv.pts.length / 2)];
            const shortName = rv.name.split(' ')[0].split('（')[0];
            const t2 = WORLD_T1_RIVERS.has(shortName) ? '' : ' bd-tier2';
            L.marker(mid, {
              icon: L.divIcon({ className: '', html: `<span class="bd-river-lbl${t2}">${shortName}</span>` }),
            }).bindTooltip(`<b>🌊 ${rv.name}</b><br/>${rv.note}`).addTo(groups.rivers);
          });
        }

        // BEIDOU WORLD LANDFORMS & LAKES (19 Key Features)
        groups.landforms.clearLayers();
        if (BD && BD.WORLD_LANDFORMS) {
          BD.WORLD_LANDFORMS.forEach((lf) => {
            L.marker([lf.lat, lf.lon], {
              icon: L.divIcon({ className: '', html: `<span class="bd-mtn-lbl">${lf.icon} ${lf.title}</span>` }),
            }).bindTooltip(`<b>${lf.icon} ${lf.title}</b>`).addTo(groups.landforms);
          });
        }

        // BEIDOU WORLD 6 AGRICULTURAL REGIONS
        groups.agri.clearLayers();
        if (BD && BD.WORLD_AGRI_TYPES) {
          BD.WORLD_AGRI_TYPES.forEach((ag) => {
            L.marker([ag.lat, ag.lon], {
              icon: L.divIcon({ className: '', html: `<span class="map-feature-label" style="color:#15803d;border-color:#86efac;font-size:10.5px">${ag.icon} ${ag.title.split('（')[0]}</span>` }),
            }).bindTooltip(`<b>${ag.icon} ${ag.title}</b><br/>${ag.note}`).addTo(groups.agri);
          });
        }

        // BEIDOU WORLD DIRECT LABELS (Continents + Oceans + Seas + Key Countries; seas & dense EU countries unfold at Z>=3!)
        const DENSE_Z3 = new Set(['英国', '法国', '德国', '意大利', '日本', '埃及']);
        groups.labels.clearLayers();
        if (BD && BD.WORLD_TEXT_LABELS) {
          BD.WORLD_TEXT_LABELS.forEach((lb) => {
            const cls = lb.kind === 'continent' ? 'bd-continent-lbl'
              : lb.kind === 'ocean' ? 'bd-ocean-lbl'
              : lb.kind === 'sea' ? 'bd-sea-lbl bd-tier2'
              : (DENSE_Z3.has(lb.text) ? 'bd-prov-lbl bd-tier2' : 'bd-prov-lbl');
            L.marker([lb.lat, lb.lon], {
              interactive: false,
              icon: L.divIcon({ className: '', html: `<span class="${cls}">${lb.text}</span>` }),
            }).addTo(groups.labels);
          });
        }

        syncVisibility();
      }

      function syncVisibility() {
        Object.keys(state.layers).forEach((k) => {
          if (state.layers[k].on) {
            if (!map.hasLayer(groups[k])) groups[k].addTo(map);
          } else {
            if (map.hasLayer(groups[k])) map.removeLayer(groups[k]);
          }
        });
      }

      // Wire basemap & season buttons
      stageEl.querySelectorAll('#wg-base-bar .btn-chip').forEach((btn) => {
        btn.onclick = () => {
          if (basemaps[activeBase] && map.hasLayer(basemaps[activeBase])) map.removeLayer(basemaps[activeBase]);
          activeBase = btn.dataset.base;
          stageEl.querySelectorAll('#wg-base-bar .btn-chip').forEach((b) => b.classList.toggle('active', b === btn));
          if (basemaps[activeBase]) { basemaps[activeBase].addTo(map); basemaps[activeBase].bringToBack(); }
          renderCountries();
        };
      });

      stageEl.querySelectorAll('#wg-season-bar .btn-chip[data-s]').forEach((btn) => {
        btn.onclick = () => {
          state.season = btn.dataset.s;
          state.layers.pressure.on = true;
          state.layers.currents.on = true;
          stageEl.querySelectorAll('#wg-season-bar .btn-chip[data-s]').forEach((b) => b.classList.toggle('active', b === btn));
          rebuildGlobalLayers();
          renderInspector();
          updateHud(map.getCenter().lat, map.getCenter().lng);
        };
      });

      let wAnimPlaying = true;
      const wAnimBtn = stageEl.querySelector('#wg-anim-toggle');
      if (wAnimBtn) {
        wAnimBtn.onclick = () => {
          wAnimPlaying = !wAnimPlaying;
          mapEl.classList.toggle('geo-flow-paused', !wAnimPlaying);
          wAnimBtn.classList.toggle('active', wAnimPlaying);
          wAnimBtn.textContent = wAnimPlaying ? '🌊 动态流场:开' : '⏸ 流场已暂停';
        };
      }

      function updateHud(lat = 18, lon = 22) {
        const tz = Math.round(lon / 15);
        const tzStr = tz === 0 ? '中时区 (UTC±0)' : tz > 0 ? `东${tz}区 (UTC+${tz})` : `西${Math.abs(tz)}区 (UTC${tz})`;
        hudEl.innerHTML = `
          <div class="hud-card"><div class="hud-metrics">
            <div><div class="hud-metric-label">全球实时经纬度</div><div class="hud-metric-value">${Math.abs(lon).toFixed(1)}°${lon >= 0 ? 'E' : 'W'}, ${Math.abs(lat).toFixed(1)}°${lat >= 0 ? 'N' : 'S'}</div></div>
            <div><div class="hud-metric-label">理论时区</div><div class="hud-metric-value">${tzStr}</div></div>
            <div><div class="hud-metric-label">全球海气季节</div><div class="hud-metric-value">${state.season === 'july' ? '7月 · 北夏' : '1月 · 北冬'}</div></div>
          </div></div>`;
      }

      map.on('mousemove', (e) => updateHud(e.latlng.lat, e.latlng.lng));

      const ro = new ResizeObserver(() => map.invalidateSize());
      ro.observe(mapEl);

      const LAYER_ROWS = [
        { k: 'labels', n: '🏷️ 北斗注记：七大洲·四大洋·海域·重点国家', c: '#dc2626' },
        { k: 'countries', n: '177国真实边界 + 主导气候底色', c: '#22c55e' },
        { k: 'rivers', n: '🌊 世界 18 大核心河流（尼罗/亚马孙/莱茵等）', c: '#0284c7' },
        { k: 'landforms', n: '⛰️ 世界主要山脉·高原·盆地·五大湖·咸海', c: '#7c2d12' },
        { k: 'agri', n: '🌾 世界六大农业地域类型专题层', c: '#15803d' },
        { k: 'currents', n: '16条冷暖洋流 + 北印度洋 + 四大渔场', c: '#ef4444' },
        { k: 'pressure', n: '全球气压带风带 + 1月/7月气压中心', c: '#f59e0b' },
        { k: 'plates', n: '六大板块生长/消亡边界与地震带', c: '#9333ea' },
        { k: 'stations', n: '10大经典气候站（点地图看柱折图）', c: '#eab308' },
        { k: 'straits', n: '12大咽喉海峡运河 + 波斯湾石油航线', c: '#b45309' },
        { k: 'nonzonal', n: '全球 6 大非地带性反常陷阱脉冲圈', c: '#e11d48' },
      ];

      const worldSearchIdx = (window.BEIDOU_DATA && window.BEIDOU_DATA.buildWorldSearchIndex) ? window.BEIDOU_DATA.buildWorldSearchIndex() : [];

      function renderInspector() {
        const reg = state.activeRegion;
        const st = state.activeStation;
        const wHits = state.searchQuery.trim()
          ? worldSearchIdx.filter((x) => x.label.includes(state.searchQuery.trim()) || x.info.includes(state.searchQuery.trim())).slice(0, 6)
          : [];
        inspectorEl.innerHTML = `
          <div class="panel-card">
            <div class="panel-title">
              <span>🔍 智能北斗世界搜索 & 默写切换</span>
              <button class="btn btn-sm ${state.quizMode ? 'btn-primary' : ''}" id="wg-quiz-mode">${state.quizMode ? '✍️ 默写(隐字中)' : '📖 北斗全注记'}</button>
            </div>
            <input id="wg-search" class="studio-input" value="${state.searchQuery}" placeholder="搜任意国家/大河/山脉/海域/农业，如：尼罗河、莱茵河、阿尔卑斯、咸海..." />
            ${wHits.length ? `<div class="search-results-box" id="wg-hits">${wHits.map((h, i) => `<button class="search-hit" data-whi="${i}"><strong>${h.label}</strong><div style="font-size:10.5px;color:var(--text-muted)">${h.info.slice(0, 38)}</div></button>`).join('')}</div>` : ''}
          </div>

          <div class="panel-card">
            <div class="panel-title"><span>⚡ 世界高考黄金叠图配方</span></div>
            <div class="chip-grid" id="wg-presets">
              ${WORLD_PRESETS.map((p) => `<button class="btn-chip" data-wp="${p.id}">${p.label}</button>`).join('')}
            </div>
          </div>

          <div class="panel-card">
            <div class="panel-title"><span>🧭 世界地理 12 大分区一键飞跃（北斗地图册全覆盖）</span></div>
            <div class="chip-grid" id="wg-regions">
              ${WORLD_REGIONS.map((r) => `<button class="btn-chip ${r.id === reg.id ? 'active' : ''}" data-rid="${r.id}">${r.name}</button>`).join('')}
            </div>
            <div class="causal-chain" style="margin-top:10px">
              <div class="causal-step"><span class="causal-tag tag-el">地形水系</span>${reg.terrain}</div>
              <div class="causal-step"><span class="causal-tag tag-pr">气候特征</span>${reg.climate}</div>
              <div class="causal-step"><span class="causal-tag tag-rs">产业人文</span>${reg.economy}</div>
            </div>
            <div class="trap-box" style="margin-top:7px"><strong>🎯 高考命题焦点：</strong>${reg.exam}</div>
          </div>

          <div class="panel-card">
            <div class="panel-title">
              <span>📊 互动气候柱折图：${st.name}（${st.type}）</span>
            </div>
            <div class="chip-grid" id="wg-st-chips" style="margin-bottom:8px">
              ${CLIMATE_STATIONS.map((c) => `<button class="btn-chip ${c.id === st.id ? 'active' : ''}" data-sid="${c.id}" style="padding:3px 7px;font-size:10.5px">${c.name.split('(')[0]}</button>`).join('')}
            </div>
            <canvas id="wg-climo-canvas" width="320" height="175" style="width:100%;border-radius:8px;display:block"></canvas>
            <div style="font-size:11.5px;margin-top:7px;line-height:1.5;color:var(--text-secondary)">
              <div><strong style="color:var(--accent)">判读法：</strong>${st.rule}</div>
              <div style="margin-top:2px"><strong>成因：</strong>${st.cause}</div>
            </div>
          </div>

          <div class="panel-card">
            <div class="panel-title">
              <span>🗂️ 全球多图层叠加与经纬网</span>
              <button class="btn btn-sm" id="wg-grat-toggle">${state.gratOn ? (state.gratStep === 15 ? '15° 时区网' : '30° 经纬网') : '经纬网:关'}</button>
            </div>
            ${LAYER_ROWS.map((lr) => {
              const s = state.layers[lr.k];
              return `
                <div class="layer-row ${s.on ? 'active' : ''}">
                  <div class="layer-top">
                    <label class="layer-check">
                      <input type="checkbox" data-wk="${lr.k}" ${s.on ? 'checked' : ''}/>
                      <span class="layer-swatch" style="background:${lr.c}"></span>
                      <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${lr.n}</span>
                    </label>
                    <button class="btn btn-sm" data-wsolo="${lr.k}">SOLO</button>
                  </div>
                </div>`;
            }).join('')}
          </div>
        `;

        drawClimograph(inspectorEl.querySelector('#wg-climo-canvas'), st);

        inspectorEl.querySelector('#wg-quiz-mode').onclick = () => {
          state.quizMode = !state.quizMode;
          mapEl.classList.toggle('beidou-quiz-mode', state.quizMode);
          renderInspector();
          window.GeoLab.toast(state.quizMode ? '已切入✍️世界默写隐字模式（悬停/点击仍可核对）' : '已恢复📖北斗世界完整注记');
        };

        const wsEl = inspectorEl.querySelector('#wg-search');
        wsEl.oninput = (e) => {
          state.searchQuery = e.target.value;
          const pos = e.target.selectionStart;
          renderInspector();
          const nextEl = inspectorEl.querySelector('#wg-search');
          if (nextEl) { nextEl.focus(); nextEl.setSelectionRange(pos, pos); }
        };

        inspectorEl.querySelectorAll('#wg-hits .search-hit').forEach((btn) => {
          btn.onclick = () => {
            const h = wHits[Number(btn.dataset.whi)];
            if (!h) return;
            if (h.layer && state.layers[h.layer]) { state.layers[h.layer].on = true; syncVisibility(); }
            map.flyTo([h.lat, h.lon], h.zoom || 4, { duration: 0.7 });
            L.popup().setLatLng([h.lat, h.lon]).setContent(`<div style="font-size:12.5px;line-height:1.5"><b>${h.label}</b><br/>${h.info}</div>`).openOn(map);
            renderInspector();
          };
        });

        inspectorEl.querySelectorAll('#wg-presets .btn-chip').forEach((b) => {
          b.onclick = () => {
            const p = WORLD_PRESETS.find((x) => x.id === b.dataset.wp);
            if (!p) return;
            Object.keys(state.layers).forEach((k) => { state.layers[k].on = p.layers.includes(k); });
            map.flyTo([p.focus[0], p.focus[1]], p.focus[2], { duration: 0.7 });
            renderCountries();
            rebuildGlobalLayers();
            renderInspector();
            window.GeoLab.toast(`已开启世界叠图配方：${p.label}`);
          };
        });

        inspectorEl.querySelectorAll('#wg-regions .btn-chip').forEach((b) => {
          b.onclick = () => {
            const r = WORLD_REGIONS.find((x) => x.id === b.dataset.rid);
            if (!r) return;
            state.activeRegion = r;
            map.flyTo(r.center, r.zoom, { duration: 0.75 });
            renderInspector();
          };
        });

        inspectorEl.querySelectorAll('#wg-st-chips .btn-chip').forEach((b) => {
          b.onclick = () => {
            const c = CLIMATE_STATIONS.find((x) => x.id === b.dataset.sid);
            if (!c) return;
            state.activeStation = c;
            state.layers.stations.on = true;
            map.flyTo([c.lat, c.lon], Math.max(map.getZoom(), 3), { duration: 0.65 });
            rebuildGlobalLayers();
            renderInspector();
          };
        });

        inspectorEl.querySelector('#wg-grat-toggle').onclick = () => {
          if (!state.gratOn) { state.gratOn = true; state.gratStep = 30; }
          else if (state.gratStep === 30) { state.gratStep = 15; }
          else { state.gratOn = false; }
          rebuildGraticule();
          renderInspector();
        };

        inspectorEl.querySelectorAll('input[data-wk]').forEach((cb) => {
          cb.onchange = (e) => {
            state.layers[cb.dataset.wk].on = e.target.checked;
            if (cb.dataset.wk === 'countries') renderCountries();
            else syncVisibility();
            renderInspector();
          };
        });

        inspectorEl.querySelectorAll('button[data-wsolo]').forEach((btn) => {
          btn.onclick = () => {
            const target = btn.dataset.wsolo;
            Object.keys(state.layers).forEach((k) => { state.layers[k].on = (k === target); });
            renderCountries();
            syncVisibility();
            renderInspector();
          };
        });
      }

      renderCountries();
      rebuildGlobalLayers();
      rebuildGraticule();
      updateHud(18, 22);
      renderInspector();

      // Bind Live Classroom Customizer for World GIS!
      const customPinsLayer = L.layerGroup().addTo(map);
      window.GeoLab.bindLiveCustomizer({
        moduleId: 'world-geography',
        moduleName: '世界地理 12分区',
        placeholder: '如：开启动态洋流 / 开启动态风带 / 板块地震带 / 标出 35.6,139.7 东京',
        quickChips: [
          { label: '🌊 动态冷暖洋流', cmd: '开启动态洋流' },
          { label: '💨 动态风带+季风', cmd: '开启动态风带' },
          { label: '🌋 动态板块运动', cmd: '开启地壳板块运动' },
          { label: '❄️ 切1月冬季流场', cmd: '切换1月冬季' },
          { label: '✍️ 隐字默写', cmd: '切换默写模式' },
        ],
        getStateSummary: () => `季节:${state.season}, 缩放:Z${map.getZoom()}, 图层:${Object.keys(state.layers).filter((k) => state.layers[k].on).join(',')}`,
        onReset: () => {
          state.season = 'july';
          state.quizMode = false;
          mapEl.classList.remove('beidou-quiz-mode', 'geo-flow-paused', 'geo-flow-fast');
          customPinsLayer.clearLayers();
          Object.keys(state.layers).forEach((k) => { state.layers[k].on = ['labels', 'countries', 'rivers', 'currents', 'stations'].includes(k); });
          map.flyTo([18, 22], 2, { duration: 0.6 });
          renderCountries(); rebuildGlobalLayers(); renderInspector();
        },
        onCommand: (text) => {
          const pinM = text.match(/(?:标出|标注|添加|定位)\s*(-?\d+(?:\.\d+)?)\s*[,，\s]\s*(-?\d+(?:\.\d+)?)\s*(.*)$/);
          if (pinM) {
            const lat = parseFloat(pinM[1]);
            const lon = parseFloat(pinM[2]);
            const name = (pinM[3] || '自定义全球点').trim();
            L.circleMarker([lat, lon], { radius: 7, color: '#e11d48', fillColor: '#fde047', fillOpacity: 0.95, weight: 2.5 })
              .bindPopup(`<b>📍 ${name}</b><br/>坐标：${lon.toFixed(2)}°E, ${lat.toFixed(2)}°N`).addTo(customPinsLayer).openPopup();
            L.marker([lat + 1.5, lon], {
              icon: L.divIcon({ className: '', html: `<span class="map-feature-label" style="color:#be123c;border-color:#f43f5e">📍 ${name}</span>` }),
            }).addTo(customPinsLayer);
            map.flyTo([lat, lon], Math.max(map.getZoom(), 4), { duration: 0.65 });
            return { handled: true, msg: `📍 已在全球地图标出「${name}」` };
          }
          if (/洋流|渔场/.test(text)) {
            state.layers.currents.on = !/关|隐/.test(text);
            rebuildGlobalLayers(); renderInspector();
            return { handled: true, msg: state.layers.currents.on ? '🌊 已开启全球 16 条动态冷暖洋流与四大渔场！' : '已关闭动态洋流' };
          }
          if (/风带|气压|季风|信风|西风/.test(text)) {
            state.layers.pressure.on = !/关|隐/.test(text);
            if (/1月|冬/.test(text)) state.season = 'jan';
            if (/7月|夏/.test(text)) state.season = 'july';
            rebuildGlobalLayers(); renderInspector();
            return { handled: true, msg: `💨 已开启全球动态行星风带与 ${state.season === 'july' ? '7月' : '1月'} 季风流场！` };
          }
          if (/地壳|板块|地震|火山/.test(text)) {
            state.layers.plates.on = !/关|隐/.test(text);
            rebuildGlobalLayers(); renderInspector();
            return { handled: true, msg: state.layers.plates.on ? '🌋 已开启六大板块动态张裂/俯冲边界与火山地震脉冲带！' : '已关闭板块运动层' };
          }
          if (/1月|冬/.test(text) || /7月|夏/.test(text)) {
            state.season = /1月|冬/.test(text) ? 'jan' : 'july';
            state.layers.pressure.on = true; state.layers.currents.on = true;
            rebuildGlobalLayers(); renderInspector();
            return { handled: true, msg: `☀️ 已切换为 ${state.season === 'july' ? '7月(北夏·北印度洋顺时针)' : '1月(北冬·北印度洋逆时针)'} 动态流场！` };
          }
          if (/暂停|加快|加速|恢复动画/.test(text)) {
            if (/暂停/.test(text)) { wAnimPlaying = false; mapEl.classList.add('geo-flow-paused'); }
            else { wAnimPlaying = true; mapEl.classList.remove('geo-flow-paused'); }
            if (/加/.test(text)) mapEl.classList.toggle('geo-flow-fast');
            if (wAnimBtn) wAnimBtn.textContent = wAnimPlaying ? '🌊 动态流场:开' : '⏸ 流场已暂停';
            return { handled: true, msg: wAnimPlaying ? '▶️ 全球动态流场运行中' : '⏸ 动态流场已暂停' };
          }
          if (/默写|隐字|注记/.test(text)) {
            state.quizMode = /恢复|显示/.test(text) ? false : !state.quizMode;
            mapEl.classList.toggle('beidou-quiz-mode', state.quizMode);
            renderInspector();
            return { handled: true, msg: state.quizMode ? '✍️ 已进入世界隐字默写模式' : '📖 已恢复世界完整注记' };
          }
          if (/海峡|运河/.test(text)) { state.layers.straits.on = true; syncVisibility(); renderInspector(); return { handled: true, msg: '⚓ 已开启 12 大咽喉海峡与波斯湾石油航线' }; }
          if (/山脉|高原|农业/.test(text)) {
            if (/山|高/.test(text)) state.layers.landforms.on = true;
            if (/农/.test(text)) state.layers.agri.on = true;
            syncVisibility(); renderInspector();
            return { handled: true, msg: '✅ 已开启对应世界专题层' };
          }
          const regHit = WORLD_REGIONS.find((r) => text.includes(r.name.replace(/[^\u4e00-\u9fa5]/g, '').slice(0, 2)));
          if (regHit) {
            state.activeRegion = regHit;
            map.flyTo(regHit.center, regHit.zoom, { duration: 0.7 });
            renderInspector();
            return { handled: true, msg: `🧭 已飞跃至 ${regHit.name}` };
          }
          const sHit = worldSearchIdx.find((x) => x.label.includes(text.replace(/^(搜索|定位|找|查)/, '').trim()));
          if (sHit) {
            if (sHit.layer && state.layers[sHit.layer]) { state.layers[sHit.layer].on = true; syncVisibility(); }
            map.flyTo([sHit.lat, sHit.lon], sHit.zoom || 4, { duration: 0.7 });
            L.popup().setLatLng([sHit.lat, sHit.lon]).setContent(`<b>${sHit.label}</b><br/>${sHit.info}`).openOn(map);
            return { handled: true, msg: `🔍 已定位至 ${sHit.label}` };
          }
          return { handled: false };
        },
      });

      const cleanupUserNotes = window.GeoLab.bindGisPointNotes ? window.GeoLab.bindGisPointNotes(map, 'world-geography', '世界地理 12分区') : () => {};

      return () => {
        cleanupUserNotes();
        ro.disconnect();
        map.remove();
      };
    },
  });
})();
