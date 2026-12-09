/* Studio Sandbox Fusion Module: 3 Precision Mind Maps + 8 Blind-Layer Gaokao Deduction Challenges + 2.5D Acrylic Layers & 30°N Cross-Section Probe */
(function () {
  const MIND_MAPS = [
    {
      id: 'mm1',
      title: '① 精准导图：降水量 × 气候带 × 洋流 × 非地带性反常',
      source: '选必1《自然地理基础》+ 北斗地图册',
      branches: [
        {
          head: '一、冬夏海陆气压中心反转与季风转向',
          nodes: [
            { title: '1月亚洲高压(1036hPa) vs 7月印度低压(996hPa)', detail: '冬季陆冷切断副极地低压保留阿留申/冰岛低压→吹寒冷干燥西北/东北季风；夏季陆热切断副高保留夏威夷/亚速尔高压→吹暖湿东南/西南季风。', targetMod: 'world-geography', latLon: [36, 108] },
            { title: '北印度洋季风洋流“冬逆夏顺”', detail: '7月西南季风驱动顺时针流动（索马里沿岸离岸风冷水上泛成寒流！）；1月东北季风驱动逆时针流动。', targetMod: 'world-geography', latLon: [12, 66] },
            { title: '东非高原野生动物南北迁徙', detail: '赤道低压带 7月北移（马萨伊马拉湿季草茂），1月南移（塞伦盖蒂湿季）→ 角马追逐水草南北大迁徙。', targetMod: 'world-geography', latLon: [-1.5, 35.5] },
          ],
        },
        {
          head: '二、同纬度/非地带性四大高考“反常杀手”',
          nodes: [
            { title: '20°N–30°N：撒哈拉荒漠 vs 华南广东绿洲', detail: '同处北回归线：北非终年受副高下沉+信风成荒漠；华南因海陆热力性质差异切断副高，盛行湿润夏季风成亚热带常绿阔叶林。', targetMod: 'gis-overlay', latLon: [23.4, 113.3] },
            { title: '西欧温带海洋性深延 vs 北美落基山窄带', detail: '西欧有北大西洋暖流 + 平原广阔 + 东西向阿尔卑斯不挡西风；北美西部南北纵贯落基山把西风拦截在沿海窄带。', targetMod: 'world-geography', latLon: [50, 8] },
            { title: '中国 800/400/200mm 宏观递减 vs 福建武夷山迎风递增', detail: '全国宏观自东南向西北递减；但福建局部因武夷山对东南季风强烈地形抬升，呈现“沿海少、内陆山地多”的尺度反常！', targetMod: 'gis-overlay', latLon: [26.8, 117.5] },
            { title: '秘鲁寒流渔场 vs 厄尔尼诺沃克环流反转', detail: '正常年东南信风离岸风引发深层冷水上泛成秘鲁渔场；厄尔尼诺年信风减弱、暖水东移→东太平洋秘鲁暴雨且鱼群死亡、西岸印尼澳洲大旱。', targetMod: 'atmosphere-ocean-3d' },
          ],
        },
      ],
    },
    {
      id: 'mm2',
      title: '② 精准导图：地貌演化 × 喜马拉雅带谱 × 定量读图',
      source: '选必1《自然地理基础》+ 北斗广东专版',
      branches: [
        {
          head: '一、内力板块造山与外力侵蚀倒置',
          nodes: [
            { title: '背斜成谷、向斜成山（地形倒置）', detail: '背斜顶部受张力裂隙发育易被侵蚀成谷（储油气、建隧道）；向斜槽部受挤压岩性坚硬不易侵蚀反成山岭（储地下水）。', targetMod: 'tectonics-3d' },
            { title: '断层地垒（华山/庐山）与地堑（渭河/汾河）', detail: '岩层断裂发生显著位移：相对上升成断块山，相对下陷成谷地/盆地；断层破碎带常出露泉水但严禁建大型水库大坝。', targetMod: 'tectonics-3d' },
          ],
        },
        {
          head: '二、河流分段地貌实证与山地垂直带谱',
          nodes: [
            { title: '虎跳峡 V形谷 → 中游凹岸侵蚀凸岸堆积 → 崇明岛北支淤浅', detail: '上游落差大下蚀强；中游弯曲河道优先服从离心力凹岸建港、凸岸建聚落；北半球长江口受地转偏向力右偏，南支主航道深、北支泥沙淤积。', targetMod: 'biomes-river-3d' },
            { title: '喜马拉雅南坡(500m常绿林基带) vs 北坡(4000m无林带)', detail: '南坡相对高差超 8000m + 西南季风迎风坡降水丰沛→带谱极完整、雪线反而更低；北坡立于 4000m 青藏高原面缺乏森林基带。', targetMod: 'biomes-river-3d' },
            { title: '天山北坡山地针叶林（云杉林）反常发育', detail: '天山北坡虽为阴坡，但面向大西洋/北冰洋西风迎风坡降水较多 + 阴坡蒸发弱土壤水分优→中海拔发育繁茂云杉林带！', targetMod: 'biomes-river-3d' },
            { title: '地球运动定量计算：H = 90° - |φ - δ|', detail: '同半球纬度相减、异半球相加；晨线交赤道 6:00、昏线交赤道 18:00；北京时间取 120°E 地方时。', targetMod: 'earth-motion-3d' },
          ],
        },
      ],
    },
    {
      id: 'mm3',
      title: '③ 精准导图：人口地租 × 顺德/上高工业 × 国家安全红线',
      source: '必修二 + 选必3《资源、环境与国家安全》+ 北斗广东专版',
      branches: [
        {
          head: '一、人口迁移与城市空间反常',
          nodes: [
            { title: '胡焕庸线（黑河—腾冲）：43%国土集聚94%人口', detail: '与 400mm 等降水量线、季风区界线、二三级阶梯高度耦合；2020 年省际净迁入极核高度集中在粤、浙、沪、苏、京五省市。', targetMod: 'gis-overlay', latLon: [36, 112] },
            { title: '香港太平山半山高级住宅区（环境反超地租规律）', detail: '并非离市中心越近房价/住宅等级越高：半山依山傍海、空气清新视野优，借助便利交通成为高端住宅极核（打破单一距市中心付租模型）。', targetMod: 'gis-overlay', latLon: [22.27, 114.15] },
          ],
        },
        {
          head: '二、产业集群协作与梯度转移（广东专版高频）',
          nodes: [
            { title: '顺德家具五镇协作圈（本地无林却占全国产销20%）', detail: '龙江造、乐从销、伦教机械、勒流五金、容桂涂料——依托珠三角水网进口原料 + 镇级极致专业化分工把交易与物流成本压至最低！', targetMod: 'gis-overlay', latLon: [22.84, 113.29] },
            { title: '江西上高承接珠三角制鞋转移 & 首钢迁河北曹妃甸', detail: '上高胜出靠“邻近广东+熟练返乡技工+配套完善”综合成本最优；首钢迁曹妃甸深水港大幅降铁矿石海运内陆运费并满足首都环保腾退。', targetMod: 'gis-overlay', latLon: [28.23, 114.92] },
          ],
        },
        {
          head: '三、国家资源、耕地与海洋空间安全硬阈值',
          nodes: [
            { title: '18亿亩耕地红线 · 华北地下水漏斗 · 南水北调/西气东输', detail: '破解“南多水少地/北多地少水”与“西富东耗”空间错位；江苏盐城滩涂海水稻拓宽后备耕地与粮食安全。', targetMod: 'gis-overlay', latLon: [37.8, 115.6] },
            { title: '三沙永兴岛（保护淡水透镜体 + 光伏微电网 + 抗17级台风）', detail: '热带海洋虽雨多但珊瑚岛礁渗漏快、淡水极缺，扩建机场须严防海水倒灌破坏淡水透镜体；长江沿江 1km 化工退搬守住饮水生态红线。', targetMod: 'gis-overlay', latLon: [16.83, 112.33] },
          ],
        },
      ],
    },
  ];

  // 8 Blind-Layer Deduction Challenges (Fused from Studio Site!)
  const CHALLENGES = [
    {
      id: 'c1',
      title: '剥洋葱 ①：福建降水为何“沿海少、内陆山地多”？',
      clues: ['前提层1：中国全国宏观等降水量线自东南沿海向西北内陆递减', '前提层2：福建省西部纵贯东北—西南走向高大武夷山脉', '前提层3：夏季盛行来自太平洋的东南季风'],
      question: '以下哪项最准确解释了福建这一局部反常？',
      options: [
        'A. 台湾海峡沿岸受副热带高压长期控制下沉无雨',
        'B. 东南季风受台湾山脉阻挡产生雨影，越过海峡至内陆武夷山迎风坡强烈地形抬升致雨',
        'C. 福建内陆河流蒸发量大于海洋蒸发量',
      ],
      answerIdx: 1,
      chain: '台湾山脉雨影(沿海偏少) + 东南季风遇武夷山强烈迎风抬升(内陆大增) → 呈现与全国宏观趋势相反的局部尺度反常！',
      targetMod: 'gis-overlay',
      latLon: [26.8, 117.5],
    },
    {
      id: 'c2',
      title: '剥洋葱 ②：顺德本地没有大片森林，为何成“中国家具之都”？',
      clues: ['前提层1：顺德地处珠三角西江/北江水网交汇处，毗邻港澳外贸港口', '前提层2：周边龙江(制造)/乐从(展销)/伦教(木工机械)/勒流(五金)/容桂(涂料)形成半小时协作圈'],
      question: '顺德家具集群最核心的区位优势属于？',
      options: [
        'A. 原料导向型（当地速生林木极为丰富）',
        'B. 极低交易成本的镇级专业化产业链协作 + 水运港口导入原料 + 庞大展销市场',
        'C. 国家政策强制搬迁来的传统重工业基地',
      ],
      answerIdx: 1,
      chain: '水运口岸低成本输入木材 + 五镇极致专业化分工降低信息与物流交易成本 → 打破原料束缚占全国约20%市场。',
      targetMod: 'gis-overlay',
      latLon: [22.84, 113.29],
    },
    {
      id: 'c3',
      title: '剥洋葱 ③：同在北纬 43° 干旱区，天山为何只有北坡长出茂密云杉林？',
      clues: ['前提层1：新疆深居亚欧内陆，准噶尔盆地西北有阿拉山口等缺口', '前提层2：南坡面向塔里木盆地为阳坡，北坡为阴坡'],
      question: '天山北坡中海拔发育云杉林带的决定性原因是？',
      options: [
        'A. 北坡热量比南坡更充足，气温更高',
        'B. 北坡为大西洋/北冰洋西风迎风坡降水较丰，且为阴坡蒸发弱、土壤水分条件远优于南坡',
        'C. 北坡完全是人工滴灌造林的结果',
      ],
      answerIdx: 1,
      chain: '干旱区山地植被的核心制约是“水分”而非热量：西风经山口进入在北坡形成地形雨 + 阴坡蒸发小 → 孕育山地云杉林！',
      targetMod: 'biomes-river-3d',
    },
    {
      id: 'c4',
      title: '剥洋葱 ④：南非开普敦为何“7月最冷且多雨，1月最热却干燥”？',
      clues: ['前提层1：开普敦位于 33.9°S 大陆西岸', '前提层2：气压带风带随太阳直射点季节移动'],
      question: '关于开普敦气候判读的正确说法是？',
      options: [
        'A. 属于热带草原气候，7月赤道低压控制多雨',
        'B. 属于南半球地中海气候：7月为南半球冬季，受北移的盛行西风带控制温和多雨',
        'C. 属于亚热带季风气候，夏季东南风带来暴雨',
      ],
      answerIdx: 1,
      chain: '先看温度最低月在7月→锁定南半球！30°–40°大陆西岸冬季受西风控制多雨、夏季受副高控制干燥→典型南半球地中海气候。',
      targetMod: 'world-geography',
      latLon: [-33.9, 18.4],
    },
    {
      id: 'c5',
      title: '剥洋葱 ⑤：三沙永兴岛年降水超 1500mm，为何反而面临严峻淡水危机？',
      clues: ['前提层1：永兴岛是南海面积仅约 2.6km² 的低平珊瑚礁沙岛', '前提层2：地表为疏松透水的珊瑚砂层，四周环海'],
      question: '永兴岛淡水短缺及开发保护的核心抓手是？',
      options: [
        'A. 修建大型地表水库拦截河流径流',
        'B. 岛小渗漏快无地表河，地下仅有脆弱“淡水透镜体”，须严防海水倒灌并配套海水淡化+雨水收集',
        'C. 大规模超采深层地下水满足全岛用水',
      ],
      answerIdx: 1,
      chain: '雨多 ≠ 存水多！孤立珊瑚礁岛无地表水储蓄条件→保护薄层淡水透镜体 + 海水淡化 + 光伏微电网构成海岛安全底座。',
      targetMod: 'gis-overlay',
      latLon: [16.83, 112.33],
    },
    {
      id: 'c6',
      title: '剥洋葱 ⑥：广东亚热带植被繁茂，为何红壤反而比东北黑土贫瘠？',
      clues: ['前提层1：广东年均温 ~22°C、年降水 1600–2000mm', '前提层2：东北年均温 ~3°C、冬季漫长寒冷冻土期长'],
      question: '决定东北黑土腐殖质远厚于广东红壤的关键机理是？',
      options: [
        'A. 广东植物落叶量远少于东北草甸',
        'B. 广东高温加速微生物分解有机质 + 强降水剧烈淋溶盐基离子；东北低温抑制分解使有机质长期累积',
        'C. 红壤母质本身不含任何矿物质',
      ],
      answerIdx: 1,
      chain: '有机质积累 = 输入 - (分解 + 淋溶)！南方高温多雨导致分解与淋溶双强→腐殖质极薄、铁铝富集呈酸性粘重红壤。',
      targetMod: 'soil-profile-3d',
    },
  ];

  // 30°N China Multi-Variable Cross-Section Data (85°E -> 122°E)
  const PROFILE_30N = [
    { lon: '88°E', place: '藏北高原', elev: 4600, rain: 350, pop: 5 },
    { lon: '95°E', place: '横断山区', elev: 3800, rain: 950, pop: 18 },
    { lon: '104°E', place: '四川盆地(成都)', elev: 520, rain: 1050, pop: 82 },
    { lon: '107°E', place: '重庆平行岭谷', elev: 380, rain: 1150, pop: 78 },
    { lon: '110°E', place: '巫山/三峡', elev: 1450, rain: 1220, pop: 35 },
    { lon: '114°E', place: '江汉平原(武汉)', elev: 35, rain: 1320, pop: 88 },
    { lon: '121°E', place: '长三角(杭州/沪)', elev: 12, rain: 1480, pop: 98 },
  ];

  function build30NProfileSVG() {
    const W = 720, H = 260, pL = 48, pR = 44, pT = 26, pB = 46;
    const cw = W - pL - pR, ch = H - pT - pB;
    const xs = PROFILE_30N.map((_, i) => pL + (cw / (PROFILE_30N.length - 1)) * i);
    const elevPts = PROFILE_30N.map((d, i) => `${xs[i].toFixed(1)},${(pT + ch * (1 - d.elev / 5000)).toFixed(1)}`);
    const rainPts = PROFILE_30N.map((d, i) => `${xs[i].toFixed(1)},${(pT + ch * (1 - d.rain / 1600)).toFixed(1)}`);
    const popPts = PROFILE_30N.map((d, i) => `${xs[i].toFixed(1)},${(pT + ch * (1 - d.pop / 105)).toFixed(1)}`);
    const areaD = `M${xs[0]},${pT + ch} L${elevPts.join(' L')} L${xs[xs.length - 1]},${pT + ch} Z`;
    return `
      <svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;background:#0f172a;border-radius:10px;display:block">
        <defs><linearGradient id="gElev" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#b45309" stop-opacity="0.72"/><stop offset="100%" stop-color="#78350f" stop-opacity="0.18"/></linearGradient></defs>
        ${[0, 0.25, 0.5, 0.75, 1].map((f) => `<line x1="${pL}" y1="${pT + ch * f}" x2="${W - pR}" y2="${pT + ch * f}" stroke="rgba(148,163,184,0.18)" stroke-dasharray="3 3"/>`).join('')}
        <path d="${areaD}" fill="url(#gElev)" stroke="#f59e0b" stroke-width="2.2"/>
        <polyline points="${rainPts.join(' ')}" fill="none" stroke="#38bdf8" stroke-width="2.6"/>
        <polyline points="${popPts.join(' ')}" fill="none" stroke="#f43f5e" stroke-width="2.6" stroke-dasharray="6 3"/>
        ${PROFILE_30N.map((d, i) => `
          <circle cx="${xs[i]}" cy="${(pT + ch * (1 - d.rain / 1600)).toFixed(1)}" r="3.5" fill="#38bdf8"/>
          <circle cx="${xs[i]}" cy="${(pT + ch * (1 - d.pop / 105)).toFixed(1)}" r="3.5" fill="#f43f5e"/>
          <text x="${xs[i]}" y="${H - 24}" text-anchor="middle" font-size="10.5" fill="#e2e8f0" font-weight="700">${d.place}</text>
          <text x="${xs[i]}" y="${H - 10}" text-anchor="middle" font-size="9.5" fill="#94a3b8">${d.lon}</text>
        `).join('')}
        <text x="${pL}" y="16" font-size="11" fill="#fbbf24" font-weight="700">■ 海拔(m, 阶梯骤降)</text>
        <text x="${pL + 145}" y="16" font-size="11" fill="#38bdf8" font-weight="700">— 年降水量(mm)</text>
        <text x="${pL + 275}" y="16" font-size="11" fill="#fb7185" font-weight="700">-- 人口经济密度指数</text>
      </svg>`;
  }

  window.GeoLab.registerModule({
    id: 'exam-sandbox-hub',
    title: 'Studio 融合沙盘 · 3套精准导图 × 剥洋葱反推闯关 × 2.5D 透明胶片',
    shortTitle: '导图 × 因果沙盘',
    subtitle: '零跳转融合 Studio 全部核心沙盘 · 节点直达 3D/GIS · 错题收藏',
    category: 'personal',
    icon: '🧠',
    badge: '融合',
    badgeClass: 'studio',
    pill: 'Studio 沙盘无缝融合 × 互动导图 × 闯关',
    mount({ stageEl, hudEl, inspectorEl }) {
      hudEl.innerHTML = '';
      const state = {
        tab: 'mindmaps', // 'mindmaps' | 'quiz' | 'acrylic'
        activeMm: 'mm1',
        activeChallengeIdx: 0,
        pickedOption: null,
        explodePct: 82,
      };

      function renderStage() {
        const solvedMap = (window.GeoLabUser && window.GeoLabUser.getData().quizSolved) || {};
        const solvedCount = Object.values(solvedMap).filter((x) => x && x.correct).length;

        if (state.tab === 'mindmaps') {
          const mm = MIND_MAPS.find((m) => m.id === state.activeMm) || MIND_MAPS[0];
          stageEl.innerHTML = `
            <div style="height:100%;overflow:auto;padding:18px 22px;background:var(--bg-app);">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:14px">
                <div>
                  <h2 style="font-size:17px;margin-bottom:3px">${mm.title}</h2>
                  <div style="font-size:12px;color:var(--text-muted)">来源隔离锚定：${mm.source} · 点击任意知识叶节点可直接跳转对应 3D/GIS 实景或写入个人笔记</div>
                </div>
                <div style="display:flex;gap:6px;flex-wrap:wrap" id="sb-mm-tabs">
                  ${MIND_MAPS.map((m, i) => `<button class="btn-chip ${m.id === mm.id ? 'active' : ''}" data-mm="${m.id}">导图 ${i + 1}</button>`).join('')}
                </div>
              </div>
              <div style="display:flex;flex-direction:column;gap:14px;">
                ${mm.branches.map((br) => `
                  <div class="panel-card" style="padding:14px 16px;">
                    <div style="font-size:13.5px;font-weight:800;color:var(--accent);margin-bottom:10px">${br.head}</div>
                    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(270px,1fr));gap:10px;">
                      ${br.nodes.map((nd, idx) => `
                        <div style="padding:11px 12px;border-radius:10px;border:1px solid var(--border);background:var(--bg-subtle);display:flex;flex-direction:column;justify-content:space-between;gap:8px;">
                          <div>
                            <div style="font-size:13px;font-weight:700;color:var(--text-primary);margin-bottom:4px">🔹 ${nd.title}</div>
                            <div style="font-size:11.8px;color:var(--text-secondary);line-height:1.55">${nd.detail}</div>
                          </div>
                          <div style="display:flex;gap:5px;flex-wrap:wrap;padding-top:6px;border-top:1px dashed var(--border)">
                            <button class="btn btn-primary btn-sm" data-jump-mod="${nd.targetMod}" data-jump-lat="${nd.latLon ? nd.latLon[0] : ''}" data-jump-lon="${nd.latLon ? nd.latLon[1] : ''}" data-jump-title="${nd.title}">🚀 看 3D/GIS 实景</button>
                            <button class="btn btn-sm" data-note-node="${nd.title}" data-note-body="${nd.detail}">📝 记笔记</button>
                            <button class="btn btn-sm" data-fav-node="${nd.title}" data-fav-body="${nd.detail}" data-fav-mod="${nd.targetMod}">⭐ 收藏</button>
                          </div>
                        </div>`).join('')}
                    </div>
                  </div>`).join('')}
              </div>
            </div>`;

          stageEl.querySelectorAll('#sb-mm-tabs [data-mm]').forEach((b) => {
            b.onclick = () => { state.activeMm = b.dataset.mm; renderStage(); };
          });
          stageEl.querySelectorAll('[data-jump-mod]').forEach((b) => {
            b.onclick = () => {
              const lat = b.dataset.jumpLat !== '' ? Number(b.dataset.jumpLat) : null;
              const lon = b.dataset.jumpLon !== '' ? Number(b.dataset.jumpLon) : null;
              window.GeoLab.jumpToAnchor({ moduleId: b.dataset.jumpMod, title: b.dataset.jumpTitle, latLon: lat !== null ? [lat, lon] : null });
            };
          });
          stageEl.querySelectorAll('[data-note-node]').forEach((b) => {
            b.onclick = () => window.GeoLabUser && window.GeoLabUser.openNoteEditorModal({
              moduleId: 'exam-sandbox-hub', moduleName: '导图 × 因果沙盘', anchorType: 'node',
              anchorLabel: b.dataset.noteNode, title: b.dataset.noteNode, body: b.dataset.noteBody, tag: '核心考点',
            });
          });
          stageEl.querySelectorAll('[data-fav-node]').forEach((b) => {
            b.onclick = () => {
              if (!window.GeoLabUser) return;
              window.GeoLabUser.addFavorite({ moduleId: b.dataset.favMod, moduleName: '精准思维导图', title: b.dataset.favNode, summary: b.dataset.favBody.slice(0, 80), tag: '导图金句' });
              window.GeoLab.toast(`⭐ 已收藏导图核心节点：「${b.dataset.favNode}」`);
            };
          });
        } else if (state.tab === 'quiz') {
          const ch = CHALLENGES[state.activeChallengeIdx];
          const answered = state.pickedOption !== null;
          const isRight = state.pickedOption === ch.answerIdx;
          stageEl.innerHTML = `
            <div style="height:100%;overflow:auto;padding:20px 24px;background:var(--bg-app);">
              <div style="max-width:780px;margin:0 auto;">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;flex-wrap:wrap;gap:8px;">
                  <div>
                    <h2 style="font-size:17px">🧅 剥洋葱盲猜反推闯关实验室</h2>
                    <div style="font-size:12px;color:var(--text-muted)">先给前提图层 → 推理空间结果 → 拉开幕布核对高考四步因果链（当前已通关 ${solvedCount}/${CHALLENGES.length} 题）</div>
                  </div>
                  <div class="chip-grid" id="qz-nums">
                    ${CHALLENGES.map((c, i) => `<button class="btn-chip ${i === state.activeChallengeIdx ? 'active' : ''}" data-qi="${i}">${solvedMap[c.id] && solvedMap[c.id].correct ? '✅ ' : ''}第${i + 1}关</button>`).join('')}
                  </div>
                </div>
                <div class="panel-card" style="padding:18px;">
                  <div style="font-size:15px;font-weight:800;margin-bottom:10px;color:var(--accent)">${ch.title}</div>
                  <div style="display:flex;flex-direction:column;gap:6px;margin-bottom:14px;">
                    ${ch.clues.map((cl) => `<div style="padding:7px 10px;border-radius:8px;background:var(--bg-subtle);font-size:12.5px">🔎 ${cl}</div>`).join('')}
                  </div>
                  <div style="font-size:13.5px;font-weight:700;margin-bottom:10px">${ch.question}</div>
                  <div style="display:flex;flex-direction:column;gap:8px;" id="qz-opts">
                    ${ch.options.map((op, i) => {
                      let bg = 'var(--bg-surface)', bd = 'var(--border)';
                      if (answered && i === ch.answerIdx) { bg = 'rgba(16,185,129,0.14)'; bd = '#10b981'; }
                      else if (answered && i === state.pickedOption && !isRight) { bg = 'rgba(239,68,68,0.14)'; bd = '#ef4444'; }
                      return `<button class="layer-row" data-opt="${i}" style="text-align:left;padding:11px 13px;cursor:pointer;background:${bg};border-color:${bd};font-size:13px">${op}</button>`;
                    }).join('')}
                  </div>
                  ${answered ? `
                    <div style="margin-top:14px;padding:13px;border-radius:10px;background:${isRight ? 'rgba(16,185,129,0.1)' : 'rgba(245,158,11,0.12)'};border:1px solid ${isRight ? '#10b981' : '#f59e0b'}">
                      <div style="font-weight:800;font-size:13.5px;margin-bottom:5px">${isRight ? '🎉 推理精准命中！' : '⚠️ 踩中高考反常陷阱！揭晓底层因果链：'}</div>
                      <div style="font-size:12.5px;line-height:1.6">${ch.chain}</div>
                      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">
                        <button class="btn btn-primary btn-sm" id="qz-jump">🚀 去 3D/GIS 实景验证</button>
                        <button class="btn btn-sm" id="qz-save-err">⭐ 收入个人错题/笔记</button>
                        <button class="btn btn-sm" id="qz-next">下一关 →</button>
                      </div>
                    </div>` : ''}
                </div>
              </div>
            </div>`;

          stageEl.querySelectorAll('#qz-nums [data-qi]').forEach((b) => {
            b.onclick = () => { state.activeChallengeIdx = Number(b.dataset.qi); state.pickedOption = null; renderStage(); };
          });
          stageEl.querySelectorAll('#qz-opts [data-opt]').forEach((b) => {
            b.onclick = () => {
              state.pickedOption = Number(b.dataset.opt);
              if (window.GeoLabUser) window.GeoLabUser.recordQuizResult(ch.id, state.pickedOption === ch.answerIdx);
              renderStage();
            };
          });
          if (answered) {
            stageEl.querySelector('#qz-jump').onclick = () => window.GeoLab.jumpToAnchor({ moduleId: ch.targetMod, title: ch.title, latLon: ch.latLon || null });
            stageEl.querySelector('#qz-save-err').onclick = () => window.GeoLabUser && window.GeoLabUser.openNoteEditorModal({
              moduleId: ch.targetMod, moduleName: '剥洋葱反推沙盘', anchorType: ch.latLon ? 'gis' : 'node',
              anchorLabel: ch.title, latLon: ch.latLon || null, title: ch.title, body: ch.chain, tag: isRight ? '核心考点' : '易错陷阱', favorite: true,
            });
            stageEl.querySelector('#qz-next').onclick = () => { state.activeChallengeIdx = (state.activeChallengeIdx + 1) % CHALLENGES.length; state.pickedOption = null; renderStage(); };
          }
        } else {
          // Tab 3: 2.5D Acrylic Transparent-Film Layer Explosion + 30°N Cross-Section Probe!
          const gap = state.explodePct * 0.68;
          const layers5 = [
            { name: 'C · 国家资源与生态安全红线层', desc: '18亿亩耕地 · 华北漏斗 · 西气东输 · 永兴岛', bg: 'linear-gradient(135deg,rgba(234,88,12,0.86),rgba(220,38,38,0.82))', z: 4 },
            { name: 'B2 · 产业集群与综合交通层', desc: '五纵三横铁路 · 顺德五镇 · 上高 · 曹妃甸', bg: 'linear-gradient(135deg,rgba(124,58,237,0.84),rgba(168,85,247,0.78))', z: 3 },
            { name: 'B1 · 人口分布与城镇化流动层', desc: '黑河—腾冲胡焕庸线 · 2020省际迁徙OD', bg: 'linear-gradient(135deg,rgba(225,29,72,0.82),rgba(244,63,94,0.76))', z: 2 },
            { name: 'A2 · 气候带 × 等降水量线 × 季风洋流层', desc: '1600/800/400/200mm · 冬逆夏顺季风流场', bg: 'linear-gradient(135deg,rgba(2,132,199,0.84),rgba(14,165,233,0.78))', z: 1 },
            { name: 'A1 · 三级阶梯地形 × 17山脉 × 18大河基底', desc: '昆仑-祁连-横断 · 大兴安岭-太行-巫山-雪峰', bg: 'linear-gradient(135deg,rgba(21,128,61,0.88),rgba(180,83,9,0.82))', z: 0 },
          ];
          stageEl.innerHTML = `
            <div style="height:100%;overflow:auto;padding:18px 22px;background:var(--bg-app);">
              <div style="max-width:860px;margin:0 auto;display:flex;flex-direction:column;gap:14px;">
                <div class="panel-card" style="padding:16px;">
                  <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:6px">
                    <div>
                      <h2 style="font-size:16px">🧊 2.5D「透明胶片」五层悬浮爆炸视图（融合自 Studio 讲义核心隐喻）</h2>
                      <div style="font-size:11.5px;color:var(--text-muted)">拖动右侧或下方滑块，体验“自然基底 → 气候水文 → 人口城镇 → 产业交通 → 国家安全”五层空间垂直耦合</div>
                    </div>
                    <div style="display:flex;align-items:center;gap:8px">
                      <span style="font-size:12px;font-weight:700">层间距: ${state.explodePct}%</span>
                      <input type="range" id="acr-exp" min="0" max="100" value="${state.explodePct}" style="width:130px"/>
                    </div>
                  </div>
                  <div class="acrylic-stack-stage">
                    <div class="acrylic-stack">
                      ${layers5.map((ly) => `
                        <div class="acrylic-sheet" style="background:${ly.bg};transform:translateZ(${(ly.z - 2) * gap}px)">
                          <div style="font-size:13px">${ly.name}</div>
                          <div style="font-size:11px;opacity:0.92;font-weight:500">${ly.desc}</div>
                        </div>`).join('')}
                    </div>
                  </div>
                </div>
                <div class="panel-card" style="padding:16px;">
                  <div style="font-size:14.5px;font-weight:800;margin-bottom:6px">📈 中国 30°N 黄金纬线 X 光跨剖面探针（海拔 × 降水量 × 人口经济同步透视）</div>
                  <div style="font-size:11.5px;color:var(--text-muted);margin-bottom:10px">直观呈现三级阶梯骤降如何同步引发降水量阶梯式跃升与人口/经济重心东移（四川盆地与长三角双高极核）</div>
                  ${build30NProfileSVG()}
                </div>
              </div>
            </div>`;
          stageEl.querySelector('#acr-exp').oninput = (e) => { state.explodePct = Number(e.target.value); renderStage(); };
        }
      }

      function renderInspector() {
        inspectorEl.innerHTML = `
          <div class="panel-card">
            <div class="panel-title"><span>🧭 Studio 融合沙盘三大模式</span></div>
            <div style="display:flex;flex-direction:column;gap:6px;" id="sb-mode-list">
              <button class="btn ${state.tab === 'mindmaps' ? 'btn-primary' : ''}" data-t="mindmaps" style="text-align:left">🧠 3套精准互动思维导图（节点直达 3D/GIS）</button>
              <button class="btn ${state.tab === 'quiz' ? 'btn-primary' : ''}" data-t="quiz" style="text-align:left">🧅 剥洋葱盲猜反推闯关（6道高频反常题）</button>
              <button class="btn ${state.tab === 'acrylic' ? 'btn-primary' : ''}" data-t="acrylic" style="text-align:left">🧊 2.5D 透明胶片爆炸 × 30°N 跨剖面探针</button>
            </div>
          </div>
          <div class="panel-card">
            <div class="panel-title"><span>🔗 一站式闭环：再也不用跨页面跳转</span></div>
            <p style="font-size:11.8px;color:var(--text-secondary);line-height:1.55">
              这里已完整融合 NotebookLM Studio 里的 <strong>3 套来源隔离精准导图</strong>、<strong>剥洋葱反推诊题</strong>、<strong>2.5D 胶片分层</strong>与<strong>30°N 跨剖面探针</strong>。点击任意节点即可直接飞入本工作台的 3D/GIS 真场景，并写入您的个人账户笔记！
            </p>
            <button class="btn btn-sm" id="sb-go-my" style="width:100%;margin-top:8px">👤 查看我的个人学习档案与错题笔记 →</button>
          </div>`;
        inspectorEl.querySelectorAll('#sb-mode-list [data-t]').forEach((b) => {
          b.onclick = () => { state.tab = b.dataset.t; renderStage(); renderInspector(); };
        });
        inspectorEl.querySelector('#sb-go-my').onclick = () => window.GeoLab.activateModule('my-workspace');
      }

      window.GeoLab.bindLiveCustomizer({
        moduleId: 'exam-sandbox-hub',
        moduleName: '导图 × 因果沙盘',
        placeholder: '如：打开导图2 / 进入剥洋葱闯关 / 切到2.5D透明胶片',
        quickChips: [
          { label: '🧠 导图①气候洋流', cmd: '导图1' },
          { label: '⛰️ 导图②地貌带谱', cmd: '导图2' },
          { label: '🏭 导图③人口工业安全', cmd: '导图3' },
          { label: '🧅 剥洋葱闯关', cmd: '进入闯关' },
          { label: '🧊 2.5D胶片与30°N剖面', cmd: '透明胶片' },
        ],
        onCommand: (text) => {
          if (/导图1|气候|洋流/.test(text)) { state.tab = 'mindmaps'; state.activeMm = 'mm1'; renderStage(); renderInspector(); return { handled: true, msg: '🧠 已切换至精准导图①' }; }
          if (/导图2|地貌|带谱/.test(text)) { state.tab = 'mindmaps'; state.activeMm = 'mm2'; renderStage(); renderInspector(); return { handled: true, msg: '⛰️ 已切换至精准导图②' }; }
          if (/导图3|人口|工业|安全/.test(text)) { state.tab = 'mindmaps'; state.activeMm = 'mm3'; renderStage(); renderInspector(); return { handled: true, msg: '🏭 已切换至精准导图③' }; }
          if (/闯关|洋葱|测验|题/.test(text)) { state.tab = 'quiz'; renderStage(); renderInspector(); return { handled: true, msg: '🧅 已进入剥洋葱盲猜反推闯关！' }; }
          if (/胶片|2\.5D|剖面|30/.test(text)) { state.tab = 'acrylic'; renderStage(); renderInspector(); return { handled: true, msg: '🧊 已切至 2.5D 透明胶片与 30°N 剖面探针' }; }
          return { handled: false };
        },
      });

      renderStage();
      renderInspector();
      return () => {};
    },
  });
})();
