/* Module 4 (Museum Scientific Edition): 「一方土，六层剖面」3D Organic Soil Monolith x 3D Depth Probe x Linked 2D Depth Curves & 5-Soil Comparison */
(function () {
  const SOIL_PRESETS = {
    red: {
      name: '南方红壤（广东典型！）',
      rain: 1750, temp: 22, slope: 18, veg: 78, age: 8000,
      note: '高温多雨 → 强烈化学风化与淋溶作用，有机质分解极快、盐基流失、氧化铁铝富集呈砖红色；偏酸性、质地黏重、肥力偏低。',
      improve: '广东红壤改良三板斧：① 增施有机肥/绿肥培肥；② 撒施熟石灰中和酸性；③ 掺砂改良黏重透气性、丘陵修梯田防冲刷。',
    },
    black: {
      name: '东北黑土（肥力之王）',
      rain: 620, temp: 3, slope: 4, veg: 88, age: 6500,
      note: '温带季风草甸植被茂盛，提供海量枯枝落叶；冬季漫长严寒导致微生物分解极其缓慢，腐殖质深厚累积，呈深黑色、团粒结构极佳！',
      improve: '黑土保护：严防坡耕地黑土冲刷“变薄变瘦”，推行秸秆还田、免耕轮作与休耕保育（衔接选必3粮食安全）。',
    },
    loess: {
      name: '华北/黄土高原黄土',
      rain: 480, temp: 11, slope: 22, veg: 38, age: 5000,
      note: '强劲西北风从内陆荒漠搬运堆积而成，土层极深厚、粉砂质地疏松、具强直立性且富含钙质结核，但遇暴雨极易水土流失成千沟万壑。',
      improve: '治理核心：工程措施（打坝淤地、修水平梯田）+ 生物措施（植树种草）+ 小流域综合治理。',
    },
    desert: {
      name: '西北荒漠土',
      rain: 90, temp: 12, slope: 8, veg: 10, age: 4000,
      note: '深居内陆降水极稀少，物理风化主导、化学风化与生物作用极弱；土层极薄、几乎无腐殖质层、表层常伴随盐碱结壳与砾漠戈壁。',
      improve: '生态红线：绿洲边缘发展节水滴灌，严防大水漫灌引发次生盐渍化。',
    },
    paddy: {
      name: '江南/珠三角水稻土（人为耕作土）',
      rain: 1500, temp: 18, slope: 2, veg: 82, age: 3000,
      note: '长期水耕熟化与周期性淹水氧化还原作用形成独特结构：耕作层疏松肥沃 + 下伏致密「犁底层」有效防止水分与养分向下渗漏！',
      improve: '高标准农田范本：展现人类顺应并改造自然土壤的积极人地协调智慧。',
    },
  };

  window.GeoLab.registerModule({
    id: 'soil-profile-3d',
    title: '一方土，六层剖面 · 土壤剖面与成土五因子 3D 标本实验室',
    shortTitle: '土壤剖面 3D',
    subtitle: '气候对应3D植被 · 有机起伏六层土壤与淋溶 · 3D钻探测点 × 联动理化曲线',
    category: '3d',
    icon: '🌱',
    badge: '3D',
    pill: '六层土壤标本 × 3D下钻测点 × 理化曲线联动',
    mount({ stageEl, hudEl, inspectorEl }) {
      hudEl.innerHTML = '';

      const params = {
        preset: 'red',
        rain: 1750,
        temp: 22,
        slope: 18,
        veg: 78,
        age: 8000,
        explode: 24,
        autoRotate: true,
        showLabels: true,
        probeDepthCm: 42, // 0..150 cm
        drilling: false,
        savedGroupA: null,
      };

      const layout = window.GeoLab.createScientific3DLayout(stageEl, {
        heading: '一方土，六层剖面',
        subtitle: '拖动旋转 · 下方「下钻采样」查看 O/A/E/B/C/R 理化梯度变化',
        compass: '🧭 0 cm 地表 ↓ 150 cm 基岩',
        profileTitle: '📊 土壤剖面与理化梯度联动',
        playLabel: '▶ 下钻采样',
        scrubLabel: '采样深度',
        min: 0, max: 150, step: 2, value: params.probeDepthCm, valText: `${params.probeDepthCm} cm`,
        extraText: '💥 展开六层',
        tabs: [
          { id: 'layers', label: '剖面分层' },
          { id: 'curves', label: '理化曲线' },
          { id: 'compare', label: '五土对比' },
        ],
        toggles: [
          { id: 'labels', label: '引线标注', active: true },
          { id: 'rotate', label: '自动旋转', active: true },
        ],
        onCamera: (c) => applyCam(c),
        onToggle: (id, act) => {
          if (id === 'labels') { params.showLabels = act; rebuildSoil(); }
          if (id === 'rotate') { params.autoRotate = act; renderInspector(); }
        },
        onTabChange: () => renderLinked2D(),
        onScrub: (v) => {
          params.drilling = false;
          params.probeDepthCm = v;
          layout.setScrubber({ playText: '▶ 下钻采样', valText: `${v} cm` });
          updateProbe();
        },
        onPlayToggle: () => {
          params.drilling = !params.drilling;
          if (params.drilling && params.probeDepthCm >= 146) params.probeDepthCm = 0;
          layout.setScrubber({ playText: params.drilling ? '⏸ 暂停' : '▶ 下钻采样' });
        },
        onExtraClick: () => {
          params.explode = params.explode > 20 ? 0 : 72;
          layout.setScrubber({ extraText: params.explode > 20 ? '📦 合拢柱体' : '💥 展开六层' });
          rebuildSoil();
          renderInspector();
        },
      });

      const stage = window.GeoLab.createThreeStage(layout.hostEl, {
        studioPreset: 'botanical',
        cameraPos: [6.4, 3.5, 8.2],
        target: [0.55, 0.1, 0],
        fov: 38,
        exposure: 0.92,
      });
      const { scene, camera, controls } = stage;

      function applyCam(mode) {
        layout.setActiveCam(mode);
        if (mode === 'iso') { camera.position.set(6.4, 3.5, 8.2); controls.target.set(0.55, 0.1, 0); }
        else if (mode === 'front') { camera.position.set(0.4, 0.4, 9.8); controls.target.set(0.4, 0.1, 0); }
        else { camera.position.set(0.0, 9.8, 1.8); controls.target.set(0, 0.1, 0); }
        controls.update();
      }

      const ped = new THREE.Mesh(
        new THREE.CylinderGeometry(2.6, 2.85, 0.24, 48),
        new THREE.MeshStandardMaterial({ color: 0xc5d2c9, roughness: 0.82, metalness: 0.06 })
      );
      ped.position.y = -3.1;
      ped.receiveShadow = true;
      scene.add(ped);

      const soilGroup = new THREE.Group();
      scene.add(soilGroup);

      let rainDrops = [];
      let leachDrops = [];
      let probeMarker = null;
      let lastPhys = null;
      let lastBounds = { topY: 1.5, botY: -1.5, spans: [] };

      function computeSoilPhysics() {
        const rainN = params.rain / 2400;
        const tempN = Math.max(0, (params.temp + 5) / 33);
        const slopeN = params.slope / 45;
        const vegN = params.veg / 100;
        const ageN = Math.min(1, params.age / 10000);

        const decayRate = 0.25 + tempN * 0.95;
        const organicPct = Math.max(0.3, Math.min(12.5, (vegN * 9.5 / decayRate) * (1 - slopeN * 0.55)));
        const leaching = Math.min(1, rainN * 0.72 + tempN * 0.35);
        const ph = Math.max(4.2, Math.min(8.8, 8.2 - rainN * 3.6 - vegN * 0.4));

        const depthFactor = (0.58 + ageN * 0.62) * (1 - slopeN * 0.42);
        const hO = Math.max(0.14, (0.16 + vegN * 0.28) * (1 - slopeN * 0.28));
        const hA = Math.max(0.24, (0.3 + (organicPct / 12) * 1.1) * depthFactor);
        const hE = Math.max(0.16, (0.14 + leaching * 0.68) * depthFactor);
        const hB = Math.max(0.4, (0.52 + leaching * 0.65) * depthFactor);
        const hC = Math.max(0.45, 0.62 + (1 - ageN) * 0.32);
        const hR = 0.72;

        const aHex = organicPct > 5.5 ? '#1c1917' : organicPct > 2.5 ? '#4a2511' : '#854d27';
        const eHex = leaching > 0.62 ? '#cfc7be' : '#a9927a';
        const isRed = tempN > 0.65 && rainN > 0.5;
        const bHex = params.preset === 'paddy' ? '#4b5563' : isRed ? '#a83427' : rainN < 0.18 ? '#b88e54' : '#8a4224';

        return {
          organicPct, leaching, ph, rainN, vegN,
          horizons: [
            { code: 'O', title: 'O 有机凋落层', desc: '枯枝落叶与半分解植物残体，腐殖质最初源头', h: hO, hex: '#34521c', s1: '#5a8f14', s2: '#422006', roots: true },
            { code: 'A', title: `A 腐殖质层 (${organicPct.toFixed(1)}%)`, desc: '黑褐肥沃层，有机质与根系最集中，农业耕作核心层', h: hA, hex: aHex, s1: '#0c0a09', s2: '#78350f', roots: true },
            { code: 'E', title: `E 淋溶层 (${Math.round(leaching * 100)}%)`, desc: '雨水下渗冲走可溶性盐基与粘粒，色泽偏浅灰白', h: hE, hex: eHex, s1: '#f5f5f4', s2: '#78716c', roots: false },
            { code: 'B', title: params.preset === 'paddy' ? 'B 犁底层 (防渗保水)' : 'B 淀积层 (铁铝富集)', desc: params.preset === 'paddy' ? '长期耕作压实形成紧实不透水层，保水保肥' : '上层淋溶而来的铁铝氧化物与粘粒在此聚集，质地黏重', h: hB, hex: bHex, s1: '#7f1d1d', s2: '#d97706', roots: false },
            { code: 'C', title: 'C 半风化母质层', desc: '风化破碎的岩石碎屑，决定土壤初始矿物质组成', h: hC, hex: '#756f68', s1: '#a8a29e', s2: '#44403c', roots: false },
            { code: 'R', title: 'R 坚硬基岩层', desc: '尚未风化的原生完整母岩底座', h: hR, hex: '#3b4252', s1: '#64748b', s2: '#1e293b', roots: false },
          ],
        };
      }

      function makeOrganicHorizon(w, h, d, seed, mat) {
        const geo = new THREE.BoxGeometry(w, h, d, 18, 2, 18);
        const pos = geo.attributes.position;
        for (let i = 0; i < pos.count; i++) {
          const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
          const wave = Math.sin(x * 1.9 + seed) * Math.cos(z * 1.7 + seed * 0.7) * 0.065;
          const edgeRough = (Math.sin(x * 5.2 + seed) + Math.cos(z * 4.7)) * 0.014;
          pos.setY(i, y + wave);
          pos.setX(i, x + edgeRough);
          pos.setZ(i, z + edgeRough);
        }
        geo.computeVertexNormals();
        const mesh = new THREE.Mesh(geo, mat);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        return mesh;
      }

      function makeRealisticTree(scale = 1, temp = 18, rain = 1200) {
        const g = new THREE.Group();
        const barkMat = new THREE.MeshStandardMaterial({ color: 0x4d301b, roughness: 0.92 });
        if (rain < 300) {
          const bushMat = new THREE.MeshStandardMaterial({ color: 0x6e7838, roughness: 0.92 });
          [[0, 0.14, 0, 0.18], [-0.14, 0.1, 0.1, 0.13], [0.15, 0.11, -0.08, 0.12]].forEach(([px, py, pz, r]) => {
            const m = new THREE.Mesh(new THREE.DodecahedronGeometry(r * scale, 1), bushMat);
            m.position.set(px * scale, py * scale, pz * scale);
            g.add(m);
          });
          return g;
        }
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.042 * scale, 0.075 * scale, 0.58 * scale, 8), barkMat);
        trunk.position.y = 0.29 * scale;
        g.add(trunk);

        if (temp <= 7) {
          const pine1 = new THREE.Mesh(new THREE.ConeGeometry(0.32 * scale, 0.62 * scale, 8), new THREE.MeshStandardMaterial({ color: 0x0f3b2a, roughness: 0.88 }));
          pine1.position.y = 0.66 * scale; pine1.castShadow = true;
          const pine2 = new THREE.Mesh(new THREE.ConeGeometry(0.22 * scale, 0.52 * scale, 8), new THREE.MeshStandardMaterial({ color: 0x174f38, roughness: 0.88 }));
          pine2.position.y = 0.98 * scale; pine2.castShadow = true;
          g.add(pine1, pine2);
          return g;
        }

        const leafMat = new THREE.MeshStandardMaterial({ color: temp > 16 ? 0x14532d : 0x3f6b2c, roughness: 0.88 });
        [[0, 0.78, 0, 0.34], [-0.2, 0.64, 0.14, 0.24], [0.22, 0.66, -0.1, 0.26], [0.05, 0.62, -0.2, 0.22]].forEach(([px, py, pz, r]) => {
          const m = new THREE.Mesh(new THREE.DodecahedronGeometry(r * scale, 1), leafMat);
          m.position.set(px * scale, py * scale, pz * scale);
          m.castShadow = true;
          g.add(m);
        });
        return g;
      }

      function sampleAtDepth(cm) {
        const spans = lastBounds.spans;
        let hit = spans[spans.length - 1];
        for (const s of spans) {
          if (cm >= s.cm0 && cm <= s.cm1) { hit = s; break; }
        }
        const frac = cm / 150;
        const orgAtDepth = +(lastPhys.organicPct * Math.exp(-frac * 3.8)).toFixed(2);
        const phAtDepth = +(lastPhys.ph + frac * (lastPhys.ph < 6.5 ? 0.9 : -0.4)).toFixed(1);
        const clayAtDepth = +(18 + Math.exp(-Math.pow((frac - 0.52) / 0.22, 2)) * (25 + lastPhys.leaching * 35)).toFixed(0);
        return { hit, orgAtDepth, phAtDepth, clayAtDepth };
      }

      function updateProbe() {
        if (!lastPhys || !lastBounds.spans.length) return;
        const cm = params.probeDepthCm;
        const { hit, orgAtDepth, phAtDepth, clayAtDepth } = sampleAtDepth(cm);
        const phTag = phAtDepth < 6.0 ? '酸性' : phAtDepth > 7.5 ? '碱性' : '中性';
        layout.setProbeHTML(`
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:3px">
            <span style="display:inline-flex;align-items:center;gap:5px;font-size:12.5px;font-weight:800;color:#173d28">
              <span style="width:10px;height:10px;border-radius:50%;background:${hit.hz.hex};border:1.5px solid #1f5e3b;display:inline-block"></span>
              ${hit.hz.title}
            </span>
            <span style="font-size:11px;font-weight:700;padding:1px 6px;border-radius:99px;background:#eaf3ec;color:#1f5e3b">${cm} cm</span>
          </div>
          <div style="font-size:11px;color:#475569;margin-bottom:3px">
            有机质 <b>${orgAtDepth}%</b> · pH <b>${phAtDepth}(${phTag})</b> · 粘粒 <b>${clayAtDepth}%</b>
          </div>
          <div style="font-size:10.5px;color:#526b5c;line-height:1.4">${hit.hz.desc}</div>
        `);

        if (probeMarker) {
          const t = cm / 150;
          probeMarker.position.y = lastBounds.topY - t * (lastBounds.topY - lastBounds.botY);
        }
        renderLinked2D();
      }

      function renderLinked2D() {
        if (!lastPhys || layout.isCollapsed()) return;
        const tab = layout.getActiveTab();
        const pr = SOIL_PRESETS[params.preset];
        const phTag = lastPhys.ph < 6.0 ? '酸性' : lastPhys.ph > 7.5 ? '碱性' : '中性';
        layout.setProfileMeta(`${pr.name.split('（')[0]} · 有机质 ${lastPhys.organicPct.toFixed(1)}% · pH ${lastPhys.ph.toFixed(1)}(${phTag}) · 淋溶 ${Math.round(lastPhys.leaching * 100)}%`);

        const W = 760, H = 114;
        if (tab === 'layers') {
          const padL = 44, padR = 24, barY = 38, barH = 40, plotW = W - padL - padR;
          let bars = '';
          lastBounds.spans.forEach((s) => {
            const x0 = padL + (s.cm0 / 150) * plotW;
            const x1 = padL + (s.cm1 / 150) * plotW;
            const bw = Math.max(2, x1 - x0);
            const txtCol = s.hz.code === 'E' ? '#1e293b' : '#ffffff';
            bars += `<rect x="${x0.toFixed(1)}" y="${barY}" width="${bw.toFixed(1)}" height="${barH}" fill="${s.hz.hex}" stroke="#ffffff" stroke-width="1.2"/>`;
            if (bw > 28) {
              bars += `<text x="${(x0 + bw / 2).toFixed(1)}" y="${barY + 20}" text-anchor="middle" font-size="11" font-weight="800" fill="${txtCol}">${s.hz.code}层</text>`;
              bars += `<text x="${(x0 + bw / 2).toFixed(1)}" y="${barY + 35}" text-anchor="middle" font-size="9.5" fill="${txtCol}" opacity="0.9">${Math.round(s.cm1 - s.cm0)}cm</text>`;
            }
          });
          const px = padL + (params.probeDepthCm / 150) * plotW;
          let ticks = '';
          [0, 30, 60, 90, 120, 150].forEach((d) => {
            const tx = padL + (d / 150) * plotW;
            ticks += `<line x1="${tx}" y1="${barY + barH}" x2="${tx}" y2="${barY + barH + 6}" stroke="#64748b"/><text x="${tx}" y="${barY + barH + 18}" text-anchor="middle" font-size="9.5" fill="#475569">${d}cm</text>`;
          });
          layout.setProfileHTML(`
            <svg viewBox="0 0 ${W} ${H}" style="width:100%;height:100%;display:block">
              <text x="${padL}" y="16" font-size="10.5" font-weight="800" fill="#173d28">地表 0 cm → 深度剖面各层厚度比例（受降水/温度/坡度/植被实时驱动）</text>
              ${bars}${ticks}
              <line x1="${px.toFixed(1)}" y1="${barY - 6}" x2="${px.toFixed(1)}" y2="${barY + barH + 8}" stroke="#e11d48" stroke-width="2.2"/>
              <circle cx="${px.toFixed(1)}" cy="${barY - 6}" r="4.5" fill="#e11d48" stroke="#fff" stroke-width="1.5"/>
              <text x="${Math.min(W - 60, Math.max(padL + 30, px)).toFixed(1)}" y="${barY - 11}" text-anchor="middle" font-size="9.5" font-weight="800" fill="#be123c">钻探点 ${params.probeDepthCm}cm</text>
            </svg>`);
        } else if (tab === 'curves') {
          const padL = 44, padR = 24, padT = 18, padB = 22, plotW = W - padL - padR, plotH = H - padT - padB;
          const orgPts = [], clayPts = [];
          for (let i = 0; i <= 30; i++) {
            const d = (i / 30) * 150;
            const s = sampleAtDepth(d);
            const x = padL + (i / 30) * plotW;
            const yo = padT + plotH * (1 - Math.min(1, s.orgAtDepth / 12));
            const yc = padT + plotH * (1 - Math.min(1, s.clayAtDepth / 80));
            orgPts.push(`${x.toFixed(1)},${yo.toFixed(1)}`);
            clayPts.push(`${x.toFixed(1)},${yc.toFixed(1)}`);
          }
          const px = padL + (params.probeDepthCm / 150) * plotW;
          const cur = sampleAtDepth(params.probeDepthCm);
          layout.setProfileHTML(`
            <svg viewBox="0 0 ${W} ${H}" style="width:100%;height:100%;display:block">
              <line x1="${padL}" y1="${padT + plotH}" x2="${W - padR}" y2="${padT + plotH}" stroke="#cbd5e1"/>
              <polyline points="${orgPts.join(' ')}" fill="none" stroke="#15803d" stroke-width="2.4"/>
              <polyline points="${clayPts.join(' ')}" fill="none" stroke="#c2410c" stroke-width="2.4"/>
              <line x1="${px.toFixed(1)}" y1="${padT}" x2="${px.toFixed(1)}" y2="${padT + plotH}" stroke="#e11d48" stroke-dasharray="3,2" stroke-width="1.6"/>
              <text x="${padL + 6}" y="12" font-size="10" font-weight="800" fill="#15803d">━ 有机质随深度骤降（当前 ${cur.orgAtDepth}%）</text>
              <text x="${padL + 260}" y="12" font-size="10" font-weight="800" fill="#c2410c">━ 铁铝/粘粒在B层淀积峰值（当前 ${cur.clayAtDepth}%）</text>
              <text x="${padL}" y="${H - 5}" font-size="9.5" fill="#64748b">0 cm (O/A表层)</text>
              <text x="${W - padR}" y="${H - 5}" text-anchor="end" font-size="9.5" fill="#64748b">150 cm (C/R基岩)</text>
            </svg>`);
        } else {
          layout.setProfileHTML(`
            <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:6px;height:100%;align-items:stretch;font-size:10.5px;color:#1e293b">
              ${[
                ['广东红壤', '#a83427', '酸性黏重·强淋溶', '增有机肥+熟石灰+掺砂'],
                ['东北黑土', '#1c1917', '冷湿慢分解·最肥沃', '防冲刷+秸秆还田'],
                ['黄土高原', '#b88e54', '风积疏松·直立性强', '打坝淤地+水平梯田'],
                ['西北荒漠', '#8b7355', '极旱薄层·多盐碱壳', '滴灌防次生盐渍化'],
                ['江南水稻土', '#4b5563', '水耕熟化·致密犁底层', '保水保肥人为沃土'],
              ].map(([n, c, f, imp]) => `
                <div style="padding:6px 7px;border-radius:8px;background:#f8fafc;border:1px solid #d5e2d8;border-top:3px solid ${c};display:flex;flex-direction:column;justify-content:space-between">
                  <div style="font-weight:800;color:#173d28">${n}</div>
                  <div style="color:#475569">${f}</div>
                  <div style="color:#0369a1;font-weight:600">${imp}</div>
                </div>`).join('')}
            </div>`);
        }
      }

      function rebuildSoil() {
        while (soilGroup.children.length) soilGroup.remove(soilGroup.children[0]);
        rainDrops = [];
        leachDrops = [];
        probeMarker = null;

        const phys = computeSoilPhysics();
        lastPhys = phys;
        layout.setLegend(phys.horizons.map((h) => ({ dot: h.hex, label: h.title.split(' ')[0] + ' ' + h.title.split(' ')[1] })));

        const gap = (params.explode / 100) * 0.36;
        const totalH = phys.horizons.reduce((s, x) => s + x.h, 0) + gap * (phys.horizons.length - 1);
        const sumThick = phys.horizons.reduce((s, x) => s + x.h, 0);
        let curTop = totalH / 2;
        let accCm = 0;
        const spans = [];
        const bump = window.GeoLab.tex.bump('soil', 1.25);

        phys.horizons.forEach((hz, idx) => {
          const yCenter = curTop - hz.h / 2;
          const dCm = (hz.h / sumThick) * 150;
          spans.push({ hz, cm0: accCm, cm1: accCm + dCm, yCenter });
          accCm += dCm;

          const map = window.GeoLab.tex.soil(`${hz.code}_${params.preset}_${Math.round(params.rain / 400)}`, hz.hex, hz.s1, hz.s2, hz.roots);
          const mat = new THREE.MeshStandardMaterial({ map, bumpMap: bump, bumpScale: 0.06, roughness: 0.9, metalness: 0.02 });
          const slab = makeOrganicHorizon(2.4, hz.h, 2.4, idx * 2.1, mat);
          slab.position.y = yCenter;
          soilGroup.add(slab);

          if (idx >= 4) {
            const clastMat = new THREE.MeshStandardMaterial({ color: idx === 4 ? 0x8a847c : 0x525c6b, roughness: 0.9 });
            for (let p = 0; p < 14; p++) {
              const peb = new THREE.Mesh(new THREE.DodecahedronGeometry(0.08 + (p % 3) * 0.03, 0), clastMat);
              const face = p % 2 === 0;
              peb.position.set(
                face ? ((p * 37) % 19 - 9) * 0.1 : 1.2,
                yCenter + ((p % 5) - 2) * hz.h * 0.14,
                face ? 1.2 : ((p * 23) % 19 - 9) * 0.1
              );
              soilGroup.add(peb);
            }
          }

          if (params.showLabels) {
            soilGroup.add(window.GeoLab.makeCallout3D(hz.title, [1.22, yCenter, 0], [2.65, yCenter, 0], {
              dotColor: hz.hex,
              border: idx === 1 ? '#b45309' : idx === 3 ? '#c2410c' : '#1f5e3b',
              fontSize: 22,
              scale: 0.0064,
            }));
          }

          curTop -= (hz.h + gap);
        });

        lastBounds = { topY: totalH / 2, botY: -totalH / 2, spans };

        // 3D Depth Sampling Probe Beacon gliding along front edge of soil monolith!
        probeMarker = new THREE.Group();
        const frame = new THREE.Mesh(
          new THREE.BoxGeometry(2.58, 0.06, 2.58),
          new THREE.MeshBasicMaterial({ color: 0xe11d48, transparent: true, opacity: 0.72 })
        );
        const bead = new THREE.Mesh(
          new THREE.SphereGeometry(0.11, 14, 14),
          new THREE.MeshStandardMaterial({ color: 0xe11d48, emissive: 0xbe123c, emissiveIntensity: 0.4 })
        );
        bead.position.set(-1.35, 0, 1.28);
        probeMarker.add(frame, bead);
        soilGroup.add(probeMarker);

        // Climate-responsive 3D surface trees + visible branching root network!
        const topY = totalH / 2;
        const treeCount = Math.max(0, Math.round(phys.vegN * 5));
        const rootMat = new THREE.MeshStandardMaterial({ color: 0xd6d3d1, roughness: 0.85 });
        for (let t = 0; t < treeCount; t++) {
          const tx = ((t % 3) - 1) * 0.68 + (t === 4 ? 0.35 : 0);
          const tz = t < 3 ? 0.45 : -0.5;
          const tree = makeRealisticTree(0.75 + phys.vegN * 0.35, params.temp, params.rain);
          tree.position.set(tx, topY - 0.02, tz);
          soilGroup.add(tree);

          const rootDepth = Math.min(totalH * 0.46, 0.7 + phys.vegN * 0.85);
          const rCurve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(tx, topY, Math.min(1.18, tz + 0.75)),
            new THREE.Vector3(tx + (t % 2 ? 0.14 : -0.14), topY - rootDepth * 0.5, 1.22),
            new THREE.Vector3(tx + (t % 2 ? -0.18 : 0.2), topY - rootDepth, 1.21),
          ]);
          soilGroup.add(new THREE.Mesh(new THREE.TubeGeometry(rCurve, 12, 0.02, 6, false), rootMat));
        }

        // Animated Rain & Percolating Leaching Droplets!
        const dropCount = Math.round(phys.rainN * 28);
        const rainMat = new THREE.MeshBasicMaterial({ color: 0x0284c7, transparent: true, opacity: 0.65 });
        const leachMat = new THREE.MeshBasicMaterial({ color: 0x0ea5e9, transparent: true, opacity: 0.85 });
        for (let r = 0; r < dropCount; r++) {
          const drop = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.22, 6), rainMat);
          drop.position.set((Math.random() - 0.5) * 2.1, topY + 0.5 + Math.random() * 1.4, (Math.random() - 0.5) * 2.1);
          soilGroup.add(drop);
          rainDrops.push({ mesh: drop, minY: topY + 0.05, maxY: topY + 1.9, speed: 1.8 + Math.random() * 1.2 });

          const lp = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), leachMat);
          lp.position.set((Math.random() - 0.5) * 2.0, topY - Math.random() * (totalH * 0.72), 1.24);
          soilGroup.add(lp);
          leachDrops.push({ mesh: lp, topY, botY: topY - totalH * 0.72, speed: 0.55 + phys.leaching * 0.8 });
        }

        stage.setPinParent(soilGroup);
        updateProbe();
      }

      let drillAcc = 0;
      stage.setTick((dt) => {
        if (params.autoRotate) soilGroup.rotation.y += dt * 0.1;
        rainDrops.forEach((d) => {
          d.mesh.position.y -= dt * d.speed;
          if (d.mesh.position.y < d.minY) d.mesh.position.y = d.maxY;
        });
        leachDrops.forEach((l) => {
          l.mesh.position.y -= dt * l.speed;
          if (l.mesh.position.y < l.botY) l.mesh.position.y = l.topY;
        });
        if (params.drilling) {
          params.probeDepthCm += dt * 26;
          if (params.probeDepthCm >= 150) {
            params.probeDepthCm = 150;
            params.drilling = false;
            layout.setScrubber({ playText: '▶ 下钻采样' });
          }
          drillAcc += dt;
          if (drillAcc >= 0.05 || !params.drilling) {
            drillAcc = 0;
            const v = Math.round(params.probeDepthCm);
            layout.setScrubber({ value: v, valText: `${v} cm` });
            updateProbe();
          }
        }
      });

      function renderInspector() {
        const pr = SOIL_PRESETS[params.preset];
        inspectorEl.innerHTML = `
          <div class="panel-card">
            <div class="panel-title"><span>🇨🇳 中国 5 大典型土壤一键对比</span></div>
            <div class="chip-grid" id="soil-presets">
              ${Object.entries(SOIL_PRESETS).map(([k, v]) => `<button class="btn-chip ${params.preset === k ? 'active' : ''}" data-sk="${k}">${v.name.split('（')[0]}</button>`).join('')}
            </div>
          </div>

          <div class="panel-card">
            <div class="panel-title"><span>🎛️ 成土五因子 · 条件调控</span></div>
            <div class="control-row">
              <div class="control-label"><span>3D 分层爆炸展开度</span><span class="control-val" id="sp-ex-v">${params.explode}%</span></div>
              <input type="range" id="sp-explode" min="0" max="100" value="${params.explode}" style="accent-color:#1f5e3b" />
            </div>
            <div class="control-row">
              <div class="control-label"><span>年降水量（驱动雨水淋溶下渗）</span><span class="control-val" id="sp-r-v">${params.rain} mm</span></div>
              <input type="range" id="sp-rain" min="50" max="2400" step="50" value="${params.rain}" style="accent-color:#1f5e3b" />
            </div>
            <div class="control-row">
              <div class="control-label"><span>年均气温（驱动植被形态与分解）</span><span class="control-val" id="sp-t-v">${params.temp}°C</span></div>
              <input type="range" id="sp-temp" min="-5" max="28" step="1" value="${params.temp}" style="accent-color:#1f5e3b" />
            </div>
            <div class="control-row">
              <div class="control-label"><span>地形坡度（陡坡冲刷变薄）</span><span class="control-val" id="sp-s-v">${params.slope}°</span></div>
              <input type="range" id="sp-slope" min="0" max="45" step="1" value="${params.slope}" style="accent-color:#1f5e3b" />
            </div>
            <div class="control-row">
              <div class="control-label"><span>生物植被覆盖度</span><span class="control-val" id="sp-v-v">${params.veg}%</span></div>
              <input type="range" id="sp-veg" min="5" max="100" step="5" value="${params.veg}" style="accent-color:#1f5e3b" />
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px">
              <button class="btn btn-sm" id="sp-reset-preset">↺ 恢复预设</button>
              <button class="btn btn-sm" id="sp-save-a" style="border-color:#1f5e3b;color:#1f5e3b">📌 保存为 A 组对照</button>
            </div>
            ${params.savedGroupA ? `
              <div style="margin-top:7px;padding:6px 8px;border-radius:7px;background:#fefce8;border:1px solid #fde047;font-size:11px;color:#713f12">
                <b>📌 A 组快照：</b>${params.savedGroupA.name} · 有机质 ${params.savedGroupA.org}% · pH ${params.savedGroupA.ph} · 淋溶 ${params.savedGroupA.leach}%
              </div>` : ''}
          </div>

          <div class="panel-card">
            <div class="panel-title"><span>🧠 成土机理与改良对策</span></div>
            <div style="padding:7px 9px;border-radius:8px;background:#fefce8;border:1px solid #fde68a;font-size:11.5px;line-height:1.55;color:#574312">
              <b>${pr.name}</b><br/>${pr.note}<br/><b>改良养护：</b>${pr.improve}
            </div>
          </div>
        `;

        inspectorEl.querySelectorAll('#soil-presets .btn-chip').forEach((b) => {
          b.onclick = () => {
            const k = b.dataset.sk;
            const d = SOIL_PRESETS[k];
            params.preset = k;
            params.rain = d.rain; params.temp = d.temp; params.slope = d.slope; params.veg = d.veg; params.age = d.age;
            rebuildSoil(); renderInspector();
          };
        });
        const bindRange = (id, key, valId, suffix) => {
          inspectorEl.querySelector(id).oninput = (e) => {
            params[key] = Number(e.target.value);
            inspectorEl.querySelector(valId).textContent = `${params[key]}${suffix}`;
            rebuildSoil();
          };
        };
        bindRange('#sp-explode', 'explode', '#sp-ex-v', '%');
        bindRange('#sp-rain', 'rain', '#sp-r-v', ' mm');
        bindRange('#sp-temp', 'temp', '#sp-t-v', '°C');
        bindRange('#sp-slope', 'slope', '#sp-s-v', '°');
        bindRange('#sp-veg', 'veg', '#sp-v-v', '%');
        inspectorEl.querySelector('#sp-reset-preset').onclick = () => {
          const d = SOIL_PRESETS[params.preset];
          params.rain = d.rain; params.temp = d.temp; params.slope = d.slope; params.veg = d.veg; params.age = d.age; params.explode = 24;
          rebuildSoil(); renderInspector();
        };
        inspectorEl.querySelector('#sp-save-a').onclick = () => {
          params.savedGroupA = {
            name: pr.name.split('（')[0],
            org: lastPhys.organicPct.toFixed(1),
            ph: lastPhys.ph.toFixed(1),
            leach: Math.round(lastPhys.leaching * 100),
          };
          renderInspector();
          window.GeoLab.toast('📌 已保存当前土壤剖面为 A 组对照快照！');
        };
      }

      rebuildSoil();
      renderInspector();

      window.GeoLab.bindLiveCustomizer({
        moduleId: 'soil-profile-3d',
        moduleName: '一方土，六层剖面 3D',
        placeholder: '如：下钻采样 / 切到广东红壤 / 切到东北黑土 / 分层爆炸展开 / 降水调到2000',
        quickChips: [
          { label: '▶ 自动下钻采样', cmd: '下钻采样' },
          { label: '🧱 广东酸性红壤', cmd: '切到广东红壤' },
          { label: '🖤 东北肥沃黑土', cmd: '切到东北黑土' },
          { label: '🏜️ 西北荒漠风沙土', cmd: '切到荒漠土' },
          { label: '💥 六层爆炸展开', cmd: '展开六层爆炸视图' },
        ],
        getStateSummary: () => `样本:${params.preset}, 降水:${params.rain}mm, 温度:${params.temp}°C, 深度:${params.probeDepthCm}cm`,
        onReset: () => {
          const d = SOIL_PRESETS.red;
          params.preset = 'red'; params.rain = d.rain; params.temp = d.temp; params.slope = d.slope; params.veg = d.veg; params.explode = 24;
          rebuildSoil(); applyCam('iso'); renderInspector();
        },
        onCommand: (text) => {
          if (/下钻|采样/.test(text)) { params.probeDepthCm = 0; params.drilling = true; layout.setScrubber({ playText: '⏸ 暂停' }); return { handled: true, msg: '▶ 已开启 0→150cm 土壤剖面自动下钻采样！' }; }
          const mapPreset = [
            [/红壤|广东|南方/, 'red'], [/黑土|东北/, 'black'], [/荒漠|西北|沙漠/, 'desert'], [/水稻|江南/, 'paddy'], [/黄土/, 'loess'],
          ];
          for (const [re, key] of mapPreset) {
            if (re.test(text) && SOIL_PRESETS[key]) {
              const d = SOIL_PRESETS[key];
              params.preset = key; params.rain = d.rain; params.temp = d.temp; params.slope = d.slope; params.veg = d.veg; params.age = d.age;
              rebuildSoil(); renderInspector();
              return { handled: true, msg: `🌱 已切换至 ${d.name}（降水 ${d.rain}mm · 温度 ${d.temp}°C）` };
            }
          }
          if (/爆炸|展开|分层/.test(text)) {
            params.explode = params.explode > 20 ? 0 : 72;
            rebuildSoil(); renderInspector();
            return { handled: true, msg: params.explode ? '💥 已展开 O/A/E/B/C/R 六层独立解剖视图' : '已合拢为完整土壤柱体' };
          }
          if (/旋转|暂停/.test(text)) { params.autoRotate = !params.autoRotate; layout.setToggleState('rotate', params.autoRotate); return { handled: true, msg: params.autoRotate ? '▶️ 已恢复缓慢旋转' : '⏸ 已暂停旋转' }; }
          const rm = text.match(/降水\D*(\d+)/);
          if (rm) { params.rain = Math.min(2400, Math.max(50, Number(rm[1]))); rebuildSoil(); renderInspector(); return { handled: true, msg: `🌧️ 年降水量已调至 ${params.rain}mm` }; }
          const tm = text.match(/(?:温度|气温)\D*(-?\d+)/);
          if (tm) { params.temp = Math.min(28, Math.max(-5, Number(tm[1]))); rebuildSoil(); renderInspector(); return { handled: true, msg: `🌡️ 年均温已调至 ${params.temp}°C` }; }
          return { handled: false };
        },
      });

      return () => stage.dispose();
    },
  });
})();
