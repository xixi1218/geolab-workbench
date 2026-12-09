/* Module 1: True-Basemap × High-Precision China Graticule × Multi-Layer GIS Overlay Studio */
(function () {
  // Real province-level geography dataset for China 34 provinces (hover probe & population choropleth)
  const PROVINCE_META = {
    '广东省': { pop: 5, rain: '1500–2200mm (湿润)', climate: '亚热带/热带季风', step: '第三级阶梯(丘陵+珠三角平原)', tag: '全国最大省际人口净迁入极核；顺德家具五镇协作占全国20%' },
    '北京市': { pop: 5, rain: '500–650mm (半湿润)', climate: '温带季风', step: '第三级阶梯(华北平原北缘)', tag: '通州副中心疏解非核心功能；首钢外迁曹妃甸；水资源供需紧平衡' },
    '上海市': { pop: 5, rain: '1100–1200mm (湿润)', climate: '亚热带季风', step: '第三级阶梯(长江三角洲)', tag: '长江口崇明岛泥沙淤积北支淤浅；西气东输与长三角核心极核' },
    '浙江省': { pop: 5, rain: '1300–1800mm (湿润)', climate: '亚热带季风', step: '第三级阶梯(江南丘陵/平原)', tag: '全国重要人口净迁入省；兰溪诸葛村传统聚落案例' },
    '江苏省': { pop: 5, rain: '800–1200mm (湿润/过渡)', climate: '亚热带/温带季风过渡', step: '第三级阶梯(长江中下游/黄淮平原)', tag: '秦岭-淮河800mm线东段穿过；盐城海水稻滩涂开发示范' },
    '山东省': { pop: 5, rain: '550–850mm (半湿润)', climate: '温带季风', step: '第三级阶梯(华北平原/丘陵)', tag: '黄河三角洲利津入海口水文演变；华北粮食主产区与南水北调东线' },
    '河南省': { pop: 5, rain: '550–900mm (半湿润/湿润)', climate: '温带/亚热带季风过渡', step: '二/三级阶梯过渡(华北平原)', tag: '国家核心粮食主产区；人口大省与劳务输出腹地；南水北调中线通道' },
    '河北省': { pop: 4, rain: '400–650mm (半湿润)', climate: '温带季风', step: '第三级阶梯(华北平原)', tag: '曹妃甸深水港承接首钢搬迁；华北春旱与地下水漏斗警戒区' },
    '天津市': { pop: 5, rain: '550–650mm (半湿润)', climate: '温带季风', step: '第三级阶梯(华北平原滨海)', tag: '长芦盐场海洋化学资源开发；京津唐工业基地海运门户' },
    '福建省': { pop: 4, rain: '1400–2100mm (湿润)', climate: '亚热带季风', step: '第三级阶梯(东南丘陵)', tag: '【尺度反常案例】受武夷山迎风坡抬升，降水呈沿海向内陆递增' },
    '江西省': { pop: 4, rain: '1400–1800mm (湿润)', climate: '亚热带季风', step: '第三级阶梯(江南丘陵)', tag: '【区位实证】上高承接珠三角制鞋转移（邻近+熟练返乡技工 > 纯低薪）' },
    '湖北省': { pop: 4, rain: '900–1500mm (湿润)', climate: '亚热带季风', step: '二/三级阶梯过渡(江汉平原)', tag: '长江中游核心；南水北调中线丹江口水源地；水资源供需对比教材案例' },
    '湖南省': { pop: 4, rain: '1200–1700mm (湿润)', climate: '亚热带季风', step: '二/三级阶梯过渡(洞庭湖平原)', tag: '长江中游城市群；雪峰山为二三级阶梯南段界线' },
    '安徽省': { pop: 4, rain: '800–1600mm (湿润/半湿润)', climate: '亚热带/温带季风过渡', step: '第三级阶梯(淮河/长江平原)', tag: '淮河穿过中部；长三角产业梯度辐射重要腹地' },
    '四川省': { pop: 4, rain: '800–1200mm (盆地湿润)', climate: '亚热带季风/高原山地', step: '一/二级阶梯交界(川西高原+四川盆地)', tag: '成渝双城经济圈一极；横断山脉为一二级阶梯东缘；金沙江水能基地' },
    '重庆市': { pop: 4, rain: '1000–1350mm (湿润)', climate: '亚热带季风', step: '第二级阶梯(盆地东部山地河谷)', tag: '长江经济带“三极”上游枢纽；长江与嘉陵江交汇山地组团城市（可下钻38区县）' },
    '广西壮族自治区': { pop: 3, rain: '1200–2000mm (湿润)', climate: '亚热带季风', step: '二/三级阶梯过渡(喀斯特丘陵)', tag: '西江流域水源与珠江上游；桂林大圩古镇地域文化案例' },
    '云南省': { pop: 3, rain: '900–1600mm (湿润)', climate: '亚热带/热带季风/山地', step: '第二级阶梯(云贵高原)', tag: '腾冲为胡焕庸线西南端点；金沙江虎跳峡 V 形谷深切地貌' },
    '贵州省': { pop: 3, rain: '1100–1400mm (湿润)', climate: '亚热带季风', step: '第二级阶梯(云贵高原喀斯特)', tag: '喀斯特石漠化生态脆弱区与西电东送南通道重要能源基地' },
    '陕西省': { pop: 3, rain: '400–900mm (半干旱→湿润)', climate: '温带/亚热带季风过渡', step: '第二级阶梯(黄土高原/关中/秦巴)', tag: '秦岭(34°N)南北地理分界核心；晋陕蒙能源基地；渭河地堑谷地' },
    '山西省': { pop: 3, rain: '400–650mm (半湿润/半干旱)', climate: '温带季风', step: '第二级阶梯(黄土高原)', tag: '晋陕蒙国家煤炭基地核心，北煤南运/西电东送北通道源头；汾河地堑' },
    '内蒙古自治区': { pop: 1, rain: '100–450mm (干旱→半湿润)', climate: '温带大陆性/季风边缘', step: '第二级阶梯(内蒙古高原)', tag: '400mm与200mm等降水量线纵贯，自东向西森林—草原—荒漠经度地带性典范' },
    '黑龙江省': { pop: 2, rain: '400–650mm (半湿润/湿润)', climate: '温带季风', step: '第三级阶梯(东北平原)', tag: '黑河为胡焕庸线东北端点；大庆油田与国家商品粮主产区(东北黑土)' },
    '吉林省': { pop: 2, rain: '400–800mm (半湿润/湿润)', climate: '温带季风', step: '第三级阶梯(东北平原/长白山)', tag: '东北黑土核心商品粮产区；松花江春汛(融雪)+夏汛双汛期案例' },
    '辽宁省': { pop: 3, rain: '500–900mm (半湿润/湿润)', climate: '温带季风', step: '第三级阶梯(辽河平原/辽东丘陵)', tag: '辽中南传统重工业基地转型升级' },
    '新疆维吾尔自治区': { pop: 1, rain: '<150mm (极端干旱)', climate: '温带大陆性', step: '第二级阶梯(三山夹两盆)', tag: '塔里木盆地绿洲沿山麓冲积扇串珠分布；阿克苏河冰川融水；西气东输轮南起点' },
    '青海省': { pop: 1, rain: '50–450mm (干旱/半干旱)', climate: '高原山地气候', step: '第一级阶梯(青藏高原/柴达木)', tag: '三江源国家生态保护红线核心水源涵养区' },
    '西藏自治区': { pop: 1, rain: '100–600mm (高寒半干旱)', climate: '高原山地气候', step: '第一级阶梯(青藏高原主体)', tag: '喜马拉雅北坡4000m基带无森林带 vs 南坡完整带谱不对称典范' },
    '甘肃省': { pop: 2, rain: '50–500mm (干旱→半湿润)', climate: '温带大陆性/高原/季风交汇', step: '一/二级阶梯交界(河西走廊)', tag: '祁连山冰雪融水灌溉河西走廊绿洲；丝绸之路与西气东输咽喉通道' },
    '宁夏回族自治区': { pop: 2, rain: '200–400mm (半干旱)', climate: '温带大陆性', step: '第二级阶梯(宁夏平原)', tag: '黄河灌溉形成“塞上江南”，200mm/400mm生态敏感过渡带' },
    '海南省': { pop: 3, rain: '1500–2200mm (湿润)', climate: '热带季风', step: '第三级阶梯(热带海岛)', tag: '下辖三沙市永兴岛：吹沙造陆、淡水透镜体防护、海水淡化与光伏微电网' },
    '香港特别行政区': { pop: 5, rain: '2200mm (湿润)', climate: '亚热带季风', step: '珠江口东岸丘陵海湾', tag: '太平山半山高级住宅区反超地租模型；赤鱲角填海造陆建国际机场' },
    '澳门特别行政区': { pop: 5, rain: '2000mm (湿润)', climate: '亚热带季风', step: '珠江口西岸', tag: '港珠澳大桥跨海枢纽连接大湾区东西两岸' },
    '台湾省': { pop: 5, rain: '1800–3000mm (湿润)', climate: '亚热带/热带季风', step: '板块消亡边界岛弧', tag: '北回归线穿过；东部太平洋板块俯冲带多火山地震与迎风坡地形雨' },
  };

  // Chongqing demo district metadata (explicitly tagged as extensible micro-scale slot!)
  const CHONGQING_CORE = ['渝中区', '江北区', '南岸区', '沙坪坝区', '九龙坡区', '大渡口区', '渝北区', '巴南区', '北碚区'];
  const CHONGQING_IND = ['渝北区', '两江新区', '江北区', '九龙坡区', '沙坪坝区', '永川区', '涪陵区', '长寿区', '璧山区', '江津区'];

  const CAUSAL_PRESETS = [
    {
      id: 'rain_climate',
      label: '🌧️ 降水量 × 气候带',
      view: 'china',
      layers: ['provinces', 'rain', 'climate', 'steps'],
      hotspots: [
        { lat: 27.7, lon: 117.9, title: '福建武夷山迎风坡多雨反常', note: '宏观中国降水东南向西北递减，但福建局地受武夷山抬升呈沿海向内陆递增（选必1 P58尺度差异）。' },
        { lat: 33.8, lon: 111.5, title: '秦岭—淮河 800mm 黄金界线', note: '34°N 附近：亚热带与温带季风分界、湿润与半湿润分界、1月 0°C 等温线与水田旱地界线高度重合。' },
      ],
      chain: {
        el: '海陆热力性质差异 + 季风进退 + 地形山脉走向（秦岭、武夷山、大兴安岭）',
        pr: '夏季印度低压(996hPa)吸引太平洋东南季风与印度洋西南季风深入内陆，遇迎风坡抬升致雨，越过400mm线后水汽骤减',
        rs: '形成 1600/800/400/200mm 自东南向西北递减梯度，并叠合五大气候带与四类干湿分区',
        hm: '季风降水年际与季节变率大，需修建跨流域调水与水利工程，区分南方水田与北方旱作节水农业',
      },
      trap: '<strong>反常陷阱：</strong>同处 20°N–30°N 北回归线，撒哈拉因副高下沉+信风成荒漠，华南因海陆热力切断副高成“北回归线绿洲”；局地看福建武夷山打破宏观递减规律呈内陆迎风坡增雨。',
    },
    {
      id: 'step_hu_pop',
      label: '👥 地形阶梯 × 胡焕庸线 × 人口迁移',
      view: 'china',
      layers: ['provinces', 'steps', 'rivers', 'hu'],
      hotspots: [
        { lat: 50.25, lon: 127.53, title: '黑河 (127.5°E, 50.2°N)', note: '胡焕庸线东北端：以东占约43%国土却集聚约94%人口，与400mm等降水量线及二三级阶梯高度耦合。' },
        { lat: 25.02, lon: 98.49, title: '腾冲 (98.5°E, 25.0°N)', note: '胡焕庸线西南端：横断山区地形阻隔与高寒生态约束人口容量。' },
        { lat: 41.2, lon: 82.5, title: '塔里木盆地绿洲串珠', note: '西北干旱区人口突破面状分布，沿昆仑山/天山山麓冲积扇与融雪河流呈“串珠状”集聚（必修二）。' },
      ],
      chain: {
        el: '地势三级阶梯海拔落差 + 400mm 等降水量线 + 河网耕地承载力 + 改革开放沿海区位',
        pr: '自然本底锁定“东南密、西北疏”格局；工业化城镇化进一步驱动中西部劳动力向珠三角、长三角、京津冀持续净迁入',
        rs: '形成稳定的胡焕庸人口地理界线与 2020 年向粤、浙、沪、苏、京汇聚的省际 OD 迁移大通道',
        hm: '西北严守生态容量推进绿洲节水，东部超大城市推进公共服务均等化并引导产业梯度向中西部回流',
      },
      trap: '<strong>反常陷阱：</strong>并非所有人口都按纬度均匀分布——青藏高原受海拔制约人口集中于雅鲁藏布江河谷；塔里木盆地人口则紧贴高山冰雪融水出山口绿洲。',
    },
    {
      id: 'gd_industry',
      label: '🏭 广东三江 × 顺德五镇 × 产业转移',
      view: 'guangdong',
      layers: ['provinces', 'rivers', 'industry', 'hu'],
      hotspots: [
        { lat: 22.84, lon: 113.29, title: '佛山顺德家具五镇协作网', note: '龙江制造、乐从市场、伦教木工机械、勒流五金配件、容桂涂料——无优质林区却靠水陆枢纽+极致专业分工占全国20%份额！' },
        { lat: 28.23, lon: 114.92, title: '江西上高承接珠三角制鞋转移', note: '未迁往工资最低的边远西部，而是首选邻近广东且大量返乡熟练技工集聚的江西上高（综合比较优势最优解）。' },
        { lat: 22.31, lon: 113.92, title: '香港赤鱲角填海 & 港珠澳大桥', note: '填海拓建缓解土地瓶颈，跨海交通网重塑大湾区东西岸要素通达度（选必3 P48）。' },
      ],
      chain: {
        el: '西江/北江/东江水网枢纽 + 粤港澳港口群 + 专业镇横向纵向分工 + 沿海土地劳力成本攀升',
        pr: '珠三角借助低成本水运导入全球原材料形成镇级集群；随后劳动密集型外溢至粤东西北与江西上高，核心区转向先进制造与研发',
        rs: '呈现“核心优化开发区高附加值集聚 + 邻近腹地承接制造转移”的空间梯度格局',
        hm: '承接地须同步建设集中治污设施严防“污染转移”，珠三角须推动数字化与研发设计升级',
      },
      trap: '<strong>反常陷阱：</strong>工业区位绝非“哪里工资最低就去哪”——顺德无林成家具之都靠协作交易成本极低；上高胜出靠“邻近距离+熟练技工+配套”综合最优。',
    },
    {
      id: 'china_security',
      label: '🛡️ 水土错位 × 能源走廊 × 国家安全红线',
      view: 'china',
      layers: ['provinces', 'rain', 'security', 'rivers'],
      hotspots: [
        { lat: 37.8, lon: 115.6, title: '华北平原春旱与地下水漏斗', note: '耕地占比高但水资源极短缺、春旱蒸发强，长期超采地下水逼近承载极限→倒逼南水北调东/中线与节水农业。' },
        { lat: 30.6, lon: 114.3, title: '长江沿江 1km 化工退搬', note: '重化工业曾沿黄金水道过度集聚危及饮水安全，国家划定生态保护红线强制“共抓大保护，不搞大开发”。' },
        { lat: 16.83, lon: 112.33, title: '三沙永兴岛 (112.33°E, 16.83°N)', note: '孤岛无地表河，吹沙扩建后必须保护“淡水透镜体”防海水倒灌，配套海水淡化+光伏微电网+抗17级台风工程。' },
      ],
      chain: {
        el: '水土空间错位（南多水少地/北多地少水）+ 能源产销错位（西富东耗）+ 生态与领土安全红线',
        pr: '通过南水北调、西气东输、西电东送实现跨区调配；同时用18亿亩耕地红线与生态保护红线锁定安全阈值',
        rs: '构建“跨区资源输配大动脉 + 海洋空间支点 + 流域生态硬约束”的国家安全空间骨架',
        hm: '统筹能源多元化、藏粮于地藏粮于技与海洋零排污，守住环境安全临界值不失衡',
      },
      trap: '<strong>反常陷阱：</strong>三沙永兴岛虽年降水量极大，但因岛礁面积小、珊瑚砂渗漏快且四面环海，极易缺淡水并发生“淡水透镜体”盐碱化！',
    },
    {
      id: 'china_dynamic_all',
      label: '🌊 动态洋流 × 季风 × 地壳板块',
      view: 'china',
      layers: ['provinces', 'labels', 'climate', 'currents', 'tectonics'],
      hotspots: [
        { lat: 30.0, lon: 122.8, title: '舟山渔场：台湾暖流 × 沿岸寒流交汇', note: '叠加长江入海口营养盐与浅海大陆架，成为我国最大渔场。' },
        { lat: 28.0, lon: 86.9, title: '喜马拉雅碰撞造山：印度洋板块北推(~5cm/yr)', note: '内力挤压持续抬升青藏高原，塑造亚洲水塔与东亚季风热力引擎。' },
      ],
      chain: {
        el: '内力板块挤压隆升 + 外力海陆热力差异驱动冬夏季风与近海洋流',
        pr: '青藏高原隆升强化东亚季风；太平洋/印度洋板块俯冲碰撞造就强震火山带；沿岸寒暖流交汇形成舟山渔场',
        rs: '东亚成为同纬度最湿润的季风绿洲，同时环太平洋与地中海—喜马拉雅交汇处地质灾害多发',
        hm: '加强台风/地震预警监测、渔业休渔期养护与青藏高寒生态屏障保护',
      },
      trap: '<strong>动态观察：</strong>切换「7月夏季风 / 1月冬季风」，注意南海季风漂流流向与东亚风向的同步季节反转！',
    },
    {
      id: 'chongqing_demo',
      label: '🏙️ 重庆 38 区县：人口 × 工业示范槽位',
      view: 'chongqing',
      layers: ['provinces', 'rivers', 'industry'],
      hotspots: [
        { lat: 29.56, lon: 106.55, title: '重庆朝天门（长江×嘉陵江交汇）', note: '106.55°E, 29.56°N：山地河谷地形造就“多中心组团式”城市空间结构，人口高密区与两江新区/汽车电子制造走廊沿江沿谷展开。' },
        { lat: 29.82, lon: 106.63, title: '两江新区 / 渝北先进制造集聚带', note: '【可扩展示范槽位】演示区县级“人口密度热力 + 工业园区点位 + 山地水系”叠图范式，后续可直接导入真实区县统计 JSON 替换！' },
      ],
      chain: {
        el: '平行岭谷山地地形 + 长江与嘉陵江黄金水道交汇 + 成渝双城经济圈国家战略极核',
        pr: '山地起伏约束连片摊大饼扩张，促使人口与汽车/电子装备制造沿江岸台地、轨道交通轴线呈“多中心组团”布局',
        rs: '形成主城都市区高度集聚、渝东北/渝东南生态涵养与特色产业协同的空间格局',
        hm: '尊重山地河谷生态走廊，利用立体轨道交通破解组团通勤瓶颈，严守长江上游水源生态红线',
      },
      trap: '<strong>资料溯源提示：</strong>当前 4 份原教材仅包含重庆在长江经济带“三极”与省际迁徙中的宏观定位；本视图加载了<strong>真实官方重庆 38 区县等比例边界</strong>，区县内部人口/工业指标标注为<strong>可替换示范槽位</strong>，可在下方直接导入真实区县 JSON！',
    },
  ];

  // Cached local official GeoJSON / TopoJSON
  const geoCache = {};
  async function loadGeo(url) {
    if (geoCache[url]) return geoCache[url];
    const res = await fetch(url);
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const data = await res.json();
    geoCache[url] = data;
    return data;
  }

  window.GeoLab.registerModule({
    id: 'gis-overlay',
    title: '真底图经纬网 · 中国与世界多图层 GIS 叠图沙盘',
    shortTitle: '真底图 GIS 叠图',
    subtitle: '4套真实地形/卫星底图 · 高精经纬网 · 34省/广东/重庆真边界',
    category: 'gis',
    icon: '🗺️',
    badge: 'GIS',
    badgeClass: 'gis',
    pill: '真实底图 × 经纬网 × 34省真边界',
    mount({ stageEl, hudEl, inspectorEl }) {
      // Create map container + floating top bar
      stageEl.innerHTML = `
        <div id="gis-map-canvas" style="width:100%;height:100%;min-height:520px;"></div>
        <div class="stage-overlay-top">
          <div class="stage-toolbar-card" id="gis-view-bar">
            <button class="btn-chip active" data-view="china">🇨🇳 中国34省</button>
            <button class="btn-chip" data-view="guangdong">📍 广东21地市</button>
            <button class="btn-chip" data-view="chongqing">🏙️ 重庆38区县</button>
            <button class="btn-chip" id="gis-goto-world" style="border-color:var(--accent);color:var(--accent)">🌐 世界12大分区 →</button>
          </div>
          <div class="stage-toolbar-card" id="gis-base-bar">
            <span style="font-size:11px;font-weight:700;color:var(--text-muted)">底图:</span>
            <button class="btn-chip active" data-base="physical">🏔️ 地形晕渲</button>
            <button class="btn-chip" data-base="satellite">🛰️ 卫星影像</button>
            <button class="btn-chip" data-base="voyager">🗺️ 清爽政区</button>
            <button class="btn-chip" data-base="blank">📄 高考白底</button>
            <button class="btn-chip active" id="gis-anim-toggle" style="margin-left:4px;border-color:#0ea5e9">🌊 动态流场:开</button>
          </div>
        </div>
      `;

      const mapEl = stageEl.querySelector('#gis-map-canvas');
      const map = L.map(mapEl, {
        center: [35.2, 104.5],
        zoom: 4,
        minZoom: 2,
        maxZoom: 12,
        zoomControl: false,
        worldCopyJump: true,
      });
      L.control.zoom({ position: 'bottomright' }).addTo(map);
      L.control.scale({ position: 'bottomleft', imperial: false, maxWidth: 160 }).addTo(map);

      function syncZoomClasses() {
        const z = map.getZoom();
        mapEl.classList.toggle('zoom-low', z <= 4);
        mapEl.classList.toggle('zoom-mid', z === 5);
        mapEl.classList.toggle('zoom-high', z >= 6);
      }
      map.on('zoomend', syncZoomClasses);
      syncZoomClasses();

      // 4 Real Professional Basemaps
      const basemaps = {
        physical: L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Physical_Map/MapServer/tile/{z}/{y}/{x}', {
          attribution: 'Esri World Physical',
          maxZoom: 8,
          opacity: 0.92,
        }),
        satellite: L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
          attribution: 'Esri World Imagery',
          maxZoom: 16,
          opacity: 0.92,
        }),
        voyager: L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{y}/{x}{r}.png', {
          attribution: 'CartoDB Voyager',
          subdomains: 'abcd',
          maxZoom: 18,
          opacity: 0.95,
        }),
        blank: null,
      };

      const startOffline = !!(window.__GEOLAB_FULL_OFFLINE__ || window.location.protocol === 'file:' || navigator.onLine === false);
      let activeBaseKey = startOffline ? 'blank' : 'physical';
      let baseOpacity = 0.92;
      if (!startOffline && basemaps.physical) {
        basemaps.physical.addTo(map);
      } else {
        const bar = stageEl.querySelector('#gis-base-bar');
        if (bar) {
          bar.querySelectorAll('[data-base]').forEach((b) => b.classList.toggle('active', b.dataset.base === 'blank'));
        }
      }

      // Layer state (Smart Beidou China Atlas Layers!)
      const layerState = {
        graticule: { on: true, opacity: 0.85, step: 5, labels: true },
        labels: { on: true, opacity: 1.0 },
        provinces: { on: true, opacity: 0.42, colorMode: 'pop' },
        steps: { on: true, opacity: 0.92 },
        rivers: { on: true, opacity: 0.92 },
        rain: { on: false, opacity: 0.92 },
        climate: { on: false, opacity: 0.42, season: 'july' },
        currents: { on: false, opacity: 0.92 },
        tectonics: { on: false, opacity: 0.92 },
        hu: { on: false, opacity: 0.92 },
        industry: { on: false, opacity: 0.95 },
        railways: { on: false, opacity: 0.92 },
        minerals: { on: false, opacity: 0.95 },
        agri: { on: false, opacity: 0.95 },
        security: { on: false, opacity: 0.92 },
        worldFlow: { on: false, opacity: 0.9 },
      };

      let quizMode = false;
      let currentView = 'china';
      let currentPreset = CAUSAL_PRESETS[0];

      // Leaflet LayerGroups
      const groups = {
        worldBg: L.layerGroup().addTo(map),
        provinces: L.layerGroup().addTo(map),
        climate: L.layerGroup(),
        steps: L.layerGroup().addTo(map),
        rivers: L.layerGroup().addTo(map),
        rain: L.layerGroup().addTo(map),
        currents: L.layerGroup(),
        tectonics: L.layerGroup(),
        hu: L.layerGroup(),
        industry: L.layerGroup(),
        railways: L.layerGroup(),
        minerals: L.layerGroup(),
        agri: L.layerGroup(),
        security: L.layerGroup(),
        worldFlow: L.layerGroup(),
        labels: L.layerGroup().addTo(map),
        graticule: L.layerGroup().addTo(map),
        hotspots: L.layerGroup().addTo(map),
        custom: L.layerGroup().addTo(map),
      };

      // --- 1. HIGH-PRECISION NATIVE GRATICULE (Meridians & Parallels) ---
      const CHINA_MAJOR_LATS = {
        20: '20°N 琼州海峡',
        23.43: '23°26′N 北回归线',
        30: '30°N 长江/四川盆地',
        34: '34°N 秦岭-淮河',
        40: '40°N 京津/塔里木',
        50: '50°N 黑河/大兴安岭',
      };
      const WORLD_MAJOR_LATS = {
        0: '0° 赤道',
        23.43: '23°26′N 北回归线',
        '-23.43': '23°26′S 南回归线',
        66.56: '66°34′N 北极圈',
        '-66.56': '66°34′S 南极圈',
      };
      const CHINA_MAJOR_LONS = {
        80: '80°E',
        90: '90°E',
        100: '100°E 横断山',
        105: '105°E 重庆/银川',
        110: '110°E 三峡/海南',
        115: '115°E',
        120: '120°E 长江口/台海',
        130: '130°E 三江平原',
      };

      function rebuildGraticule() {
        groups.graticule.clearLayers();
        if (!layerState.graticule.on) return;

        const step = layerState.graticule.step;
        const op = layerState.graticule.opacity;
        const showLabels = layerState.graticule.labels;
        const isChinaFocus = currentView !== 'world';
        const bounds = map.getBounds();

        // Standard grid lines
        const latMin = Math.max(-80, Math.floor(bounds.getSouth() / step) * step - step);
        const latMax = Math.min(80, Math.ceil(bounds.getNorth() / step) * step + step);
        const lonMin = Math.max(-180, Math.floor(bounds.getWest() / step) * step - step);
        const lonMax = Math.min(180, Math.ceil(bounds.getEast() / step) * step + step);

        for (let lat = latMin; lat <= latMax; lat += step) {
          if (Math.abs(lat) > 85) continue;
          const isMajor = isChinaFocus ? Boolean(CHINA_MAJOR_LATS[lat]) : (lat === 0);
          L.polyline([[lat, -180], [lat, 180]], {
            color: isMajor ? '#d97706' : '#0284c7',
            weight: isMajor ? 1.7 : 0.9,
            dashArray: isMajor ? '6 4' : '2 4',
            opacity: isMajor ? op : op * 0.55,
            interactive: false,
          }).addTo(groups.graticule);

          if (showLabels) {
            const labelLon = isChinaFocus ? Math.max(bounds.getWest() + (bounds.getEast() - bounds.getWest()) * 0.05, 74) : bounds.getWest() + 8;
            const txt = (isChinaFocus && CHINA_MAJOR_LATS[lat]) ? CHINA_MAJOR_LATS[lat] : `${Math.abs(lat)}°${lat > 0 ? 'N' : lat < 0 ? 'S' : ''}`;
            L.marker([lat, labelLon], {
              interactive: false,
              icon: L.divIcon({
                className: '',
                html: `<span class="graticule-label ${isMajor ? 'major' : ''}">${txt}</span>`,
              }),
            }).addTo(groups.graticule);
          }
        }

        // Special tropics & polar circles (23°26', 66°34')
        const specialLats = isChinaFocus ? [23.43] : [23.43, -23.43, 66.56, -66.56];
        specialLats.forEach((lat) => {
          L.polyline([[lat, -180], [lat, 180]], {
            color: '#e11d48',
            weight: 1.8,
            dashArray: '8 4',
            opacity: op,
            interactive: false,
          }).addTo(groups.graticule);
          if (showLabels) {
            const labelLon = isChinaFocus ? 108 : 0;
            const labelTxt = isChinaFocus ? CHINA_MAJOR_LATS[23.43] : WORLD_MAJOR_LATS[String(lat)];
            L.marker([lat, labelLon], {
              interactive: false,
              icon: L.divIcon({
                className: '',
                html: `<span class="graticule-label major">${labelTxt}</span>`,
              }),
            }).addTo(groups.graticule);
          }
        });

        for (let lon = lonMin; lon <= lonMax; lon += step) {
          const isMajor = isChinaFocus ? Boolean(CHINA_MAJOR_LONS[lon]) : (lon === 0 || Math.abs(lon) === 180);
          L.polyline([[-82, lon], [82, lon]], {
            color: isMajor ? '#0369a1' : '#0284c7',
            weight: isMajor ? 1.5 : 0.85,
            dashArray: isMajor ? '5 4' : '2 4',
            opacity: isMajor ? op * 0.9 : op * 0.5,
            interactive: false,
          }).addTo(groups.graticule);

          if (showLabels) {
            const labelLat = Math.min(bounds.getNorth() - (bounds.getNorth() - bounds.getSouth()) * 0.09, isChinaFocus ? 52 : 72);
            const txt = (isChinaFocus && CHINA_MAJOR_LONS[lon]) ? CHINA_MAJOR_LONS[lon] : `${Math.abs(lon)}°${lon > 0 ? 'E' : lon < 0 ? 'W' : ''}`;
            L.marker([labelLat, lon], {
              interactive: false,
              icon: L.divIcon({
                className: '',
                html: `<span class="graticule-label ${isMajor ? 'major' : ''}">${txt}</span>`,
              }),
            }).addTo(groups.graticule);
          }
        }
      }

      // --- 2. TRUE-TO-SCALE REAL OFFICIAL GEOJSON BOUNDARIES ---
      function popColor(level) {
        const pal = { 1: '#fef9c3', 2: '#fde047', 3: '#fb923c', 4: '#f97316', 5: '#dc2626' };
        return pal[level] || '#cbd5e1';
      }

      async function renderBoundaries() {
        groups.provinces.clearLayers();
        groups.worldBg.clearLayers();

        // Always keep world outlines ready for blank mode or world view
        try {
          const worldTopo = await loadGeo('./data/world_110m.json');
          const worldGeo = topojson.feature(worldTopo, worldTopo.objects.countries);
          if (currentView === 'world' || activeBaseKey === 'blank') {
            L.geoJSON(worldGeo, {
              style: {
                color: '#475569',
                weight: 0.9,
                fillColor: activeBaseKey === 'blank' ? '#f8fafc' : '#94a3b8',
                fillOpacity: activeBaseKey === 'blank' ? 0.95 : 0.14,
              },
              onEachFeature(feat, lyr) {
                const name = feat.properties && feat.properties.name ? feat.properties.name : '国家/地区';
                lyr.bindTooltip(`<strong>${name}</strong>`, { sticky: true });
              },
            }).addTo(groups.worldBg);
          }
        } catch (e) {
          console.warn('World topo load warning:', e);
        }

        if (!layerState.provinces.on) return;
        const op = layerState.provinces.opacity;

        try {
          if (currentView === 'china' || currentView === 'world') {
            const cn = await loadGeo('./data/china_provinces.json');
            L.geoJSON(cn, {
              style(feat) {
                const nm = feat.properties.name || '';
                const meta = PROVINCE_META[nm];
                const useFill = layerState.provinces.colorMode === 'pop' && meta;
                return {
                  color: '#0f172a',
                  weight: currentView === 'china' ? 1.25 : 0.9,
                  opacity: Math.min(1, op + 0.35),
                  fillColor: useFill ? popColor(meta.pop) : '#38bdf8',
                  fillOpacity: useFill ? op : op * 0.16,
                };
              },
              onEachFeature(feat, lyr) {
                const nm = feat.properties.name || '省级行政区';
                const meta = PROVINCE_META[nm];
                const html = meta
                  ? `<div style="min-width:210px;font-size:12px;line-height:1.5">
                       <div style="font-weight:700;font-size:13px;color:#0284c7;margin-bottom:3px">${nm}</div>
                       <div><b>地势阶梯：</b>${meta.step}</div>
                       <div><b>降水量：</b>${meta.rain}</div>
                       <div><b>气候带：</b>${meta.climate}</div>
                       <div><b>人口密度等级：</b>${'★'.repeat(meta.pop)}${'☆'.repeat(5 - meta.pop)}</div>
                       <div style="margin-top:4px;color:#b45309"><b>核心考点：</b>${meta.tag}</div>
                     </div>`
                  : `<strong>${nm}</strong>`;
                lyr.bindTooltip(html, { sticky: true, opacity: 0.96 });
                lyr.on('mouseover', () => lyr.setStyle({ weight: 2.6, color: '#0284c7' }));
                lyr.on('mouseout', () => lyr.setStyle({ weight: currentView === 'china' ? 1.25 : 0.9, color: '#0f172a' }));
              },
            }).addTo(groups.provinces);
          } else if (currentView === 'guangdong') {
            const gd = await loadGeo('./data/guangdong_cities.json');
            const prd = ['广州市', '深圳市', '佛山市', '东莞市', '珠海市', '中山市', '惠州市', '江门市', '肇庆市'];
            L.geoJSON(gd, {
              style(feat) {
                const nm = feat.properties.name || '';
                const isPrd = prd.includes(nm);
                return {
                  color: '#0f172a',
                  weight: 1.5,
                  fillColor: isPrd ? '#ef4444' : '#38bdf8',
                  fillOpacity: isPrd ? op * 0.72 : op * 0.35,
                };
              },
              onEachFeature(feat, lyr) {
                const nm = feat.properties.name || '';
                const isPrd = prd.includes(nm);
                lyr.bindTooltip(
                  `<strong>${nm}</strong><br/>分区：${isPrd ? '珠三角核心优化开发区（高人口净迁入/先进制造）' : '粤东西北（生态屏障/承接珠三角产业梯度转移）'}`,
                  { sticky: true }
                );
              },
            }).addTo(groups.provinces);
          } else if (currentView === 'chongqing') {
            const cq = await loadGeo('./data/chongqing_districts.json');
            L.geoJSON(cq, {
              style(feat) {
                const nm = feat.properties.name || '';
                const isCore = CHONGQING_CORE.includes(nm);
                const isInd = CHONGQING_IND.includes(nm);
                return {
                  color: '#1e293b',
                  weight: 1.3,
                  fillColor: isCore ? '#dc2626' : isInd ? '#f59e0b' : '#22c55e',
                  fillOpacity: op * 0.65,
                };
              },
              onEachFeature(feat, lyr) {
                const nm = feat.properties.name || '';
                const role = CHONGQING_CORE.includes(nm)
                  ? '主城核心人口高密组团 + 现代服务/先进制造（示范槽位）'
                  : CHONGQING_IND.includes(nm)
                  ? '汽车/电子装备制造工业集聚廊道（示范槽位）'
                  : '渝东北/渝东南山地生态涵养区（示范槽位）';
                lyr.bindTooltip(`<strong>重庆 · ${nm}</strong><br/>${role}`, { sticky: true });
              },
            }).addTo(groups.provinces);
          }
        } catch (e) {
          window.GeoLab.toast('本地边界加载提示: ' + e.message);
        }
      }

      // --- 3. BUILD ALL TRUE-COORDINATE GEOGRAPHIC OVERLAY LAYERS ---
      function buildOverlayLayers() {
        // A1: China Terrain Steps & 17 Major Mountain Chains (Beidou Atlas Orientation Standard!)
        groups.steps.clearLayers();
        const opS = layerState.steps.opacity;
        const BD = window.BEIDOU_DATA;
        // Step 1-2 boundary
        L.polyline([
          [36.0, 77.0], [36.8, 82.0], [38.2, 88.0], [39.2, 95.0], [38.0, 100.5],
          [35.2, 103.0], [31.5, 102.5], [27.5, 100.5], [24.5, 99.0],
        ], { color: '#7c2d12', weight: 3.2, dashArray: '10 5', opacity: opS })
          .bindTooltip('<b>中国第一/二级阶梯分界线</b><br/>昆仑山脉—阿尔金山脉—祁连山脉—横断山脉（4000m+ → 1000–2000m）')
          .addTo(groups.steps);

        // Step 2-3 boundary
        L.polyline([
          [52.5, 123.5], [47.0, 120.5], [42.0, 117.5], [39.5, 114.5], [36.0, 113.5],
          [34.5, 112.5], [31.1, 109.9], [28.0, 110.5], [26.0, 110.2],
        ], { color: '#b45309', weight: 2.8, dashArray: '8 4', opacity: opS })
          .bindTooltip('<b>中国第二/三级阶梯分界线</b><br/>大兴安岭—太行山脉—巫山—雪峰山（1000–2000m → 500m以下）')
          .addTo(groups.steps);

        // All 17 Beidou Major Mountain Chains with Strike Orientation (tier-1 backbone at Z<=4; all 17 at Z>=5!)
        const TIER1_MTNS = new Set(['天山山脉', '昆仑山脉', '喜马拉雅山脉', '秦岭', '大兴安岭', '太行山脉', '横断山脉', '南岭']);
        if (BD && BD.CHINA_MOUNTAINS) {
          BD.CHINA_MOUNTAINS.forEach((m) => {
            L.polyline(m.pts, { color: '#9a3412', weight: 3.0, opacity: opS * 0.85 })
              .bindTooltip(`<b>⛰️ ${m.name}（${m.group}）</b><br/>${m.note}`).addTo(groups.steps);
            const mid = m.pts[Math.floor(m.pts.length / 2)];
            const t2 = TIER1_MTNS.has(m.name) ? '' : ' bd-tier2';
            L.marker(mid, {
              icon: L.divIcon({ className: '', html: `<span class="bd-mtn-lbl${t2}" style="opacity:${opS}">▲${m.name.replace('山脉', '')}</span>` }),
            }).bindTooltip(`<b>⛰️ ${m.name}（${m.group}）</b><br/>${m.note}`).addTo(groups.steps);
          });
        }

        const landforms = [
          [33.5, 88.5, '青藏高原'], [42.5, 111.5, '内蒙古高原'], [36.8, 108.8, '黄土高原'], [26.2, 104.5, '云贵高原'],
          [39.8, 83.2, '塔里木盆地'], [45.0, 86.5, '准噶尔盆地'], [37.4, 94.8, '柴达木盆地'], [30.5, 105.2, '四川盆地'],
          [45.5, 125.5, '东北平原'], [37.0, 116.0, '华北平原'], [31.2, 118.2, '长江中下游平原'], [26.5, 115.8, '东南丘陵'],
        ];
        landforms.forEach(([lat, lon, label]) => {
          L.marker([lat, lon], {
            icon: L.divIcon({ className: '', html: `<span class="map-feature-label bd-tier2" style="opacity:${opS};color:#7c2d12;border-color:#fdba74;font-size:10.5px">${label}</span>` }),
          }).addTo(groups.steps);
        });

        // A2: Beidou Full China River & Lake Network (18 Rivers + 7 Lakes + Grand Canal!)
        groups.rivers.clearLayers();
        const opR = layerState.rivers.opacity;
        const TIER1_RIVERS = new Set(['长江干流', '黄河干流', '珠江', '松花江', '雅鲁藏布江', '塔里木河']);
        if (BD && BD.CHINA_RIVERS_FULL) {
          BD.CHINA_RIVERS_FULL.forEach((rv) => {
            L.polyline(rv.pts, { color: rv.color, weight: rv.w, dashArray: rv.dash || null, opacity: opR })
              .bindTooltip(`<b>🌊 ${rv.name}</b><br/>${rv.note}`).addTo(groups.rivers);
            const mid = rv.pts[Math.floor(rv.pts.length / 2)];
            const shortRv = rv.name.split('（')[0];
            const t2 = TIER1_RIVERS.has(shortRv) ? '' : ' bd-tier2';
            L.marker(mid, {
              icon: L.divIcon({ className: '', html: `<span class="bd-river-lbl${t2}" style="opacity:${opR}">${shortRv.replace('干流', '')}</span>` }),
            }).bindTooltip(`<b>🌊 ${rv.name}</b><br/>${rv.note}`).addTo(groups.rivers);
          });
          BD.CHINA_LAKES.forEach((lk) => {
            L.circleMarker([lk.lat, lk.lon], {
              radius: 5.5, color: lk.salt ? '#7c3aed' : '#0284c7', fillColor: lk.salt ? '#c084fc' : '#38bdf8', fillOpacity: opR * 0.9, weight: 1.8,
            }).bindTooltip(`<b>💧 ${lk.name}</b>（${lk.salt ? '咸水湖' : '淡水湖'}）`).addTo(groups.rivers);
          });
        }

        // A3: China Isohyets (1600 / 800 / 400 / 200 mm)
        groups.rain.clearLayers();
        const opRain = layerState.rain.opacity;
        const isohyets = [
          { name: '1600mm 等降水量线 (东南沿海多雨带)', color: '#1d4ed8', pts: [[22.0, 107.0], [24.2, 111.5], [26.8, 116.5], [29.0, 121.0]] },
          { name: '800mm 等降水量线 (秦岭—淮河—湿润/半湿润界)', color: '#0284c7', pts: [[28.5, 97.5], [32.5, 104.0], [33.9, 108.5], [33.5, 114.0], [33.8, 120.2]] },
          { name: '400mm 等降水量线 (农牧交错/季风区核心界线)', color: '#0d9488', pts: [[29.5, 91.0], [36.0, 103.8], [40.8, 114.9], [44.5, 118.5], [51.0, 122.5]] },
          { name: '200mm 等降水量线 (半干旱与干旱分界)', color: '#d97706', pts: [[31.5, 83.0], [35.0, 94.0], [38.5, 101.0], [39.0, 106.0], [41.5, 110.0], [44.0, 114.0]] },
        ];
        isohyets.forEach((iso) => {
          L.polyline(iso.pts, { color: iso.color, weight: 3.0, dashArray: '6 5', opacity: opRain })
            .bindTooltip(`<b>${iso.name}</b>`).addTo(groups.rain);
          const mid = iso.pts[Math.floor(iso.pts.length / 2)];
          L.marker(mid, {
            icon: L.divIcon({ className: '', html: `<span class="map-feature-label" style="color:${iso.color};border-color:${iso.color};opacity:${opRain}">${iso.name.split(' ')[0]}</span>` }),
          }).addTo(groups.rain);
        });

        // A4: China Climate Zones (mapped cleanly to REAL China 34-province GeoJSON — zero crude boxes!) + 1月/7月 Monsoon Vectors
        groups.climate.clearLayers();
        const opC = layerState.climate.opacity;
        const season = layerState.climate.season;
        const climateColorByProv = (nm) => {
          if (['海南省', '台湾省'].includes(nm)) return { c: '#dc2626', label: '热带季风气候（全年高温、旱雨两季）' };
          if (['西藏自治区', '青海省'].includes(nm)) return { c: '#9333ea', label: '高原山地气候（海拔高、高寒缺氧、垂直分异显著）' };
          if (['新疆维吾尔自治区', '内蒙古自治区', '甘肃省', '宁夏回族自治区'].includes(nm)) return { c: '#eab308', label: '温带大陆性气候（深居内陆、降水稀少、温差大）' };
          if (['黑龙江省', '吉林省', '辽宁省', '北京市', '天津市', '河北省', '山东省', '山西省', '河南省', '陕西省'].includes(nm)) return { c: '#2563eb', label: '温带季风气候（雨热同期、冬季寒冷干燥）' };
          return { c: '#16a34a', label: '亚热带季风气候（夏季高温多雨、冬季温和少雨）' };
        };
        loadGeo('./data/china_provinces.json').then((cn) => {
          if (!groups.climate) return;
          L.geoJSON(cn, {
            style(feat) {
              const info = climateColorByProv(feat.properties.name || '');
              return { color: info.c, weight: 0.8, opacity: opC, fillColor: info.c, fillOpacity: opC };
            },
            onEachFeature(feat, lyr) {
              const nm = feat.properties.name || '';
              const info = climateColorByProv(nm);
              lyr.bindTooltip(`<b>${nm} · ${info.label}</b>`, { sticky: true });
            },
          }).addTo(groups.climate);
        }).catch(() => {});

        // Monsoon dynamic animated wind streams
        const windArrows = season === 'july'
          ? [
              { pts: [[16, 128], [23, 121], [31, 117], [38, 116]], label: '7月东南季风流（夏威夷高压 → 华东/华北）', color: '#059669' },
              { pts: [[13, 118], [21, 114], [28, 112], [33, 110]], label: '7月南海夏季风（输送充沛水汽入广东与长江）', color: '#10b981' },
              { pts: [[10, 90], [18, 96], [24, 102], [29, 106]], label: '7月西南季风流（印度洋暖湿气流 → 云贵川渝）', color: '#0d9488' },
            ]
          : [
              { pts: [[50, 102], [43, 110], [36, 116], [28, 119]], label: '1月西北冬季风（蒙古-西伯利亚高压 1036hPa 寒潮主路）', color: '#2563eb' },
              { pts: [[48, 116], [42, 122], [35, 123], [26, 121]], label: '1月东北/华东偏北风流', color: '#3b82f6' },
              { pts: [[42, 98], [34, 106], [26, 111], [20, 111]], label: '1月南下冷空气（翻越南岭影响广东降温）', color: '#1d4ed8' },
            ];
        windArrows.forEach((w) => {
          L.polyline(w.pts, {
            color: w.color,
            weight: 4.2,
            opacity: 0.92,
            className: season === 'july' ? 'geo-flow-wind' : 'geo-flow-wind-winter',
          }).bindTooltip(`<b>💨 ${w.label}</b>`).addTo(groups.climate);
          const end = w.pts[w.pts.length - 1];
          L.circleMarker(end, { radius: 5.5, color: w.color, fillColor: '#ffffff', fillOpacity: 1, weight: 2.5 }).addTo(groups.climate);
        });

        // A5: Animated China Coastal & Kuroshio Ocean Currents!
        groups.currents.clearLayers();
        const opCur = layerState.currents.opacity;
        const cnCurrents = [
          { name: '黑潮暖流（日本暖流主干：台湾以东→东海→日本，增温增湿）', warm: true, pts: [[16, 124], [22, 122.2], [26.5, 124.5], [30.5, 129], [34.5, 136]] },
          { name: '台湾暖流（经台湾海峡北上，与沿岸流交汇孕育舟山渔场！）', warm: true, pts: [[21.5, 117.5], [24.8, 119.8], [28.5, 122.5], [31.5, 124]] },
          { name: '黄海暖流（深入黄渤海冬季增温）', warm: true, pts: [[31.5, 126], [35.0, 124.2], [38.2, 122.5]] },
          { name: '中国近海沿岸寒流（自渤海黄海沿浙闽南下，与台湾暖流交汇成舟山渔场）', warm: false, pts: [[39.0, 120.5], [35.5, 120.8], [31.2, 122.5], [27.0, 120.8], [23.2, 117.5]] },
          { name: '南海季风漂流（夏季北上暖流 / 冬季南下）', warm: season === 'july', pts: season === 'july' ? [[10, 111], [15, 113], [20, 115], [22.5, 116.5]] : [[22.5, 116.5], [19, 113.5], [14, 110.5], [9, 108]] },
        ];
        cnCurrents.forEach((cu) => {
          L.polyline(cu.pts, {
            color: cu.warm ? '#ef4444' : '#2563eb',
            weight: cu.warm ? 3.8 : 3.2,
            opacity: opCur,
            className: cu.warm ? 'geo-flow-warm' : 'geo-flow-cold',
          }).bindTooltip(`<b>${cu.warm ? '🔴 动态暖流' : '🔵 动态寒流'}：</b>${cu.name}`).addTo(groups.currents);
        });
        L.marker([30.0, 122.8], {
          icon: L.divIcon({ className: '', html: `<span class="map-feature-label" style="color:#0f766e;border-color:#2dd4bf;opacity:${opCur}">🐟 舟山渔场(寒暖流交汇)</span>` }),
        }).bindTooltip('<b>舟山渔场</b>：台湾暖流 × 沿岸寒流交汇 + 长江入海口营养盐 + 浅海大陆架').addTo(groups.currents);

        // A6: Animated Crustal / Plate Tectonic Motion around China!
        groups.tectonics.clearLayers();
        const opTec = layerState.tectonics.opacity;
        L.polyline([[35.5, 74], [30.5, 79], [28.0, 87], [29.2, 95], [24.0, 97.5]], {
          color: '#dc2626', weight: 4.0, opacity: opTec, className: 'geo-flow-plate-sub',
        }).bindTooltip('<b>🌋 印度洋板块 × 亚欧板块消亡挤压边界</b><br/>印度洋板块以 ~5cm/年 持续向北俯冲挤压，造就青藏高原隆升与喜马拉雅地震带！').addTo(groups.tectonics);
        L.polyline([[34.5, 136], [29.0, 130.5], [24.2, 122.4], [19.5, 121.5]], {
          color: '#9333ea', weight: 3.8, opacity: opTec, className: 'geo-flow-plate-sub',
        }).bindTooltip('<b>🌋 太平洋/菲律宾海板块俯冲带</b><br/>造就台湾山脉隆起、琉球海沟与环太平洋西岸强地震火山带').addTo(groups.tectonics);
        [
          { pts: [[18, 79], [23, 81], [27.5, 83]], tip: '印度洋板块北推矢量 (~5cm/yr) → 挤压青藏隆升' },
          { pts: [[19, 89], [24, 90], [28, 91.5]], tip: '印度洋板块东北挤压 → 雅鲁藏布江大拐弯/横断山褶皱' },
          { pts: [[24.5, 131], [24.2, 126.5], [24.0, 122.8]], tip: '菲律宾海/太平洋板块向西俯冲 → 台湾地震频发' },
          { pts: [[31.5, 136], [31.0, 131.5], [30.5, 127.5]], tip: '太平洋板块向欧亚大陆东缘俯冲' },
        ].forEach((v) => {
          L.polyline(v.pts, { color: '#f97316', weight: 3.5, opacity: opTec, className: 'geo-flow-plate-div' })
            .bindTooltip(`<b>⚡ 地壳运动矢量：</b>${v.tip}`).addTo(groups.tectonics);
        });
        [
          [28.0, 86.9, '⛰️ 喜马拉雅隆升核心(珠峰持续抬升)'],
          [31.0, 103.4, '⚠️ 龙门山断裂带（一二级阶梯强挤压地震带）'],
          [23.9, 121.6, '⚠️ 台湾花莲板块碰撞强震带'],
          [34.3, 108.9, '⚠️ 渭河地堑/汾渭断裂带（华山断块山）'],
          [43.5, 85.0, '⚠️ 天山陆内再生造山挤压带'],
        ].forEach(([lat, lon, tip]) => {
          L.marker([lat, lon], {
            icon: L.divIcon({ className: '', html: '<div class="geo-quake-ring"></div>', iconSize: [18, 18], iconAnchor: [9, 9] }),
          }).bindTooltip(`<b>🌋 地壳活动带：</b>${tip}`).addTo(groups.tectonics);
        });

        // B1: Hu Line + 2020 Interprovincial Migration OD Flows
        groups.hu.clearLayers();
        const opH = layerState.hu.opacity;
        L.polyline([[50.25, 127.53], [25.02, 98.49]], { color: '#111827', weight: 3.8, dashArray: '12 6', opacity: opH })
          .bindTooltip('<b>胡焕庸线（黑河 127.5°E,50.2°N — 腾冲 98.5°E,25.0°N）</b><br/>东南43%国土集聚94%人口，西北57%国土仅占6%人口').addTo(groups.hu);

        const flows = [
          { from: [30.6, 104.1], to: [23.1, 113.3], w: 4.5, txt: '川渝 → 珠三角（全国最大跨省迁入流向之一）' },
          { from: [28.2, 113.0], to: [23.1, 113.3], w: 4.0, txt: '湘赣桂 → 广东珠三角' },
          { from: [34.7, 113.6], to: [31.2, 121.5], w: 4.0, txt: '豫皖 → 长三角（沪苏浙）' },
          { from: [34.7, 113.6], to: [39.9, 116.4], w: 3.2, txt: '华北/东北 → 京津冀' },
        ];
        flows.forEach((f) => {
          const midLat = (f.from[0] + f.to[0]) / 2 + 2.2;
          const midLon = (f.from[1] + f.to[1]) / 2;
          L.polyline([f.from, [midLat, midLon], f.to], { color: '#e11d48', weight: f.w, opacity: opH * 0.85 })
            .bindTooltip(`<b>2020 人口迁移 OD：</b>${f.txt}`).addTo(groups.hu);
          L.circleMarker(f.to, { radius: 6, color: '#be123c', fillColor: '#fb7185', fillOpacity: 0.9 }).addTo(groups.hu);
        });

        // B2: Industrial Bases, Shunde Cluster, Shougang, Shanggao, Chongqing Hub
        groups.industry.clearLayers();
        const opI = layerState.industry.opacity;
        const indPoints = [
          [22.84, 113.29, '🏭 顺德家具五镇协作(占全国20%)', '龙江造 / 乐从销 / 伦教机械 / 勒流五金 / 容桂涂料'],
          [28.23, 114.92, '👟 江西上高制鞋承接地', '承接珠三角劳动密集型转移：邻近+熟练返乡技工综合最优'],
          [39.02, 118.48, '⚓ 河北曹妃甸(首钢搬迁)', '由北京石景山迁至渤海深水港：降矿石海运费+首都环保腾退'],
          [29.56, 106.55, '🚗 成渝/重庆上游枢纽', '长江经济带“三极”之一；汽车/电子制造与山地组团城市'],
          [31.23, 121.47, '🏙️ 沪宁杭/长三角工业基地', '综合实力最强；陆家嘴现代服务业极核'],
          [41.80, 123.43, '⚙️ 辽中南重工业基地', '煤铁矿产与交通依托的传统重工业基地'],
        ];
        indPoints.forEach(([lat, lon, title, desc]) => {
          L.circleMarker([lat, lon], { radius: 8, color: '#7c3aed', fillColor: '#a78bfa', fillOpacity: opI * 0.85, weight: 2 })
            .bindTooltip(`<b>${title}</b><br/>${desc}`).addTo(groups.industry);
          L.marker([lat + 0.5, lon], {
            icon: L.divIcon({ className: '', html: `<span class="map-feature-label" style="color:#6d28d9;opacity:${opI}">${title}</span>` }),
          }).addTo(groups.industry);
        });
        // Transfer arrow PRD -> Shanggao
        L.polyline([[23.1, 113.3], [25.8, 114.3], [28.23, 114.92]], { color: '#7c3aed', weight: 2.5, dashArray: '5 5', opacity: opI })
          .bindTooltip('珠三角劳动密集型产业向江西上高梯度转移').addTo(groups.industry);

        // C1: National Resource, Energy & Ecological Security Corridors
        groups.security.clearLayers();
        const opSec = layerState.security.opacity;
        // West-to-East Gas Pipeline
        L.polyline([[41.7, 84.2], [40.2, 94.7], [36.1, 103.8], [34.5, 113.6], [31.2, 121.5]], { color: '#ea580c', weight: 3.5, opacity: opSec })
          .bindTooltip('<b>西气东输一线</b>：塔里木轮南 → 上海（缓解东部能源缺口与改善大气质量）').addTo(groups.security);
        // South-to-North Water Middle Route
        L.polyline([[32.7, 111.5], [34.8, 113.6], [38.0, 114.5], [39.9, 116.4]], { color: '#0284c7', weight: 3.4, dashArray: '8 4', opacity: opSec })
          .bindTooltip('<b>南水北调中线</b>：丹江口水库自流北上 → 京津冀，缓解华北春旱与地下水漏斗').addTo(groups.security);
        // North China Groundwater Funnel Polygon
        L.circle([37.8, 115.6], { radius: 220000, color: '#dc2626', fillColor: '#ef4444', fillOpacity: opSec * 0.25, weight: 2, dashArray: '5 4' })
          .bindTooltip('<b>华北平原地下水漏斗警戒区</b><br/>高产耕地与水资源极度错位（选必3）').addTo(groups.security);
        // Sansha Yongxing Island & Marine Space Anchors
        const marineAnchors = [
          [16.83, 112.33, '🏝️ 三沙永兴岛 (112.33°E,16.83°N)', '吹沙造陆机场 + 保护淡水透镜体 + 海水淡化 + 光伏微电网 + 抗17级台风'],
          [33.35, 120.45, '🌾 江苏盐城海水稻滩涂', '沿海滩涂盐碱地生态开发与粮食安全'],
          [39.00, 117.70, '🧂 天津长芦盐场', '华北晴天多蒸发旺，我国最大海盐产区'],
        ];
        marineAnchors.forEach(([lat, lon, t, d]) => {
          L.circleMarker([lat, lon], { radius: 8, color: '#0f766e', fillColor: '#14b8a6', fillOpacity: opSec, weight: 2 })
            .bindTooltip(`<b>${t}</b><br/>${d}`).addTo(groups.security);
        });

        // D: World Classic Ocean Currents & Non-Zonal Comparisons
        groups.worldFlow.clearLayers();
        const opW = layerState.worldFlow.opacity;
        // North Atlantic Drift (Warm)
        L.polyline([[35, -70], [45, -40], [56, -10], [66, 10]], { color: '#ef4444', weight: 4, opacity: opW })
          .bindTooltip('<b>北大西洋暖流（增温增湿）</b> + 东西向阿尔卑斯平原 → 西欧温带海洋性气候深延中欧').addTo(groups.worldFlow);
        // Peru Current (Cold)
        L.polyline([[-40, -76], [-25, -73], [-10, -80], [-2, -88]], { color: '#2563eb', weight: 4, dashArray: '8 5', opacity: opW })
          .bindTooltip('<b>秘鲁寒流（上升补偿流）</b>：正常年渔场繁盛+沿岸荒漠；厄尔尼诺年暖水东移引发暴雨与鱼群死亡').addTo(groups.worldFlow);
        // Sahara vs South China
        L.circle([23.5, 12], { radius: 950000, color: '#d97706', fillColor: '#fbbf24', fillOpacity: opW * 0.25 })
          .bindTooltip('<b>撒哈拉热带沙漠 (20°N–30°N)</b>：副热带高压下沉 + 东北信风干燥控制').addTo(groups.worldFlow);
        L.circle([24.0, 113.5], { radius: 650000, color: '#059669', fillColor: '#34d399', fillOpacity: opW * 0.25 })
          .bindTooltip('<b>华南北回归线绿洲 (20°N–30°N)</b>：海陆热力性质差异切断副高，盛行湿润夏季风').addTo(groups.worldFlow);

        // B3: Beidou China Railways ("五纵三横" + 青藏铁路)
        groups.railways.clearLayers();
        const opRw = layerState.railways.opacity;
        if (BD && BD.CHINA_RAILWAYS) {
          BD.CHINA_RAILWAYS.forEach((rw) => {
            L.polyline(rw.pts, { color: '#1e293b', weight: 2.4, dashArray: '8 4', opacity: opRw })
              .bindTooltip(`<b>🚆 ${rw.name}</b><br/>${rw.note}`).addTo(groups.railways);
          });
        }

        // B4: Beidou China Minerals & Oil/Gas Standard Symbols (⬛煤 🔺铁 🛢️油 💎稀土/有色)
        groups.minerals.clearLayers();
        const opMn = layerState.minerals.opacity;
        if (BD && BD.CHINA_MINERALS) {
          BD.CHINA_MINERALS.forEach((mn) => {
            const shortMn = mn.name.replace(/^(黑龙江|内蒙古|山西|陕蒙|贵州|辽宁|河北|四川|江西|甘肃|山东|新疆)/, '');
            L.marker([mn.lat, mn.lon], {
              icon: L.divIcon({ className: '', html: `<span class="map-feature-label" style="opacity:${opMn};font-size:10.5px;border-color:#475569">${mn.icon} ${shortMn}</span>` }),
            }).bindTooltip(`<b>${mn.icon} ${mn.name} (${mn.type})</b><br/>${mn.note}`).addTo(groups.minerals);
          });
        }

        // B5: Beidou China Agriculture & Four Pastoral Regions
        groups.agri.clearLayers();
        const opAg = layerState.agri.opacity;
        if (BD && BD.CHINA_AGRI) {
          BD.CHINA_AGRI.forEach((ag) => {
            L.marker([ag.lat, ag.lon], {
              icon: L.divIcon({ className: '', html: `<span class="map-feature-label" style="opacity:${opAg};color:#15803d;border-color:#86efac;font-size:10.5px">${ag.icon} ${ag.title}</span>` }),
            }).bindTooltip(`<b>${ag.icon} ${ag.title}</b><br/>${ag.note}`).addTo(groups.agri);
          });
        }

        // Direct Beidou Administrative Labels Layer (34 Provinces+Capitals OR Guangdong 21 Cities OR Chongqing 38 Districts!)
        groups.labels.clearLayers();
        const opLb = layerState.labels.opacity;
        if (currentView === 'china' && BD && BD.CHINA_CAPITALS) {
          BD.CHINA_CAPITALS.forEach((c) => {
            const shortProv = c.prov.replace(/省|市|自治区|回族|壮族|维吾尔|特别行政区/g, '');
            const capHtml = shortProv === c.cap ? '' : `<span class="bd-cap-sub">·${c.cap}</span>`;
            L.circleMarker([c.lat, c.lon], {
              radius: c.star ? 4.5 : 2.8, color: '#dc2626', fillColor: c.star ? '#dc2626' : '#ffffff', fillOpacity: 1, weight: 1.5,
            }).bindTooltip(`<b>${c.prov}（简称：${c.abbr}）</b><br/>行政中心：${c.cap} (${c.lon.toFixed(1)}°E, ${c.lat.toFixed(1)}°N)`).addTo(groups.labels);
            L.marker([c.lat + 0.32, c.lon + 0.22], {
              interactive: false,
              icon: L.divIcon({
                className: '',
                html: `<span class="bd-prov-lbl" style="opacity:${opLb}">${c.star ? '<span class="bd-cap-star">★</span>' : ''}${shortProv}${capHtml}</span>`,
              }),
            }).addTo(groups.labels);
          });
        } else if (currentView === 'guangdong') {
          loadGeo('./data/guangdong_cities.json').then((gd) => {
            (gd.features || []).forEach((f) => {
              const nm = f.properties && f.properties.name;
              const ctr = f.properties && (f.properties.centroid || f.properties.center);
              if (nm && ctr) {
                L.marker([ctr[1], ctr[0]], {
                  interactive: false,
                  icon: L.divIcon({ className: '', html: `<span class="bd-prov-lbl" style="opacity:${opLb}">${nm.replace('市', '')}</span>` }),
                }).addTo(groups.labels);
              }
            });
          }).catch(() => {});
        } else if (currentView === 'chongqing') {
          loadGeo('./data/chongqing_districts.json').then((cq) => {
            (cq.features || []).forEach((f) => {
              const nm = f.properties && f.properties.name;
              const ctr = f.properties && (f.properties.centroid || f.properties.center);
              if (nm && ctr) {
                L.marker([ctr[1], ctr[0]], {
                  interactive: false,
                  icon: L.divIcon({ className: '', html: `<span class="bd-prov-lbl" style="font-size:9.5px;opacity:${opLb}">${nm.replace(/区|县|土家族苗族自治县/g, '')}</span>` }),
                }).addTo(groups.labels);
              }
            });
          }).catch(() => {});
        }

        syncLayerVisibility();
      }

      function syncLayerVisibility() {
        const mapKeys = ['provinces', 'labels', 'steps', 'rivers', 'rain', 'climate', 'currents', 'tectonics', 'hu', 'industry', 'railways', 'minerals', 'agri', 'security', 'worldFlow'];
        mapKeys.forEach((k) => {
          if (layerState[k].on) {
            if (!map.hasLayer(groups[k])) groups[k].addTo(map);
          } else {
            if (map.hasLayer(groups[k])) map.removeLayer(groups[k]);
          }
        });
        if (layerState.graticule.on) {
          if (!map.hasLayer(groups.graticule)) groups.graticule.addTo(map);
        } else {
          if (map.hasLayer(groups.graticule)) map.removeLayer(groups.graticule);
        }
      }

      function renderHotspots(list) {
        groups.hotspots.clearLayers();
        (list || []).forEach((h) => {
          L.marker([h.lat, h.lon], {
            icon: L.divIcon({ className: '', html: '<div class="geo-pulse-marker"></div>', iconSize: [24, 24], iconAnchor: [12, 12] }),
          })
            .bindPopup(`<div style="font-size:12.5px;line-height:1.55"><strong style="color:#e11d48">⚡ ${h.title}</strong><br/>${h.note}</div>`)
            .bindTooltip(`<b>⚡ 交集热点：</b>${h.title}`)
            .addTo(groups.hotspots);
        });
      }

      function switchView(viewKey) {
        currentView = viewKey;
        stageEl.querySelectorAll('#gis-view-bar .btn-chip').forEach((b) => {
          b.classList.toggle('active', b.dataset.view === viewKey);
        });
        if (viewKey === 'china') {
          map.flyTo([35.2, 104.5], 4, { duration: 0.7 });
          layerState.graticule.step = 5;
        } else if (viewKey === 'world') {
          map.flyTo([22, 35], 2, { duration: 0.7 });
          layerState.graticule.step = 20;
          layerState.worldFlow.on = true;
        } else if (viewKey === 'guangdong') {
          map.flyTo([23.2, 113.4], 7, { duration: 0.7 });
          layerState.graticule.step = 2;
        } else if (viewKey === 'chongqing') {
          map.flyTo([29.9, 107.6], 7, { duration: 0.7 });
          layerState.graticule.step = 2;
        }
        renderBoundaries();
        buildOverlayLayers();
        rebuildGraticule();
        renderInspector();
      }

      function switchBasemap(key) {
        if (basemaps[activeBaseKey] && map.hasLayer(basemaps[activeBaseKey])) {
          map.removeLayer(basemaps[activeBaseKey]);
        }
        activeBaseKey = key;
        stageEl.querySelectorAll('#gis-base-bar .btn-chip').forEach((b) => {
          b.classList.toggle('active', b.dataset.base === key);
        });
        if (basemaps[key]) {
          basemaps[key].setOpacity(baseOpacity);
          basemaps[key].addTo(map);
          basemaps[key].bringToBack();
        }
        renderBoundaries();
      }

      function applyPreset(preset) {
        currentPreset = preset;
        ['provinces', 'steps', 'rivers', 'rain', 'climate', 'currents', 'tectonics', 'hu', 'industry', 'railways', 'minerals', 'agri', 'security', 'worldFlow'].forEach((k) => {
          layerState[k].on = preset.layers.includes(k);
        });
        layerState.labels.on = true;
        if (preset.view !== currentView) {
          switchView(preset.view);
        }
        buildOverlayLayers();
        renderBoundaries();
        renderHotspots(preset.hotspots);
        renderInspector();
        window.GeoLab.toast(`已加载叠加配方：${preset.label}`);
      }

      // Wire top floating view & basemap buttons
      stageEl.querySelectorAll('#gis-view-bar .btn-chip[data-view]').forEach((btn) => {
        btn.onclick = () => switchView(btn.dataset.view);
      });
      const gotoWorldBtn = stageEl.querySelector('#gis-goto-world');
      if (gotoWorldBtn) {
        gotoWorldBtn.onclick = () => window.GeoLab.activateModule('world-geography');
      }
      stageEl.querySelectorAll('#gis-base-bar .btn-chip[data-base]').forEach((btn) => {
        btn.onclick = () => switchBasemap(btn.dataset.base);
      });
      let animPlaying = true;
      const animBtn = stageEl.querySelector('#gis-anim-toggle');
      if (animBtn) {
        animBtn.onclick = () => {
          animPlaying = !animPlaying;
          mapEl.classList.toggle('geo-flow-paused', !animPlaying);
          animBtn.classList.toggle('active', animPlaying);
          animBtn.textContent = animPlaying ? '🌊 动态流场:开' : '⏸ 流场已暂停';
        };
      }

      // Live Mouse Lon/Lat Crosshair HUD
      function updateHud(lat = 35.2, lon = 104.5) {
        const latStr = `${Math.abs(lat).toFixed(2)}°${lat >= 0 ? 'N' : 'S'}`;
        const lonStr = `${Math.abs(lon).toFixed(2)}°${lon >= 0 ? 'E' : 'W'}`;
        hudEl.innerHTML = `
          <div class="hud-card">
            <div class="hud-metrics">
              <div><div class="hud-metric-label">鼠标实时经纬度</div><div class="hud-metric-value">${lonStr}, ${latStr}</div></div>
              <div><div class="hud-metric-label">当前缩放层级</div><div class="hud-metric-value">Z${map.getZoom()}</div></div>
              <div><div class="hud-metric-label">经纬网格间距</div><div class="hud-metric-value">${layerState.graticule.on ? layerState.graticule.step + '°' : '已隐藏'}</div></div>
            </div>
          </div>`;
      }

      map.on('mousemove', (e) => updateHud(e.latlng.lat, e.latlng.lng));
      map.on('moveend zoomend', () => {
        rebuildGraticule();
        const c = map.getCenter();
        updateHud(c.lat, c.lng);
      });

      // ResizeObserver to prevent grey tile glitches
      const ro = new ResizeObserver(() => map.invalidateSize());
      ro.observe(mapEl);

      // Right Inspector Panel (Smart Beidou China Layer Stack!)
      const LAYER_META = [
        { key: 'labels', name: '🏷️ 北斗注记：34省名·简称·省会 / 地市名', color: '#dc2626' },
        { key: 'provinces', name: '真实34省/地市/区县边界 + 人口热力', color: '#f97316' },
        { key: 'steps', name: '⛰️ 17大核心山脉走势 + 三级阶梯 + 高原盆地', color: '#7c2d12' },
        { key: 'rivers', name: '🌊 18条精细干支流 + 7大湖泊 + 京杭大运河', color: '#0284c7' },
        { key: 'rain', name: '1600 / 800 / 400 / 200mm 等降水量线', color: '#0d9488' },
        { key: 'climate', name: '💨 中国五大气候带 + 动态冬夏季风流', color: '#16a34a' },
        { key: 'currents', name: '🌊 动态近海洋流（黑潮暖流/沿岸流/舟山渔场）', color: '#ef4444' },
        { key: 'tectonics', name: '🌋 动态地壳运动（印度洋北推/太平洋俯冲/地震带）', color: '#dc2626' },
        { key: 'hu', name: '黑河—腾冲胡焕庸线 + 2020人口迁移OD', color: '#e11d48' },
        { key: 'railways', name: '🚆 中国铁路“五纵三横” + 青藏铁路骨架', color: '#1e293b' },
        { key: 'minerals', name: '⛏️ 北斗矿产图例(⬛煤 🔺铁 🛢️油 💎稀土)', color: '#475569' },
        { key: 'agri', name: '🌾 中国主要商品粮棉区与四大牧区', color: '#15803d' },
        { key: 'industry', name: '四大工业基地 · 顺德五镇 · 上高 · 曹妃甸', color: '#7c3aed' },
        { key: 'security', name: '西气东输 · 南水北调 · 华北漏斗 · 永兴岛', color: '#ea580c' },
      ];

      const chinaSearchIndex = (window.BEIDOU_DATA && window.BEIDOU_DATA.buildChinaSearchIndex) ? window.BEIDOU_DATA.buildChinaSearchIndex() : [];
      let searchQuery = '';

      function renderInspector() {
        const p = currentPreset;
        const hits = searchQuery.trim()
          ? chinaSearchIndex.filter((x) => x.label.includes(searchQuery.trim()) || x.info.includes(searchQuery.trim())).slice(0, 6)
          : [];
        inspectorEl.innerHTML = `
          <div class="panel-card">
            <div class="panel-title">
              <span>🔍 智能北斗地理搜索 & 默写切换</span>
              <button class="btn btn-sm ${quizMode ? 'btn-primary' : ''}" id="btn-quiz-mode">${quizMode ? '✍️ 默写模式(隐字中)' : '📖 北斗全注记'}</button>
            </div>
            <input id="bd-china-search" class="studio-input" value="${searchQuery}" placeholder="搜任意省/山脉/河流/铁路/矿产，如：秦岭、塔里木、白云鄂博、京九..." />
            ${hits.length ? `<div class="search-results-box" id="bd-china-hits">${hits.map((h, i) => `<button class="search-hit" data-hi="${i}"><strong>${h.label}</strong><div style="font-size:10.5px;color:var(--text-muted)">${h.info.slice(0, 38)}</div></button>`).join('')}</div>` : ''}
          </div>

          <div class="panel-card">
            <div class="panel-title"><span>⚡ 高考黄金叠图配方（点击一键联动）</span></div>
            <div class="chip-grid" id="gis-presets">
              ${CAUSAL_PRESETS.map((pr) => `<button class="btn-chip ${pr.id === p.id ? 'active' : ''}" data-pid="${pr.id}">${pr.label}</button>`).join('')}
            </div>
          </div>

          <div class="panel-card">
            <div class="panel-title">
              <span>🌐 经纬网与底图精细控制</span>
              <label style="font-size:11.5px;display:flex;align-items:center;gap:4px;cursor:pointer">
                <input type="checkbox" id="chk-grat" ${layerState.graticule.on ? 'checked' : ''}/> 开启经纬网
              </label>
            </div>
            <div class="control-row">
              <div class="control-label"><span>经纬网密度</span><span class="control-val">${layerState.graticule.step}°</span></div>
              <div class="seg-control" id="grat-step-seg">
                ${[10, 5, 2].map((s) => `<button class="seg-btn ${layerState.graticule.step === s ? 'active' : ''}" data-step="${s}">${s}° 网格</button>`).join('')}
              </div>
            </div>
            <div class="control-row">
              <div class="control-label"><span>底图不透明度</span><span class="control-val" id="base-op-val">${Math.round(baseOpacity * 100)}%</span></div>
              <input type="range" id="rng-base-op" min="15" max="100" value="${Math.round(baseOpacity * 100)}" />
            </div>
          </div>

          <div class="panel-card">
            <div class="panel-title">
              <span>🗂️ 多图层自由叠加栈</span>
              <div style="display:flex;gap:4px">
                <button class="btn btn-sm" id="btn-season-toggle">${layerState.climate.season === 'july' ? '☀️ 7月夏季风' : '❄️ 1月冬季风'}</button>
              </div>
            </div>
            <div id="gis-layer-list">
              ${LAYER_META.map((lm) => {
                const st = layerState[lm.key];
                return `
                  <div class="layer-row ${st.on ? 'active' : ''}">
                    <div class="layer-top">
                      <label class="layer-check">
                        <input type="checkbox" data-lkey="${lm.key}" ${st.on ? 'checked' : ''}/>
                        <span class="layer-swatch" style="background:${lm.color}"></span>
                        <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${lm.name}</span>
                      </label>
                      <button class="btn btn-sm" data-solo="${lm.key}">SOLO</button>
                    </div>
                    <div class="layer-opacity-bar">
                      <span>透明</span>
                      <input type="range" data-opkey="${lm.key}" min="10" max="100" value="${Math.round(st.opacity * 100)}"/>
                      <span style="min-width:30px;text-align:right">${Math.round(st.opacity * 100)}%</span>
                    </div>
                  </div>`;
              }).join('')}
            </div>
          </div>

          <div class="panel-card">
            <div class="panel-title"><span>🧠 叠图因果侦探 · 高考四步采分链</span></div>
            <div class="causal-chain">
              <div class="causal-step"><span class="causal-tag tag-el">主导要素</span>${p.chain.el}</div>
              <div class="causal-step"><span class="causal-tag tag-pr">时空过程</span>${p.chain.pr}</div>
              <div class="causal-step"><span class="causal-tag tag-rs">空间结果</span>${p.chain.rs}</div>
              <div class="causal-step"><span class="causal-tag tag-hm">人地协调</span>${p.chain.hm}</div>
            </div>
            <div class="trap-box" style="margin-top:8px">${p.trap}</div>
          </div>

          <div class="panel-card">
            <div class="panel-title"><span>📂 热插拔叠加本地 GeoJSON 边界/图层</span></div>
            <p style="font-size:11.5px;color:var(--text-secondary);line-height:1.45;margin-bottom:8px">
              直接导入你后续收集的任意省市/专题 <code>.geojson / .json</code> 文件，实时按真实经纬度叠加到当前底图：
            </p>
            <input type="file" id="gis-upload-geo" accept=".json,.geojson" style="font-size:11.5px;width:100%" />
          </div>
        `;

        inspectorEl.querySelector('#btn-quiz-mode').onclick = () => {
          quizMode = !quizMode;
          mapEl.classList.toggle('beidou-quiz-mode', quizMode);
          renderInspector();
          window.GeoLab.toast(quizMode ? '已切入✍️默写隐字模式（悬停/点击仍可查答案）' : '已恢复📖北斗完整注记模式');
        };

        const searchEl = inspectorEl.querySelector('#bd-china-search');
        searchEl.oninput = (e) => {
          searchQuery = e.target.value;
          const pos = e.target.selectionStart;
          renderInspector();
          const nextIn = inspectorEl.querySelector('#bd-china-search');
          if (nextIn) { nextIn.focus(); nextIn.setSelectionRange(pos, pos); }
        };

        inspectorEl.querySelectorAll('#bd-china-hits .search-hit').forEach((btn) => {
          btn.onclick = () => {
            const h = hits[Number(btn.dataset.hi)];
            if (!h) return;
            if (currentView !== 'china') switchView('china');
            if (h.layer && layerState[h.layer]) { layerState[h.layer].on = true; syncLayerVisibility(); }
            map.flyTo([h.lat, h.lon], h.zoom || 6, { duration: 0.7 });
            renderHotspots([{ lat: h.lat, lon: h.lon, title: h.label, note: h.info }]);
            L.popup().setLatLng([h.lat, h.lon]).setContent(`<div style="font-size:12.5px;line-height:1.5"><b>${h.label}</b><br/>${h.info}</div>`).openOn(map);
            renderInspector();
          };
        });

        inspectorEl.querySelectorAll('#gis-presets .btn-chip').forEach((b) => {
          b.onclick = () => {
            const pr = CAUSAL_PRESETS.find((x) => x.id === b.dataset.pid);
            if (pr) applyPreset(pr);
          };
        });

        inspectorEl.querySelector('#chk-grat').onchange = (e) => {
          layerState.graticule.on = e.target.checked;
          rebuildGraticule();
          updateHud(map.getCenter().lat, map.getCenter().lng);
        };

        inspectorEl.querySelectorAll('#grat-step-seg .seg-btn').forEach((b) => {
          b.onclick = () => {
            layerState.graticule.step = Number(b.dataset.step);
            rebuildGraticule();
            renderInspector();
          };
        });

        inspectorEl.querySelector('#rng-base-op').oninput = (e) => {
          baseOpacity = Number(e.target.value) / 100;
          inspectorEl.querySelector('#base-op-val').textContent = `${e.target.value}%`;
          if (basemaps[activeBaseKey]) basemaps[activeBaseKey].setOpacity(baseOpacity);
        };

        inspectorEl.querySelector('#btn-season-toggle').onclick = () => {
          layerState.climate.season = layerState.climate.season === 'july' ? 'jan' : 'july';
          layerState.climate.on = true;
          buildOverlayLayers();
          renderInspector();
        };

        inspectorEl.querySelectorAll('input[data-lkey]').forEach((cb) => {
          cb.onchange = (e) => {
            const k = cb.dataset.lkey;
            layerState[k].on = e.target.checked;
            if (k === 'provinces') renderBoundaries();
            else syncLayerVisibility();
            renderInspector();
          };
        });

        inspectorEl.querySelectorAll('input[data-opkey]').forEach((rng) => {
          rng.oninput = (e) => {
            const k = rng.dataset.opkey;
            layerState[k].opacity = Number(e.target.value) / 100;
            if (k === 'provinces') renderBoundaries();
            else buildOverlayLayers();
            rng.nextElementSibling.textContent = `${e.target.value}%`;
          };
        });

        inspectorEl.querySelectorAll('button[data-solo]').forEach((btn) => {
          btn.onclick = () => {
            const target = btn.dataset.solo;
            LAYER_META.forEach((m) => { layerState[m.key].on = (m.key === target); });
            renderBoundaries();
            syncLayerVisibility();
            renderInspector();
            window.GeoLab.toast(`独奏高亮图层：${LAYER_META.find((x) => x.key === target).name}`);
          };
        });

        inspectorEl.querySelector('#gis-upload-geo').onchange = (e) => {
          const file = e.target.files[0];
          if (!file) return;
          const reader = new FileReader();
          reader.onload = () => {
            try {
              const gj = JSON.parse(reader.result);
              const lyr = L.geoJSON(gj, {
                style: { color: '#ec4899', weight: 2.2, fillColor: '#f472b6', fillOpacity: 0.35 },
                onEachFeature(feat, layer) {
                  const nm = (feat.properties && (feat.properties.name || feat.properties.NAME)) || file.name;
                  layer.bindTooltip(`<b>自定义叠层：</b>${nm}`, { sticky: true });
                },
              }).addTo(groups.custom);
              if (lyr.getBounds && lyr.getBounds().isValid()) map.fitBounds(lyr.getBounds());
              window.GeoLab.toast(`已成功叠加自定义 GeoJSON：${file.name}`);
            } catch (err) {
              window.GeoLab.toast('GeoJSON 解析失败：' + err.message);
            }
          };
          reader.readAsText(file);
        };
      }

      // Initialize map content
      renderBoundaries();
      buildOverlayLayers();
      rebuildGraticule();
      renderHotspots(currentPreset.hotspots);
      updateHud(35.2, 104.5);
      renderInspector();

      // Bind Live Classroom Customizer for China GIS!
      window.GeoLab.bindLiveCustomizer({
        moduleId: 'gis-overlay',
        moduleName: '中国北斗 GIS 叠图',
        placeholder: '如：开启动态洋流 / 开启地壳运动 / 默写 / 标出 22.5,114.1 深圳湾',
        quickChips: [
          { label: '🌊 动态近海洋流', cmd: '开启动态洋流' },
          { label: '💨 动态夏季风', cmd: '开启动态7月夏季风' },
          { label: '🌋 地壳板块运动', cmd: '开启地壳板块运动' },
          { label: '🚆 铁路+矿产', cmd: '开启铁路和矿产' },
          { label: '✍️ 隐字默写', cmd: '切换默写模式' },
        ],
        getStateSummary: () => `视角:${currentView}, 底图:${activeBaseKey}, 缩放:Z${map.getZoom()}, 已开图层:${Object.keys(layerState).filter((k) => layerState[k].on).join(',')}`,
        onReset: () => {
          ['rain', 'climate', 'currents', 'tectonics', 'hu', 'industry', 'railways', 'minerals', 'agri', 'security'].forEach((k) => { layerState[k].on = false; });
          ['provinces', 'labels', 'steps', 'rivers'].forEach((k) => { layerState[k].on = true; });
          quizMode = false;
          mapEl.classList.remove('beidou-quiz-mode', 'geo-flow-paused', 'geo-flow-fast');
          groups.custom.clearLayers();
          switchView('china');
          switchBasemap('physical');
        },
        onCommand: (text) => {
          // 1. Add custom pin: "标出 22.5,114.1 深圳湾" or "添加 31.2 121.5 浦东"
          const pinM = text.match(/(?:标出|标注|添加|定位)\s*(-?\d+(?:\.\d+)?)\s*[,，\s]\s*(-?\d+(?:\.\d+)?)\s*(.*)$/);
          if (pinM) {
            const lat = parseFloat(pinM[1]);
            const lon = parseFloat(pinM[2]);
            const name = (pinM[3] || '自定义坐标点').trim();
            L.circleMarker([lat, lon], { radius: 7, color: '#e11d48', fillColor: '#fde047', fillOpacity: 0.95, weight: 2.5 })
              .bindPopup(`<b>📍 ${name}</b><br/>坐标：${lon.toFixed(2)}°E, ${lat.toFixed(2)}°N`).addTo(groups.custom).openPopup();
            L.marker([lat + 0.35, lon], {
              icon: L.divIcon({ className: '', html: `<span class="map-feature-label" style="color:#be123c;border-color:#f43f5e">📍 ${name}</span>` }),
            }).addTo(groups.custom);
            map.flyTo([lat, lon], Math.max(map.getZoom(), 6), { duration: 0.65 });
            return { handled: true, msg: `📍 已在地图实时标出「${name}」(${lon.toFixed(2)}°E, ${lat.toFixed(2)}°N)` };
          }
          if (/洋流|黑潮|舟山/.test(text)) {
            layerState.currents.on = !/关|隐/.test(text);
            buildOverlayLayers(); renderInspector();
            return { handled: true, msg: layerState.currents.on ? '🌊 已开启中国近海动态洋流与舟山渔场！' : '已关闭动态洋流层' };
          }
          if (/季风|风带|气候/.test(text)) {
            layerState.climate.on = !/关|隐/.test(text);
            if (/1月|冬/.test(text)) layerState.climate.season = 'jan';
            if (/7月|夏/.test(text)) layerState.climate.season = 'july';
            buildOverlayLayers(); renderInspector();
            return { handled: true, msg: `💨 已开启${layerState.climate.season === 'july' ? '7月动态夏季风' : '1月动态冬季风'}与气候带！` };
          }
          if (/地壳|板块|地震|火山|碰撞/.test(text)) {
            layerState.tectonics.on = !/关|隐/.test(text);
            buildOverlayLayers(); renderInspector();
            return { handled: true, msg: layerState.tectonics.on ? '🌋 已开启动态地壳板块挤压俯冲与地震脉冲带！' : '已关闭地壳运动层' };
          }
          if (/铁路|矿产|农业/.test(text)) {
            if (/铁路/.test(text)) layerState.railways.on = !/关/.test(text);
            if (/矿/.test(text)) layerState.minerals.on = !/关/.test(text);
            if (/农|牧/.test(text)) layerState.agri.on = !/关/.test(text);
            buildOverlayLayers(); renderInspector();
            return { handled: true, msg: '✅ 已切换对应北斗专题图层' };
          }
          if (/暂停|加速|加快|恢复动画/.test(text)) {
            if (/暂停/.test(text)) { animPlaying = false; mapEl.classList.add('geo-flow-paused'); }
            else { animPlaying = true; mapEl.classList.remove('geo-flow-paused'); }
            if (/加/.test(text)) mapEl.classList.toggle('geo-flow-fast');
            if (animBtn) animBtn.textContent = animPlaying ? '🌊 动态流场:开' : '⏸ 流场已暂停';
            return { handled: true, msg: animPlaying ? '▶️ 动态流场已运行' : '⏸ 动态流场已暂停' };
          }
          if (/默写|隐字|注记/.test(text)) {
            quizMode = /恢复|显示/.test(text) ? false : !quizMode;
            mapEl.classList.toggle('beidou-quiz-mode', quizMode);
            renderInspector();
            return { handled: true, msg: quizMode ? '✍️ 已进入隐字默写模式' : '📖 已恢复北斗完整注记' };
          }
          if (/卫星|白底|地形|政区/.test(text)) {
            const bk = /卫星/.test(text) ? 'satellite' : /白底/.test(text) ? 'blank' : /政区/.test(text) ? 'voyager' : 'physical';
            switchBasemap(bk);
            return { handled: true, msg: `🗺️ 已切换为${bk}底图` };
          }
          if (/广东/.test(text)) { switchView('guangdong'); return { handled: true, msg: '📍 已飞跃至广东 21 地市' }; }
          if (/重庆/.test(text)) { switchView('chongqing'); return { handled: true, msg: '🏙️ 已飞跃至重庆 38 区县' }; }
          if (/2度|5度|10度/.test(text)) {
            layerState.graticule.on = true;
            layerState.graticule.step = /2度/.test(text) ? 2 : /10度/.test(text) ? 10 : 5;
            rebuildGraticule(); renderInspector();
            return { handled: true, msg: `🌐 经纬网间距已调整为 ${layerState.graticule.step}°` };
          }
          // Try smart search match in chinaSearchIndex
          const hit = chinaSearchIndex.find((x) => x.label.includes(text.replace(/^(搜索|定位|找|查)/, '').trim()));
          if (hit) {
            if (hit.layer && layerState[hit.layer]) { layerState[hit.layer].on = true; syncLayerVisibility(); }
            map.flyTo([hit.lat, hit.lon], hit.zoom || 6, { duration: 0.7 });
            L.popup().setLatLng([hit.lat, hit.lon]).setContent(`<b>${hit.label}</b><br/>${hit.info}`).openOn(map);
            return { handled: true, msg: `🔍 已定位至 ${hit.label}` };
          }
          return { handled: false };
        },
      });

      const cleanupUserNotes = window.GeoLab.bindGisPointNotes ? window.GeoLab.bindGisPointNotes(map, 'gis-overlay', '中国北斗 GIS 叠图') : () => {};

      return () => {
        cleanupUserNotes();
        ro.disconnect();
        map.remove();
      };
    },
  });
})();
