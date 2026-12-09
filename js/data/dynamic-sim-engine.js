/* GeoLab Dynamic Unseen-Exam 3D Process Engine (6 Parametric Real-Exam Engines + Universal GeoSimDSL Custom Animator) */
(function () {
  // 6 Flagship Unseen-Exam High-Frequency Gaokao Micro-Process Cases (Each with 4-Stage Narration, Interactive Physics Params & Scoring Chain!)
  const BUILTIN_CASES = [
    {
      id: 'sim_foehn',
      engine: 'orographic_foehn',
      icon: '🌬️',
      tag: '局地热力与地形',
      title: '焚风效应 · 过山气流与干热河谷（含山谷逆温防冻）',
      examPrompt: '【真题情境】横断山区金沙江干热河谷与太行山东麓冬季常出现异常干热风（焚风），短时间内气温骤升 8–12°C、湿度骤降；而夜间谷底果园却易遭冻害，果农常将果树种在半山坡。',
      decode: '陌生词「焚风 / 干热河谷」= 湿空气迎风坡绝热上升（每升高100m降温约0.6°C并凝结致雨失去水汽）+ 翻越山顶后干空气在背风坡绝热下沉（每下降100m升温约1.0°C）→ 同海拔背风坡远比迎风坡干热！',
      controls: [
        { key: 'peakH', label: '山脉海拔高度', min: 1500, max: 4500, step: 250, default: 3000, unit: ' 米' },
        { key: 'humidity', label: '迎风坡水汽充沛度', min: 20, max: 100, step: 10, default: 85, unit: '%' },
        { key: 'nightInversion', label: '切换为「夜间山风下沉与谷底逆温冻害」演示', type: 'toggle', default: false },
      ],
      stages: [
        { title: '① 暖湿气流逼近迎风坡', caption: '携带海洋/河湖水汽的气流受高大山体阻挡被迫抬升，气温以湿绝热直减率（约0.6°C/100m）缓慢下降。' },
        { title: '② 迎风坡成云致雨析出水汽', caption: '上升至凝结高度后水汽大量成云降落地形雨，释放潜热并使空气变得极度干燥。' },
        { title: '③ 翻越山脊干绝热下沉增温', caption: '失水后的干空气越过山顶沿背风坡急速下沉，以干绝热增温率（约1.0°C/100m）剧烈升温，湿度暴跌！' },
        { title: '④ 背风坡形成干热河谷/焚风带', caption: '下沉至谷底气温远高于同海拔迎风坡（如横断山干热河谷、巴塔哥尼亚荒漠），冬季易诱发林火与干热风灾害。' },
      ],
      chain: {
        el: '高大山脉走向垂直于盛行风向 + 迎/背风坡湿绝热(0.6°C)与干绝热(1.0°C)递减率不对称',
        pr: '迎风坡抬升成云致雨失水释潜热 → 翻山后干空气下沉压缩剧烈增温减湿',
        rs: '迎风坡湿润多林，背风坡干热少雨（干热河谷/雨影荒漠）；夜间山风冷空气沿坡汇入谷底形成“下冷上暖”逆温层',
        hm: '干热河谷发展耐旱特色水果(芒果/石榴)与节水滴灌；山区果园优先布局在逆温层之上的半山向阳缓坡防冻害',
      },
      trap: '高频陷阱：绝不能只答“背风坡降水少”——必须点出「迎风坡凝结释潜热 + 背风坡干绝热下沉(1°C/100m > 0.6°C/100m)增温减湿」才是焚风高温的物理核心！',
    },
    {
      id: 'sim_saltwedge',
      engine: 'estuary_saltwedge',
      icon: '🌊',
      tag: '河口水文密度流',
      title: '珠江口枯水期「咸潮上溯」与调水压咸动态机理',
      examPrompt: '【广东新高考高频真题】每年冬春枯水期（11月—次年3月），珠江口磨刀门水道常爆发严重咸潮，珠海、中山、澳门自来水取水口氯化物超标。水利部门常从上游天生桥/大藤峡水库紧急“调水压咸”。',
      decode: '陌生词「咸潮上溯 / 盐水楔」= 密度流 + 径流与潮流博弈！海水含盐度高、密度大于淡水，当枯水期河口径流减弱时，高密度咸水像楔子一样贴着河底向陆地倒灌，轻淡水浮在表层。',
      controls: [
        { key: 'runoff', label: '上游河川径流量（丰水↔枯水）', min: 10, max: 100, step: 5, default: 25, unit: '%' },
        { key: 'tide', label: '天文大潮 / 偏南顶托强度', min: 10, max: 100, step: 10, default: 80, unit: '%' },
        { key: 'flushDam', label: '🚿 启动上游水库「调水压咸」开闸泄洪', type: 'toggle', default: false },
      ],
      stages: [
        { title: '① 枯水期降水锐减，入海径流骤降', caption: '冬春季节华南降水偏少，珠江上游来水减少，河口水位下降，向外推挡海水的动力不足。' },
        { title: '② 密度差异驱动底层“盐水楔”倒灌', caption: '高盐度海水密度大于河水，在天文大潮与偏南风顶托下，沿河床底部向上游锲入形成显著分层。' },
        { title: '③ 咸水前锋突破城市自来水取水口', caption: '当枯水叠加采砂导致河床下切时，咸水上溯数十公里，饮用水变咸、农田盐渍化、工业锅炉腐蚀！' },
        { title: '④ 流域梯级水库“调水压咸”逼退咸潮', caption: '上游大藤峡等水库集中下泄淡水脉冲，抬高河口水位与流速，将底层盐水楔强力压回外海。' },
      ],
      chain: {
        el: '冬春枯水期径流减弱 + 海水高密度底层入侵 + 天文大潮/偏南风顶托 + 河道挖沙下切',
        pr: '河水外推力 < 海水潮汐与密度倒灌力 → 底层高盐“盐水楔”沿深槽向上游长驱直入',
        rs: '沿海河口取水口水质咸化，威胁珠三角/港澳饮水、农业灌溉与精密工业用水安全',
        hm: '远期修建上游骨干水库统一调度“调水压咸”、错峰抢淡蓄水（如竹银水库）、严禁河口无序采砂',
      },
      trap: '反常识易错点：咸潮入侵并非表层海水直接冲进来，而是「底层高密度咸水沿河床楔入、表层仍偏淡」（与直布罗陀海峡底层高盐外流同属密度流原理）！',
    },
    {
      id: 'sim_dune',
      engine: 'aeolian_dune',
      icon: '🏜️',
      tag: '风沙地貌动力学',
      title: '新月形沙丘迁移演化与「草方格沙障」固沙机理',
      examPrompt: '【新高考高频实验题】我国西北包兰铁路沙坡头段穿越腾格里沙漠，流动新月形沙丘在盛行风驱动下不断掩埋铁轨。工程人员铺设 1m×1m 麦草方格后，成功锁住流动沙丘。',
      decode: '陌生机制「沙丘如何整体移动」= 沙粒在缓迎风坡贴地跃移爬升 → 越过沙脊后风速骤减 → 在陡背风坡重力滑落堆积 → 迎风坡不断削低、背风坡不断前移，沙丘两翼顺风前伸！',
      controls: [
        { key: 'windSpeed', label: '盛行风风速', min: 20, max: 100, step: 10, default: 75, unit: '%' },
        { key: 'strawGrid', label: '🌾 在迎风坡铺设「麦草方格沙障」固沙', type: 'toggle', default: false },
      ],
      stages: [
        { title: '① 盛行风吹蚀迎风缓坡，沙粒跃移爬升', caption: '迎风坡坡度平缓（约10°–15°），受风力吹蚀，细沙颗粒以跳跃方式沿坡面向上搬运。' },
        { title: '② 翻越沙丘脊线，背风坡出现涡流减速', caption: '气流越过沙脊后空间突然开阔、风速急剧衰减，沙粒失去搬运动力在背风坡上部沉降。' },
        { title: '③ 超过休止角滑落，整座沙丘顺风迁移', caption: '背风坡变陡（约30°–34°）触发沙粒重力崩滑，两翼因沙体较薄移速更快而指向下风向！' },
        { title: '④ 铺设草方格增大粗糙度，截水固沙', caption: '开启草方格后：地表粗糙度剧增大幅削弱近地面风力，同时截留微弱雨水与沙粒，促使固沙植物扎根。' },
      ],
      chain: {
        el: '干旱区丰富沙源 + 强劲定向盛行风 + 地表植被稀疏摩擦力小',
        pr: '迎风缓坡风力吹蚀跃移 → 越脊风速骤降 → 背风陡坡重力滑落堆积 → 沙丘整体顺风前移',
        rs: '形成迎风缓、背风陡、两翼顺风前伸的新月形流动沙丘，威胁铁路、公路与绿洲农田',
        hm: '利用草方格/高立式沙障增加地表粗糙度降风速 + 截留水分培育耐旱灌草，实现工程与生物措施结合',
      },
      trap: '读图必杀口诀：「缓坡来风、陡坡去风；新月两角指下风！」——千万不要把新月形沙丘的凸面和凹面风向判断反了！',
    },
    {
      id: 'sim_oxbow',
      engine: 'fluvial_evolution',
      icon: '🏞️',
      tag: '流水动态演化',
      title: '自由河曲「裁弯取直」与牛轭湖形成百万年演化',
      examPrompt: '【新高考过程演化题】内蒙古呼伦贝尔草原莫尔格勒河与长江荆江段河道九曲回肠，卫星图上可见大量与主河道脱离的月牙形湖泊（牛轭湖）。请动态拆解其形成过程。',
      decode: '过程拆解：平坦地区下蚀弱、侧蚀强 → 惯性离心力导致凹岸持续侵蚀后退、凸岸泥沙淤积前伸 → 河曲颈部越来越窄 → 某次特大洪水直接冲溃狭颈“裁弯取直” → 旧河道两口淤塞成牛轭湖！',
      controls: [
        { key: 'floodPower', label: '汛期洪水冲刷强度', min: 20, max: 100, step: 10, default: 75, unit: '%' },
        { key: 'autoFlow', label: '🌊 水流泥沙粒子动画', type: 'toggle', default: true },
      ],
      stages: [
        { title: '① 平坦河谷侧蚀主导，微小弯曲放大', caption: '地形平坦流速较缓，河流下蚀减弱、侧蚀增强；水流受离心力偏向凹岸冲刷，凸岸流速慢发生泥沙堆积。' },
        { title: '② 凹岸后退、凸岸前伸，形成“Ω”形颈口', caption: '经漫长侵蚀与堆积，弯曲度不断增大，上下游两段凹岸背向侵蚀使中间的“河曲颈”极度变窄。' },
        { title: '③ 汛期特大洪水直冲破颈，完成裁弯取直', caption: '丰水期高水位洪水不再绕行漫长弯道，直接漫滩切穿狭颈形成阻力更小的新直河道！' },
        { title: '④ 新河道走水、旧弯两口淤塞成牛轭湖', caption: '主水流改走顺直新道后，废弃旧河道入口流速骤降被泥沙封堵，孤立残留为月牙形牛轭湖。' },
      ],
      chain: {
        el: '地势低平（下蚀弱侧蚀强）+ 弯道惯性离心力差异 + 周期性汛期洪水',
        pr: '凹岸侵蚀/凸岸堆积持续放大弯曲 → 河曲颈极度变窄 → 洪水破颈裁弯取直 → 旧道口淤堵孤立',
        rs: '形成顺直新主槽 + 独立月牙形牛轭湖湿地；人工裁弯取直（如荆江）可缩短航程并加快行洪',
        hm: '顺应河道演化：凸岸建聚落农田、凹岸修深水码头与护岸防洪堤；保留自然牛轭湖湿地调蓄洪水与护生态',
      },
      trap: '易错辨析：弯道河段起主导作用的是「惯性离心力（永远凹岸蚀、凸岸积）」，不要机械套用北半球地转偏向力右偏！',
    },
    {
      id: 'sim_permafrost',
      engine: 'cryosphere_permafrost',
      icon: '❄️',
      tag: '冻土与交通工程',
      title: '青藏铁路多年冻土热融滑塌与「热棒」黑科技原理',
      examPrompt: '【全国卷经典陌生黑科技题】青藏铁路穿过 550km 连续多年冻土区，路基两侧密布两米高银色金属管（热棒，内充液氨）。试解释热棒如何“只抽冷不传热”防止夏季路基冻胀融沉。',
      decode: '黑科技「热棒」= 单向高效热虹吸管！冬季地面气温低于地下冻土：管底液氨吸热汽化上升至地上散热片冷凝液化回流，把地下热量源源不断抽到冷空气中给冻土“蓄冷”；夏季气温高时停止循环，隔绝外界热量传入！',
      controls: [
        { key: 'isSummer', label: '☀️ 切换季节（冬季抽热蓄冷 ↔ 夏季高温考验）', type: 'toggle', default: false },
        { key: 'hasHeatPipes', label: '🔩 启用路基两侧「液氨热棒」保护', type: 'toggle', default: true },
      ],
      stages: [
        { title: '① 无保护状态下：夏季吸热引发冻土融沉', caption: '黑色沥青/碎石路基夏季强烈吸热，向下传导使活动层融化变深，冻土失稳导致铁轨严重波浪变形！' },
        { title: '② 冬季热棒启动：底部液氨吸热汽化上升', caption: '冬季高寒空气 (-15°C) 远冷于地下冻土 (-2°C)，热棒底部液氨吸收冻土热量沸腾成氨气快速上升。' },
        { title: '③ 地上散热片放热冷凝，液氨靠重力回流', caption: '氨气在露出地面的散热鳍片遇冷空气凝结放热变成液氨沿管壁流回地下，持续把冻土冻得更深更实！' },
        { title: '④ 夏季单向锁死：气态氨停滞，阻止热传导', caption: '夏季地表热而地下冷，底部液氨无法汽化对流，热棒自动停止工作，相当于给冻土穿上“单向保暖制冷衣”！' },
      ],
      chain: {
        el: '青藏高寒多年冻土冻融交替 + 冬季地温高于气温的温差梯度 + 液氨低沸点相变循环',
        pr: '冬季液氨底部吸热汽化上升→顶部散热冷凝回流(强力抽热蓄冷)；夏季上热下冷对流停止(阻断传热)',
        rs: '显著降低路基下方冻土温度、减薄夏季融化层，彻底消除铁轨冻胀与热融沉陷隐患',
        hm: '因地制宜融合“以桥代路 + 抛石通风路基 + 液氨热棒”，保护青藏高寒生态与藏羚羊迁徙通道',
      },
      trap: '高频设问陷阱：热棒**不需要接通电源**！它是靠「冬冷夏热温差 + 液氨相变重力回流」实现零能耗单向制冷的！',
    },
    {
      id: 'sim_karst',
      engine: 'karst_coastal',
      icon: '🕳️',
      tag: '喀斯特水文地貌',
      title: '喀斯特地下暗河溶蚀演化与云贵「雨多却缺水」之谜',
      examPrompt: '【区域地理反常题】贵州、广西喀斯特地区属亚热带季风气候，年降水量高达 1200–1600mm，但地表却频繁出现严重“工程性缺水”与石漠化。请动态展示其地表/地下双层水文结构。',
      decode: '核心机制：高温多雨加速含 CO₂ 弱酸性雨水沿可溶性石灰岩节理裂隙向下溶蚀 → 地表发育漏斗/落水洞/天坑，雨水迅速渗漏转入地下溶洞与暗河 → 形成“天上下大雨、地表留不住水、地下水深埋难用”的双层空间结构！',
      controls: [
        { key: 'rainIntensity', label: '季风降水与溶蚀强度', min: 20, max: 100, step: 10, default: 80, unit: '%' },
        { key: 'xrayRock', label: '🔍 透明灰岩剖面（透视地下暗河与溶洞）', type: 'toggle', default: true },
      ],
      stages: [
        { title: '① 湿热雨水沿石灰岩垂直裂隙入渗溶蚀', caption: '亚热带充沛降水吸收空气与土壤中 CO₂ 形成弱酸水，不断化学溶蚀 CaCO₃ 石灰岩裂隙。' },
        { title: '② 裂隙扩宽成落水洞，地表水迅速漏失', caption: '垂直溶蚀造就漏斗、洼地与落水洞，地表土层本就极薄且保水极差，降水很快垂直漏入地下深处。' },
        { title: '③ 地下水平溶洞贯通成巨大地下暗河', caption: '地下水到达不透水基岩面后沿水平通道强烈溶蚀，发育出溶洞、石钟乳、石笋与奔涌的地下暗河。' },
        { title: '④ 地表“雨多仍干旱”与石漠化防治', caption: '农田缺水易旱，若毁林开荒更会引发薄土冲刷裸岩（石漠化）→ 需封山育林 + 建表层微型水窖/抽提地下水。' },
      ],
      chain: {
        el: '巨厚可溶性石灰岩 + 垂直裂隙发育 + 亚热带湿热气候（高温多雨加速化学溶蚀）',
        pr: '含CO₂雨水沿裂隙垂直溶蚀成落水洞 → 地表水迅速漏失转入地下溶洞汇成地下暗河',
        rs: '地表峰丛洼地崎岖、土层极薄易石漠化、地表缺水；地下溶洞暗河水系发达但埋藏深开发难',
        hm: '退耕还林还草治理石漠化、修筑坡地小水窖集雨、因地制宜开发喀斯特地质旅游与特色立体农业',
      },
      trap: '高频陷阱：贵州缺水不是因为降水量少，而是因为「喀斯特裂隙渗漏严重 + 地形崎岖修大型水库极易漏水」导致的工程性/地质性缺水！',
    },
  ];

  // Intelligent Unseen-Exam Question Analyzer: matches best 3D physics engine OR builds custom Universal 4-Stage GeoSimDSL!
  function analyzeExamQuestion(rawText) {
    const text = (rawText || '').trim();
    if (!text) return BUILTIN_CASES[0];

    // Check if user pasted a direct GeoSimDSL JSON script!
    if (text.startsWith('{') && text.includes('"stages"')) {
      try {
        const parsed = JSON.parse(text);
        if (parsed && parsed.title) {
          return {
            id: parsed.id || 'custom_dsl_' + Date.now(),
            engine: parsed.engine || 'universal_dsl',
            icon: parsed.icon || '✨',
            tag: parsed.tag || 'AI 定制 3D 剧本',
            title: parsed.title,
            examPrompt: parsed.examPrompt || text.slice(0, 140),
            decode: parsed.decode || '由自定义 GeoSimDSL 动态剧本驱动',
            controls: parsed.controls || [{ key: 'intensity', label: '过程驱动强度', min: 10, max: 100, step: 10, default: 75, unit: '%' }],
            stages: parsed.stages || [{ title: '① 过程启动', caption: '自定义动态过程演示中' }],
            chain: parsed.chain || { el: '自定义要素', pr: '动态演变过程', rs: '空间结果', hm: '人地协调对策' },
            trap: parsed.trap || '结合题干图文提取关键时空阈值。',
            dsl: parsed.dsl || null,
          };
        }
      } catch {}
    }

    // Semantic Routing to the 6 Deep Parametric 3D Physics Engines
    if (/焚风|干热河谷|背风坡|山谷风|逆温|果园防冻|过山气流|地形雨/.test(text)) {
      const base = JSON.parse(JSON.stringify(BUILTIN_CASES[0]));
      base.id = 'q_' + Date.now();
      base.examPrompt = text;
      if (/山谷风|逆温|防冻|霜冻/.test(text)) base.controls[2].default = true;
      base.title = `真题动态拆解：${text.slice(0, 22).replace(/【.*?】/, '')}${text.length > 22 ? '…' : ''}`;
      return base;
    }
    if (/咸潮|盐水楔|河口倒灌|压咸|密度流|异重流|磨刀门/.test(text)) {
      const base = JSON.parse(JSON.stringify(BUILTIN_CASES[1]));
      base.id = 'q_' + Date.now();
      base.examPrompt = text;
      base.title = `真题动态拆解：${text.slice(0, 22).replace(/【.*?】/, '')}${text.length > 22 ? '…' : ''}`;
      return base;
    }
    if (/沙丘|草方格|风沙|跃移|包兰铁路|沙障|雅丹|荒漠化|沙漠/.test(text)) {
      const base = JSON.parse(JSON.stringify(BUILTIN_CASES[2]));
      base.id = 'q_' + Date.now();
      base.examPrompt = text;
      if (/草方格|沙障|固沙/.test(text)) base.controls[1].default = true;
      base.title = `真题动态拆解：${text.slice(0, 22).replace(/【.*?】/, '')}${text.length > 22 ? '…' : ''}`;
      return base;
    }
    if (/牛轭湖|裁弯取直|河曲|荆江|凹岸|凸岸|河流袭夺|曲流/.test(text)) {
      const base = JSON.parse(JSON.stringify(BUILTIN_CASES[3]));
      base.id = 'q_' + Date.now();
      base.examPrompt = text;
      base.title = `真题动态拆解：${text.slice(0, 22).replace(/【.*?】/, '')}${text.length > 22 ? '…' : ''}`;
      return base;
    }
    if (/热棒|冻土|热融|青藏铁路|液氨|冰川|冻胀|融沉|冰碛/.test(text)) {
      const base = JSON.parse(JSON.stringify(BUILTIN_CASES[4]));
      base.id = 'q_' + Date.now();
      base.examPrompt = text;
      base.title = `真题动态拆解：${text.slice(0, 22).replace(/【.*?】/, '')}${text.length > 22 ? '…' : ''}`;
      return base;
    }
    if (/喀斯特|暗河|溶洞|石漠化|落水洞|天坑|石灰岩|贵州缺水/.test(text)) {
      const base = JSON.parse(JSON.stringify(BUILTIN_CASES[5]));
      base.id = 'q_' + Date.now();
      base.examPrompt = text;
      base.title = `真题动态拆解：${text.slice(0, 22).replace(/【.*?】/, '')}${text.length > 22 ? '…' : ''}`;
      return base;
    }

    // Completely Unseen Novel Topic -> Auto-Synthesize Universal 3D Animated Flow & Terrain Scene (GeoSimDSL)!
    const shortTitle = text.replace(/[\r\n]+/g, ' ').slice(0, 24) + (text.length > 24 ? '…' : '');
    const isWater = /海|洋|河|湖|雾|水|潮|港|冰|雨|渔/.test(text);
    const isSolar = /光伏|太阳能|风电|电|热|温|光|碳|能/.test(text);
    const isAgri = /农|果|茶|粮|羊|牧|土|林|草|沙/.test(text);
    const flowCol = isSolar ? '#f59e0b' : isWater ? '#38bdf8' : isAgri ? '#22c55e' : '#a855f7';
    const baseCol = isWater ? '#0369a1' : isAgri ? '#3f6212' : '#475569';
    const domainTag = isSolar ? '能源与微气候新题' : isWater ? '水文与海洋新题' : isAgri ? '农业与生态新题' : '陌生综合机理新题';

    return {
      id: 'novel_' + Date.now(),
      engine: 'universal_dsl',
      icon: '🧪',
      tag: domainTag,
      title: `全新真题动态建模：${shortTitle}`,
      examPrompt: text,
      decode: `【陌生新概念破译】已自动提取本题核心空间维度（${domainTag}），将其拆解为「物质/能量输入源 → 地形/下垫面转换界面 → 局地微环境响应 → 人类工程/生态反馈」四阶段 3D 动态传导模型！如需更高精度定制几何体，点右侧「🤖 生成本题专属 3D 剧本提示词」粘回即可一键升级。`,
      controls: [
        { key: 'intensity', label: '核心自然驱动强度', min: 15, max: 100, step: 5, default: 75, unit: '%' },
        { key: 'humanMeasure', label: '🛠️ 开启人类工程干预/适应措施对比', type: 'toggle', default: true },
      ],
      stages: [
        { title: '① 提取题干空间基底与初始条件', caption: `定位本题区域下垫面（${isWater ? '水体/沿岸界面' : isAgri ? '土壤/植被下垫面' : '山地/地表基底'}）与主导自然背景条件。` },
        { title: '② 核心能量流 / 物质流开始传导', caption: `外力/气候/水文或人类活动驱动流沿着 3D 路径持续输运，在核心作用区产生能量或物质聚集。` },
        { title: '③ 触发关键局地微环境转折或反常', caption: `作用界面改变局地水热、风速或地形平衡，催生出题干描述的独特地理现象（常为高考设问核心！）。` },
        { title: '④ 形成最终空间格局与人地协调对策', caption: `总结该现象对人类生产生活的利弊影响，对应提出因地制宜的工程/生态可持续对策。` },
      ],
      chain: {
        el: `题干核心自然/人文驱动因子（${domainTag}）`,
        pr: '自然能量/物质流与局地下垫面相互作用 → 打破原有水热/地形平衡 → 引发链式演化',
        rs: '形成题干所述的新奇微观地理景观、微气候或产业布局现象',
        hm: '顺应自然规律设计低成本工程/生态干预措施，实现趋利避害与可持续发展',
      },
      trap: '面对没见过的陌生新题：80% 的得分藏在「把陌生名词翻译成水、热、风、土、地形五个底层变量如何增减」的因果链里！',
      dsl: {
        terrainColor: baseCol,
        flowColor: flowCol,
        accentColor: isSolar ? '#facc15' : '#38bdf8',
        nodeLabels: ['输入驱动源', '核心转换界面', '局地响应结果'],
      },
    };
  }

  /** Build & Animate ANY of the 6 Deep Parametric 3D Engines OR Universal GeoSimDSL inside a Three.js stage! */
  function mountSimulation3D(stage, simCase, runtimeParams, getProgressFn) {
    const root = new THREE.Group();
    stage.scene.add(root);

    const animItems = { particles: [], ribbons: [], dynamicMeshes: {} };
    const tex = window.GeoLab.tex;
    const makeLbl = window.GeoLab.make3DLabel;

    function addBasePlate(w = 11, d = 6.2, h = 0.7, col = 0x1e293b) {
      const base = new THREE.Mesh(
        new THREE.BoxGeometry(w, h, d),
        new THREE.MeshStandardMaterial({ color: col, roughness: 0.9, metalness: 0.08 })
      );
      base.position.y = -1.6;
      base.receiveShadow = true;
      root.add(base);
    }

    function addFlowParticles(curve, count, colorHex, size = 0.095, speed = 0.28, colorFn = null) {
      const geo = new THREE.SphereGeometry(size, 10, 10);
      for (let i = 0; i < count; i++) {
        const mat = new THREE.MeshBasicMaterial({ color: colorHex });
        const m = new THREE.Mesh(geo, mat);
        root.add(m);
        animItems.particles.push({ mesh: m, curve, t: i / count, speed, colorFn });
      }
      // Subtle translucent guide tube
      const tube = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 48, size * 0.35, 8, false),
        new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.25 })
      );
      root.add(tube);
    }

    const eng = simCase.engine;

    if (eng === 'orographic_foehn') {
      // === ENGINE 1: OROGRAPHIC FOEHN WIND / VALLEY INVERSION ===
      addBasePlate(11.4, 5.8, 0.8, 0x262626);
      const peakH = ((runtimeParams.peakH || 3000) / 3000) * 3.0;
      const isNight = !!runtimeParams.nightInversion;

      // Sculpted 3D mountain ridge spanning Z
      const mGeo = new THREE.PlaneGeometry(11.2, 5.6, 56, 24);
      mGeo.rotateX(-Math.PI / 2);
      const pos = mGeo.attributes.position;
      const colors = [];
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i), z = pos.getZ(i);
        const ridge = Math.exp(-Math.pow(x / 2.2, 2)) * peakH * (0.88 + 0.14 * Math.sin(z * 1.4));
        const valley = isNight ? -0.35 * Math.exp(-Math.pow((x - 3.6) / 1.5, 2)) : 0;
        const y = -1.2 + ridge + valley;
        pos.setY(i, y);
        // Windward lush green (x < 0) vs Leeward arid ochre/red (x > 0.6) vs snow peak
        const c = new THREE.Color();
        if (y > -1.2 + peakH * 0.78) c.setHex(0xe2e8f0);
        else if (x < -0.2) c.setHex(0x15803d);
        else if (x < 0.7) c.setHex(0x65a30d);
        else c.setHex(isNight ? 0x334155 : 0xb45309);
        colors.push(c.r, c.g, c.b);
      }
      mGeo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
      mGeo.computeVertexNormals();
      const mtn = new THREE.Mesh(mGeo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, bumpMap: tex.bump('mtn', 0.8), bumpScale: 0.08 }));
      root.add(mtn);

      if (!isNight) {
        // Moist windward -> cloud & rain -> hot red leeward plunge!
        const c1 = new THREE.CatmullRomCurve3([
          new THREE.Vector3(-5.2, -0.5, 0), new THREE.Vector3(-2.6, 0.2, 0),
          new THREE.Vector3(-0.9, peakH - 0.6, 0), new THREE.Vector3(0.2, peakH - 0.35, 0),
          new THREE.Vector3(1.8, 0.35, 0), new THREE.Vector3(4.8, -0.65, 0),
        ]);
        const c2 = new THREE.CatmullRomCurve3([
          new THREE.Vector3(-5.2, -0.3, 1.3), new THREE.Vector3(-2.4, 0.4, 1.2),
          new THREE.Vector3(-0.7, peakH - 0.5, 1.1), new THREE.Vector3(0.4, peakH - 0.3, 1.1),
          new THREE.Vector3(2.0, 0.4, 1.2), new THREE.Vector3(4.8, -0.55, 1.3),
        ]);
        const tempColor = (t, mat) => {
          if (t < 0.42) mat.color.setHex(0x38bdf8); // Cool moist blue
          else if (t < 0.56) mat.color.setHex(0xe0f2fe); // Condensation cloud white
          else if (t < 0.75) mat.color.setHex(0xf97316); // Warming dry orange
          else mat.color.setHex(0xef4444); // Hot dry Foehn red!
        };
        addFlowParticles(c1, 16, 0x38bdf8, 0.11, 0.22, tempColor);
        addFlowParticles(c2, 12, 0x38bdf8, 0.09, 0.20, tempColor);

        // Windward clouds + rain droplets
        const cloudGrp = new THREE.Group();
        [[-1.8, peakH - 0.55, -0.5], [-1.3, peakH - 0.35, 0.3], [-2.1, peakH - 0.65, 0.8]].forEach(([x, y, z]) => {
          const puff = new THREE.Mesh(new THREE.SphereGeometry(0.55, 14, 12), new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.9, transparent: true, opacity: 0.86 }));
          puff.scale.set(1.4, 0.65, 1.0);
          puff.position.set(x, y, z);
          cloudGrp.add(puff);
        });
        root.add(cloudGrp);

        // Falling rain streaks on windward slope
        for (let r = 0; r < 24; r++) {
          const rx = -3.0 + Math.random() * 2.0, rz = (Math.random() - 0.5) * 3.2;
          const drop = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.25, 5), new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.75 }));
          drop.position.set(rx, peakH - 0.9 - Math.random() * 1.4, rz);
          root.add(drop);
          animItems.particles.push({ drop, topY: peakH - 0.7, botY: -1.1, speed: 1.6 + Math.random() * 0.7 });
        }

        const l1 = makeLbl('迎风坡湿绝热 (-0.6°C/100米·降雨)', { border: '#38bdf8', scale: 0.0046 });
        l1.position.set(-2.1, peakH + 0.45, 0); root.add(l1);
        const l2 = makeLbl('背风坡干绝热 (+1.0°C/100米·焚风!)', { border: '#ef4444', color: '#fecaca', scale: 0.0046 });
        l2.position.set(2.1, peakH + 0.1, 0); root.add(l2);
      } else {
        // Night Mountain Breeze & Valley Frost Inversion!
        const coldDown = new THREE.CatmullRomCurve3([
          new THREE.Vector3(0.4, peakH - 0.6, 0), new THREE.Vector3(1.8, 0.1, 0), new THREE.Vector3(3.5, -1.15, 0),
        ]);
        addFlowParticles(coldDown, 14, 0x60a5fa, 0.10, 0.22);
        // Translucent Cold Air Pool at Valley Floor
        const coldPool = new THREE.Mesh(
          new THREE.BoxGeometry(3.4, 0.7, 5.2),
          new THREE.MeshBasicMaterial({ color: 0x3b82f6, transparent: true, opacity: 0.34 })
        );
        coldPool.position.set(3.6, -1.1, 0);
        root.add(coldPool);
        // Warm Mid-Slope Orchard Belt Indicator
        const warmBand = new THREE.Mesh(
          new THREE.BoxGeometry(1.5, 0.35, 5.2),
          new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.42 })
        );
        warmBand.position.set(1.7, 0.05, 0);
        root.add(warmBand);

        const l1 = makeLbl('❄️ 夜间冷空气沿坡下沉堆积谷底(冻害区)', { border: '#3b82f6', scale: 0.0055 });
        l1.position.set(3.4, -0.25, 0); root.add(l1);
        const l2 = makeLbl('🍊 半山腰逆温暖带（果园防霜最佳带！）', { border: '#f59e0b', color: '#fef08a', scale: 0.0055 });
        l2.position.set(1.5, 1.3, 0); root.add(l2);
      }
    } else if (eng === 'estuary_saltwedge') {
      // === ENGINE 2: ESTUARY SALTWATER INTRUSION (PEARL RIVER DELTA SALT WEDGE!) ===
      addBasePlate(11.4, 4.4, 0.6, 0x334155);
      const runoff = (runtimeParams.runoff || 25) / 100;
      const tide = (runtimeParams.tide || 80) / 100;
      const flush = !!runtimeParams.flushDam;
      const effectiveRunoff = flush ? Math.min(1, runoff + 0.68) : runoff;
      // Intrusion distance from right (sea x=+5.4) toward left (upstream x=-5.0)
      const wedgeLen = Math.max(1.4, Math.min(9.2, (1.15 - effectiveRunoff) * 7.6 + tide * 2.2));

      // Riverbank walls (cutaway translucent front)
      const backWall = new THREE.Mesh(new THREE.BoxGeometry(11.4, 2.8, 0.4), new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.9 }));
      backWall.position.set(0, -0.1, -2.0);
      root.add(backWall);

      // Upper Freshwater Layer (Light cyan-teal)
      const freshMesh = new THREE.Mesh(
        new THREE.BoxGeometry(11.2, 1.55, 3.6),
        new THREE.MeshPhongMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.42, shininess: 80 })
      );
      freshMesh.position.set(0, -0.42, 0);
      root.add(freshMesh);

      // Lower Dense Saltwater Wedge (Deep Indigo Triangular Prism intruding upstream along bed!)
      const wedgeShape = new THREE.Shape();
      wedgeShape.moveTo(0, 0);
      wedgeShape.lineTo(wedgeLen, 0);
      wedgeShape.lineTo(wedgeLen, 1.18);
      wedgeShape.quadraticCurveTo(wedgeLen * 0.45, 0.72, 0, 0);
      const wedgeGeo = new THREE.ExtrudeGeometry(wedgeShape, { depth: 3.45, bevelEnabled: false });
      const wedgeMesh = new THREE.Mesh(
        wedgeGeo,
        new THREE.MeshPhongMaterial({ color: 0x1e3a8a, emissive: 0x1d4ed8, emissiveIntensity: 0.3, transparent: true, opacity: 0.82 })
      );
      wedgeMesh.position.set(5.5 - wedgeLen, -1.25, -1.72);
      root.add(wedgeMesh);

      // City Water Intake Tower at x = -1.6!
      const intakeX = -1.6;
      const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 2.1, 14), new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 }));
      tower.position.set(intakeX, -0.2, 0);
      root.add(tower);
      const isSalted = (5.5 - wedgeLen) < (intakeX + 0.4);
      const alarmRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.45, 0.05, 10, 24),
        new THREE.MeshBasicMaterial({ color: isSalted ? 0xef4444 : 0x10b981 })
      );
      alarmRing.rotation.x = Math.PI / 2;
      alarmRing.position.set(intakeX, 0.9, 0);
      root.add(alarmRing);

      // Freshwater seaward particles (left -> right on surface)
      const freshCurve = new THREE.CatmullRomCurve3([new THREE.Vector3(-5.2, 0.15, 0.4), new THREE.Vector3(0, 0.18, 0.4), new THREE.Vector3(5.2, 0.15, 0.4)]);
      addFlowParticles(freshCurve, flush ? 18 : 10, 0x7dd3fc, 0.085, 0.16 + effectiveRunoff * 0.35);

      // Dense Saltwater upstream wedge intrusion particles (right -> left along bottom)
      const saltCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(5.2, -0.95, 0.2),
        new THREE.Vector3(5.5 - wedgeLen * 0.5, -1.0, 0.2),
        new THREE.Vector3(5.5 - wedgeLen * 0.9, -1.12, 0.2),
      ]);
      addFlowParticles(saltCurve, 14, 0xf43f5e, 0.085, flush ? 0.08 : 0.25);

      const lFresh = makeLbl(flush ? '🚿 上游水库开闸调水压咸！径流激增' : '💧 表层淡水径流（密度小·向外海流）', { border: '#38bdf8', scale: 0.0055 });
      lFresh.position.set(-2.2, 1.75, 0); root.add(lFresh);
      const lSalt = makeLbl('🧂 底层高密度咸水楔（倒灌上溯！）', { border: '#f43f5e', color: '#fecdd3', scale: 0.0055 });
      lSalt.position.set(2.7, -0.05, 1.3); root.add(lSalt);
      const lTown = makeLbl(isSalted ? '⚠️ 珠海/中山取水口遭遇咸潮入侵！' : '✅ 淡水压咸成功 · 取水口安全', { border: isSalted ? '#ef4444' : '#10b981', color: isSalted ? '#fecaca' : '#a7f3d0', scale: 0.0056 });
      lTown.position.set(intakeX, 1.15, 0.6); root.add(lTown);
    } else if (eng === 'aeolian_dune') {
      // === ENGINE 3: BARCHAN SAND DUNE MIGRATION & STRAW CHECKERBOARDS ===
      addBasePlate(11.4, 6.2, 0.6, 0x92400e);
      const straw = !!runtimeParams.strawGrid;
      const spd = ((runtimeParams.windSpeed || 75) / 100) * (straw ? 0.28 : 1.0);

      // Desert floor
      const floor = new THREE.Mesh(
        new THREE.PlaneGeometry(11.2, 6.0),
        new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.95, map: tex.soil('sand', '#d99b43', '#b45309', '#fde68a') })
      );
      floor.rotation.x = -Math.PI / 2;
      floor.position.y = -1.28;
      root.add(floor);

      // Sculpted 3D Crescent Barchan Dune Group (migrates downwind with timeline progress!)
      const duneGroup = new THREE.Group();
      const dGeo = new THREE.PlaneGeometry(5.6, 4.8, 44, 38);
      dGeo.rotateX(-Math.PI / 2);
      const dp = dGeo.attributes.position;
      for (let i = 0; i < dp.count; i++) {
        const x = dp.getX(i), z = dp.getZ(i);
        // Crescent bow: windward gentle slope (x < 0.6), steep concave slip face (x > 0.6) with two horns extending right!
        const hornCurve = 0.55 + 0.32 * z * z;
        const dx = x - hornCurve;
        let h = 0;
        if (dx <= 0) h = Math.exp(-Math.pow(dx / 1.9, 2)) * Math.exp(-Math.pow(z / 1.85, 2)) * 2.0;
        else h = Math.exp(-Math.pow(dx / 0.52, 2)) * Math.exp(-Math.pow(z / 1.85, 2)) * 2.0;
        dp.setY(i, Math.max(0, h - 0.04));
      }
      dGeo.computeVertexNormals();
      const duneMesh = new THREE.Mesh(dGeo, new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.88, bumpMap: tex.bump('dune', 0.6), bumpScale: 0.05 }));
      duneMesh.position.y = -1.28;
      duneGroup.add(duneMesh);

      // Optional 3D Straw Checkerboard Grid overlaid right on windward slope!
      if (straw) {
        const strawMat = new THREE.LineBasicMaterial({ color: 0xfef08a });
        for (let sx = -2.2; sx <= 0.4; sx += 0.35) {
          const pts = [];
          for (let sz = -1.6; sz <= 1.6; sz += 0.2) {
            const dx = sx - (0.55 + 0.32 * sz * sz);
            const h = dx <= 0 ? Math.exp(-Math.pow(dx / 1.9, 2)) * Math.exp(-Math.pow(sz / 1.85, 2)) * 2.0 : 0;
            pts.push(new THREE.Vector3(sx, -1.24 + h, sz));
          }
          duneGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), strawMat));
        }
        for (let sz = -1.5; sz <= 1.5; sz += 0.35) {
          const pts = [];
          for (let sx = -2.2; sx <= 0.4; sx += 0.2) {
            const dx = sx - (0.55 + 0.32 * sz * sz);
            const h = dx <= 0 ? Math.exp(-Math.pow(dx / 1.9, 2)) * Math.exp(-Math.pow(sz / 1.85, 2)) * 2.0 : 0;
            pts.push(new THREE.Vector3(sx, -1.24 + h, sz));
          }
          duneGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), strawMat));
        }
      }
      root.add(duneGroup);
      animItems.dynamicMeshes.dune = { group: duneGroup, straw };

      // Saltating sand particles flying up windward slope & tumbling down steep slip face
      [-1.0, 0, 1.0].forEach((zOff) => {
        const sc = new THREE.CatmullRomCurve3([
          new THREE.Vector3(-4.6, -1.0, zOff), new THREE.Vector3(-1.5, -0.2, zOff),
          new THREE.Vector3(0.4, 0.85, zOff), new THREE.Vector3(1.5, -0.95, zOff), new THREE.Vector3(4.2, -1.1, zOff),
        ]);
        addFlowParticles(sc, straw ? 5 : 14, 0xfde047, 0.065, 0.14 + spd * 0.32);
      });

      const l1 = makeLbl('💨 盛行风向 → 缓迎风坡(侵蚀跃移)', { border: '#fbbf24', scale: 0.0055 });
      l1.position.set(-2.7, 1.5, 0); root.add(l1);
      const l2 = makeLbl(straw ? '🌾 草方格增大粗糙度 · 沙丘已被锁死！' : '陡背风坡(滑落堆积) · 两翼指下风→', { border: straw ? '#22c55e' : '#f97316', scale: 0.0055 });
      l2.position.set(2.4, 1.5, 0); root.add(l2);
    } else if (eng === 'fluvial_evolution') {
      // === ENGINE 4: MEANDER CUTOFF -> OXBOW LAKE EVOLUTION ===
      addBasePlate(11.4, 6.2, 0.6, 0x365314);
      const plain = new THREE.Mesh(
        new THREE.PlaneGeometry(11.2, 6.0),
        new THREE.MeshStandardMaterial({ color: 0x4d7c0f, roughness: 0.9, map: tex.soil('grass', '#4d7c0f', '#3f6212', '#84cc16') })
      );
      plain.rotation.x = -Math.PI / 2;
      plain.position.y = -1.27;
      root.add(plain);

      // Old Omega Meander Loop (gradually isolates as oxbow lake when progress > 0.65!)
      const loopCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-5.0, -1.21, 0.5),
        new THREE.Vector3(-1.4, -1.21, 0.4),
        new THREE.Vector3(-1.9, -1.21, -2.0),
        new THREE.Vector3(0.2, -1.21, -2.4),
        new THREE.Vector3(2.0, -1.21, -1.7),
        new THREE.Vector3(1.2, -1.21, 0.4),
        new THREE.Vector3(5.0, -1.21, 0.5),
      ]);
      const loopMesh = new THREE.Mesh(
        new THREE.TubeGeometry(loopCurve, 80, 0.36, 10, false),
        new THREE.MeshPhongMaterial({ color: 0x0284c7, map: tex.water(), shininess: 90 })
      );
      loopMesh.scale.y = 0.22;
      loopMesh.position.y = -0.96;
      root.add(loopMesh);

      // Cutoff Straight Channel (emerges when progress >= 0.55!)
      const cutCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-5.0, -1.20, 0.5), new THREE.Vector3(-1.4, -1.20, 0.42),
        new THREE.Vector3(0.0, -1.20, 0.42), new THREE.Vector3(1.2, -1.20, 0.42), new THREE.Vector3(5.0, -1.20, 0.5),
      ]);
      const cutMesh = new THREE.Mesh(
        new THREE.TubeGeometry(cutCurve, 48, 0.38, 10, false),
        new THREE.MeshPhongMaterial({ color: 0x0ea5e9, shininess: 95, transparent: true, opacity: 0.0 })
      );
      cutMesh.scale.y = 0.24;
      cutMesh.position.y = -0.93;
      root.add(cutMesh);

      // Silt Plugs sealing off old oxbow loop after cutoff!
      const plugMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.95 });
      const plug1 = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.5, 0.25, 12), plugMat);
      plug1.position.set(-1.55, -1.24, -0.25); plug1.visible = false; root.add(plug1);
      const plug2 = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.5, 0.25, 12), plugMat);
      plug2.position.set(1.45, -1.24, -0.25); plug2.visible = false; root.add(plug2);

      animItems.dynamicMeshes.oxbow = { cutMesh, plug1, plug2, loopMesh };
      addFlowParticles(loopCurve, 14, 0xbae6fd, 0.08, 0.18);
      addFlowParticles(cutCurve, 12, 0x38bdf8, 0.085, 0.32);

      const l1 = makeLbl('凹岸持续侵蚀 → 河曲颈变窄', { border: '#f97316', scale: 0.0055 });
      l1.position.set(0, 0.6, -2.1); root.add(l1);
      const l2 = makeLbl('🌊 洪水破颈「裁弯取直」→ 遗留牛轭湖', { border: '#38bdf8', scale: 0.0056 });
      l2.position.set(0, 1.35, 0.5); root.add(l2);
    } else if (eng === 'cryosphere_permafrost') {
      // === ENGINE 5: PERMAFROST + QINGHAI-TIBET AMMONIA THERMOSYPHON HEAT PIPES ===
      const isSummer = !!runtimeParams.isSummer;
      const hasPipes = runtimeParams.hasHeatPipes !== false;
      const thawDepth = isSummer ? (hasPipes ? 0.55 : 1.45) : 0.25;

      // Deep Frozen Permafrost Layer (Icy Blue-Slate)
      const frozen = new THREE.Mesh(
        new THREE.BoxGeometry(10.6, 2.2, 5.2),
        new THREE.MeshStandardMaterial({ color: 0x0c4a6e, roughness: 0.7, map: tex.rock('ice', '#0c4a6e', '#38bdf8', 0.2, 8) })
      );
      frozen.position.set(0, -1.7, 0);
      root.add(frozen);

      // Active Thaw Layer (Muddy Brown - deepens dangerously without heat pipes in summer!)
      const thaw = new THREE.Mesh(
        new THREE.BoxGeometry(10.62, thawDepth, 5.22),
        new THREE.MeshStandardMaterial({ color: isSummer && !hasPipes ? 0x78350f : 0x475569, roughness: 0.92 })
      );
      thaw.position.set(0, -0.6 - thawDepth * 0.5 + 0.35, 0);
      root.add(thaw);

      // Railway Embankment + Steel Tracks (sags visibly if Summer + NO heat pipes!)
      const embGeo = new THREE.BoxGeometry(10.4, 0.7, 2.0, 20, 2, 2);
      if (isSummer && !hasPipes) {
        const ep = embGeo.attributes.position;
        for (let i = 0; i < ep.count; i++) {
          const x = ep.getX(i);
          ep.setY(i, ep.getY(i) - 0.35 * Math.sin((x + 5) * 0.9) * Math.exp(-Math.pow(x / 4, 2)));
        }
        embGeo.computeVertexNormals();
      }
      const emb = new THREE.Mesh(embGeo, new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.9 }));
      emb.position.set(0, 0.05, 0);
      root.add(emb);
      [-0.45, 0.45].forEach((rz) => {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(10.4, 0.08, 0.08), new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.85, roughness: 0.25 }));
        rail.position.set(0, isSummer && !hasPipes ? 0.3 : 0.44, rz);
        root.add(rail);
      });

      // Thermosyphon Heat Pipes along both sides!
      if (hasPipes) {
        [-3.2, -1.1, 1.1, 3.2].forEach((px) => {
          [-1.35, 1.35].forEach((pz) => {
            const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 3.6, 12), new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.7, roughness: 0.25 }));
            pipe.position.set(px, 0.2, pz);
            root.add(pipe);
            // Cooling fins on top
            for (let f = 0; f < 4; f++) {
              const fin = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.04, 12), new THREE.MeshStandardMaterial({ color: isSummer ? 0x94a3b8 : 0x38bdf8, metalness: 0.6 }));
              fin.position.set(px, 1.35 + f * 0.18, pz);
              root.add(fin);
            }
            // In Winter: animated rising warm vapor (red/orange) & falling condensed cold ammonia (cyan)!
            if (!isSummer) {
              const upC = new THREE.CatmullRomCurve3([new THREE.Vector3(px, -1.4, pz + 0.16), new THREE.Vector3(px, 1.7, pz + 0.16)]);
              addFlowParticles(upC, 4, 0xf97316, 0.065, 0.38);
            }
          });
        });
      }

      const l1 = makeLbl(
        !hasPipes && isSummer ? '⚠️ 无热棒保护：夏季冻土热融，路基严重沉陷变形！' :
        !isSummer && hasPipes ? '❄️ 冬季启动：液氨汽化上升散热，强力抽出地下热量蓄冷！' :
        '☀️ 夏季自动锁死：单向阻断外界高温传入冻土层！',
        { border: (!hasPipes && isSummer) ? '#ef4444' : '#38bdf8', scale: 0.0056 }
      );
      l1.position.set(0, 2.75, 0); root.add(l1);
    } else if (eng === 'karst_coastal') {
      // === ENGINE 6: KARST LIMESTONE DISSOLUTION & SUBTERRANEAN DARK RIVER ===
      const xray = runtimeParams.xrayRock !== false;
      const limestone = new THREE.Mesh(
        new THREE.BoxGeometry(10.4, 3.2, 5.0),
        new THREE.MeshStandardMaterial({
          color: 0x94a3b8, roughness: 0.85, map: tex.rock('lime', '#94a3b8', '#cbd5e1', 0.25, 12),
          transparent: xray, opacity: xray ? 0.34 : 0.96,
        })
      );
      limestone.position.set(0, -0.35, 0);
      root.add(limestone);

      // Surface Karst Cone Peaks (峰丛)
      [[-3.2, 1.7, -0.8], [-1.0, 2.0, 0.7], [1.6, 1.8, -0.6], [3.5, 1.6, 0.6]].forEach(([x, h, z]) => {
        const pk = new THREE.Mesh(new THREE.ConeGeometry(1.15, h, 7), new THREE.MeshStandardMaterial({ color: 0x4d7c0f, roughness: 0.9 }));
        pk.position.set(x, 1.25 + h * 0.4, z);
        root.add(pk);
      });

      // Vertical Sinkhole Channels + Glowing Subterranean Dark River!
      const darkRivCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-4.8, -1.25, 0.2), new THREE.Vector3(-1.5, -1.35, 0.5),
        new THREE.Vector3(1.8, -1.42, -0.2), new THREE.Vector3(5.0, -1.52, 0.1),
      ]);
      const darkRiv = new THREE.Mesh(
        new THREE.TubeGeometry(darkRivCurve, 56, 0.35, 12, false),
        new THREE.MeshBasicMaterial({ color: 0x0284c7 })
      );
      root.add(darkRiv);
      addFlowParticles(darkRivCurve, 16, 0x7dd3fc, 0.10, 0.32);

      // Vertical Rain Percolation Streams through Sinkholes!
      [-2.2, 0.3, 2.5].forEach((sx) => {
        const sinkC = new THREE.CatmullRomCurve3([new THREE.Vector3(sx, 1.35, 0.2), new THREE.Vector3(sx, -0.1, 0.2), new THREE.Vector3(sx + 0.15, -1.35, 0.2)]);
        addFlowParticles(sinkC, 6, 0x38bdf8, 0.075, 0.34);
      });

      const l1 = makeLbl('🌧️ 表层峰丛洼地与落水洞（雨水迅速下渗漏失！）', { border: '#22c55e', scale: 0.0055 });
      l1.position.set(0, 2.9, 0); root.add(l1);
      const l2 = makeLbl('🌊 地下溶洞与深埋暗河（云贵雨多却地表缺水根源）', { border: '#38bdf8', scale: 0.0055 });
      l2.position.set(0.3, -0.55, 1.6); root.add(l2);
    } else {
      // === ENGINE 7: UNIVERSAL GeoSimDSL ANIMATED 3D PROCESS SYNTHESIZER (FOR ANY UNSEEN NOVEL EXAM TOPIC!) ===
      const dsl = simCase.dsl || { terrainColor: '#334155', flowColor: '#38bdf8', accentColor: '#facc15', nodeLabels: ['输入驱动源', '核心转换界面', '局地空间结果'] };
      const intensity = (runtimeParams.intensity || 75) / 100;
      const measureOn = runtimeParams.humanMeasure !== false;
      addBasePlate(11.2, 5.6, 0.7, new THREE.Color(dsl.terrainColor).getHex());

      // Sculpted procedural landscape platform
      const pGeo = new THREE.PlaneGeometry(11.0, 5.4, 36, 20);
      pGeo.rotateX(-Math.PI / 2);
      const pp = pGeo.attributes.position;
      for (let i = 0; i < pp.count; i++) {
        const x = pp.getX(i), z = pp.getZ(i);
        pp.setY(i, -1.2 + Math.sin(x * 0.55) * 0.55 + Math.cos(z * 0.8) * 0.25);
      }
      pGeo.computeVertexNormals();
      root.add(new THREE.Mesh(pGeo, new THREE.MeshStandardMaterial({ color: dsl.terrainColor, roughness: 0.85, bumpMap: tex.bump('gen', 0.6), bumpScale: 0.06 })));

      // 3 Glowing Process Nodes connected by dynamic multi-lane particle ribbons!
      const nodesPos = [new THREE.Vector3(-3.8, 0.3, 0), new THREE.Vector3(0, 1.1, 0), new THREE.Vector3(3.8, 0.4, 0)];
      const nCols = [dsl.flowColor, dsl.accentColor, measureOn ? '#10b981' : '#f43f5e'];
      nodesPos.forEach((np, i) => {
        const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 1), new THREE.MeshStandardMaterial({ color: nCols[i], emissive: nCols[i], emissiveIntensity: 0.45, roughness: 0.25 }));
        orb.position.copy(np);
        root.add(orb);
        const lb = makeLbl(`${['①', '②', '③'][i]} ${(dsl.nodeLabels && dsl.nodeLabels[i]) || '节点'}`, { border: nCols[i], scale: 0.0056 });
        lb.position.set(np.x, np.y + 0.95, np.z);
        root.add(lb);
      });
      const mainFlow = new THREE.CatmullRomCurve3([nodesPos[0], new THREE.Vector3(-1.8, 1.45, 0.4), nodesPos[1], new THREE.Vector3(1.9, 1.35, -0.4), nodesPos[2]]);
      addFlowParticles(mainFlow, 16, new THREE.Color(dsl.flowColor).getHex(), 0.095, 0.16 + intensity * 0.28);

      if (measureOn) {
        const fbFlow = new THREE.CatmullRomCurve3([nodesPos[2], new THREE.Vector3(1.8, -0.45, 1.2), nodesPos[1], new THREE.Vector3(-1.8, -0.45, 1.2), nodesPos[0]]);
        addFlowParticles(fbFlow, 10, 0x10b981, 0.075, 0.22);
      }
    }

    // Per-frame animation callback wired to stage!
    function tick(dt) {
      const prog = getProgressFn ? getProgressFn() : 0.5;
      animItems.particles.forEach((p) => {
        if (p.drop) {
          p.drop.position.y -= dt * p.speed;
          if (p.drop.position.y < p.botY) p.drop.position.y = p.topY;
        } else if (p.curve) {
          p.t = (p.t + dt * p.speed) % 1;
          p.curve.getPointAt(p.t, p.mesh.position);
          if (p.colorFn) p.colorFn(p.t, p.mesh.material);
        }
      });
      if (animItems.dynamicMeshes.dune) {
        const d = animItems.dynamicMeshes.dune;
        d.group.position.x = d.straw ? -0.4 : (-1.6 + prog * 3.0);
      }
      if (animItems.dynamicMeshes.oxbow) {
        const ox = animItems.dynamicMeshes.oxbow;
        const cutOpacity = prog > 0.52 ? Math.min(1, (prog - 0.52) / 0.25) : 0;
        ox.cutMesh.material.opacity = cutOpacity;
        ox.plug1.visible = prog > 0.72;
        ox.plug2.visible = prog > 0.72;
      }
    }

    return {
      tick,
      dispose() { stage.scene.remove(root); },
    };
  }

  window.GeoLabExamSimEngine = {
    BUILTIN_CASES,
    analyzeExamQuestion,
    mountSimulation3D,
  };
})();
