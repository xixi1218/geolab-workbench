/* Module 7: Universal "Drop Any Geography Knowledge Topic -> Instant 3D Visualization & Prompt Studio" */
(function () {
  const SAMPLE_SPECS = {
    water_cycle: {
      id: 'custom_water_cycle',
      title: '水循环与人类活动干扰 3D 粒子流场',
      shortTitle: '水循环 3D(自定义)',
      subtitle: '海陆间循环 · 蒸发/水汽输送/降水/下渗/径流 · 城市内涝',
      archetype: '3d_flow',
      icon: '💧',
      nodes: [
        { label: '海洋蒸发（太阳辐射驱动）', color: '#0284c7', pos: [2.8, -1.2, 0] },
        { label: '高空水汽输送（夏季风）', color: '#38bdf8', pos: [0, 2.2, 0] },
        { label: '陆地降水与迎风坡抬升', color: '#6366f1', pos: [-2.8, 1.5, 0] },
        { label: '地表径流 + 地下下渗回流', color: '#10b981', pos: [-2.6, -1.2, 0] },
      ],
      sliderLabel: '城市硬化路面比例（抑制下渗 → 加剧地表径流内涝）',
      sliderUnit: '%',
      sliderDefault: 65,
      chain: {
        el: '太阳辐射（蒸发动力）+ 重力（降水/径流动因）+ 下垫面透水性（植被/硬化地面）',
        pr: '海洋水体蒸发→高空水汽向陆地输送→凝结降水→经植被截留与土壤下渗转化为地下径流，或汇为地表径流归海',
        rs: '实现海陆间水资源更新、热量调节与地表形态塑造；城市过度硬化会切断下渗，抬升洪峰流量引发城市内涝',
        hm: '建设“海绵城市”（透水砖、下凹式绿地、雨水花园、调蓄湿地），遵循渗、滞、蓄、净、用、排六字方针',
      },
      trap: '<strong>高考高频辨析：</strong>人类活动目前对水循环影响最大的环节是<strong>地表径流</strong>（如修建水库、跨流域调水），而非水汽输送！',
    },
    karst: {
      id: 'custom_karst',
      title: '喀斯特地貌分层溶蚀 3D 立体剖面',
      shortTitle: '喀斯特地貌 3D(自定义)',
      subtitle: '可溶性石灰岩 × 流水溶蚀 · 峰林/漏斗/溶洞/石钟乳/地下暗河',
      archetype: '3d_layers',
      icon: '🏞️',
      layers: [
        { name: '地表峰丛/孤峰与洼地漏斗', color: '#22c55e', height: 0.7, note: '高温多雨流水沿裂隙强烈溶蚀切割形成峰林与落水洞' },
        { name: '表层薄土与石漠化敏感带', color: '#a16207', height: 0.35, note: '土层极薄易流失，一旦毁林即裸露基岩成石漠化（选必3）' },
        { name: '可溶性石灰岩溶洞层（石钟乳/石笋）', color: '#94a3b8', height: 1.15, note: 'CaCO₃ + H₂O + CO₂ ⇌ Ca(HCO₃)₂ 动态溶蚀与淀积' },
        { name: '地下暗河通道（地表缺水之谜）', color: '#0284c7', height: 0.55, note: '地表水经裂隙漏失转入地下暗河，导致云贵“降水多却地表缺水”' },
        { name: '深部不透水隔水基岩层', color: '#334155', height: 0.75, note: '托举地下暗河水平流动' },
      ],
      sliderLabel: '3D 地质分层爆炸透视展开度',
      sliderUnit: '%',
      sliderDefault: 38,
      chain: {
        el: '厚层可溶性石灰岩 + 亚热带湿热多雨气候 + 岩石裂隙发育',
        pr: '富含 CO₂ 的流水沿裂隙向下溶蚀形成漏斗与溶洞，溶蚀水滴淀积成石钟乳/石笋/石柱，地表水流转入地下成暗河',
        rs: '塑造桂林山水/云贵高原典型喀斯特地貌，同时造成地形崎岖、土层瘠薄、地表水渗漏与石漠化风险',
        hm: '退耕还林还草治理石漠化、修小型拦水坝/水窖蓄水、因地制宜发展生态旅游（如广西桂林大圩古镇）',
      },
      trap: '<strong>反常识考点：</strong>云贵高原年降水量超 1100mm 却常发生“工程性缺水”，根因不是降水少，而是喀斯特裂隙与暗河导致<strong>地表水极易渗漏难以存留</strong>！',
    },
    front_cyclone: {
      id: 'custom_front_cyclone',
      title: '冷锋 / 暖锋与锋面气旋 3D 立体交汇',
      shortTitle: '锋面天气系统 3D',
      subtitle: '冷气团楔入抬升暖气团 · 锋前/锋后雨区与过境气压气温演变',
      archetype: '3d_flow',
      icon: '⛈️',
      nodes: [
        { label: '冷气团（密度大·贴地楔入）', color: '#2563eb', pos: [-2.8, -1.1, 0] },
        { label: '暖气团被迫剧烈抬升凝结', color: '#ef4444', pos: [0.3, 1.9, 0] },
        { label: '锋面降水带（冷锋锋后 / 暖锋锋前）', color: '#38bdf8', pos: [-0.8, 0.5, 0] },
        { label: '过境后冷高控制转晴降温', color: '#64748b', pos: [2.7, -1.1, 0] },
      ],
      sliderLabel: '锋面推进与抬升强度',
      sliderUnit: '%',
      sliderDefault: 72,
      chain: {
        el: '冷暖性质差异显著的气团交汇 + 移动速度差异（冷锋快而陡，暖锋慢而缓）',
        pr: '冷气团密度大主动楔入暖气团下方，迫使暖湿气团快速抬升绝热冷却凝结致雨',
        rs: '冷锋过境带来大风、降温、短时强降雨/寒潮沙尘（雨区多在锋后）；暖锋带来连续性绵绵细雨（雨区在锋前）',
        hm: '结合等压线天气图提前研判寒潮霜冻与雷暴大风，做好农业大棚防冻与城市防涝调度',
      },
      trap: '<strong>锋面气旋判读秘诀：</strong>永远记住<strong>“左冷右暖”</strong>（不论南北半球，气旋西侧槽线永远是冷锋，东侧槽线永远是暖锋），且雨区永远落在冷气团一侧！',
    },
  };

  const MASTER_META_PROMPT = `【地理全息可视化架构师元提示词 v5.0 · 适用于 NotebookLM Chat 或任意 AI】

请基于我提供的地理知识点（或当前勾选的教材来源），彻底杜绝泛化大框架，按以下 4 步完成「高精度可视化拆解」，并最终输出一段可直接导入 GeoLab 地理工作台的标准化 JSON 模块包：

1. 【可视化原型决策】：判断该知识点最适合哪种交互形态（3d_layers 立体分层剖面柱 / 3d_flow 3D 粒子循环流场 / gis_overlay 真底图等比例叠图），并说明为什么静态平面图讲不清它。
2. 【定量数值与空间锚点】：提取至少 5 个真实定量指标、经纬度坐标或教材实证地名（严禁泛谈“受多种因素影响”）。
3. 【动态因果推演滑块设计】：设计 1–2 个学生拖动后能亲眼看到因果变化的交互变量（例如“城市硬化率 → 下渗减少/洪峰升高”、“黄赤交角变化 → 五带范围伸缩”）。
4. 【标准化 JSON 模块输出】：严格按以下结构输出纯 JSON（直接复制到 GeoLab 工作台「➕ 投喂新知识点」即可瞬间变成可交互 3D 模块）：
{
  "id": "custom_topic_slug",
  "title": "模块全称",
  "shortTitle": "导航简称",
  "subtitle": "核心交互亮点",
  "archetype": "3d_layers 或 3d_flow",
  "icon": "🌋",
  "layers": [
    { "name": "自上而下第1层名称", "color": "#22c55e", "height": 0.7, "note": "该层定量特征与成因" }
  ],
  "nodes": [
    { "label": "流场关键节点名称", "color": "#38bdf8", "pos": [-2.6, -1.2, 0] }
  ],
  "sliderLabel": "交互滑块物理变量名称",
  "sliderUnit": "%",
  "sliderDefault": 50,
  "chain": {
    "el": "主导要素",
    "pr": "时空演变过程",
    "rs": "空间格局与现象结果",
    "hm": "人地协调与治理对策"
  },
  "trap": "<strong>高考反常陷阱：</strong>写明学生最易丢分的非地带性或易混点"
}`;

  // Dynamic renderer that turns ANY GeoModuleSpec JSON into a live 3D interactive workbench module!
  function registerDynamicSpec(spec) {
    if (!spec || !spec.id || !spec.title) return;
    window.GeoLab.registerModule({
      id: spec.id,
      title: spec.title,
      shortTitle: spec.shortTitle || spec.title.slice(0, 10),
      subtitle: spec.subtitle || '自定义投喂知识可视化模块',
      category: 'custom',
      icon: spec.icon || '✨',
      badge: '自定义',
      badgeClass: 'custom',
      pill: spec.archetype === '3d_layers' ? '自定义 3D 分层剖面' : '自定义 3D 动态流场',
      mount({ stageEl, hudEl, inspectorEl }) {
        const host = document.createElement('div');
        host.style.cssText = 'width:100%;height:100%;position:relative;';
        stageEl.appendChild(host);

        const stage = window.GeoLab.createThreeStage(host, {
          bgHex: 0x0b1222,
          cameraPos: [5.8, 3.6, 7.2],
          target: [0, 0.2, 0],
        });
        const { scene } = stage;
        const root = new THREE.Group();
        scene.add(root);

        let sliderVal = spec.sliderDefault !== undefined ? spec.sliderDefault : 45;
        let flowParticles = [];

        function rebuild() {
          while (root.children.length) {
            const c = root.children[0];
            root.remove(c);
            if (c.geometry) c.geometry.dispose();
            if (c.material) c.material.dispose();
          }
          flowParticles = [];

          if (spec.archetype === '3d_layers' && Array.isArray(spec.layers) && spec.layers.length) {
            const gap = (sliderVal / 100) * 0.48;
            const totalH = spec.layers.reduce((s, l) => s + (l.height || 0.6), 0) + gap * (spec.layers.length - 1);
            let top = totalH / 2;
            spec.layers.forEach((ly, idx) => {
              const h = ly.height || 0.6;
              const y = top - h / 2;
              const box = new THREE.Mesh(
                new THREE.BoxGeometry(2.8, h, 2.8),
                new THREE.MeshStandardMaterial({ color: ly.color || '#38bdf8', roughness: 0.72 })
              );
              box.position.y = y;
              root.add(box);

              const lbl = window.GeoLab.make3DLabel(`${idx + 1}. ${ly.name}`, { border: ly.color || '#38bdf8', scale: 0.0078 });
              lbl.position.set(2.9, y, 0);
              root.add(lbl);

              const ln = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(1.42, y, 0), new THREE.Vector3(1.95, y, 0)]);
              root.add(new THREE.Line(ln, new THREE.LineBasicMaterial({ color: 0x94a3b8 })));
              top -= (h + gap);
            });
          } else {
            // 3D particle flow network between nodes
            const nodes = (spec.nodes && spec.nodes.length >= 2) ? spec.nodes : SAMPLE_SPECS.water_cycle.nodes;
            const vecs = nodes.map((n) => new THREE.Vector3(n.pos[0], n.pos[1], n.pos[2]));

            nodes.forEach((n, idx) => {
              const orb = new THREE.Mesh(
                new THREE.SphereGeometry(0.45, 24, 24),
                new THREE.MeshStandardMaterial({ color: n.color || '#38bdf8', emissive: n.color || '#0284c7', emissiveIntensity: 0.25 })
              );
              orb.position.copy(vecs[idx]);
              root.add(orb);

              const lbl = window.GeoLab.make3DLabel(n.label, { border: n.color || '#38bdf8', scale: 0.008 });
              lbl.position.set(vecs[idx].x, vecs[idx].y + 0.85, vecs[idx].z);
              root.add(lbl);
            });

            // Closed curve path connecting nodes
            const curve = new THREE.CatmullRomCurve3(vecs, true);
            const tube = new THREE.Mesh(
              new THREE.TubeGeometry(curve, 64, 0.06, 10, true),
              new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.45 })
            );
            root.add(tube);

            const pCount = 48 + Math.round(sliderVal * 0.6);
            for (let i = 0; i < pCount; i++) {
              const p = new THREE.Mesh(
                new THREE.SphereGeometry(0.1, 8, 8),
                new THREE.MeshBasicMaterial({ color: 0xfacc15 })
              );
              root.add(p);
              flowParticles.push({ mesh: p, curve, t: i / pCount });
            }
          }

          hudEl.innerHTML = `
            <div class="hud-card"><div class="hud-metrics">
              <div><div class="hud-metric-label">自定义可视化引擎</div><div class="hud-metric-value" style="font-size:13px">${spec.archetype === '3d_layers' ? '3D 立体分层剖面' : '3D 粒子循环流场'}</div></div>
              <div><div class="hud-metric-label">${spec.sliderLabel || '驱动参数'}</div><div class="hud-metric-value">${sliderVal}${spec.sliderUnit || '%'}</div></div>
            </div></div>`;
        }

        stage.setTick((dt) => {
          if (spec.archetype === '3d_layers') {
            root.rotation.y += dt * 0.16;
          } else {
            const spd = 0.12 + (sliderVal / 100) * 0.28;
            flowParticles.forEach((fp) => {
              fp.t = (fp.t + dt * spd) % 1;
              fp.mesh.position.copy(fp.curve.getPointAt(fp.t));
            });
          }
        });

        inspectorEl.innerHTML = `
          <div class="panel-card">
            <div class="panel-title"><span>🎛️ 实时交互参数</span></div>
            <div class="control-row">
              <div class="control-label"><span>${spec.sliderLabel || '演示强度'}</span><span class="control-val" id="dyn-v">${sliderVal}${spec.sliderUnit || '%'}</span></div>
              <input type="range" id="dyn-rng" min="0" max="100" value="${sliderVal}" />
            </div>
            <div style="display:flex;gap:8px;margin-top:8px">
              <button class="btn btn-sm" id="dyn-reset">🎯 重置视角</button>
              <button class="btn btn-sm" id="dyn-del" style="color:var(--rose);border-color:rgba(225,29,72,0.4)">🗑️ 删除该自定义模块</button>
            </div>
          </div>

          ${spec.layers ? `
            <div class="panel-card">
              <div class="panel-title"><span>📚 各层级精细拆解</span></div>
              <div class="causal-chain">
                ${spec.layers.map((l, i) => `<div class="causal-step"><strong style="color:${l.color}">${i + 1}. ${l.name}</strong><div style="margin-top:2px;color:var(--text-secondary)">${l.note || ''}</div></div>`).join('')}
              </div>
            </div>` : ''}

          ${spec.chain ? `
            <div class="panel-card">
              <div class="panel-title"><span>🧠 高考四步采分思维链</span></div>
              <div class="causal-chain">
                <div class="causal-step"><span class="causal-tag tag-el">主导要素</span>${spec.chain.el}</div>
                <div class="causal-step"><span class="causal-tag tag-pr">时空过程</span>${spec.chain.pr}</div>
                <div class="causal-step"><span class="causal-tag tag-rs">空间结果</span>${spec.chain.rs}</div>
                <div class="causal-step"><span class="causal-tag tag-hm">人地协调</span>${spec.chain.hm}</div>
              </div>
              ${spec.trap ? `<div class="trap-box" style="margin-top:8px">${spec.trap}</div>` : ''}
            </div>` : ''}
        `;

        inspectorEl.querySelector('#dyn-rng').oninput = (e) => {
          sliderVal = Number(e.target.value);
          inspectorEl.querySelector('#dyn-v').textContent = `${sliderVal}${spec.sliderUnit || '%'}`;
          rebuild();
        };
        inspectorEl.querySelector('#dyn-reset').onclick = () => stage.resetCamera();
        inspectorEl.querySelector('#dyn-del').onclick = () => {
          window.GeoLab.deleteCustomModuleSpec(spec.id);
          window.GeoLab.toast('已移除自定义模块');
        };

        rebuild();
        return () => stage.dispose();
      },
    });
  }

  window.GeoLab.registerDynamicSpec = registerDynamicSpec;

  // Auto-generate a structured 3D module spec from ANY pasted free-text geography topic!
  function autoSynthesizeFromText(topicTitle, rawText, chosenArchetype) {
    const cleanTitle = (topicTitle || '自定义地理专题').trim();
    const lines = (rawText || '')
      .split(/[\n。；;]+/)
      .map((s) => s.trim())
      .filter((s) => s.length >= 4);

    // Infer archetype automatically if 'auto'
    let arch = chosenArchetype;
    if (arch === 'auto') {
      const joined = cleanTitle + ' ' + rawText;
      arch = /剖面|土|层|地貌|喀斯特|岩|植被|带谱|结构/.test(joined) ? '3d_layers' : '3d_flow';
    }

    const palette = ['#22c55e', '#38bdf8', '#f59e0b', '#a855f7', '#ef4444', '#64748b'];
    const id = 'custom_' + Date.now();

    if (arch === '3d_layers') {
      const items = lines.length >= 2 ? lines.slice(0, 6) : [
        `${cleanTitle} · 表层表观特征`,
        `${cleanTitle} · 核心交互作用层`,
        `${cleanTitle} · 物质迁移/能量转换层`,
        `${cleanTitle} · 底层基础与制约因素`,
      ];
      return {
        id,
        title: `${cleanTitle} · 3D 立体分层拆解`,
        shortTitle: cleanTitle.slice(0, 10),
        subtitle: '由知识点自动拆解生成的 3D 剖面模块',
        archetype: '3d_layers',
        icon: '🧊',
        layers: items.map((txt, i) => ({
          name: txt.slice(0, 22),
          color: palette[i % palette.length],
          height: 0.62,
          note: txt,
        })),
        sliderLabel: '3D 立体分层爆炸透视度',
        sliderUnit: '%',
        sliderDefault: 35,
        chain: {
          el: lines[0] || `提取自《${cleanTitle}》的核心驱动要素`,
          pr: lines[1] || '逐层物质交换与时空演变动力学过程',
          rs: lines[2] || '形成该地理要素独特的空间分异与剖面特征',
          hm: lines[3] || '因地制宜利用规律、规避生态风险并实现人地协调',
        },
        trap: `<strong>深度学习提示：</strong>你可以复制工作台提供的「v5.0 地理可视化元提示词」喂给 NotebookLM 或 Antigravity，生成更精确的定量参数 JSON 覆盖升级本模块！`,
      };
    }

    const flowItems = lines.length >= 3 ? lines.slice(0, 4) : [
      `${cleanTitle} · 源头驱动力`,
      `${cleanTitle} · 空间输送/迁移过程`,
      `${cleanTitle} · 聚集转化与现象爆发`,
      `${cleanTitle} · 反馈调节与人地响应`,
    ];
    const coords = [[-2.8, -1.1, 0], [-0.4, 2.0, 0], [2.8, 0.8, 0], [1.2, -1.3, 0]];
    return {
      id,
      title: `${cleanTitle} · 3D 动态循环流场`,
      shortTitle: cleanTitle.slice(0, 10),
      subtitle: '由知识点自动拆解生成的 3D 过程流场',
      archetype: '3d_flow',
      icon: '🌀',
      nodes: flowItems.map((txt, i) => ({
        label: txt.slice(0, 24),
        color: palette[i % palette.length],
        pos: coords[i % coords.length],
      })),
      sliderLabel: '循环过程驱动强度',
      sliderUnit: '%',
      sliderDefault: 65,
      chain: {
        el: flowItems[0],
        pr: flowItems[1],
        rs: flowItems[2],
        hm: flowItems[3] || '科学调控过程节点，实现可持续发展',
      },
      trap: `<strong>精细化建议：</strong>用右侧 JSON 导入器贴入含具体数值与反常对比的 NotebookLM 输出包，即可让本模块达到高考精准实证级！`,
    };
  }

  window.GeoLab.registerModule({
    id: 'knowledge-studio',
    title: '任意地理知识点投喂工坊 · 即时 3D 拆解与元提示词库',
    shortTitle: '投喂新知识点',
    subtitle: '丢进任意章节 → 秒变3D模块 · JSON热插拔 · v5.0 终极元提示词',
    category: 'platform',
    icon: '🧩',
    badge: '工坊',
    badgeClass: 'studio',
    pill: '可扩展地理可视化平台核心',
    mount({ stageEl, hudEl, inspectorEl }) {
      hudEl.innerHTML = '';

      stageEl.innerHTML = `
        <div class="studio-scroll">
          <div style="max-width:960px;margin:0 auto">
            <h2 style="font-size:20px;font-weight:800;margin-bottom:6px">🧩 投喂任意地理知识点 → 即时可视化拆解平台</h2>
            <p style="font-size:13px;color:var(--text-secondary);line-height:1.6">
              把任何一节地理知识（如<strong>水循环、锋面气旋、喀斯特地貌、农业区位、洋流渔场、重庆山地工业</strong>）粘贴到这里，平台会自动匹配 3D 渲染原型并永久注册到左侧导航栏；或者用下方的 <strong>v5.0 终极元提示词</strong>让 NotebookLM/AI 输出高精度定量 JSON 模块包直接热插拔导入！
            </p>

            <div class="panel-card" style="margin-top:14px;border:1px solid rgba(56,189,248,0.45);background:linear-gradient(135deg,rgba(14,165,233,0.08),rgba(99,102,241,0.06))">
              <div class="panel-title">
                <span>⚡ Direct 3D Generation via xAI Grok API (<code>api.x.ai/v1</code>)</span>
                <span style="font-size:11px;color:var(--text-secondary)">BYOK · Key stays in sessionStorage only</span>
              </div>
              <p style="font-size:12px;color:var(--text-secondary);line-height:1.55;margin-bottom:10px">
                Enter any geography concept or Gaokao exam prompt below. GeoLab calls <code>https://api.x.ai/v1/chat/completions</code> directly to synthesize a strict <code>GeoModuleSpec</code> JSON schema and mounts an interactive 3D module on the left rail immediately.
              </p>
              <div style="display:grid;grid-template-columns:1.2fr 1fr;gap:8px;margin-bottom:8px">
                <div>
                  <div class="control-label"><span>xAI API Key</span></div>
                  <input id="ks-grok-key" type="password" autocomplete="off" class="studio-input" placeholder="xai-... (stored in sessionStorage only)" />
                </div>
                <div>
                  <div class="control-label"><span>Grok Model</span></div>
                  <select id="ks-grok-model" class="studio-input">
                    <option value="grok-4">grok-4 (Flagship Reasoning)</option>
                    <option value="grok-3-mini">grok-3-mini (Fast & Low-Cost)</option>
                    <option value="grok-3">grok-3</option>
                    <option value="__custom__">Custom model ID...</option>
                  </select>
                </div>
              </div>
              <div id="ks-grok-custom-wrap" style="display:none;margin-bottom:8px">
                <input id="ks-grok-custom-model" class="studio-input" placeholder="Enter custom Grok model ID (e.g. grok-4-latest)" />
              </div>
              <div class="control-row">
                <div class="control-label">
                  <span>Geography Topic / Exam Prompt</span>
                  <span style="display:flex;gap:6px">
                    <button type="button" class="btn btn-sm" data-grok-preset="karst">示例: 喀斯特工程性缺水</button>
                    <button type="button" class="btn btn-sm" data-grok-preset="foehn">示例: 焚风效应与雨影区</button>
                  </span>
                </div>
                <textarea id="ks-grok-prompt" class="studio-textarea" style="min-height:76px" placeholder="e.g. 解释云贵高原年降水量超1100mm却常发生工程性缺水的原因，并建立喀斯特溶蚀3D分层模型与治水对策。"></textarea>
              </div>
              <div style="display:flex;gap:8px;align-items:center">
                <button id="ks-grok-run" class="btn btn-primary" style="flex:1;justify-content:center;padding:9px">⚡ Generate &amp; Mount 3D Module with Grok</button>
                <span id="ks-grok-status" style="font-size:12px;color:var(--text-secondary)"></span>
              </div>
            </div>

            <div class="panel-card" style="margin-top:14px">
              <div class="panel-title"><span>⚡ 一键试玩：即刻生成 3 个现成精深 3D 扩展模块（存入左侧栏）</span></div>
              <div class="chip-grid" id="ks-samples">
                <button class="btn-primary btn" data-sample="water_cycle">💧 一键装载：水循环与海绵城市 3D</button>
                <button class="btn-primary btn" data-sample="karst">🏞️ 一键装载：喀斯特溶蚀分层 3D</button>
                <button class="btn-primary btn" data-sample="front_cyclone">⛈️ 一键装载：冷暖锋与锋面气旋 3D</button>
              </div>
            </div>

            <div class="studio-grid">
              <div class="panel-card">
                <div class="panel-title"><span>✍️ 方式 A｜直接输入任意地理知识点文本（即时拆解成 3D）</span></div>
                <div class="control-row">
                  <div class="control-label"><span>知识点标题</span></div>
                  <input id="ks-title" class="studio-input" placeholder="例如：锋面气旋与天气变化 / 农业区位因素 / 黄河地上悬河" />
                </div>
                <div class="control-row">
                  <div class="control-label"><span>粘贴教材段落、笔记或关键过程（用句号/换行分段）</span></div>
                  <textarea id="ks-text" class="studio-textarea" placeholder="每行或每句将自动拆解为 3D 层级或循环节点，例如：&#10;1. 中游流经黄土高原，土质疏松夏季多暴雨，水土流失严重；&#10;2. 携带海量泥沙进入华北平原，地势平坦流速骤降；&#10;3. 泥沙大量淤积抬高河床，人工不断加高堤坝形成地上悬河；&#10;4. 治理核心在于中游水土保持（打坝淤地+植树造林）与下游小浪底调水调沙。"></textarea>
                </div>
                <div class="control-row">
                  <div class="control-label"><span>选择 3D 可视化原型</span></div>
                  <div class="seg-control" id="ks-arch">
                    <button class="seg-btn active" data-a="auto">🤖 智能自动匹配</button>
                    <button class="seg-btn" data-a="3d_layers">🧊 3D 立体分层剖面</button>
                    <button class="seg-btn" data-a="3d_flow">🌀 3D 动态粒子流场</button>
                  </div>
                </div>
                <button id="ks-build-text" class="btn btn-primary" style="width:100%;justify-content:center;padding:9px">🚀 拆解并立即生成可交互 3D 模块</button>
              </div>

              <div class="panel-card">
                <div class="panel-title"><span>🔌 方式 B｜热插拔导入 JSON 精深模块包（GeoModuleSpec v1.0）</span></div>
                <p style="font-size:12px;color:var(--text-secondary);line-height:1.5;margin-bottom:8px">
                  将 NotebookLM 或 Antigravity 按右侧元提示词生成的 JSON 粘贴到下方，立刻以精准参数渲染进左侧工作台（支持 <code>localStorage</code> 持久化）：
                </p>
                <textarea id="ks-json" class="studio-textarea" style="min-height:208px" placeholder='{"id":"custom_demo","title":"...","archetype":"3d_layers","layers":[...],"chain":{...}}'></textarea>
                <div style="display:flex;gap:8px;margin-top:8px">
                  <button id="ks-import-json" class="btn btn-primary" style="flex:1;justify-content:center">📥 加载 JSON 并激活模块</button>
                  <button id="ks-fill-example" class="btn">填入范例 JSON</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      `;

      let selectedArch = 'auto';
      stageEl.querySelectorAll('#ks-arch .seg-btn').forEach((b) => {
        b.onclick = () => {
          selectedArch = b.dataset.a;
          stageEl.querySelectorAll('#ks-arch .seg-btn').forEach((x) => x.classList.toggle('active', x === b));
        };
      });

      stageEl.querySelectorAll('#ks-samples button').forEach((btn) => {
        btn.onclick = () => {
          const spec = SAMPLE_SPECS[btn.dataset.sample];
          if (!spec) return;
          window.GeoLab.saveCustomModuleSpec(spec);
          window.GeoLab.activateModule(spec.id);
          window.GeoLab.toast(`已装载并激活：${spec.title}`);
        };
      });

      stageEl.querySelector('#ks-build-text').onclick = () => {
        const title = stageEl.querySelector('#ks-title').value.trim();
        const text = stageEl.querySelector('#ks-text').value.trim();
        if (!title) { window.GeoLab.toast('请先输入一个地理知识点标题'); return; }
        const spec = autoSynthesizeFromText(title, text, selectedArch);
        window.GeoLab.saveCustomModuleSpec(spec);
        window.GeoLab.activateModule(spec.id);
        window.GeoLab.toast(`已拆解并生成 3D 模块：${spec.title}`);
      };

      stageEl.querySelector('#ks-fill-example').onclick = () => {
        stageEl.querySelector('#ks-json').value = JSON.stringify(SAMPLE_SPECS.karst, null, 2);
      };

      stageEl.querySelector('#ks-import-json').onclick = () => {
        try {
          const spec = JSON.parse(stageEl.querySelector('#ks-json').value);
          if (!spec.id) spec.id = 'custom_' + Date.now();
          if (!spec.title) throw new Error('缺少 title 字段');
          window.GeoLab.saveCustomModuleSpec(spec);
          window.GeoLab.activateModule(spec.id);
          window.GeoLab.toast(`JSON 模块导入成功：${spec.title}`);
        } catch (err) {
          window.GeoLab.toast('JSON 格式错误：' + err.message);
        }
      };

      // xAI Grok API direct GeoModuleSpec generation
      const GROK_SESSION_KEY = 'geolab_xai_api_key_session';
      const grokKeyInput = stageEl.querySelector('#ks-grok-key');
      const grokModelSel = stageEl.querySelector('#ks-grok-model');
      const grokCustomWrap = stageEl.querySelector('#ks-grok-custom-wrap');
      const grokCustomInput = stageEl.querySelector('#ks-grok-custom-model');
      const grokPromptInput = stageEl.querySelector('#ks-grok-prompt');
      const grokRunBtn = stageEl.querySelector('#ks-grok-run');
      const grokStatus = stageEl.querySelector('#ks-grok-status');

      try {
        const savedSessionKey = sessionStorage.getItem(GROK_SESSION_KEY);
        if (savedSessionKey) grokKeyInput.value = savedSessionKey;
      } catch {}
      grokKeyInput.oninput = () => {
        try {
          const v = grokKeyInput.value.trim();
          if (v) sessionStorage.setItem(GROK_SESSION_KEY, v);
          else sessionStorage.removeItem(GROK_SESSION_KEY);
        } catch {}
      };
      grokModelSel.onchange = () => {
        grokCustomWrap.style.display = grokModelSel.value === '__custom__' ? 'block' : 'none';
      };

      const GROK_PRESETS = {
        karst: '请为高中地理建模「云贵高原喀斯特溶蚀与工程性缺水」，说明为什么年降水量超1100mm仍地表缺水，输出3d_layers分层剖面及治理对策。',
        foehn: 'Build a 3d_flow GeoModuleSpec for the Orographic Rain Shadow & Foehn Wind effect across a coastal mountain range, including quantitative lapse rates (6°C/km wet vs 10°C/km dry).',
      };
      stageEl.querySelectorAll('[data-grok-preset]').forEach((b) => {
        b.onclick = () => {
          grokPromptInput.value = GROK_PRESETS[b.dataset.grokPreset] || '';
        };
      });

      grokRunBtn.onclick = async () => {
        const apiKey = grokKeyInput.value.trim();
        const model = grokModelSel.value === '__custom__' ? grokCustomInput.value.trim() : grokModelSel.value;
        const topic = grokPromptInput.value.trim();
        if (!apiKey) {
          grokStatus.textContent = '⚠️ Please enter your xAI API key first.';
          window.GeoLab.toast('请先填写 xAI API Key');
          return;
        }
        if (!model) {
          grokStatus.textContent = '⚠️ Please specify a Grok model ID.';
          return;
        }
        if (!topic) {
          grokStatus.textContent = '⚠️ Please enter a geography topic or exam prompt.';
          return;
        }
        grokRunBtn.disabled = true;
        grokStatus.textContent = `⏳ Calling ${model} via api.x.ai...`;
        try {
          const resp = await fetch('https://api.x.ai/v1/chat/completions', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${apiKey}`,
            },
            body: JSON.stringify({
              model,
              temperature: 0.25,
              messages: [
                {
                  role: 'system',
                  content: 'You are a Geography 3D Visualization Architect. Output ONLY a valid JSON object matching the GeoModuleSpec v1.0 schema (no markdown fences, no commentary): {"id":"custom_slug","title":"...","shortTitle":"...","subtitle":"...","archetype":"3d_layers"|"3d_flow","icon":"🌋","layers":[{"name":"...","color":"#22c55e","height":0.7,"note":"..."}],"nodes":[{"label":"...","color":"#38bdf8","pos":[-2.6,-1.2,0]}],"sliderLabel":"...","sliderUnit":"%","sliderDefault":50,"chain":{"el":"...","pr":"...","rs":"...","hm":"..."},"trap":"..."}. Provide layers if archetype is 3d_layers, or 3-5 nodes with distinct 3D coordinates inside [-3,3] if archetype is 3d_flow.',
                },
                { role: 'user', content: topic },
              ],
            }),
          });
          if (!resp.ok) {
            const errData = await resp.json().catch(() => ({}));
            const hint = resp.status === 401 ? 'Invalid API key (401)' : resp.status === 429 ? 'Rate limited (429)' : `HTTP ${resp.status}`;
            throw new Error(errData?.error?.message || hint);
          }
          const data = await resp.json();
          const rawText = String(data?.choices?.[0]?.message?.content || '').trim();
          const cleaned = rawText.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
          const first = cleaned.indexOf('{');
          const last = cleaned.lastIndexOf('}');
          if (first === -1 || last === -1) throw new Error('Grok did not return a JSON object.');
          const spec = JSON.parse(cleaned.slice(first, last + 1));
          if (!spec.title || !['3d_layers', '3d_flow'].includes(spec.archetype)) {
            throw new Error('Missing required fields (title / archetype).');
          }
          if (spec.archetype === '3d_layers' && (!Array.isArray(spec.layers) || !spec.layers.length)) {
            throw new Error('3d_layers spec requires a non-empty layers array.');
          }
          if (spec.archetype === '3d_flow' && (!Array.isArray(spec.nodes) || spec.nodes.length < 2)) {
            throw new Error('3d_flow spec requires at least 2 nodes.');
          }
          spec.id = spec.id ? `${spec.id}_${Date.now().toString(36)}` : `custom_grok_${Date.now()}`;
          stageEl.querySelector('#ks-json').value = JSON.stringify(spec, null, 2);
          window.GeoLab.saveCustomModuleSpec(spec);
          window.GeoLab.activateModule(spec.id);
          grokStatus.textContent = `✅ Mounted "${spec.title}"`;
          window.GeoLab.toast(`⚡ Grok 已生成并激活 3D 模块：${spec.title}`);
        } catch (err) {
          const msg = err && err.message ? err.message : String(err);
          grokStatus.textContent = `❌ ${msg}`;
          window.GeoLab.toast('Grok 调用失败：' + msg);
        } finally {
          grokRunBtn.disabled = false;
        }
      };

      // Right Inspector: Master Prompt Toolkit v5.0
      inspectorEl.innerHTML = `
        <div class="panel-card">
          <div class="panel-title">
            <span>✨ v5.0 地理可视化拆解元提示词</span>
            <button class="btn btn-primary btn-sm" id="ks-copy-meta">📋 一键复制</button>
          </div>
          <p style="font-size:11.5px;color:var(--text-secondary);line-height:1.5;margin-bottom:8px">
            把这段优化后的元提示词发给 <strong>NotebookLM Chat</strong> 或任意 AI，再附上任意地理知识点，它会直接吐出精确到数值、地名、交互滑块与反常陷阱的 <code>GeoModuleSpec</code> JSON，粘贴到左侧即可秒变 3D 模块！
          </p>
          <textarea readonly class="studio-textarea" style="min-height:290px;font-size:11px">${MASTER_META_PROMPT}</textarea>
        </div>

        <div class="panel-card">
          <div class="panel-title"><span>🏗️ 平台架构扩展说明（给未来的你）</span></div>
          <div class="causal-chain">
            <div class="causal-step"><span class="causal-tag tag-el">轻度投喂</span>直接粘贴知识点文字或 JSON → 秒级生成 3D 分层剖面或粒子流场模块，永久存在本地浏览器。</div>
            <div class="causal-step"><span class="causal-tag tag-pr">深度定制</span>当你要给某个复杂板块（如“锋面气旋等压线动态”、“洋流全球3D球面”、“等高线通视判读”）做专属高阶 3D 交互，直接在聊天里把知识点丢给我，我在 <code>js/modules/</code> 新增一个独立插件文件即可无缝接入左侧菜单！</div>
          </div>
        </div>
      `;

      inspectorEl.querySelector('#ks-copy-meta').onclick = () => {
        window.GeoLab.copyText(MASTER_META_PROMPT, '已复制 v5.0 地理可视化元提示词！');
      };

      return () => {};
    },
  });
})();
