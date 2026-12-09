/* Module 3 (Museum Scientific Edition): 「一块壳，千古沧桑」3D Crustal Folding/Inversion, Faults & Plate Tectonics x Linked 2D Cross-Section & Strata Age Probe */
(function () {
  const STRATA = [
    { name: '第6层 · 表土草甸植被层(最新)', short: '表土植被', hex: '#386620', stripe: '#224212', rough: 0.92, thickness: 0.32 },
    { name: '第5层 · 新生代砂岩', short: '新生代砂岩', hex: '#c2882c', stripe: '#7d4d11', rough: 0.85, thickness: 0.48 },
    { name: '第4层 · 中生代石灰岩(储油/水)', short: '中生代灰岩', hex: '#3b7496', stripe: '#1c3e59', rough: 0.76, thickness: 0.54 },
    { name: '第3层 · 古生代暗色页岩', short: '古生代页岩', hex: '#634880', stripe: '#382054', rough: 0.82, thickness: 0.45 },
    { name: '第2层 · 变质片麻岩', short: '变质片麻岩', hex: '#a6502d', stripe: '#6e2c12', rough: 0.80, thickness: 0.52 },
    { name: '第1层 · 前寒武花岗岩(最老)', short: '花岗岩基底', hex: '#48525e', stripe: '#202936', rough: 0.88, thickness: 0.78 },
  ];

  const MODES = {
    fold: {
      title: '褶皱与「背斜成谷、向斜成山」地形倒置',
      short: '褶皱地形倒置',
      el: '水平挤压力 + 岩层塑性弯曲 + 外力差异侵蚀',
      pr: '岩层上拱为背斜（中心老、两翼新），下弯为向斜（中心新、两翼老）；背斜顶部受张力易被侵蚀成谷，向斜槽部受挤压坚硬保留成山',
      rs: '形成经典的“背斜成谷、向斜成山”地形倒置地貌（选必1 第二章高频考点）',
      hm: '背斜顶部天然拱形储油气、优选隧道；向斜槽部储藏地下水',
      trap: '判断背斜还是向斜，绝不能只看地表是山还是谷！必须看岩层弯曲形态与水平新老关系（中老翼新=背斜，中新翼老=向斜）。',
    },
    fault: {
      title: '断层构造：地垒块状山与地堑谷地',
      short: '断层地垒地堑',
      el: '强大挤压力/张力超过岩石极限 + 沿断裂面明显位移',
      pr: '断裂面发生相对升降错动：中间岩块上升形成地垒，两侧相对下陷形成地堑',
      rs: '地垒成断块山（华山/庐山/泰山）；地堑成构造谷地/盆地（渭河/汾河/东非裂谷）',
      hm: '大型水库、高铁隧道与高层建筑选址必须严密避开活动断层破碎带',
      trap: '岩层破裂但无明显位移叫“节理”，只有发生明显错动位移才叫断层！',
    },
    convergent: {
      title: '板块消亡边界：大洋俯冲、海沟与火山弧',
      short: '消亡俯冲边界',
      el: '大洋板块（密度大、位置低）俯冲插入大陆板块之下',
      pr: '俯冲洋壳进入软流层重熔生浆，沿裂隙上涌喷发成火山链；大陆前缘受挤压褶皱成海岸山脉',
      rs: '形成深邃海沟（马里亚纳/秘鲁海沟）+ 岛弧或海岸褶皱山脉（安第斯/日本/台湾）',
      hm: '环太平洋消亡边界地震火山频发，须强化抗震设防与海啸预警',
      trap: '陆-陆碰撞（喜马拉雅）无深海沟；洋-陆碰撞伴随深海沟与火山岛弧链。',
    },
    divergent: {
      title: '板块生长边界：张裂扩张与大洋中脊',
      short: '生长扩张边界',
      el: '软流层炽热地幔柱上涌 + 岩石圈水平拉张裂解',
      pr: '两侧板块背向分离，玄武质岩浆涌出冷却形成新洋壳，将老洋壳对称推向两侧',
      rs: '陆内形成东非大裂谷/红海；洋底形成绵延大洋中脊（大西洋中脊、冰岛）',
      hm: '生长边界地热能极富（冰岛清洁供暖与地热发电），亦伴随浅源地震',
      trap: '岩石年龄铁律：离大洋中脊越近海底岩石年龄越年轻，向两侧对称变老！',
    },
  };

  window.GeoLab.registerModule({
    id: 'tectonics-3d',
    title: '一块壳，千古沧桑 · 地壳运动与板块构造 3D 实验室',
    shortTitle: '地壳运动 3D',
    subtitle: 'PBR沉积岩理 · 褶皱倒置 · 断层地垒地堑 · 俯冲火山 × 2D新老剖面联动',
    category: '3d',
    icon: '🌋',
    badge: '3D',
    pill: '3D地质构造演进 × 2D岩层新老剖面联动',
    mount({ stageEl, hudEl, inspectorEl }) {
      hudEl.innerHTML = '';

      const params = {
        mode: 'fold',
        force: 78,
        erosion: 66,
        xray: false,
        showLabels: true,
        playing: false,
        savedGroupA: null,
      };

      const layout = window.GeoLab.createScientific3DLayout(stageEl, {
        heading: '一块壳，千古沧桑',
        subtitle: '拖动旋转 · 拖动演化滑块直击「背斜成谷、向斜成山」与板块俯冲',
        compass: '🧭 西翼 (-X) ⇄ 东翼 (+X)',
        profileTitle: '📊 地质构造剖面与岩层新老联动',
        playLabel: '▶ 演进',
        scrubLabel: '侵蚀/演化进度',
        min: 0, max: 100, step: 1, value: params.erosion, valText: `${params.erosion}%`,
        extraText: '🔍 X光透视',
        legend: STRATA.map((s) => ({ dot: s.hex, label: s.short })),
        tabs: [
          { id: 'section', label: '构造剖面' },
          { id: 'age', label: '新老与工程' },
          { id: 'compare', label: '四构造对比' },
        ],
        toggles: [
          { id: 'labels', label: '引线标注', active: true },
          { id: 'xray', label: 'X光透视', active: false },
        ],
        onCamera: (c) => applyCam(c),
        onToggle: (id, act) => {
          if (id === 'labels') { params.showLabels = act; rebuildGeology(); }
          if (id === 'xray') { params.xray = act; rebuildGeology(); renderInspector(); }
        },
        onTabChange: () => renderLinked2D(),
        onScrub: (v) => {
          params.playing = false;
          if (params.mode === 'fold') params.erosion = v;
          else params.force = v;
          layout.setScrubber({ playText: '▶ 演进', valText: `${v}%` });
          rebuildGeology();
          const sl = inspectorEl.querySelector(params.mode === 'fold' ? '#tec-erosion' : '#tec-force');
          const vl = inspectorEl.querySelector(params.mode === 'fold' ? '#tec-e-val' : '#tec-f-val');
          if (sl) sl.value = v;
          if (vl) vl.textContent = `${v}%`;
        },
        onPlayToggle: () => {
          params.playing = !params.playing;
          if (params.playing) {
            if (params.mode === 'fold' && params.erosion >= 95) params.erosion = 5;
            if (params.mode !== 'fold' && params.force >= 95) params.force = 10;
          }
          layout.setScrubber({ playText: params.playing ? '⏸ 暂停' : '▶ 演进' });
        },
        onExtraClick: () => {
          params.xray = !params.xray;
          layout.setToggleState('xray', params.xray);
          rebuildGeology();
          renderInspector();
        },
      });

      const stage = window.GeoLab.createThreeStage(layout.hostEl, {
        studioPreset: 'botanical',
        cameraPos: [7.8, 5.2, 10.2],
        target: [0, 0.35, 0],
        fov: 38,
        exposure: 0.92,
      });
      const { scene, camera, controls } = stage;

      function applyCam(mode) {
        layout.setActiveCam(mode);
        if (mode === 'iso') { camera.position.set(7.8, 5.2, 10.2); controls.target.set(0, 0.35, 0); }
        else if (mode === 'front') { camera.position.set(0, 0.9, 12.6); controls.target.set(0, 0.3, 0); }
        else { camera.position.set(0, 12.8, 1.8); controls.target.set(0, 0, 0); }
        controls.update();
      }

      const plinth = new THREE.Mesh(
        new THREE.BoxGeometry(10.6, 0.22, 5.4),
        new THREE.MeshStandardMaterial({ color: 0xc5d2c9, roughness: 0.82, metalness: 0.06 })
      );
      plinth.position.set(0, -2.55, 0);
      plinth.receiveShadow = true;
      scene.add(plinth);

      const blockGroup = new THREE.Group();
      scene.add(blockGroup);

      let smokePuffs = [];
      let animatedMagma = null;
      let animatedWater = null;

      function strataMat(st, idx) {
        const map = window.GeoLab.tex.rock(`st_${idx}`, st.hex, st.stripe, 0.22, 9);
        const bump = window.GeoLab.tex.bump('rock', 1.1);
        return new THREE.MeshStandardMaterial({
          map, bumpMap: bump, bumpScale: 0.04,
          roughness: st.rough, metalness: 0.04,
          transparent: params.xray, opacity: params.xray ? 0.56 : 1.0,
        });
      }

      function clearBlock() {
        while (blockGroup.children.length) blockGroup.remove(blockGroup.children[0]);
        smokePuffs = [];
        animatedMagma = null;
        animatedWater = null;
      }

      function makeDeformedSlab(width, depth, yBottom, yTop, mat, deformFn, clipYFn) {
        const segX = 72, segZ = 14;
        const h = Math.max(0.05, yTop - yBottom);
        const geo = new THREE.BoxGeometry(width, h, depth, segX, 1, segZ);
        const pos = geo.attributes.position;
        const yMid = (yBottom + yTop) / 2;
        for (let i = 0; i < pos.count; i++) {
          const x = pos.getX(i), y = pos.getY(i) + yMid, z = pos.getZ(i);
          let ny = y + deformFn(x, y, z);
          if (clipYFn) ny = Math.min(ny, clipYFn(x, z));
          pos.setY(i, ny);
        }
        geo.computeVertexNormals();
        const mesh = new THREE.Mesh(geo, mat);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        return mesh;
      }

      function renderLinked2D() {
        if (layout.isCollapsed()) return;
        const tab = layout.getActiveTab();
        const md = MODES[params.mode];
        layout.setProfileMeta(`${md.short} · 内力 ${params.force}%${params.mode === 'fold' ? ` · 差异侵蚀 ${params.erosion}%` : ''}`);

        const W = 760, H = 114;
        if (tab === 'section') {
          if (params.mode === 'fold') {
            const amp = 14 + (params.force / 100) * 24;
            const er = params.erosion / 100;
            let paths = '';
            for (let s = 0; s < 5; s++) {
              const baseY = 30 + s * 14;
              const pts = [];
              for (let ix = 0; ix <= 48; ix++) {
                const u = (ix / 48) * 2 - 1;
                const x = 44 + (ix / 48) * 672;
                const foldY = baseY - Math.cos(u * Math.PI * 1.6) * amp;
                const erodeClip = 26 + er * 30 * Math.exp(-Math.pow(u * 2.2, 2));
                pts.push(`${x.toFixed(1)},${Math.max(erodeClip, foldY).toFixed(1)}`);
              }
              paths += `<polyline points="${pts.join(' ')}" fill="none" stroke="${STRATA[s].hex}" stroke-width="11" stroke-linecap="round" opacity="0.92"/>`;
            }
            layout.setProfileHTML(`
              <svg viewBox="0 0 ${W} ${H}" style="width:100%;height:100%;display:block">
                ${paths}
                <text x="380" y="18" text-anchor="middle" font-size="11" font-weight="800" fill="#b45309">${er > 0.5 ? '▼ 背斜顶部张裂侵蚀成谷（中心老·两翼新）' : '▲ 背斜拱起（中心老·两翼新）'}</text>
                <text x="585" y="18" text-anchor="middle" font-size="11" font-weight="800" fill="#0369a1">${er > 0.5 ? '▲ 向斜槽部致密保留成山（中心新·两翼老）' : '▼ 向斜槽部（中心新·两翼老）'}</text>
                <text x="48" y="106" font-size="10" fill="#475569">⬅ 水平挤压力 (${params.force}%)</text>
                <text x="712" y="106" text-anchor="end" font-size="10" fill="#475569">水平挤压力 (${params.force}%) ➡</text>
              </svg>`);
          } else if (params.mode === 'fault') {
            const lift = (params.force / 100) * 24;
            layout.setProfileHTML(`
              <svg viewBox="0 0 ${W} ${H}" style="width:100%;height:100%;display:block">
                <rect x="60" y="${54 + lift * 0.45}" width="200" height="44" fill="#3b7496" rx="3"/><rect x="60" y="${44 + lift * 0.45}" width="200" height="12" fill="#386620" rx="2"/>
                <rect x="275" y="${44 - lift * 0.85}" width="210" height="58" fill="#c2882c" rx="3"/><rect x="275" y="${34 - lift * 0.85}" width="210" height="12" fill="#386620" rx="2"/>
                <rect x="500" y="${52 + lift * 0.35}" width="200" height="46" fill="#3b7496" rx="3"/><rect x="500" y="${42 + lift * 0.35}" width="200" height="12" fill="#386620" rx="2"/>
                <line x1="267" y1="12" x2="267" y2="105" stroke="#e11d48" stroke-width="2.2" stroke-dasharray="4,3"/>
                <line x1="492" y1="12" x2="492" y2="105" stroke="#e11d48" stroke-width="2.2" stroke-dasharray="4,3"/>
                <text x="160" y="28" text-anchor="middle" font-size="11" font-weight="800" fill="#0369a1">↓ 地堑（渭河/汾河谷地）</text>
                <text x="380" y="16" text-anchor="middle" font-size="11" font-weight="800" fill="#b45309">↑ 地垒（华山/庐山/泰山）</text>
                <text x="600" y="28" text-anchor="middle" font-size="11" font-weight="800" fill="#0369a1">↓ 地堑（断陷盆地）</text>
              </svg>`);
          } else if (params.mode === 'convergent') {
            layout.setProfileHTML(`
              <svg viewBox="0 0 ${W} ${H}" style="width:100%;height:100%;display:block">
                <rect x="44" y="42" width="310" height="32" fill="#bae6fd"/>
                <path d="M44,68 L310,68 L450,108 L410,108 L295,84 L44,84 Z" fill="#334155"/>
                <path d="M350,68 Q430,22 520,24 L710,36 L710,98 L450,98 Z" fill="#a6502d"/>
                <polygon points="510,30 545,8 580,30" fill="#525b68"/><circle cx="545" cy="9" r="5" fill="#f97316"/>
                <line x1="430" y1="98" x2="545" y2="12" stroke="#f97316" stroke-width="3.5"/>
                <text x="180" y="34" text-anchor="middle" font-size="11" font-weight="800" fill="#0369a1">大洋板块俯冲 → 深海沟</text>
                <text x="545" y="106" text-anchor="middle" font-size="11" font-weight="800" fill="#c2410c">重熔岩浆上涌 → 火山弧与海岸山脉</text>
              </svg>`);
          } else {
            layout.setProfileHTML(`
              <svg viewBox="0 0 ${W} ${H}" style="width:100%;height:100%;display:block">
                <rect x="44" y="22" width="672" height="50" fill="#e0f2fe"/>
                ${[-3,-2,-1,1,2,3].map((k) => {
                  const cols = { 1: '#f59e0b', 2: '#0284c7', 3: '#475569' };
                  const x = 380 + (k > 0 ? (k - 1) * 90 + 18 : k * 90 - 18);
                  return `<rect x="${x}" y="58" width="84" height="34" fill="${cols[Math.abs(k)]}" stroke="#fff"/>`;
                }).join('')}
                <polygon points="354,96 380,44 406,96" fill="#ea580c"/>
                <text x="380" y="16" text-anchor="middle" font-size="11" font-weight="800" fill="#c2410c">大洋中脊（岩浆涌出 · 洋壳最新！）</text>
                <text x="170" y="42" text-anchor="middle" font-size="10.5" font-weight="700" fill="#0369a1">⬅ 越远离中脊，岩石年龄越老</text>
                <text x="590" y="42" text-anchor="middle" font-size="10.5" font-weight="700" fill="#0369a1">越远离中脊，岩石年龄越老 ➡</text>
              </svg>`);
          }
        } else if (tab === 'age') {
          layout.setProfileHTML(`
            <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;height:100%;align-items:center;font-size:11px;color:#1e293b">
              <div style="padding:8px 10px;border-radius:8px;background:#fffbeb;border:1px solid #fde68a">
                <div style="font-weight:800;color:#b45309">🛢️ 背斜（中老翼新）</div>
                <div style="margin-top:3px;line-height:1.45">天然拱形承压稳固 → <b>优选修隧道</b>（不积水不易塌）、<b>储油气</b>（气最上/油居中/水在下）。</div>
              </div>
              <div style="padding:8px 10px;border-radius:8px;background:#f0f9ff;border:1px solid #bae6fd">
                <div style="font-weight:800;color:#0369a1">💧 向斜（中新翼老）</div>
                <div style="margin-top:3px;line-height:1.45">向下槽形汇水聚水 → <b>找地下水（自流盆地）</b>；顶部槽部受压坚硬易成山。</div>
              </div>
              <div style="padding:8px 10px;border-radius:8px;background:#fef2f2;border:1px solid #fecaca">
                <div style="font-weight:800;color:#b91c1c">⚠️ 断层破碎带</div>
                <div style="margin-top:3px;line-height:1.45">易渗水与错动 → <b>水库/高铁/隧道严禁跨越</b>；泉水常沿断层线出露成带。</div>
              </div>
            </div>`);
        } else {
          layout.setProfileHTML(`
            <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:7px;height:100%;align-items:stretch;font-size:10.5px;color:#1e293b">
              ${Object.entries(MODES).map(([k, v]) => `
                <div style="padding:6px 8px;border-radius:8px;background:${k === params.mode ? '#ecfdf5' : '#f8fafc'};border:1.5px solid ${k === params.mode ? '#1f5e3b' : '#d5e2d8'};display:flex;flex-direction:column;justify-content:space-between">
                  <div style="font-weight:800;color:#173d28">${v.short}</div>
                  <div style="color:#475569;line-height:1.35">${v.rs.slice(0, 34)}</div>
                  <div style="color:#0369a1;font-weight:600">${v.hm.slice(0, 22)}</div>
                </div>`).join('')}
            </div>`);
        }
      }

      function rebuildGeology() {
        clearBlock();
        const f = params.force / 100;
        const er = params.erosion / 100;
        const W = 9.2, D = 3.8;
        const md = MODES[params.mode];

        layout.setScrubber({
          label: params.mode === 'fold' ? '外力差异侵蚀' : '内力构造演进',
          value: params.mode === 'fold' ? params.erosion : params.force,
          valText: `${params.mode === 'fold' ? params.erosion : params.force}%`,
        });

        layout.setProbeHTML(`
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:3px">
            <span style="font-size:12.5px;font-weight:800;color:#173d28">🌋 ${md.short}</span>
            <span style="font-size:11px;font-weight:700;padding:1px 6px;border-radius:99px;background:#eaf3ec;color:#1f5e3b">内力 ${params.force}%</span>
          </div>
          <div style="font-size:11px;color:#475569;line-height:1.4">${md.rs}</div>
        `);

        if (params.mode === 'fold') {
          const amp = 0.25 + f * 1.48;
          const deform = (x) => Math.cos(x * 1.08) * amp;
          const clipSurface = (x, z) => {
            const ridgeNoise = Math.sin(x * 2.2) * Math.cos(z * 1.8) * 0.08;
            const antiCarve = Math.exp(-Math.pow(x / 1.45, 2)) * er * 2.35;
            const synKeep = (Math.exp(-Math.pow((x - 2.85) / 1.2, 2)) + Math.exp(-Math.pow((x + 2.85) / 1.2, 2))) * er * 0.42;
            return 2.25 - er * 1.05 - antiCarve + synKeep + ridgeNoise;
          };

          let curY = -1.65;
          for (let s = STRATA.length - 1; s >= 0; s--) {
            const st = STRATA[s];
            blockGroup.add(makeDeformedSlab(W, D, curY, curY + st.thickness, strataMat(st, s), deform, clipSurface));
            curY += st.thickness;
          }

          [[-2.9, -0.8], [-2.5, 0.7], [2.7, -0.6], [3.1, 0.9], [-3.4, 0.1], [2.2, 0.3]].forEach(([tx, tz]) => {
            const ty = Math.min(1.55 + deform(tx), clipSurface(tx, tz));
            const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 1), new THREE.MeshStandardMaterial({ color: 0x165b33, roughness: 0.9 }));
            crown.position.set(tx, ty + 0.26, tz);
            blockGroup.add(crown);
          });

          if (params.showLabels) {
            blockGroup.add(window.GeoLab.makeCallout3D(
              er > 0.5 ? '背斜成谷 · 中老翼新(储油/隧道)' : '背斜拱起 · 储油气/优选隧道',
              [0, Math.min(1.4 + amp, clipSurface(0, 0)), 0],
              [-0.4, 2.75, 0.2],
              { dotColor: '#d97706', border: '#d97706', fontSize: 22, scale: 0.0066 }
            ));
            blockGroup.add(window.GeoLab.makeCallout3D(
              er > 0.5 ? '向斜成山 · 中新翼老(储地下水)' : '向斜槽部 · 储地下水',
              [2.85, Math.min(1.4 - amp * 0.8, clipSurface(2.85, 0)), 0],
              [3.15, 2.75, 0.2],
              { dotColor: '#0284c7', border: '#0284c7', fontSize: 22, scale: 0.0066 }
            ));
          }

          [-4.95, 4.95].forEach((x) => {
            const dir = x < 0 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(-1, 0, 0);
            blockGroup.add(new THREE.ArrowHelper(dir, new THREE.Vector3(x, -0.1, 0), 0.85, 0xe11d48, 0.3, 0.22));
          });
        } else if (params.mode === 'fault') {
          const lift = f * 1.4, drop = -f * 0.78;
          [
            { xC: -2.95, w: 2.65, dy: drop, label: '地堑 (渭河/汾河谷地)', col: '#0284c7' },
            { xC: 0, w: 2.7, dy: lift, label: '地垒 (华山/庐山/泰山)', col: '#d97706' },
            { xC: 2.95, w: 2.65, dy: drop * 0.7, label: '地堑 (断陷盆地)', col: '#0284c7' },
          ].forEach((sec) => {
            let curY = -1.6;
            for (let s = STRATA.length - 1; s >= 0; s--) {
              const st = STRATA[s];
              const m = new THREE.Mesh(new THREE.BoxGeometry(sec.w, st.thickness, D), strataMat(st, s));
              m.position.set(sec.xC, curY + st.thickness / 2 + sec.dy, 0);
              m.castShadow = true; m.receiveShadow = true;
              blockGroup.add(m);
              curY += st.thickness;
            }
            if (params.showLabels) {
              blockGroup.add(window.GeoLab.makeCallout3D(sec.label, [sec.xC, curY + sec.dy, 0], [sec.xC, curY + sec.dy + 0.95, 0.2], { dotColor: sec.col, border: sec.col, fontSize: 21, scale: 0.0062 }));
            }
          });
          [-1.48, 1.48].forEach((fx) => {
            const fp = new THREE.Mesh(new THREE.PlaneGeometry(D + 0.3, 4.5), new THREE.MeshBasicMaterial({ color: 0xe11d48, transparent: true, opacity: 0.24, side: THREE.DoubleSide }));
            fp.rotation.y = Math.PI / 2; fp.position.set(fx, 0.1, 0);
            blockGroup.add(fp);
          });
        } else if (params.mode === 'convergent') {
          const magmaTex = window.GeoLab.tex.magma();
          animatedMagma = magmaTex;
          const magmaBase = new THREE.Mesh(new THREE.BoxGeometry(9.6, 1.15, D), new THREE.MeshStandardMaterial({ map: magmaTex, emissiveMap: magmaTex, emissive: 0xea580c, emissiveIntensity: 0.65, roughness: 0.45 }));
          magmaBase.position.set(0, -1.9, 0);
          blockGroup.add(magmaBase);

          const oceanMat = new THREE.MeshStandardMaterial({ map: window.GeoLab.tex.rock('basalt', '#334155', '#0f172a', 0.3, 6), bumpMap: window.GeoLab.tex.bump('rock', 1), bumpScale: 0.04, roughness: 0.85 });
          const subduct = (x) => (x < -0.5 ? -0.3 : -0.3 - Math.pow(x + 0.5, 1.45) * (0.45 + f * 0.55));
          const oceanPlate = makeDeformedSlab(5.2, D, -0.95, -0.35, oceanMat, subduct);
          oceanPlate.position.x = -1.95;
          blockGroup.add(oceanPlate);

          const waterTex = window.GeoLab.tex.water();
          animatedWater = waterTex;
          const water = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.68, D - 0.06), new THREE.MeshPhongMaterial({ map: waterTex, color: 0x0ea5e9, transparent: true, opacity: 0.68, shininess: 60 }));
          water.position.set(-2.55, -0.02, 0);
          blockGroup.add(water);

          const contDeform = (x, _y, z) => Math.exp(-Math.pow((x - 1.2) / 1.35, 2)) * (0.45 + f * 1.4) + Math.sin(z * 1.6) * 0.1;
          const contPlate = makeDeformedSlab(4.9, D, -1.15, 0.38, strataMat(STRATA[4], 4), contDeform);
          contPlate.position.x = 2.0;
          const vegCap = makeDeformedSlab(4.9, D, 0.38, 0.62, strataMat(STRATA[0], 0), contDeform);
          vegCap.position.x = 2.0;
          blockGroup.add(contPlate, vegCap);

          const volX = 2.15, volBaseY = 1.05 + f * 0.82;
          const cone = new THREE.Mesh(new THREE.ConeGeometry(0.75, 1.35 + f * 0.45, 32, 8), new THREE.MeshStandardMaterial({ map: window.GeoLab.tex.rock('volc', '#44403c', '#1c1917', 0.35, 7), bumpMap: window.GeoLab.tex.bump('rock', 1.2), bumpScale: 0.06, roughness: 0.92 }));
          cone.position.set(volX, volBaseY, 0);
          const craterGlow = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 16), new THREE.MeshBasicMaterial({ color: 0xfacc15 }));
          craterGlow.position.set(volX, volBaseY + 0.62 + f * 0.2, 0);
          blockGroup.add(cone, craterGlow);

          const conduitCurve = new THREE.CatmullRomCurve3([new THREE.Vector3(0.4, -1.65, 0), new THREE.Vector3(1.5, -0.9, 0), new THREE.Vector3(volX, 0.2, 0), new THREE.Vector3(volX, volBaseY + 0.6, 0)]);
          blockGroup.add(new THREE.Mesh(new THREE.TubeGeometry(conduitCurve, 24, 0.14, 12, false), new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.88 })));

          const glowTex = window.GeoLab.tex.glowSprite('rgba(148,163,184,0.7)', 'rgba(15,23,42,0)');
          for (let i = 0; i < 16; i++) {
            const puff = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true, opacity: 0.55 }));
            const t0 = i / 16;
            puff.position.set(volX, volBaseY + 0.75 + t0 * 2.1, (Math.random() - 0.5) * 0.3);
            blockGroup.add(puff);
            smokePuffs.push({ sprite: puff, t: t0, baseY: volBaseY + 0.75, baseX: volX, drift: (Math.random() - 0.5) * 0.6 });
          }

          if (params.showLabels) {
            blockGroup.add(window.GeoLab.makeCallout3D('海沟 · 大洋板块俯冲', [-0.6, -0.25, 0.4], [-1.3, 1.45, 0.4], { dotColor: '#0284c7', border: '#0284c7', fontSize: 21, scale: 0.0062 }));
            blockGroup.add(window.GeoLab.makeCallout3D('褶皱海岸山脉 · 火山弧', [volX, volBaseY + 0.7, 0], [volX + 0.3, volBaseY + 2.0, 0.3], { dotColor: '#ea580c', border: '#ea580c', fontSize: 21, scale: 0.0062 }));
          }
        } else {
          const magmaTex = window.GeoLab.tex.magma();
          animatedMagma = magmaTex;
          const magmaBase = new THREE.Mesh(new THREE.BoxGeometry(9.6, 1.15, D), new THREE.MeshStandardMaterial({ map: magmaTex, emissiveMap: magmaTex, emissive: 0xea580c, emissiveIntensity: 0.65 }));
          magmaBase.position.set(0, -1.9, 0);
          blockGroup.add(magmaBase);

          const gap = 0.5 + f * 1.5;
          const bandCols = [{ hex: '#e08b1b', stripe: '#9a5409' }, { hex: '#0284c7', stripe: '#075985' }, { hex: '#4f46e5', stripe: '#312e81' }, { hex: '#475569', stripe: '#1e293b' }];
          [-1, 1].forEach((side) => {
            bandCols.forEach((bc, idx) => {
              const bw = 0.82;
              const mat = new THREE.MeshStandardMaterial({ map: window.GeoLab.tex.rock(`div_${idx}`, bc.hex, bc.stripe, 0.24, 6), bumpMap: window.GeoLab.tex.bump('rock', 1), bumpScale: 0.035, roughness: 0.8 });
              const m = new THREE.Mesh(new THREE.BoxGeometry(bw, 1.12 - idx * 0.05, D), mat);
              m.position.set(side * (gap / 2 + bw * (idx + 0.5)), -0.58 - idx * 0.03, 0);
              blockGroup.add(m);
            });
            blockGroup.add(new THREE.ArrowHelper(new THREE.Vector3(side, 0, 0), new THREE.Vector3(side * 1.4, 0.85, 0), 1.25, 0x0284c7, 0.32, 0.22));
          });

          const ridge = new THREE.Mesh(new THREE.ConeGeometry(gap * 0.58, 1.45, 16), new THREE.MeshStandardMaterial({ map: magmaTex, emissiveMap: magmaTex, emissive: 0xea580c, emissiveIntensity: 0.65 }));
          ridge.position.set(0, -0.78, 0);
          blockGroup.add(ridge);

          const waterTex = window.GeoLab.tex.water();
          animatedWater = waterTex;
          const ocean = new THREE.Mesh(new THREE.BoxGeometry(9.4, 1.18, D - 0.08), new THREE.MeshPhongMaterial({ map: waterTex, color: 0x0ea5e9, transparent: true, opacity: 0.38 }));
          ocean.position.set(0, 0.22, 0);
          blockGroup.add(ocean);

          if (params.showLabels) {
            blockGroup.add(window.GeoLab.makeCallout3D('大洋中脊 · 岩浆上涌(洋壳最新→两侧变老)', [0, 0.1, 0], [0, 2.05, 0.2], { dotColor: '#ea580c', border: '#ea580c', fontSize: 21, scale: 0.0064 }));
          }
        }

        stage.setPinParent(blockGroup);
        renderLinked2D();
      }

      let playAcc = 0;
      stage.setTick((dt) => {
        if (animatedMagma) { animatedMagma.offset.y -= dt * 0.14; animatedMagma.offset.x += dt * 0.05; }
        if (animatedWater) { animatedWater.offset.x += dt * 0.18; }
        smokePuffs.forEach((sp) => {
          sp.t = (sp.t + dt * 0.35) % 1;
          sp.sprite.position.set(sp.baseX + sp.drift * sp.t * 1.5, sp.baseY + sp.t * 2.2, 0);
          const sc = 0.38 + sp.t * 1.15;
          sp.sprite.scale.set(sc, sc, 1);
          sp.sprite.material.opacity = (1 - sp.t) * 0.58;
        });
        if (params.playing) {
          playAcc += dt;
          if (params.mode === 'fold') {
            params.erosion = Math.min(100, params.erosion + dt * 22);
            if (params.erosion >= 100) { params.playing = false; layout.setScrubber({ playText: '▶ 演进' }); }
          } else {
            params.force = Math.min(100, params.force + dt * 22);
            if (params.force >= 100) { params.playing = false; layout.setScrubber({ playText: '▶ 演进' }); }
          }
          if (playAcc >= 0.08 || !params.playing) {
            playAcc = 0;
            rebuildGeology();
          }
        }
      });

      function renderInspector() {
        const md = MODES[params.mode];
        inspectorEl.innerHTML = `
          <div class="panel-card">
            <div class="panel-title"><span>🌋 切换 4 大高考地质构造场景</span></div>
            <div class="chip-grid" id="tec-modes">
              <button class="btn-chip ${params.mode === 'fold' ? 'active' : ''}" data-m="fold">⛰️ 褶皱与地形倒置</button>
              <button class="btn-chip ${params.mode === 'fault' ? 'active' : ''}" data-m="fault">⚡ 断层(地垒/地堑)</button>
              <button class="btn-chip ${params.mode === 'convergent' ? 'active' : ''}" data-m="convergent">🌋 消亡边界(俯冲)</button>
              <button class="btn-chip ${params.mode === 'divergent' ? 'active' : ''}" data-m="divergent">🌊 生长边界(中脊)</button>
            </div>
          </div>

          <div class="panel-card">
            <div class="panel-title"><span>🎛️ 地质演化 · 条件调控</span></div>
            <div class="control-row">
              <div class="control-label"><span>内力挤压 / 断层位移 / 扩张进度</span><span class="control-val" id="tec-f-val">${params.force}%</span></div>
              <input type="range" id="tec-force" min="0" max="100" value="${params.force}" style="accent-color:#1f5e3b" />
            </div>
            ${params.mode === 'fold' ? `
              <div class="control-row">
                <div class="control-label"><span>外力差异侵蚀（背斜成谷/向斜成山）</span><span class="control-val" id="tec-e-val">${params.erosion}%</span></div>
                <input type="range" id="tec-erosion" min="0" max="100" value="${params.erosion}" style="accent-color:#1f5e3b" />
              </div>` : ''}
            <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px">
              <button class="btn btn-sm" id="tec-reset">↺ 恢复预设</button>
              <button class="btn btn-sm" id="tec-save-a" style="border-color:#1f5e3b;color:#1f5e3b">📌 保存为 A 组对照</button>
            </div>
            ${params.savedGroupA ? `
              <div style="margin-top:7px;padding:6px 8px;border-radius:7px;background:#fefce8;border:1px solid #fde047;font-size:11px;color:#713f12">
                <b>📌 A 组快照：</b>${params.savedGroupA.name} · 内力 ${params.savedGroupA.force}% · 侵蚀 ${params.savedGroupA.erosion}%
              </div>` : ''}
          </div>

          <div class="panel-card">
            <div class="panel-title"><span>🧠 地质成因与易错铁律</span></div>
            <div style="padding:7px 9px;border-radius:8px;background:#fefce8;border:1px solid #fde68a;font-size:11.5px;line-height:1.55;color:#574312">
              <b>${md.title}</b><br/>• <b>过程：</b>${md.pr}<br/>• <b>铁律：</b>${md.trap}
            </div>
          </div>
        `;

        inspectorEl.querySelectorAll('#tec-modes .btn-chip').forEach((b) => {
          b.onclick = () => { params.mode = b.dataset.m; params.playing = false; rebuildGeology(); renderInspector(); };
        });
        inspectorEl.querySelector('#tec-force').oninput = (e) => {
          params.force = Number(e.target.value);
          inspectorEl.querySelector('#tec-f-val').textContent = `${params.force}%`;
          rebuildGeology();
        };
        const erEl = inspectorEl.querySelector('#tec-erosion');
        if (erEl) {
          erEl.oninput = (e) => {
            params.erosion = Number(e.target.value);
            inspectorEl.querySelector('#tec-e-val').textContent = `${params.erosion}%`;
            rebuildGeology();
          };
        }
        inspectorEl.querySelector('#tec-reset').onclick = () => { params.force = 78; params.erosion = 66; params.xray = false; applyCam('iso'); rebuildGeology(); renderInspector(); };
        inspectorEl.querySelector('#tec-save-a').onclick = () => {
          params.savedGroupA = { name: md.short, force: params.force, erosion: params.erosion };
          renderInspector();
          window.GeoLab.toast('📌 已保存当前地质构造为 A 组对照快照！');
        };
      }

      rebuildGeology();
      renderInspector();

      window.GeoLab.bindLiveCustomizer({
        moduleId: 'tectonics-3d',
        moduleName: '一块壳，千古沧桑 3D',
        placeholder: '如：褶皱地形倒置侵蚀90 / 切到断层 / 消亡俯冲 / 生长中脊 / X光透视',
        quickChips: [
          { label: '⛰️ 背斜谷/向斜山', cmd: '褶皱地形倒置侵蚀90' },
          { label: '⚡ 断层地垒地堑', cmd: '切到断层' },
          { label: '🌋 俯冲火山岛弧', cmd: '切到消亡俯冲' },
          { label: '🌊 大洋中脊扩张', cmd: '切到生长中脊' },
          { label: '🔍 X光透视岩层', cmd: '切换X光透视' },
        ],
        getStateSummary: () => `场景:${params.mode}, 内力:${params.force}%, 侵蚀:${params.erosion}%`,
        onReset: () => { params.mode = 'fold'; params.force = 78; params.erosion = 66; params.xray = false; rebuildGeology(); applyCam('iso'); renderInspector(); },
        onCommand: (text) => {
          if (/断层|地垒|地堑/.test(text)) { params.mode = 'fault'; rebuildGeology(); renderInspector(); return { handled: true, msg: '⚡ 已切至断层地垒/地堑 3D 场景' }; }
          if (/俯冲|消亡|火山|海沟/.test(text)) { params.mode = 'convergent'; rebuildGeology(); renderInspector(); return { handled: true, msg: '🌋 已切至板块消亡俯冲与岩浆喷发 3D 场景' }; }
          if (/生长|中脊|扩张|裂谷/.test(text)) { params.mode = 'divergent'; rebuildGeology(); renderInspector(); return { handled: true, msg: '🌊 已切至大洋中脊生长张裂 3D 场景' }; }
          if (/褶皱|倒置|背斜|向斜|侵蚀/.test(text)) {
            params.mode = 'fold';
            const n = text.match(/(\d+)/);
            if (n) params.erosion = Math.min(100, Math.max(0, Number(n[1])));
            else if (/倒置|强/.test(text)) params.erosion = 92;
            rebuildGeology(); renderInspector();
            return { handled: true, msg: `⛰️ 已展示褶皱地形倒置（侵蚀 ${params.erosion}%）` };
          }
          if (/X光|透视/.test(text)) { params.xray = !params.xray; layout.setToggleState('xray', params.xray); rebuildGeology(); renderInspector(); return { handled: true, msg: params.xray ? '🔍 已开启岩层 X 光透视' : '已关闭透视' }; }
          const fn = text.match(/(?:内力|挤压|力度)\D*(\d+)/);
          if (fn) { params.force = Math.min(100, Math.max(0, Number(fn[1]))); rebuildGeology(); renderInspector(); return { handled: true, msg: `⚡ 内力强度已调至 ${params.force}%` }; }
          return { handled: false };
        },
      });

      return () => stage.dispose();
    },
  });
})();
