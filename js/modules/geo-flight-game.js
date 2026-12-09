/* Fun Educational Game Module: GeoFlight — Real-Map Geography Flight Chess (Ludo) + Official GeoJSON Silhouette Spy + Collectible Atlas */
(function () {
  const DEX_KEY_PREFIX = 'geolab_geoflight_dex_v1_';
  const geoCache = {};

  async function loadGeo(type) {
    if (geoCache[type]) return geoCache[type];
    if (type === 'china') {
      const res = await fetch('./data/china_provinces.json');
      geoCache.china = (await res.json()).features || [];
    } else {
      const res = await fetch('./data/world_110m.json');
      const topo = await res.json();
      geoCache.world = (topojson.feature(topo, topo.objects.countries).features) || [];
    }
    return geoCache[type];
  }

  /** Render an isolated, crisp, true-projection vector SVG silhouette of ANY Chinese province or World country! */
  function buildSilhouetteSVG(feature, fillColor = '#38bdf8', strokeColor = '#e0f2fe') {
    if (!feature || !feature.geometry) return '';
    const g = feature.geometry;
    const polys = g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : [];
    if (!polys.length) return '';

    // Filter out tiny faraway islands if a mainland polygon dominates (e.g. France overseas territories, USA Alaska/Hawaii outlier check)
    let targetPolys = polys;
    if (polys.length > 1) {
      const scored = polys.map((p) => {
        const ring = p[0] || [];
        let lo0 = 180, lo1 = -180, la0 = 90, la1 = -90;
        ring.forEach(([lo, la]) => { lo0 = Math.min(lo0, lo); lo1 = Math.max(lo1, lo); la0 = Math.min(la0, la); la1 = Math.max(la1, la); });
        return { p, area: (lo1 - lo0) * (la1 - la0), cx: (lo0 + lo1) / 2, cy: (la0 + la1) / 2 };
      }).sort((a, b) => b.area - a.area);
      const main = scored[0];
      targetPolys = scored.filter((s) => Math.hypot(s.cx - main.cx, s.cy - main.cy) < 28 && s.area > main.area * 0.008).map((s) => s.p);
      if (!targetPolys.length) targetPolys = [main.p];
    }

    let lo0 = 180, lo1 = -180, la0 = 90, la1 = -90;
    targetPolys.forEach((p) => p.forEach((r) => r.forEach(([lo, la]) => {
      lo0 = Math.min(lo0, lo); lo1 = Math.max(lo1, lo);
      la0 = Math.min(la0, la); la1 = Math.max(la1, la);
    })));
    const midLat = (la0 + la1) / 2;
    const cosLat = Math.max(0.32, Math.cos((midLat * Math.PI) / 180));
    const W = 220, H = 156, pad = 16;
    const dLon = Math.max(0.2, (lo1 - lo0) * cosLat);
    const dLat = Math.max(0.2, la1 - la0);
    const scale = Math.min((W - pad * 2) / dLon, (H - pad * 2) / dLat);
    const dw = dLon * scale, dh = dLat * scale;
    const ox = (W - dw) / 2, oy = (H - dh) / 2;

    const paths = [];
    targetPolys.forEach((p) => {
      const ds = [];
      p.forEach((ring) => {
        const step = ring.length > 260 ? 2 : 1;
        const cmds = [];
        for (let i = 0; i < ring.length; i += step) {
          const [lo, la] = ring[i];
          const x = ox + (lo - lo0) * cosLat * scale;
          const y = oy + (la1 - la) * scale;
          cmds.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`);
        }
        if (cmds.length >= 3) ds.push(cmds.join('') + 'Z');
      });
      if (ds.length) paths.push(`<path d="${ds.join(' ')}" fill="${fillColor}" stroke="${strokeColor}" stroke-width="1.8" stroke-linejoin="round"/>`);
    });
    return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;max-width:230px;height:auto;display:block;margin:0 auto;filter:drop-shadow(0 6px 14px rgba(56,189,248,0.35))">${paths.join('')}</svg>`;
  }

  // Subtle WebAudio synthesizer (zero external mp3 files!)
  let audioCtx = null;
  let soundOn = true;
  function playTone(freq, dur = 0.09, type = 'sine', gainVal = 0.06) {
    if (!soundOn) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!audioCtx) audioCtx = new AC();
      const osc = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      g.gain.setValueAtTime(gainVal, audioCtx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
      osc.connect(g); g.connect(audioCtx.destination);
      osc.start(); osc.stop(audioCtx.currentTime + dur);
    } catch {}
  }

  // ROUTE 1: CHINA 26-STOP FLIGHT CHESS LOOP (Real GeoJSON Provinces + Memory Mnemonics + Flight Shortcuts & Hazards!)
  const CHINA_BOARD = [
    { id: 'cn0', name: '北京', geoName: '北京市', abbr: '京', lat: 39.9, lon: 116.4, kind: 'start', shapeTip: '首都起点 · 华北平原西北端，燕山与太行山交汇处', fact: '京津冀核心，政治文化中心，通州为城市副中心。' },
    { id: 'cn1', name: '辽宁', geoName: '辽宁省', abbr: '辽', lat: 41.6, lon: 123.0, kind: 'silhouette', shapeTip: '像一把大钳子夹住渤海湾，伸出辽东半岛！', fact: '辽中南传统重工业基地（鞍山本溪铁矿、大连深水港）。' },
    { id: 'cn2', name: '黑龙江', geoName: '黑龙江省', abbr: '黑', lat: 47.5, lon: 128.0, kind: 'silhouette', shapeTip: '经典神形：像一只昂首振翅的【白天鹅】！', fact: '我国最北最东省，东北黑土商品粮基地与大庆油田。' },
    { id: 'cn3', name: '内蒙古', geoName: '内蒙古自治区', abbr: '内蒙古', lat: 43.5, lon: 114.0, kind: 'boost', jumpTo: 6, boostText: '🚀 乘冬季西北季风顺风加速！直飞【陕西】(+3格)', shapeTip: '狭长弧形横跨东北、华北、西北三大区，像一只奔跑的骏马！', fact: '温带草原牧区 + 白云鄂博世界最大稀土矿 + 神府东胜煤田。' },
    { id: 'cn4', name: '山西', geoName: '山西省', abbr: '晋', lat: 37.6, lon: 112.3, kind: 'silhouette', shapeTip: '规则的【平行四边形】，夹在太行山与黄河之间！', fact: '黄土高原核心、大同煤矿，西电东送北通道源头。' },
    { id: 'cn5', name: '河北', geoName: '河北省', abbr: '冀', lat: 38.2, lon: 115.2, kind: 'quiz', q: '首钢从北京搬迁至河北曹妃甸，最核心的两大区位动因是？', opts: ['临深水港降铁矿海运费 + 首都环保疏解', '当地铁矿储量世界第一 + 气候炎热', '为了靠近珠三角消费市场'], ans: 0, shapeTip: '环抱京津两市，形似一把弯弓护卫首都！', fact: '华北春旱与地下水漏斗区，雄安新区与曹妃甸港所在地。' },
    { id: 'cn6', name: '陕西', geoName: '陕西省', abbr: '陕/秦', lat: 34.8, lon: 108.9, kind: 'silhouette', shapeTip: '经典神形：像一尊【跪射兵马俑】！', fact: '秦岭横亘南部（34°N 南北分界线）、渭河地堑谷地与西安古都。' },
    { id: 'cn7', name: '甘肃', geoName: '甘肃省', abbr: '甘/陇', lat: 37.8, lon: 102.5, kind: 'silhouette', shapeTip: '经典神形：两头大中间细的【骨头 / 哑铃 / 如意】！', fact: '河西走廊（祁连山冰雪融水绿洲）+ 金昌镍都 + 第二亚欧大陆桥。' },
    { id: 'cn8', name: '新疆', geoName: '新疆维吾尔自治区', abbr: '新', lat: 41.5, lon: 85.5, kind: 'silhouette', shapeTip: '面积最大，像一颗饱满的【牛头 / 大桃子】，内部三山夹两盆！', fact: '天山北坡西风迎风云杉林、塔里木绿洲长绒棉（占全国90%）与西气东输起点。' },
    { id: 'cn9', name: '青海', geoName: '青海省', abbr: '青', lat: 35.8, lon: 96.2, kind: 'chance', shapeTip: '像一只蹲坐的【小兔子】，怀抱全国最大咸水湖青海湖！', fact: '三江源（长江/黄河/澜沧江发源地）与柴达木聚宝盆。' },
    { id: 'cn10', name: '西藏', geoName: '西藏自治区', abbr: '藏', lat: 31.2, lon: 88.5, kind: 'hazard', hazardText: '⛰️ 遭遇印度洋板块北推挤压青藏高寒缺氧！答对板块题即可稳住，答错后退2格！', q: '青藏高原与喜马拉雅山脉隆升的内力成因是？', opts: ['印度洋板块与亚欧板块消亡碰撞挤压', '太平洋板块与美洲板块张裂生长', '纯粹流水风化堆积形成'], ans: 0, shapeTip: '像一只朝西的【棉鞋 / 卧牛】，位于我国第一级阶梯！', fact: '喜马拉雅南坡500m常绿林基带 vs 北坡4000m无林带，雅鲁藏布江河谷农业。' },
    { id: 'cn11', name: '四川', geoName: '四川省', abbr: '川/蜀', lat: 30.6, lon: 102.8, kind: 'silhouette', shapeTip: '像一只朝东奔跑的【大熊猫 / 小狗】！', fact: '四川盆地（紫色土）+ 横断山区（一二级阶梯交界）+ 攀枝花钒钛铁矿。' },
    { id: 'cn12', name: '重庆', geoName: '重庆市', abbr: '渝', lat: 29.8, lon: 107.6, kind: 'boost', jumpTo: 15, boostText: '🚢 搭上长江黄金水道顺流东下！直飞【广西】(+3格)', shapeTip: '像一个大写的【人】字或展翅飞鸽，平行岭谷山地组团！', fact: '长江与嘉陵江交汇，长江经济带上游极核（成渝双城经济圈）。' },
    { id: 'cn13', name: '云南', geoName: '云南省', abbr: '云/滇', lat: 24.8, lon: 101.5, kind: 'silhouette', shapeTip: '经典神形：像一只开屏的【美丽孔雀】！', fact: '北回归线穿过，腾冲为胡焕庸线南端，横断山垂直带谱与花卉王国。' },
    { id: 'cn14', name: '贵州', geoName: '贵州省', abbr: '贵/黔', lat: 26.8, lon: 106.7, kind: 'quiz', q: '贵州年降水量达1200mm以上却常发“地表缺水”，根源在于？', opts: ['喀斯特石灰岩裂隙与落水洞导致地表水迅速漏入地下暗河', '终年受副热带高压控制降水稀少', '地处沙漠腹地蒸发极强'], ans: 0, shapeTip: '像一只面向东北的小【小熊 / 菱形】！', fact: '云贵高原喀斯特地貌、“江南煤海”六盘水与“东数西算”大数据枢纽。' },
    { id: 'cn15', name: '广西', geoName: '广西壮族自治区', abbr: '桂', lat: 23.8, lon: 108.6, kind: 'silhouette', shapeTip: '像一只侧脸的【小熊头 / 枫叶】，北回归线横贯中部！', fact: '桂林喀斯特山水、西江红水河水电支撑西电东送南通道。' },
    { id: 'cn16', name: '海南', geoName: '海南省', abbr: '琼', lat: 19.2, lon: 109.7, kind: 'quiz', q: '南海三沙永兴岛开发建设中最须严密保护的宝贵水源是？', opts: ['薄层地下“淡水透镜体”（防海水倒灌盐碱化）', '大型冰川融水河道', '深层承压自流温泉'], ans: 0, shapeTip: '经典神形：一颗圆润的【椭圆形雪梨 / 橄榄核】！', fact: '全境热带季风气候、文昌航天发射场、南繁育种基地与三沙海洋权益支点。' },
    { id: 'cn17', name: '广东', geoName: '广东省', abbr: '粤', lat: 23.2, lon: 113.4, kind: 'silhouette', shapeTip: '经典神形：像一头【大象的头】，雷州半岛就是垂下的象鼻！', fact: '北回归线绿洲、粤港澳大湾区、顺德家具五镇协作与全国人口净迁入第一省！' },
    { id: 'cn18', name: '福建', geoName: '福建省', abbr: '闽', lat: 26.1, lon: 118.2, kind: 'quiz', q: '福建降水量为何出现“沿海偏少、内陆山地反而增多”的反常现象？', opts: ['台湾山脉雨影 + 东南季风遇武夷山强烈迎风地形抬升', '内陆武夷山海拔低于沿海平原', '冬季西北季风从内陆带来大量水汽'], ans: 0, shapeTip: '像一个斜放的【长方形火腿】，西部武夷山脉与台湾隔海相望！', fact: '东南丘陵茶山、武夷山迎风坡多雨反常与海峡西岸经济区。' },
    { id: 'cn19', name: '台湾', geoName: '台湾省', abbr: '台', lat: 23.7, lon: 121.0, kind: 'boost', jumpTo: 22, boostText: '🌊 搭上「黑潮暖流 + 7月东南夏季风」极速北上！直飞【上海】(+3格)', shapeTip: '经典神形：一叶狭长的【香蕉 / 纺锤形宝岛】！', fact: '板块挤压隆起（玉山3952m），北回归线穿过，东侧迎风多雨西侧布袋盐场。' },
    { id: 'cn20', name: '浙江', geoName: '浙江省', abbr: '浙', lat: 29.1, lon: 120.2, kind: 'silhouette', shapeTip: '像一只带锯齿海岸线的【小海螺】，拥有全国最大舟山渔场！', fact: '长三角南翼、台湾暖流×沿岸寒流交汇成舟山渔场、兰溪诸葛村案例。' },
    { id: 'cn21', name: '江西', geoName: '江西省', abbr: '赣', lat: 27.6, lon: 115.8, kind: 'silhouette', shapeTip: '经典神形：像一位侧身戴发髻的【古装美女侧影】！', fact: '鄱阳湖中国最大淡水湖、德兴铜矿/大余钨矿、上高县承接珠三角制鞋转移！' },
    { id: 'cn22', name: '上海', geoName: '上海市', abbr: '沪', lat: 31.2, lon: 121.5, kind: 'chance', shapeTip: '长江入海口黄金咽喉，怀抱不断淤长扩大的【崇明岛】！', fact: '长三角国际金融与航运极核、陆家嘴现代服务业、西气东输一线终点。' },
    { id: 'cn23', name: '山东', geoName: '山东省', abbr: '鲁', lat: 36.4, lon: 118.2, kind: 'silhouette', shapeTip: '经典神形：像一头蹲伏向东伸头的【大骆驼 / 雄鹰】！', fact: '黄河三角洲入海口（利津）、胜利油田、华北冬小麦与温带季风花生主产区。' },
    { id: 'cn24', name: '湖北', geoName: '湖北省', abbr: '鄂', lat: 31.0, lon: 112.4, kind: 'silhouette', shapeTip: '经典神形：像一顶【军帽 / 警帽】，长江与汉江在武汉交汇！', fact: '三峡工程、丹江口水库（南水北调中线水源地）、长江沿江1km化工退搬红线。' },
    { id: 'cn25', name: '湖南', geoName: '湖南省', abbr: '湘', lat: 27.6, lon: 111.7, kind: 'finish', shapeTip: '经典神形：像一张侧脸的【老爷爷头像】，北临洞庭湖！', fact: '恭喜飞跃神州全境！湘江鱼米之乡、雪峰山二三级阶梯南段界线。' },
  ];

  // ROUTE 2: WORLD 22-STOP MARITIME & PLATE FLIGHT CHESS LOOP!
  const WORLD_BOARD = [
    { id: 'w0', name: '中国(起点)', geoName: 'China', lat: 31.2, lon: 121.5, kind: 'start', shapeTip: '东亚雄鸡傲立太平洋西岸，准备开启全球洋流与板块大航行！', fact: '上海港启航：观察东亚季风与西太平洋暖流格局。' },
    { id: 'w1', name: '马六甲·印尼', geoName: 'Indonesia', lat: 1.4, lon: 103.8, kind: 'quiz', q: '马六甲海峡被誉为东亚“海上生命线”，它直接沟通哪两大洋？', opts: ['太平洋与印度洋', '大西洋与印度洋', '北冰洋与太平洋'], ans: 0, shapeTip: '赤道穿过的万岛之国，地处三大板块交汇强火山地震带！', fact: '热带雨林气候、棕榈油/橡胶主产区与东南亚十字路口咽喉。' },
    { id: 'w2', name: '印度', geoName: 'India', lat: 21.0, lon: 78.5, kind: 'silhouette', shapeTip: '经典神形：向印度洋刺出的巨大【倒三角形次大陆】！', fact: '热带季风气候（7月西南季风暴雨）、德干高原黑土棉花与班加罗尔IT。' },
    { id: 'w3', name: '沙特·波斯湾', geoName: 'Saudi Arabia', lat: 24.5, lon: 45.5, kind: 'silhouette', shapeTip: '形似一只巨大的【战靴 / 阿拉伯半岛核心】，东临“世界油阀”霍尔木兹海峡！', fact: '北回归线副高热带沙漠，波斯湾全球最大石油宝库。' },
    { id: 'w4', name: '埃及·苏伊士', geoName: 'Egypt', lat: 27.0, lon: 30.8, kind: 'silhouette', shapeTip: '近乎规整的【正方形切块】，尼罗河纵贯南北、苏伊士运河扼守亚非咽喉！', fact: '长绒棉绿洲农业、苏伊士运河免绕好望角大幅缩短亚欧航程。' },
    { id: 'w5', name: '意大利', geoName: 'Italy', lat: 42.5, lon: 12.6, kind: 'silhouette', shapeTip: '世界第一神形：一只踢着西西里足球的【高跟长靴】！', fact: '地中海气候（罗马：夏干冬雨！）、阿尔卑斯山与亚平宁山脉。' },
    { id: 'w6', name: '德国', geoName: 'Germany', lat: 51.0, lon: 10.4, kind: 'silhouette', shapeTip: '中欧核心枢纽，莱茵河纵贯鲁尔传统工业转型区！', fact: '温带海洋性向大陆性过渡，莱茵河黄金水道与高端装备制造。' },
    { id: 'w7', name: '英国', geoName: 'United Kingdom', lat: 54.0, lon: -2.0, kind: 'boost', jumpTo: 10, boostText: '🌊 借「北大西洋暖流 + 盛行西风」大洋加速！直飞【加拿大】(+3格)', shapeTip: '形似一只坐着朝左看的【兔子 / 小熊】，隔英吉利海峡望欧洲大陆！', fact: '0°本初子午线穿过伦敦、温带海洋性乳畜业与北海油田/渔场。' },
    { id: 'w8', name: '西班牙·直布罗陀', geoName: 'Spain', lat: 39.5, lon: -4.0, kind: 'quiz', q: '直布罗陀海峡表层与底层海水密度流的正确流向是？', opts: ['表层大西洋水流入地中海，底层高盐地中海水流出大西洋', '表层地中海水流出，底层大西洋水流入', '上下层均只进不出'], ans: 0, shapeTip: '伊比利亚半岛近方形大块，南端扼守地中海唯一大西洋出口！', fact: '地中海蒸发旺盐度高密度大，形成教科书级密度流。' },
    { id: 'w9', name: '冰岛(中脊)', geoName: 'Iceland', lat: 65.0, lon: -18.5, kind: 'quiz', q: '冰岛火山地震与地热资源极为丰富，它坐落于哪类板块边界？', opts: ['美洲板块与亚欧板块生长张裂边界（大西洋中脊）', '环太平洋消亡俯冲海沟带', '板块内部最稳定克拉通'], ans: 0, shapeTip: '北大西洋北极圈边缘的“冰与火之岛”！', fact: '受北大西洋暖流增温，南部港口冬季不冻，地热清洁能源占比极高。' },
    { id: 'w10', name: '加拿大', geoName: 'Canada', lat: 56.0, lon: -102.0, kind: 'silhouette', shapeTip: '世界国土面积第二，北冰洋群岛破碎密布、南部与美国共享五大湖！', fact: '纽芬兰渔场（墨湾暖流×拉布拉多寒流交汇）、亚寒带针叶林与商品谷物。' },
    { id: 'w11', name: '美国', geoName: 'United States of America', lat: 39.5, lon: -98.5, kind: 'silhouette', shapeTip: '横跨大西洋与太平洋，西部落基山南北纵贯、中部密西西比大平原！', fact: '商品谷物农业（玉米带/小麦带）、东北部五大湖工业区与硅谷科创极核。' },
    { id: 'w12', name: '巴拿马运河', geoName: 'Mexico', lat: 14.0, lon: -85.0, kind: 'chance', shapeTip: '中美洲狭长陆桥，巴拿马运河以船闸沟通大西洋与太平洋！', fact: '依赖加通湖淡水运行船闸，干旱厄尔尼诺年份常面临通航限流危机。' },
    { id: 'w13', name: '巴西', geoName: 'Brazil', lat: -11.0, lon: -53.0, kind: 'silhouette', shapeTip: '南美洲面积最大，像一个巨大的【心脏 / 倒三角】！', fact: '亚马孙热带雨林（世界径流量最大河流）+ 巴西高原热带草原与铁矿咖啡。' },
    { id: 'w14', name: '秘鲁(渔场)', geoName: 'Peru', lat: -10.5, lon: -75.5, kind: 'hazard', hazardText: '🔥 突发强厄尔尼诺年！东南信风减弱、暖水东移，回答成因题突围，答错退2格！', q: '正常年份世界级「秘鲁渔场」形成的核心机制是（区别于其他三大渔场）？', opts: ['东南信风离岸风引发深层冷水上泛补偿流带来丰富营养盐', '寒流与暖流直接正面交汇', '亚马孙河大量泥沙入海'], ans: 0, shapeTip: '安第斯山脉紧贴太平洋西岸，干旱沙漠竟直逼赤道 3°S！', fact: '秘鲁寒流降温减湿 + 上升补偿流，厄尔尼诺年冷水停滞致暴雨与鱼群死亡。' },
    { id: 'w15', name: '阿根廷·巴塔哥尼亚', geoName: 'Argentina', lat: -38.0, lon: -65.0, kind: 'quiz', q: '阿根廷南部巴塔哥尼亚紧邻大西洋却形成温带荒漠，主导原因是？', opts: ['高大安第斯山脉阻挡太平洋盛行西风，位于背风坡焚风干燥', '受赤道低气压带控制', '北大西洋暖流降温减湿'], ans: 0, shapeTip: '南美东南部狭长尖锥直指德雷克海峡！', fact: '潘帕斯草原大牧场放牧业 + 巴塔哥尼亚非地带性背风荒漠。' },
    { id: 'w16', name: '南非·好望角', geoName: 'South Africa', lat: -30.0, lon: 24.0, kind: 'silhouette', shapeTip: '非洲最南端，开普敦 7 月冬季西风多雨、1 月夏季副高干燥！', fact: '超大型油轮绕行好望角航线，西岸本格拉寒流、东岸厄加勒斯暖流。' },
    { id: 'w17', name: '马达加斯加', geoName: 'Madagascar', lat: -19.0, lon: 46.8, kind: 'silhouette', shapeTip: '非洲东南外海的巨大【鞋垫 / 大番薯】！', fact: '经典非地带性考点：远离赤道 20°S，但东侧东南信风迎风坡+暖流成热带雨林！' },
    { id: 'w18', name: '澳大利亚', geoName: 'Australia', lat: -25.0, lon: 134.0, kind: 'silhouette', shapeTip: '世界唯一独占一整块大陆的国家，形似【小狗头 / 倒马鞍】！', fact: '大分水岭东水西调→墨累达令混合农业；铁矿煤炭“坐在矿车上的国家”。' },
    { id: 'w19', name: '新西兰', geoName: 'New Zealand', lat: -41.5, lon: 173.0, kind: 'boost', jumpTo: 21, boostText: '💨 搭上南太平洋洋流与季风顺风冲刺！直抵【日本·北海道】(+2格)', shapeTip: '南太平洋优美的南北双岛，温带海洋性气候乳畜业典范！', fact: '太平洋板块与印度洋板块消亡边界，南阿尔卑斯山与丰富地热火山景观。' },
    { id: 'w20', name: '俄罗斯', geoName: 'Russia', lat: 60.0, lon: 95.0, kind: 'silhouette', shapeTip: '世界面积最大横跨亚欧，西伯利亚三大河自南向北流春季易发凌汛！', fact: '伏尔加河注入里海、贝加尔湖世界最深断层湖、摩尔曼斯克北极圈不冻港。' },
    { id: 'w21', name: '日本(环球凯旋)', geoName: 'Japan', lat: 36.5, lon: 138.5, kind: 'finish', shapeTip: '西北太平洋狭长弧形四岛（北海道/本州/四国/九州）！', fact: '恭喜完成全球大航海！黑潮×亲潮交汇北海道渔场 + 环太平洋板块俯冲火山带。' },
  ];

  const CHANCE_CARDS = [
    { txt: '🚄 搭上「京广—京哈」高铁黄金大动脉，顺风直飞前进 +2 格！', delta: 2, pts: 15 },
    { txt: '🌊 遭遇「拉尼娜」强信风，热带暖流加速助推，前进 +1 格！', delta: 1, pts: 20 },
    { txt: '🏭 参访顺德家具五镇协作圈大受启发，地理智慧积分 +30！', delta: 0, pts: 30 },
    { txt: '🌪️ 遭遇寒潮南下影响，紧急避险原地修整（积分 +10 补偿）！', delta: 0, pts: 10 },
    { txt: '🧭 精准读懂 1:50000 等高线抄近道，免费前进 +2 格！', delta: 2, pts: 25 },
  ];

  window.GeoLab.registerModule({
    id: 'geo-flight-game',
    title: '地理飞行棋大冒险 · 真底图环游 × 看轮廓盲猜 × 板块洋流闯关',
    shortTitle: '地理飞行棋游戏',
    subtitle: '单挑AI/同屏双人PK · 真实省/国矢量轮廓盲猜 · 洋流捷径 · 轮廓图鉴',
    category: 'personal',
    icon: '✈️',
    badge: '游戏',
    badgeClass: 'custom',
    pill: '玩飞行棋记省/国轮廓 × 板块 × 洋流',
    mount({ stageEl, hudEl, inspectorEl }) {
      hudEl.innerHTML = '';

      function dexKey() {
        const uid = (window.GeoLabUser && window.GeoLabUser.getProfile().id) || 'guest';
        return DEX_KEY_PREFIX + uid;
      }
      function loadDex() {
        try { return JSON.parse(localStorage.getItem(dexKey()) || '{"china":[],"world":[]}'); } catch { return { china: [], world: [] }; }
      }
      function saveDex(d) {
        try { localStorage.setItem(dexKey(), JSON.stringify(d)); } catch {}
      }

      const startOffline = !!(window.__GEOLAB_FULL_OFFLINE__ || window.location.protocol === 'file:' || navigator.onLine === false);
      const state = {
        boardKey: 'china', // 'china' | 'world'
        playMode: 'ai', // 'ai' (1P vs AI) | '2p' (Red vs Blue) | 'drill' (Pure Silhouette Speed-Drill!)
        baseStyle: startOffline ? 'blank' : 'physical', // 'physical' | 'blank' | 'satellite'
        players: [
          { name: '🔴 红队航机', color: '#ef4444', pos: 0, score: 0, isAI: false },
          { name: '🔵 蓝队领航AI', color: '#2563eb', pos: 0, score: 0, isAI: true },
        ],
        turn: 0, // 0 or 1
        diceVal: 6,
        rolling: false,
        winner: null,
        activeModal: null, // current silhouette / quiz / chance / victory challenge!
        logs: ['✈️ 欢迎登机！点击「🎲 掷骰子起飞」，边飞跃真实地图边收集中国34省与世界国家轮廓图鉴！'],
        dex: loadDex(),
        drillTarget: null,
        drillStreak: 0,
      };

      stageEl.innerHTML = `
        <div id="gf-map" style="width:100%;height:100%;min-height:520px;background:#f8fafc;"></div>
        <div class="stage-overlay-top" style="z-index:550">
          <div class="stage-toolbar-card" id="gf-board-bar">
            <button class="btn-chip active" data-bk="china">🇨🇳 中国26站大飞跃</button>
            <button class="btn-chip" data-bk="world">🌐 世界22站大航海</button>
            <button class="btn-chip" data-pm="drill" id="gf-drill-btn" style="border-color:#f59e0b;color:#d97706">⚡ 纯轮廓极速刷题</button>
          </div>
          <div class="stage-toolbar-card" id="gf-opt-bar">
            <button class="btn-chip active" data-vs="ai">🤖 人机对战</button>
            <button class="btn-chip" data-vs="2p">👥 双人PK</button>
            <button class="btn-chip" id="gf-bg-btn">🗺️ 棋盘底图</button>
            <button class="btn-chip active" id="gf-snd-btn">🔊 音效</button>
          </div>
        </div>
        <div id="gf-challenge-overlay" style="display:none;position:absolute;inset:0;z-index:620;background:rgba(15,23,42,0.58);backdrop-filter:blur(3px);align-items:center;justify-content:center;padding:16px;"></div>
      `;

      const mapEl = stageEl.querySelector('#gf-map');
      const overlayEl = stageEl.querySelector('#gf-challenge-overlay');
      const map = L.map(mapEl, { center: [35.0, 105.0], zoom: 4, minZoom: 1, maxZoom: 7, zoomControl: false, worldCopyJump: true });
      L.control.zoom({ position: 'bottomright' }).addTo(map);

      const baseLayers = {
        physical: L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Physical_Map/MapServer/tile/{z}/{y}/{x}', { maxZoom: 8, opacity: 0.92 }),
        satellite: L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', { maxZoom: 14, opacity: 0.88 }),
        blank: null,
      };
      if (!startOffline && baseLayers.physical) baseLayers.physical.addTo(map);

      const gPoly = L.layerGroup().addTo(map);
      const gTrack = L.layerGroup().addTo(map);
      const gPlanes = L.layerGroup().addTo(map);

      let geoFeats = [];

      function getBoard() { return state.boardKey === 'china' ? CHINA_BOARD : WORLD_BOARD; }

      function addLog(msg) {
        state.logs.unshift(msg);
        if (state.logs.length > 14) state.logs.pop();
      }

      function markDexCollected(geoName) {
        if (!geoName) return;
        const arr = state.dex[state.boardKey] || [];
        if (!arr.includes(geoName)) {
          arr.push(geoName);
          state.dex[state.boardKey] = arr;
          saveDex(state.dex);
        }
      }

      async function renderBoard() {
        gPoly.clearLayers();
        gTrack.clearLayers();
        const board = getBoard();
        geoFeats = await loadGeo(state.boardKey);
        const unlocked = new Set(state.dex[state.boardKey] || []);

        // Render real official polygon outlines (unlocked provinces/countries glow mint-gold!)
        L.geoJSON({ type: 'FeatureCollection', features: geoFeats }, {
          style(feat) {
            const nm = (feat.properties && feat.properties.name) || '';
            const isGot = unlocked.has(nm);
            return {
              color: state.baseStyle === 'blank' ? '#1e293b' : '#475569',
              weight: isGot ? 1.5 : 0.85,
              fillColor: isGot ? '#10b981' : (state.baseStyle === 'blank' ? '#ffffff' : '#94a3b8'),
              fillOpacity: isGot ? 0.34 : (state.baseStyle === 'blank' ? 0.92 : 0.14),
            };
          },
          interactive: false,
        }).addTo(gPoly);

        // Flight route polyline connecting all stops
        const latlngs = board.map((s) => [s.lat, s.lon]);
        L.polyline(latlngs, { color: '#0ea5e9', weight: 3.2, dashArray: '8 6', opacity: 0.85 }).addTo(gTrack);

        // Draw Shortcut Jump Arcs (golden animated boost lanes!)
        board.forEach((s, idx) => {
          if (s.kind === 'boost' && s.jumpTo != null && board[s.jumpTo]) {
            const dst = board[s.jumpTo];
            const mid = [(s.lat + dst.lat) / 2 + 3.5, (s.lon + dst.lon) / 2];
            L.polyline([[s.lat, s.lon], mid, [dst.lat, dst.lon]], {
              color: '#f59e0b', weight: 3.4, className: 'geo-flow-plate-div', opacity: 0.92,
            }).bindTooltip(`<b>${s.boostText}</b>`).addTo(gTrack);
          }
        });

        // Draw numbered Ludo Stop Tiles right on exact real geographic coordinates!
        board.forEach((s, idx) => {
          const isGot = unlocked.has(s.geoName);
          const bg = s.kind === 'start' ? '#059669'
            : s.kind === 'finish' ? '#eab308'
            : s.kind === 'boost' ? '#f59e0b'
            : s.kind === 'hazard' ? '#dc2626'
            : s.kind === 'chance' ? '#8b5cf6'
            : isGot ? '#10b981' : '#0284c7';
          const iconChar = s.kind === 'start' ? '🏁' : s.kind === 'finish' ? '🏆' : s.kind === 'boost' ? '🚀' : s.kind === 'hazard' ? '🌀' : s.kind === 'chance' ? '🎁' : (idx);
          L.marker([s.lat, s.lon], {
            icon: L.divIcon({
              className: '',
              iconSize: [26, 26],
              iconAnchor: [13, 13],
              html: `<div class="gf-tile" style="background:${bg}">${iconChar}</div>`,
            }),
          }).bindTooltip(`<b>#${idx} ${s.name}${s.abbr ? `(${s.abbr})` : ''}</b><br/>${s.fact}`).addTo(gTrack);
        });

        renderPlanes();
      }

      function renderPlanes() {
        gPlanes.clearLayers();
        const board = getBoard();
        state.players.forEach((pl, pi) => {
          const stop = board[Math.min(pl.pos, board.length - 1)];
          const sameTile = state.players[0].pos === state.players[1].pos;
          const offLon = sameTile ? (pi === 0 ? -0.9 : 0.9) : 0;
          const offLat = sameTile ? (pi === 0 ? 0.6 : -0.6) : 0;
          L.marker([stop.lat + offLat, stop.lon + offLon], {
            zIndexOffset: 900 + pi * 10,
            icon: L.divIcon({
              className: '',
              iconSize: [34, 34],
              iconAnchor: [17, 17],
              html: `<div class="gf-plane ${state.turn === pi ? 'active' : ''}" style="border-color:${pl.color};background:${pl.color}">✈️</div>`,
            }),
          }).bindTooltip(`<b>${pl.name}</b> · 当前第 ${pl.pos} 站：${stop.name} · 积分 ${pl.score}`).addTo(gPlanes);
        });
      }

      function resetGame(newBoardKey) {
        if (newBoardKey) state.boardKey = newBoardKey;
        state.players = [
          { name: '🔴 红队航机', color: '#ef4444', pos: 0, score: 0, isAI: false },
          { name: state.playMode === '2p' ? '🔵 蓝队航机' : '🔵 蓝队领航AI', color: '#2563eb', pos: 0, score: 0, isAI: state.playMode === 'ai' },
        ];
        state.turn = 0;
        state.winner = null;
        state.rolling = false;
        state.activeModal = null;
        overlayEl.style.display = 'none';
        state.dex = loadDex();
        if (state.boardKey === 'china') map.flyTo([35.0, 105.0], 4, { duration: 0.6 });
        else map.flyTo([20.0, 28.0], 2, { duration: 0.6 });
        addLog(`🆕 新开航局：${state.boardKey === 'china' ? '中国26站大飞跃' : '世界22站大航海'}（${state.playMode === '2p' ? '双人PK' : '单挑AI'}）！`);
        renderBoard();
        renderInspector();
      }

      function findFeatureByGeoName(geoName) {
        if (!geoName || !geoFeats.length) return null;
        return geoFeats.find((f) => f.properties && f.properties.name === geoName) || null;
      }

      function buildSilhouetteQuestion(stop) {
        const board = getBoard();
        const feat = findFeatureByGeoName(stop.geoName);
        const svg = buildSilhouetteSVG(feat);
        // Pick 3 distinct distractors from same board
        const others = board.filter((s) => s.id !== stop.id && s.geoName && s.name !== stop.name);
        const shuffled = others.sort(() => Math.random() - 0.5).slice(0, 3);
        const choices = [stop, ...shuffled].sort(() => Math.random() - 0.5);
        return {
          type: 'silhouette',
          stop,
          svg,
          question: `🔍 雷达锁定神秘真实轮廓！请问这是哪一${state.boardKey === 'china' ? '省级行政区' : '国家/地区'}？`,
          opts: choices.map((c) => `${c.name}${c.abbr ? `（简称：${c.abbr}）` : ''}`),
          ans: choices.findIndex((c) => c.id === stop.id),
          tip: stop.shapeTip,
          fact: stop.fact,
        };
      }

      function openChallengeModal(challenge, onComplete) {
        let answered = false;
        overlayEl.style.display = 'flex';
        function paint(picked = null) {
          const isRight = picked === challenge.ans;
          overlayEl.innerHTML = `
            <div class="geolab-modal-card" style="max-width:470px;background:#0f172a;color:#f8fafc;border-color:rgba(56,189,248,0.45);">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
                <span style="font-size:12px;font-weight:800;color:#38bdf8">${challenge.badge || '✈️ 航点地理挑战'}</span>
                <div style="display:flex;align-items:center;gap:6px">
                  <span style="font-size:11px;color:#94a3b8">${challenge.playerName || ''}</span>
                  ${state.playMode === 'drill' ? '<button class="btn btn-sm" id="gf-c-exit" style="padding:1px 7px;font-size:10.5px;background:#334155;color:#f8fafc;border-color:#475569">✕ 退出刷题</button>' : ''}
                </div>
              </div>
              ${challenge.svg ? `
                <div style="padding:12px;border-radius:12px;background:radial-gradient(circle at center,#1e293b,#020617);border:1px solid rgba(56,189,248,0.3);margin-bottom:10px;">
                  ${challenge.svg}
                  <div style="text-align:center;font-size:10.5px;color:#94a3b8;margin-top:4px">真实官方矢量轮廓 · 无文字盲测</div>
                </div>` : ''}
              <div style="font-size:14px;font-weight:700;line-height:1.5;margin-bottom:10px">${challenge.question}</div>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:7px;" id="gf-c-opts">
                ${challenge.opts.map((op, i) => {
                  let bg = '#1e293b', bd = '#334155';
                  if (answered && i === challenge.ans) { bg = 'rgba(16,185,129,0.28)'; bd = '#10b981'; }
                  else if (answered && i === picked && !isRight) { bg = 'rgba(239,68,68,0.28)'; bd = '#ef4444'; }
                  return `<button class="btn" data-oi="${i}" style="background:${bg};border-color:${bd};color:#f8fafc;padding:9px 8px;font-size:12.5px;text-align:left;white-space:normal">${['A.', 'B.', 'C.', 'D.'][i]} ${op}</button>`;
                }).join('')}
              </div>
              ${answered ? `
                <div style="margin-top:12px;padding:10px 12px;border-radius:9px;background:${isRight ? 'rgba(16,185,129,0.16)' : 'rgba(245,158,11,0.16)'};border:1px solid ${isRight ? '#10b981' : '#f59e0b'};font-size:12px;line-height:1.55;">
                  <div style="font-weight:800;margin-bottom:3px">${isRight ? '🎉 精准命中！+25 积分 & 额外奖飞 +1 格 & 点亮轮廓图鉴！' : '💡 没关系，立刻记住这个神形口诀！'}</div>
                  <div><strong>✨ 轮廓口诀：</strong>${challenge.tip || ''}</div>
                  <div style="margin-top:2px;color:#cbd5e1"><strong>📘 高考考点：</strong>${challenge.fact || ''}</div>
                  <div style="display:flex;gap:8px;margin-top:10px;">
                    <button class="btn btn-primary btn-sm" id="gf-c-go" style="flex:1">继续航程 →</button>
                    ${!isRight && window.GeoLabUser ? '<button class="btn btn-sm" id="gf-c-err" style="background:#334155;color:#fef08a;border-color:#f59e0b">📝 记入错题本</button>' : ''}
                  </div>
                </div>` : ''}
            </div>`;

          const exitBtn = overlayEl.querySelector('#gf-c-exit');
          if (exitBtn) {
            exitBtn.onclick = () => {
              state.playMode = 'ai';
              overlayEl.style.display = 'none';
              renderInspector();
            };
          }
          if (!answered) {
            overlayEl.querySelectorAll('#gf-c-opts [data-oi]').forEach((b) => {
              b.onclick = () => {
                answered = true;
                const pk = Number(b.dataset.oi);
                if (pk === challenge.ans) {
                  playTone(660, 0.12, 'triangle', 0.08);
                  setTimeout(() => playTone(880, 0.18, 'triangle', 0.08), 90);
                  if (challenge.stop && challenge.stop.geoName) markDexCollected(challenge.stop.geoName);
                } else {
                  playTone(220, 0.22, 'sawtooth', 0.06);
                }
                paint(pk);
              };
            });
          } else {
            overlayEl.querySelector('#gf-c-go').onclick = () => {
              overlayEl.style.display = 'none';
              if (onComplete) onComplete(isRight);
            };
            const errBtn = overlayEl.querySelector('#gf-c-err');
            if (errBtn) {
              errBtn.onclick = () => {
                window.GeoLabUser.addNote({
                  moduleId: 'geo-flight-game',
                  moduleName: '地理飞行棋错题',
                  anchorType: 'gis',
                  anchorLabel: challenge.stop ? challenge.stop.name : '飞行棋考点',
                  latLon: challenge.stop ? [challenge.stop.lat, challenge.stop.lon] : null,
                  title: `轮廓/考点错题：${challenge.stop ? challenge.stop.name : challenge.question.slice(0, 14)}`,
                  body: `【轮廓记忆】${challenge.tip || ''}\n【核心考点】${challenge.fact || ''}`,
                  tag: '易错陷阱',
                  favorite: true,
                });
                window.GeoLab.toast('📝 已收入你的个人学习档案错题本！');
                errBtn.disabled = true; errBtn.textContent = '✅ 已收错题';
              };
            }
          }
        }
        paint();
      }

      // Pure Silhouette Speed-Drill Mode!
      function launchSpeedDrill() {
        const board = getBoard().filter((s) => s.geoName && findFeatureByGeoName(s.geoName));
        if (!board.length) return;
        const pick = board[Math.floor(Math.random() * board.length)];
        const q = buildSilhouetteQuestion(pick);
        q.badge = `⚡ 纯轮廓极速刷题 · 当前连胜 ${state.drillStreak} 题`;
        q.playerName = state.boardKey === 'china' ? '中国省级轮廓专项' : '世界重点国家轮廓专项';
        openChallengeModal(q, (ok) => {
          state.drillStreak = ok ? state.drillStreak + 1 : 0;
          renderBoard();
          renderInspector();
          if (state.playMode === 'drill') launchSpeedDrill();
        });
      }

      function finishTurn() {
        const board = getBoard();
        const pl = state.players[state.turn];
        if (pl.pos >= board.length - 1) {
          state.winner = pl;
          playTone(523, 0.12); setTimeout(() => playTone(659, 0.12), 110); setTimeout(() => playTone(784, 0.25), 220);
          addLog(`🏆 ${pl.name} 率先抵达终点【${board[board.length - 1].name}】，总积分 ${pl.score} 夺冠！`);
          renderBoard(); renderInspector();
          return;
        }
        state.turn = 1 - state.turn;
        state.rolling = false;
        renderBoard();
        renderInspector();

        // Auto-roll if it's AI's turn!
        if (!state.winner && state.players[state.turn].isAI) {
          setTimeout(() => rollDice(), 750);
        }
      }

      function resolveLanding(pl) {
        const board = getBoard();
        const stop = board[pl.pos];
        const other = state.players[1 - state.turn];

        // Classic Flight Chess Capture check!
        if (pl.pos > 0 && pl.pos < board.length - 1 && other.pos === pl.pos) {
          other.pos = Math.max(0, other.pos - 2);
          pl.score += 20;
          playTone(440, 0.15, 'square', 0.05);
          addLog(`💥 经典撞机！${pl.name} 在【${stop.name}】击落 ${other.name}（对手后退2格，己方+20分）！`);
        }

        // Shortcut Boost Tile!
        if (stop.kind === 'boost' && stop.jumpTo != null) {
          addLog(stop.boostText);
          pl.pos = stop.jumpTo;
          pl.score += 20;
          playTone(740, 0.16, 'triangle', 0.07);
          const dst = board[pl.pos];
          map.panTo([dst.lat, dst.lon], { animate: true });
          renderPlanes();
          window.GeoLab.toast(stop.boostText, 2800);
          setTimeout(finishTurn, 550);
          return;
        }

        // AI Auto-Resolution (fast & engaging!)
        if (pl.isAI) {
          const aiWin = Math.random() < 0.62;
          if (stop.kind === 'hazard') {
            if (!aiWin) { pl.pos = Math.max(0, pl.pos - 2); addLog(`🌀 AI 领航员在【${stop.name}】答错防灾题，被吹退 2 格！`); }
            else { pl.score += 15; addLog(`🛡️ AI 领航员在【${stop.name}】化险为夷！`); }
          } else {
            if (aiWin) { pl.score += 15; addLog(`🤖 AI 领航员认出【${stop.name}】轮廓，稳步推进！`); }
            else addLog(`🤖 AI 领航员在【${stop.name}】轮廓识别失误，停滞蓄力！`);
          }
          setTimeout(finishTurn, 500);
          return;
        }

        // Human Player Interactive Challenges!
        if (stop.kind === 'chance') {
          const card = CHANCE_CARDS[Math.floor(Math.random() * CHANCE_CARDS.length)];
          pl.pos = Math.min(board.length - 1, Math.max(0, pl.pos + card.delta));
          pl.score += card.pts;
          addLog(`🎁 机会卡：${card.txt}`);
          window.GeoLab.toast(`🎁 ${card.txt}`, 3000);
          renderPlanes();
          setTimeout(finishTurn, 600);
          return;
        }

        if (stop.kind === 'hazard' || stop.kind === 'quiz') {
          openChallengeModal({
            badge: stop.kind === 'hazard' ? '🌀 地理危机救援挑战' : '🧠 高考区位/机理快问',
            playerName: pl.name,
            stop,
            svg: findFeatureByGeoName(stop.geoName) ? buildSilhouetteSVG(findFeatureByGeoName(stop.geoName), '#f59e0b', '#fef08a') : '',
            question: stop.q,
            opts: stop.opts,
            ans: stop.ans,
            tip: stop.shapeTip,
            fact: stop.fact,
          }, (ok) => {
            if (ok) {
              pl.score += 25;
              if (stop.kind === 'quiz') pl.pos = Math.min(board.length - 1, pl.pos + 1);
              addLog(`✅ ${pl.name} 攻克【${stop.name}】挑战！+25分`);
            } else if (stop.kind === 'hazard') {
              pl.pos = Math.max(0, pl.pos - 2);
              addLog(`⚠️ ${pl.name} 在【${stop.name}】未避开灾害，后退 2 格！`);
            }
            finishTurn();
          });
          return;
        }

        if (stop.kind === 'silhouette') {
          const q = buildSilhouetteQuestion(stop);
          q.badge = '🔍 真实矢量轮廓盲猜挑战（答对+1格并点亮图鉴！）';
          q.playerName = pl.name;
          openChallengeModal(q, (ok) => {
            if (ok) {
              pl.score += 25;
              pl.pos = Math.min(board.length - 1, pl.pos + 1);
              addLog(`🌟 ${pl.name} 秒认【${stop.name}】真实轮廓！奖飞+1格并点亮图鉴！`);
            } else {
              addLog(`💡 ${pl.name} 记住了【${stop.name}】神形口诀：${stop.shapeTip}`);
            }
            finishTurn();
          });
          return;
        }

        // Finish or start
        finishTurn();
      }

      function rollDice() {
        if (state.rolling || state.winner) return;
        state.rolling = true;
        const board = getBoard();
        const pl = state.players[state.turn];
        let ticks = 0;
        const spin = setInterval(() => {
          state.diceVal = 1 + Math.floor(Math.random() * 6);
          playTone(320 + ticks * 45, 0.04, 'sine', 0.04);
          const dEl = inspectorEl.querySelector('#gf-dice-face');
          if (dEl) dEl.textContent = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'][state.diceVal - 1];
          ticks++;
          if (ticks >= 7) {
            clearInterval(spin);
            const steps = state.diceVal;
            addLog(`🎲 ${pl.name} 掷出 ${steps} 点！`);
            // Hop step-by-step along the real geographic track!
            let moved = 0;
            const hop = setInterval(() => {
              if (moved >= steps || pl.pos >= board.length - 1) {
                clearInterval(hop);
                resolveLanding(pl);
                return;
              }
              pl.pos = Math.min(board.length - 1, pl.pos + 1);
              moved++;
              playTone(460 + moved * 55, 0.06, 'triangle', 0.05);
              renderPlanes();
              const cur = board[pl.pos];
              map.panTo([cur.lat, cur.lon], { animate: true, duration: 0.22 });
            }, 230);
          }
        }, 65);
      }

      // Top Floating Toolbar Wiring
      stageEl.querySelectorAll('#gf-board-bar [data-bk]').forEach((b) => {
        b.onclick = () => {
          state.playMode = state.playMode === 'drill' ? 'ai' : state.playMode;
          stageEl.querySelectorAll('#gf-board-bar .btn-chip').forEach((x) => x.classList.toggle('active', x === b));
          resetGame(b.dataset.bk);
        };
      });
      stageEl.querySelector('#gf-drill-btn').onclick = () => {
        state.playMode = 'drill';
        state.drillStreak = 0;
        launchSpeedDrill();
      };
      stageEl.querySelectorAll('#gf-opt-bar [data-vs]').forEach((b) => {
        b.onclick = () => {
          state.playMode = b.dataset.vs;
          stageEl.querySelectorAll('#gf-opt-bar [data-vs]').forEach((x) => x.classList.toggle('active', x === b));
          resetGame();
        };
      });
      stageEl.querySelector('#gf-bg-btn').onclick = () => {
        const order = ['physical', 'blank', 'satellite'];
        const cur = state.baseStyle;
        if (baseLayers[cur] && map.hasLayer(baseLayers[cur])) map.removeLayer(baseLayers[cur]);
        state.baseStyle = order[(order.indexOf(cur) + 1) % order.length];
        if (baseLayers[state.baseStyle]) { baseLayers[state.baseStyle].addTo(map); baseLayers[state.baseStyle].bringToBack(); }
        renderBoard();
        window.GeoLab.toast(`棋盘底图切换为：${state.baseStyle === 'blank' ? '高考纯白轮廓盘' : state.baseStyle === 'satellite' ? '卫星影像盘' : '真实地形晕渲盘'}`);
      };
      stageEl.querySelector('#gf-snd-btn').onclick = (e) => {
        soundOn = !soundOn;
        e.target.classList.toggle('active', soundOn);
        e.target.textContent = soundOn ? '🔊 音效' : '🔇 静音';
      };

      const ro = new ResizeObserver(() => map.invalidateSize());
      ro.observe(mapEl);

      function renderInspector() {
        const board = getBoard();
        const curPl = state.players[state.turn];
        const dexArr = state.dex[state.boardKey] || [];
        const totalGeo = board.filter((s) => s.geoName).length;
        const diceGlyph = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'][state.diceVal - 1];

        inspectorEl.innerHTML = `
          <div class="panel-card" style="background:linear-gradient(135deg,rgba(14,165,233,0.1),rgba(245,158,11,0.08));text-align:center;">
            <div class="panel-title">
              <span>🎲 地理飞行棋控制台</span>
              <button class="btn btn-sm" id="gf-restart" style="padding:2px 7px;font-size:10.5px">↺ 重开</button>
            </div>
            ${state.winner ? `
              <div style="padding:12px;border-radius:10px;background:rgba(16,185,129,0.16);border:1px solid #10b981;margin-bottom:8px;">
                <div style="font-size:16px;font-weight:800">🏆 ${state.winner.name} 环球夺冠！</div>
                <div style="font-size:12px;margin-top:3px">总航程积分：${state.winner.score} 分</div>
              </div>
            ` : `
              <div style="font-size:12px;font-weight:700;margin-bottom:6px">当前回合：<span style="color:${curPl.color}">${curPl.name}</span></div>
              <div style="display:flex;align-items:center;justify-content:center;gap:14px;margin:6px 0 10px;">
                <div id="gf-dice-face" class="gf-dice">${diceGlyph}</div>
                <button class="btn btn-primary" id="gf-roll-btn" ${state.rolling || curPl.isAI ? 'disabled' : ''} style="padding:10px 18px;font-size:14px;font-weight:800">
                  ${curPl.isAI ? '🤖 AI 思考起飞中…' : '🎲 掷骰子起飞！'}
                </button>
              </div>
            `}
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:7px;text-align:left;">
              ${state.players.map((p, i) => `
                <div style="padding:7px 9px;border-radius:8px;background:var(--bg-surface);border:2px solid ${state.turn === i ? p.color : 'var(--border)'}">
                  <div style="font-size:11.5px;font-weight:800;color:${p.color}">${p.name}</div>
                  <div style="font-size:11px;color:var(--text-secondary)">进度：第 ${p.pos}/${board.length - 1} 站 (${board[p.pos].name})</div>
                  <div style="font-size:11px;font-weight:700">⭐ ${p.score} 分</div>
                </div>`).join('')}
            </div>
          </div>

          <div class="panel-card">
            <div class="panel-title">
              <span>🏆 我的轮廓记忆图鉴（越玩越全）</span>
              <span style="font-size:11.5px;font-weight:800;color:#059669">${dexArr.length}/${totalGeo} 已点亮</span>
            </div>
            <div style="font-size:11px;color:var(--text-muted);margin-bottom:6px">
              答对「🔍 真实轮廓盲猜」即可在真图上永久点亮该省/国绿色版图！也可直接刷题收集：
            </div>
            <button class="btn btn-sm" id="gf-quick-drill" style="width:100%;margin-bottom:7px;border-color:#f59e0b;color:#b45309;font-weight:700">⚡ 启动「纯轮廓盲猜」极速连胜刷题</button>
            <div style="display:flex;flex-wrap:wrap;gap:4px;">
              ${board.filter((s) => s.geoName).map((s) => {
                const got = dexArr.includes(s.geoName);
                return `<span style="font-size:10px;padding:2px 6px;border-radius:99px;background:${got ? 'rgba(16,185,129,0.18)' : 'var(--bg-subtle)'};color:${got ? '#059669' : 'var(--text-muted)'};border:1px solid ${got ? '#10b981' : 'var(--border)'}">${got ? '✓ ' : ''}${s.name}</span>`;
              }).join('')}
            </div>
          </div>

          <div class="panel-card">
            <div class="panel-title"><span>📜 航行实时战报</span></div>
            <div style="display:flex;flex-direction:column;gap:4px;max-height:135px;overflow-y:auto;font-size:11.5px;line-height:1.45;color:var(--text-secondary)">
              ${state.logs.map((l) => `<div style="padding:3px 0;border-bottom:1px dashed var(--border)">${l}</div>`).join('')}
            </div>
          </div>

          <div class="panel-card">
            <div class="panel-title"><span>🕹️ 地理飞行棋特殊格说明</span></div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:5px;font-size:11px;color:var(--text-secondary)">
              <div>🔵 <strong>数字格</strong>：真实矢量轮廓盲猜</div>
              <div>🚀 <strong>飞跃格</strong>：季风/暖流连跳+3格</div>
              <div>🌀 <strong>危机格</strong>：板块/厄尔尼诺救援</div>
              <div>💥 <strong>撞机</strong>：同格击落对手退2格</div>
            </div>
          </div>`;

        const rollBtn = inspectorEl.querySelector('#gf-roll-btn');
        if (rollBtn) rollBtn.onclick = rollDice;
        inspectorEl.querySelector('#gf-restart').onclick = () => resetGame();
        inspectorEl.querySelector('#gf-quick-drill').onclick = () => { state.playMode = 'drill'; state.drillStreak = 0; launchSpeedDrill(); };
      }

      window.GeoLab.bindLiveCustomizer({
        moduleId: 'geo-flight-game',
        moduleName: '地理飞行棋',
        placeholder: '如：切到世界大航海 / 双人同屏PK / 纯轮廓速记刷题 / 高考白底盘 / 掷骰子',
        quickChips: [
          { label: '🎲 立刻掷骰子', cmd: '掷骰子' },
          { label: '🌐 世界大航海盘', cmd: '切到世界航线' },
          { label: '👥 双人同屏PK', cmd: '开启双人PK' },
          { label: '⚡ 纯轮廓刷题', cmd: '开启纯轮廓刷题' },
          { label: '📄 高考白底棋盘', cmd: '切白底棋盘' },
        ],
        onReset: () => resetGame('china'),
        onCommand: (text) => {
          if (/世界|大航海/.test(text)) { resetGame('world'); return { handled: true, msg: '🌐 已切至世界 22 站大航海飞行棋！' }; }
          if (/中国|省/.test(text)) { resetGame('china'); return { handled: true, msg: '🇨🇳 已切至中国 26 站大飞跃飞行棋！' }; }
          if (/双人|PK|pk/.test(text)) { state.playMode = '2p'; resetGame(); return { handled: true, msg: '👥 已开启双人同屏 PK（红队 vs 蓝队）！' }; }
          if (/人机|AI/.test(text)) { state.playMode = 'ai'; resetGame(); return { handled: true, msg: '🤖 已开启单人挑战 AI 领航员！' }; }
          if (/刷题|盲猜|轮廓/.test(text)) { state.playMode = 'drill'; state.drillStreak = 0; launchSpeedDrill(); return { handled: true, msg: '⚡ 已启动纯轮廓极速盲猜模式！' }; }
          if (/白底/.test(text)) {
            if (baseLayers[state.baseStyle] && map.hasLayer(baseLayers[state.baseStyle])) map.removeLayer(baseLayers[state.baseStyle]);
            state.baseStyle = 'blank'; renderBoard();
            return { handled: true, msg: '📄 已切为纯白底矢量轮廓棋盘！' };
          }
          if (/骰子|起飞/.test(text)) { rollDice(); return { handled: true, msg: '🎲 航机起飞！' }; }
          return { handled: false };
        },
      });

      const unsubUser = window.GeoLabUser ? window.GeoLabUser.onChange(() => { state.dex = loadDex(); renderBoard(); renderInspector(); }) : () => {};

      renderBoard();
      renderInspector();
      return () => { unsubUser(); ro.disconnect(); map.remove(); };
    },
  });
})();
