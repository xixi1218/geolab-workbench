/* PEP Compulsory 1 Chapter 4: Cinematic High-Contrast 3D Karst Cave + Full-Course River + Detailed Stratified Wind-Eroded Mushroom & Wind-Rippled Barchan Dune + Coastal Arch-to-Stack */
(function () {
  // Procedural Sand Ripple Texture (warm earthy caramel-ochre with dark shadow troughs — ZERO washed-out glare!)
  function makeSandRippleTex() {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#82552b';
    ctx.fillRect(0, 0, 512, 512);
    // Fine wind-blown sand ripples
    for (let x = 0; x < 512; x += 14) {
      const g = ctx.createLinearGradient(x, 0, x + 14, 0);
      g.addColorStop(0, '#5c3818');
      g.addColorStop(0.45, '#996737');
      g.addColorStop(0.75, '#a87542');
      g.addColorStop(1, '#5c3818');
      ctx.fillStyle = g;
      ctx.fillRect(x, 0, 14, 512);
    }
    // Subtle dark mineral sand speckle grains for realism
    for (let i = 0; i < 1600; i++) {
      const gx = (Math.sin(i * 12.9898) * 0.5 + 0.5) * 512;
      const gy = (Math.sin(i * 78.233) * 0.5 + 0.5) * 512;
      ctx.fillStyle = i % 3 === 0 ? 'rgba(48,26,10,0.35)' : 'rgba(210,168,110,0.22)';
      ctx.fillRect(gx, gy, 2, 2);
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(3, 3);
    t.encoding = THREE.sRGBEncoding;
    return t;
  }

  // Procedural Horizontally-Stratified Sandstone Texture for Wind-Eroded Mushroom Rock!
  function makeStrataRockTex() {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    const bands = ['#5e3a20', '#7a4d2b', '#4a2c16', '#8a5934', '#694022', '#3f2411', '#7d502e'];
    for (let y = 0; y < 256; y += 8) {
      ctx.fillStyle = bands[(y / 8) % bands.length];
      ctx.fillRect(0, y, 256, 8);
      // Dark crevice hairline between sedimentary beds
      ctx.fillStyle = 'rgba(22,12,5,0.42)';
      ctx.fillRect(0, y + 6, 256, 2);
    }
    for (let i = 0; i < 650; i++) {
      const x = (Math.sin(i * 23.1) * 0.5 + 0.5) * 256;
      const y = (Math.cos(i * 41.7) * 0.5 + 0.5) * 256;
      ctx.fillStyle = 'rgba(28,16,8,0.25)';
      ctx.fillRect(x, y, 3, 2);
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.encoding = THREE.sRGBEncoding;
    return t;
  }

  window.GeoLab.registerModule({
    id: 'landforms-pack-3d',
    title: '必修一第4章 · 喀斯特/河流/风沙/海岸四大地貌演化 3D 剖面馆',
    shortTitle: '四大地貌演化 3D',
    subtitle: '低明度高对比写实山岩 · 水平层理风蚀蘑菇与沙波纹新月沙丘 · 溶洞暗河与海蚀拱桥演化',
    category: '3d',
    icon: '🏔️',
    badge: '必修一',
    badgeClass: 'd3',
    pill: '人教版必修一第4章 · 写实低眩光四大地貌立体剖面',
    mount({ stageEl, hudEl, inspectorEl }) {
      hudEl.innerHTML = '';

      const state = {
        mode: 'karst', // 'karst' | 'river' | 'aeolian' | 'coastal'
        stagePct: 75,
        windAngleDeg: 0,
        showLabels: true,
        playing: false,
        savedGroupA: null,
      };

      const layout = window.GeoLab.createScientific3DLayout(stageEl, {
        heading: '四大地貌，外力雕琢',
        subtitle: '拖动旋转 · 下方滑块演进溶洞石柱连通、风沙磨蚀与海蚀拱桥崩塌',
        compass: '🧭 宏观流域 / 微观剖面',
        profileTitle: '📊 地貌演化剖面与外力作用联动',
        playLabel: '▶ 演进',
        scrubLabel: '地质演化度',
        min: 20, max: 100, step: 1, value: state.stagePct, valText: `${state.stagePct}%`,
        tabs: [
          { id: 'profile', label: '剖面图谱' },
          { id: 'force', label: '外力曲线' },
          { id: 'compare', label: '四貌对比' },
        ],
        toggles: [
          { id: 'labels', label: '引线标注', active: true },
        ],
        onCamera: (c) => applyCam(c),
        onToggle: (id, act) => {
          if (id === 'labels') { state.showLabels = act; rebuild(); }
        },
        onTabChange: () => renderLinked2D(),
        onScrub: (v) => {
          state.playing = false;
          layout.setScrubber({ playText: '▶ 演进' });
          if (state.mode === 'aeolian') {
            state.windAngleDeg = v;
            layout.setScrubber({ valText: `${v}°` });
            if (dyn.duneGroup) dyn.duneGroup.rotation.y = -(state.windAngleDeg * Math.PI) / 180;
            const wa = inspectorEl.querySelector('#lf-wa');
            const wav = inspectorEl.querySelector('#lf-wa-v');
            if (wa) wa.value = v;
            if (wav) wav.textContent = `${v}°`;
            updateHUD();
          } else {
            state.stagePct = v;
            layout.setScrubber({ valText: `${v}%` });
            rebuild();
          }
        },
        onPlayToggle: () => {
          state.playing = !state.playing;
          if (state.playing && state.mode !== 'aeolian' && state.stagePct >= 96) state.stagePct = 20;
          layout.setScrubber({ playText: state.playing ? '⏸ 暂停' : '▶ 演进' });
        },
      });

      const stage = window.GeoLab.createThreeStage(layout.hostEl, {
        studioPreset: 'botanical',
        defaultLights: false,
        cameraPos: [1.5, 5.1, 10.4],
        target: [0, 0.7, 0],
        fov: 40,
        exposure: 0.90,
      });
      const { scene, camera, controls } = stage;

      function applyCam(mode) {
        layout.setActiveCam(mode);
        if (mode === 'iso') { camera.position.set(1.5, 5.1, 10.4); controls.target.set(0, 0.7, 0); }
        else if (mode === 'front') { camera.position.set(0, 1.4, 12.2); controls.target.set(0, 0.7, 0); }
        else { camera.position.set(0, 12.8, 2.2); controls.target.set(0, 0.2, 0); }
        controls.update();
      }

      const make3DLabel = (txt, opts = {}) => {
        if (!state.showLabels) {
          const empty = new THREE.Group();
          return empty;
        }
        return window.GeoLab.make3DLabel(txt, Object.assign({
          theme: 'paper',
          dotColor: opts.border || '#1f5e3b',
          border: opts.border || '#1f5e3b',
          fontSize: 21,
          scale: 0.0058,
        }, opts, { fontSize: 21, scale: 0.0058 }));
      };

      // Controlled raking daylight museum lighting (rich crisp geological shadows, ZERO washed-out bright glare!)
      const hemi = new THREE.HemisphereLight(0xf1f5f9, 0x263329, 0.48);
      scene.add(hemi);
      const keyLight = new THREE.DirectionalLight(0xfff0d4, 0.98);
      keyLight.position.set(10, 11, 7);
      keyLight.castShadow = true;
      scene.add(keyLight);
      const rimLight = new THREE.DirectionalLight(0x93c5fd, 0.26);
      rimLight.position.set(-10, 6, -8);
      scene.add(rimLight);

      const worldGroup = new THREE.Group();
      scene.add(worldGroup);
      let dyn = {};

      function clearWorld() {
        while (worldGroup.children.length) worldGroup.remove(worldGroup.children[0]);
        dyn = {};
      }

      // =========================================================================
      // SCENE 1: KARST SURFACE PEAKS + SUBTERRANEAN CAVE (DEEP CONTRAST LIMESTONE)
      // =========================================================================
      function buildKarstScene() {
        clearWorld();
        keyLight.position.set(10, 11, 7);
        camera.position.set(1.2, 4.8, 10.6);
        controls.target.set(0, 0.6, 0);
        controls.update();

        const evo = state.stagePct / 100;
        const rockTex = window.GeoLab.tex.rock('karst_dark', '#4b5563', '#1f2937', 0.35, 10);
        const rockMat = new THREE.MeshStandardMaterial({ map: rockTex, roughness: 0.92 });
        const darkFloorMat = new THREE.MeshStandardMaterial({ color: 0x2d333d, roughness: 0.94 });
        const mossMat = new THREE.MeshStandardMaterial({ color: 0x1e4d30, roughness: 0.9 });

        const backWall = new THREE.Mesh(new THREE.BoxGeometry(10.5, 3.2, 1.8), rockMat);
        backWall.position.set(0, -0.4, -1.6);
        const leftPier = new THREE.Mesh(new THREE.BoxGeometry(2.2, 3.2, 4.6), rockMat);
        leftPier.position.set(-4.15, -0.4, -0.2);
        const rightPier = new THREE.Mesh(new THREE.BoxGeometry(2.2, 3.2, 4.6), rockMat);
        rightPier.position.set(4.15, -0.4, -0.2);
        const caveFloor = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.7, 4.6), darkFloorMat);
        caveFloor.position.set(0, -1.65, -0.2);
        const caveRoof = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.6, 4.6), mossMat);
        caveRoof.position.set(0, 1.0, -0.2);
        worldGroup.add(backWall, leftPier, rightPier, caveFloor, caveRoof);

        const peakMat = new THREE.MeshStandardMaterial({ color: 0x215435, roughness: 0.88 });
        [
          [-3.8, 1.25, -0.4, 1.05, 2.3],
          [-2.0, 1.25, -0.9, 0.92, 2.75],
          [-0.2, 1.25, -1.1, 0.85, 2.1 * (1.15 - evo * 0.35)],
          [1.8, 1.25, -0.8, 0.95, 2.55],
          [3.6, 1.25, -0.3, 1.0, 2.2],
        ].forEach(([px, py, pz, r, h]) => {
          const cone = new THREE.Mesh(new THREE.ConeGeometry(r, h, 9), peakMat);
          cone.position.set(px, py + h / 2, pz);
          worldGroup.add(cone);
        });

        const sinkhole = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.25, 0.7, 14), new THREE.MeshStandardMaterial({ color: 0x0f172a }));
        sinkhole.position.set(-0.6, 1.02, 0.6);
        worldGroup.add(sinkhole);

        // Warm subtle lantern glow inside dark cave chamber so stalactites & dark river gleam!
        const caveLight = new THREE.PointLight(0xf59e0b, 1.6, 8.5);
        caveLight.position.set(0, -0.25, 1.45);
        worldGroup.add(caveLight);

        const calcMat = new THREE.MeshStandardMaterial({ color: 0xb89668, roughness: 0.62 });
        const stalLen = 0.45 + evo * 0.72;
        [-2.1, -1.0, 0.4, 1.5, 2.3].forEach((sx, idx) => {
          const st = new THREE.Mesh(new THREE.ConeGeometry(0.16, stalLen, 10), calcMat);
          st.rotation.x = Math.PI;
          st.position.set(sx, 0.72 - stalLen / 2, 0.3 + (idx % 2) * 0.4);
          worldGroup.add(st);
          const sg = new THREE.Mesh(new THREE.ConeGeometry(0.20, stalLen * 0.92, 10), calcMat);
          sg.position.set(sx, -1.3 + (stalLen * 0.92) / 2, 0.3 + (idx % 2) * 0.4);
          worldGroup.add(sg);
        });
        if (evo >= 0.55) {
          const colMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 2.02, 12), calcMat);
          colMesh.position.set(1.5, -0.29, 0.3);
          worldGroup.add(colMesh);
        }

        const river = new THREE.Mesh(
          new THREE.BoxGeometry(6.2, 0.24, 1.6),
          new THREE.MeshPhysicalMaterial({ color: 0x0369a1, emissive: 0x075985, emissiveIntensity: 0.38, transparent: true, opacity: 0.88, roughness: 0.15 })
        );
        river.position.set(0, -1.24, 0.7);
        worldGroup.add(river);

        const dripGeo = new THREE.BufferGeometry();
        dripGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(45 * 3), 3));
        worldGroup.add(new THREE.Points(dripGeo, new THREE.PointsMaterial({ color: 0x38bdf8, size: 0.14 })));

        [
          [-2.0, 4.15, -0.6, '⛰️ 地表喀斯特：峰丛 / 峰林 / 洼地', '#4ade80'],
          [-0.6, 1.68, 0.9, '🕳️ 落水洞（地表水下渗溶蚀）', '#7dd3fc'],
          [-1.5, 0.15, 1.6, '🪨 石钟乳 ↓ & 石笋 ↑', '#fbbf24'],
          [1.65, -0.15, 1.6, evo >= 0.55 ? '🏛️ 石柱（钟乳+石笋连通！）' : '⏳ 发育中（调高演化度连通）', '#fbbf24'],
          [0, -1.45, 2.05, '🌊 地下暗河（溶洞排水通道）', '#38bdf8'],
        ].forEach(([lx, ly, lz, txt, col]) => {
          const lb = make3DLabel(txt, { fontSize: 17, scale: 0.0042, border: col });
          lb.position.set(lx, ly, lz);
          worldGroup.add(lb);
        });

        stage.setPinParent(worldGroup);
        dyn = { dripGeo };
      }

      // =========================================================================
      // SCENE 2: FULL-COURSE RIVER LANDFORMS (DEEP EARTHY CONTRAST)
      // =========================================================================
      function buildRiverScene() {
        clearWorld();
        keyLight.position.set(8, 10, 6);
        camera.position.set(1.4, 6.1, 10.8);
        controls.target.set(0, 0.4, 0);
        controls.update();

        const geo = new THREE.PlaneGeometry(13, 6.8, 84, 44);
        geo.rotateX(-Math.PI / 2);
        const pos = geo.attributes.position;
        const colArr = new Float32Array(pos.count * 3);
        const cTmp = new THREE.Color();

        for (let i = 0; i < pos.count; i++) {
          const x = pos.getX(i), z = pos.getZ(i);
          let y = 0;
          if (x < -2.6) {
            const mt = (-2.6 - x) / 3.9;
            const bankH = 0.6 + mt * 2.8;
            const vCut = Math.min(1, Math.abs(z) / 1.45);
            y = 0.35 + bankH * Math.pow(vCut, 0.82);
            cTmp.setHex(y > 2.45 ? 0xcbd5e1 : vCut < 0.2 ? 0x075985 : 0x3b3835);
          } else if (x < 3.6) {
            const fanDist = Math.hypot(x + 2.6, z * 0.9);
            const fanH = x < -0.2 ? Math.max(0, 0.52 - fanDist * 0.22) : 0;
            const riverZ = x < -0.8 ? 0 : Math.sin((x + 0.8) * 1.45) * 1.25;
            const dRiv = Math.abs(z - riverZ);
            y = 0.14 + fanH - (dRiv < 0.36 ? (0.36 - dRiv) * 0.65 : 0);
            cTmp.setHex(dRiv < 0.32 ? 0x0284c7 : fanH > 0.12 ? 0x8b6239 : 0x225433);
          } else {
            const dx = x - 3.6;
            const triHalf = Math.max(0, 1.85 - dx * 0.85);
            const isDelta = dx < 1.85 && Math.abs(z) < triHalf;
            y = isDelta ? 0.10 - dx * 0.04 : -0.35;
            cTmp.setHex(isDelta ? 0x7d5d34 : 0x083354);
          }
          pos.setY(i, y);
          colArr[i * 3] = cTmp.r; colArr[i * 3 + 1] = cTmp.g; colArr[i * 3 + 2] = cTmp.b;
        }
        geo.setAttribute('color', new THREE.BufferAttribute(colArr, 3));
        geo.computeVertexNormals();
        worldGroup.add(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 })));

        const sea = new THREE.Mesh(
          new THREE.BoxGeometry(3.1, 0.38, 6.76),
          new THREE.MeshPhysicalMaterial({ color: 0x074b75, transparent: true, opacity: 0.78, roughness: 0.18 })
        );
        sea.position.set(4.95, -0.14, 0);
        worldGroup.add(sea);

        const flowGeo = new THREE.BufferGeometry();
        flowGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(80 * 3), 3));
        worldGroup.add(new THREE.Points(flowGeo, new THREE.PointsMaterial({ color: 0x7dd3fc, size: 0.18 })));

        [
          [-4.2, 3.2, 0, '① 上游山区：下切侵蚀 → 深陡 V 形谷', '#fca5a5'],
          [-1.8, 1.35, -1.6, '② 出山口：冲积扇（扇顶粗 → 扇缘细）', '#fbbf24'],
          [1.2, 1.25, 1.75, '③ 中下游：侧蚀展宽 → 蛇曲河漫滩', '#4ade80'],
          [4.2, 1.15, -1.4, '④ 入海口：流速骤降 → 河口三角洲', '#7dd3fc'],
        ].forEach(([lx, ly, lz, txt, col]) => {
          const lb = make3DLabel(txt, { fontSize: 17, scale: 0.0042, border: col });
          lb.position.set(lx, ly, lz);
          worldGroup.add(lb);
        });

        stage.setPinParent(worldGroup);
        dyn = { flowGeo };
      }

      // =========================================================================
      // SCENE 3: ULTRA-DETAILED STRATIFIED WIND-ERODED MUSHROOM + WIND-RIPPLED BARCHAN DUNE!
      // =========================================================================
      function buildAeolianScene() {
        clearWorld();
        // Dramatic low-angle golden desert raking sun (makes every wind ripple & slip-face shadow POP!)
        keyLight.position.set(-9, 6.2, 5.5);
        camera.position.set(0.5, 4.9, 10.0);
        controls.target.set(0, 0.7, 0);
        controls.update();

        const sandTex = makeSandRippleTex();
        const strataTex = makeStrataRockTex();

        // 1. Deep Warm Ochre Wind-Rippled Desert Base + Dark Cutaway Plinth
        const floor = new THREE.Mesh(
          new THREE.BoxGeometry(11.6, 0.55, 6.4),
          new THREE.MeshStandardMaterial({ map: sandTex, color: 0xc29362, roughness: 0.94 })
        );
        floor.position.set(0, -0.275, 0);
        floor.receiveShadow = true;
        worldGroup.add(floor);

        // Subtle dark gobi gravel apron & wind-scoured pebbles around Mushroom Rock base
        const pebbleMat = new THREE.MeshStandardMaterial({ color: 0x4a3423, roughness: 0.95 });
        for (let i = 0; i < 28; i++) {
          const ang = (i / 28) * Math.PI * 2 + (i % 3) * 0.2;
          const dist = 0.75 + (i % 5) * 0.36;
          const pb = new THREE.Mesh(new THREE.DodecahedronGeometry(0.06 + (i % 3) * 0.045, 0), pebbleMat);
          pb.scale.set(1.3, 0.55, 1.0);
          pb.position.set(-3.15 + Math.cos(ang) * dist, 0.03, Math.sin(ang) * dist);
          worldGroup.add(pb);
        }

        // 2. SCULPTED HORIZONTALLY-STRATIFIED 3D WIND-ERODED MUSHROOM ROCK (12 carved sedimentary rock tiers!)
        const mushroomGroup = new THREE.Group();
        mushroomGroup.position.set(-3.15, 0, 0);
        const strataMat = new THREE.MeshStandardMaterial({
          map: strataTex, roughness: 0.92, metalness: 0.04,
        });
        // Real mushroom profile: flared pedestal -> deeply undercut narrow sandblasted neck (<1m) -> thick overhanging stratified cap!
        const tiers = [
          // [yBottom, height, radBottom, radTop, offsetX]
          [0.00, 0.24, 0.86, 0.62, 0.00],
          [0.24, 0.24, 0.62, 0.44, -0.04],
          [0.48, 0.26, 0.44, 0.35, -0.06], // Narrowest sandblasted wind-erosion neck!
          [0.74, 0.26, 0.35, 0.39, -0.04],
          [1.00, 0.24, 0.39, 0.56, 0.00],
          [1.24, 0.24, 0.56, 0.95, 0.04],
          [1.48, 0.26, 0.95, 1.28, 0.06],  // Overhanging stratified cap!
          [1.74, 0.26, 1.28, 1.38, 0.04],
          [2.00, 0.24, 1.38, 1.22, 0.02],
          [2.24, 0.22, 1.22, 0.96, 0.00],
          [2.46, 0.18, 0.96, 0.58, -0.02],
        ];
        tiers.forEach(([y0, h, rb, rt, ox], ti) => {
          const g = new THREE.CylinderGeometry(rt, rb, h + 0.02, 16, 1);
          // Irregular natural wind-carved rock edges
          const p = g.attributes.position;
          for (let j = 0; j < p.count; j++) {
            const vx = p.getX(j), vz = p.getZ(j);
            const ang = Math.atan2(vz, vx);
            const jag = 1 + Math.sin(ang * 5 + ti * 1.4) * 0.075 + Math.cos(ang * 3 - ti) * 0.05;
            p.setX(j, vx * jag); p.setZ(j, vz * jag);
          }
          g.computeVertexNormals();
          const m = new THREE.Mesh(g, strataMat);
          m.position.set(ox, y0 + h / 2, 0);
          m.castShadow = true; m.receiveShadow = true;
          mushroomGroup.add(m);
        });
        worldGroup.add(mushroomGroup);

        // 3. HIGH-CONTRAST SCULPTED WIND-RIPPLED BARCHAN CRESCENT DUNE + SECONDARY SMALL DUNE!
        const duneGroup = new THREE.Group();
        duneGroup.position.set(1.85, 0, 0);
        const dGeo = new THREE.PlaneGeometry(5.6, 5.4, 68, 68);
        dGeo.rotateX(-Math.PI / 2);
        const pos = dGeo.attributes.position;
        const cols = new Float32Array(pos.count * 3);
        const cTmp = new THREE.Color();

        for (let i = 0; i < pos.count; i++) {
          const x = pos.getX(i), z = pos.getZ(i);
          const crestX = -0.15 + 0.34 * z * z;
          const dx = x - crestX;
          // Gentle convex windward slope (dx < 0) vs steep concave shaded leeward slip-face (dx > 0)!
          const profile = dx < 0 ? Math.exp(-Math.pow(dx / 1.55, 2)) : Math.exp(-Math.pow(dx / 0.38, 2));
          const hornWeight = Math.exp(-Math.pow(z / 1.9, 2));
          // Fine surface sand ripple micro-relief on windward slope!
          const ripple = dx < 0 ? Math.sin(x * 16 + z * 2) * 0.022 * profile * hornWeight : 0;
          const h = Math.max(0, profile * hornWeight * 1.85 + ripple);
          pos.setY(i, h);

          // Rich earthy contrast shading: warm burnt-amber windward vs deep chocolate-umber shadowed leeward slip face!
          if (h < 0.05) {
            cTmp.setHex(0x734b25);
          } else if (dx <= 0.02) {
            cTmp.setHex(0xa8713c).lerp(new THREE.Color(0xc28b52), Math.min(1, h / 1.8));
          } else {
            // Steep leeward slip face (明显深影阴影面 — 肉眼一眼区分迎风缓坡和背风陡坡!)
            cTmp.setHex(0x4e2d12).lerp(new THREE.Color(0x6e411d), Math.min(1, h / 2.2));
          }
          cols[i * 3] = cTmp.r; cols[i * 3 + 1] = cTmp.g; cols[i * 3 + 2] = cTmp.b;
        }
        dGeo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
        dGeo.computeVertexNormals();
        const duneMesh = new THREE.Mesh(
          dGeo,
          new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.93, metalness: 0.02 })
        );
        duneMesh.castShadow = true; duneMesh.receiveShadow = true;
        duneGroup.add(duneMesh);
        duneGroup.rotation.y = -(state.windAngleDeg * Math.PI) / 180;
        worldGroup.add(duneGroup);

        // 4. DUAL-TIER REALISTIC SAND GRAINS:
        //    - Heavy dark-amber coarse saltating sand (<0.75m height, visibly blasting the mushroom's narrow neck!)
        //    - Fine light-ochre suspended windblown sand skimming over the dune crest!
        const coarseGeo = new THREE.BufferGeometry();
        coarseGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(110 * 3), 3));
        worldGroup.add(new THREE.Points(coarseGeo, new THREE.PointsMaterial({ color: 0x5c3616, size: 0.16, transparent: true, opacity: 0.92 })));

        const fineGeo = new THREE.BufferGeometry();
        fineGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(90 * 3), 3));
        worldGroup.add(new THREE.Points(fineGeo, new THREE.PointsMaterial({ color: 0xd4a36a, size: 0.11, transparent: true, opacity: 0.78 })));

        [
          [-3.15, 3.05, 0, '🍄 水平层理风蚀蘑菇（近地粗沙磨蚀最强→颈细顶宽）', '#fbbf24'],
          [0.3, 2.05, -1.6, '🌬️ 亮棕缓迎风坡（沙波纹推升）→', '#7dd3fc'],
          [3.15, 2.15, 0.25, '📐 深影陡背风坡 + 两翼顺风指向下风向！', '#fca5a5'],
        ].forEach(([lx, ly, lz, txt, col]) => {
          const lb = make3DLabel(txt, { fontSize: 17, scale: 0.0041, border: col });
          lb.position.set(lx, ly, lz);
          worldGroup.add(lb);
        });

        stage.setPinParent(worldGroup);
        dyn = { coarseGeo, fineGeo, duneGroup };
      }

      // =========================================================================
      // SCENE 4: COASTAL LANDFORMS (DEEP BASALT CLIFF + EMERALD-NAVY SEA)
      // =========================================================================
      function buildCoastalScene() {
        clearWorld();
        keyLight.position.set(9, 10, 7);
        camera.position.set(2.5, 4.8, 10.2);
        controls.target.set(0, 0.6, 0);
        controls.update();

        const evo = state.stagePct / 100;
        const cliffMat = new THREE.MeshStandardMaterial({
          map: window.GeoLab.tex.rock('basalt', '#4b4844', '#262421', 0.35, 10),
          roughness: 0.92,
        });
        const grassMat = new THREE.MeshStandardMaterial({ color: 0x1e4a2b, roughness: 0.9 });

        const cliff = new THREE.Mesh(new THREE.BoxGeometry(3.8, 2.8, 4.4), cliffMat);
        cliff.position.set(-3.4, 1.1, -0.4);
        const cliffTop = new THREE.Mesh(new THREE.BoxGeometry(3.85, 0.26, 4.45), grassMat);
        cliffTop.position.set(-3.4, 2.55, -0.4);
        const platform = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.22, 3.8), new THREE.MeshStandardMaterial({ color: 0x33302d }));
        platform.position.set(-0.2, -0.05, -0.2);
        worldGroup.add(cliff, cliffTop, platform);

        const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.78, 2.6, 10), cliffMat);
        pillar.position.set(0.55, 1.0, -0.2);
        worldGroup.add(pillar);

        if (evo < 0.82) {
          const archThick = Math.max(0.28, 0.85 - evo * 0.65);
          const archBridge = new THREE.Mesh(new THREE.BoxGeometry(2.3, archThick, 1.35), cliffMat);
          archBridge.position.set(-0.6, 2.15, -0.2);
          worldGroup.add(archBridge);
        } else {
          for (let i = 0; i < 6; i++) {
            const rb = new THREE.Mesh(new THREE.DodecahedronGeometry(0.22, 0), cliffMat);
            rb.position.set(-1.1 + i * 0.26, 0.12, -0.4 + (i % 2) * 0.45);
            worldGroup.add(rb);
          }
        }

        const beach = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.35, 3.2), new THREE.MeshStandardMaterial({ map: makeSandRippleTex(), color: 0xb88b55, roughness: 0.92 }));
        beach.position.set(3.8, 0.12, -1.6);
        const sandbar = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.28, 0.65), new THREE.MeshStandardMaterial({ color: 0xa37846, roughness: 0.92 }));
        sandbar.position.set(3.8, 0.08, 1.55);
        worldGroup.add(beach, sandbar);

        const seaGeo = new THREE.PlaneGeometry(12.2, 7.6, 48, 24);
        seaGeo.rotateX(-Math.PI / 2);
        const seaMesh = new THREE.Mesh(
          seaGeo,
          new THREE.MeshPhysicalMaterial({ color: 0x074d78, transparent: true, opacity: 0.82, roughness: 0.2 })
        );
        seaMesh.position.set(0.8, 0.05, 0.5);
        worldGroup.add(seaMesh);

        [
          [-3.4, 3.15, -0.4, '⛰️ 玄武岩海蚀崖 & 海蚀穴', '#cbd5e1'],
          [0.45, 2.95, -0.2, evo < 0.82 ? '🌉 海蚀拱桥（海浪淘蚀变薄！）' : '🗿 拱桥崩塌 → 孤立「海蚀柱」+ 海蚀平台！', evo < 0.82 ? '#7dd3fc' : '#fbbf24'],
          [3.6, 1.05, -1.6, '🏖️ 海积地貌：沙滩 + 沙坝 + 泻湖', '#fbbf24'],
        ].forEach(([lx, ly, lz, txt, col]) => {
          const lb = make3DLabel(txt, { fontSize: 17, scale: 0.0042, border: col });
          lb.position.set(lx, ly, lz);
          worldGroup.add(lb);
        });

        stage.setPinParent(worldGroup);
        dyn = { seaGeo };
      }

      let t = 0;
      stage.setTick((dt) => {
        t += dt;
        if (state.mode === 'karst' && dyn.dripGeo) {
          const a = dyn.dripGeo.attributes.position;
          for (let i = 0; i < 45; i++) {
            if (i < 20) {
              const u = (t * 0.7 + i * 0.17) % 1;
              a.setXYZ(i, -2.1 + (i % 5) * 1.1, 0.4 - u * 1.6, 0.35 + (i % 2) * 0.35);
            } else {
              const u = (t * 0.45 + i * 0.09) % 1;
              a.setXYZ(i, -2.9 + u * 5.8, -1.1, 0.25 + (i % 5) * 0.22);
            }
          }
          a.needsUpdate = true;
        } else if (state.mode === 'river' && dyn.flowGeo) {
          const a = dyn.flowGeo.attributes.position;
          for (let i = 0; i < 80; i++) {
            const u = (t * 0.28 + i * 0.043) % 1;
            const x = -6.2 + u * 11.4;
            const rz = x < -0.8 ? 0 : x < 3.6 ? Math.sin((x + 0.8) * 1.45) * 1.25 : ((i % 3) - 1) * (x - 3.5) * 0.45;
            const ry = x < -2.6 ? 0.55 + ((-2.6 - x) / 3.9) * 0.65 : 0.15;
            a.setXYZ(i, x, ry, rz + Math.sin(i) * 0.08);
          }
          a.needsUpdate = true;
        } else if (state.mode === 'aeolian' && dyn.coarseGeo) {
          const rad = (state.windAngleDeg * Math.PI) / 180;
          const cos = Math.cos(rad), sin = Math.sin(rad);
          // Coarse darker sand grains bouncing low (y = 0.08..0.82) abrading mushroom neck!
          const ca = dyn.coarseGeo.attributes.position;
          for (let i = 0; i < 110; i++) {
            const u = (t * 0.75 + i * 0.037) % 1;
            const lx = -5.4 + u * 10.8;
            const lz = ((i * 13) % 18 - 9) * 0.26;
            const ly = 0.08 + Math.abs(Math.sin(u * 18 + i)) * 0.68;
            ca.setXYZ(i, lx * cos - lz * sin, ly, lx * sin + lz * cos);
          }
          ca.needsUpdate = true;
          // Fine suspended desert dust flowing over dune crest!
          const fa = dyn.fineGeo.attributes.position;
          for (let i = 0; i < 90; i++) {
            const u = (t * 0.58 + i * 0.041) % 1;
            const lx = -5.2 + u * 10.4;
            const lz = ((i * 17) % 16 - 8) * 0.3;
            const ly = 0.7 + Math.sin(u * 6 + i) * 0.45 + 0.85;
            fa.setXYZ(i, lx * cos - lz * sin, ly, lx * sin + lz * cos);
          }
          fa.needsUpdate = true;
        } else if (state.mode === 'coastal' && dyn.seaGeo) {
          const a = dyn.seaGeo.attributes.position;
          for (let i = 0; i < a.count; i++) {
            const x = a.getX(i), z = a.getZ(i);
            a.setY(i, Math.sin(z * 1.8 - t * 3.8 + x * 0.4) * 0.14);
          }
          a.needsUpdate = true;
          dyn.seaGeo.computeVertexNormals();
        }
        if (state.playing) {
          if (state.mode === 'aeolian') {
            state.windAngleDeg = ((state.windAngleDeg + 60 + dt * 28) % 120) - 60;
            const v = Math.round(state.windAngleDeg);
            if (dyn.duneGroup) dyn.duneGroup.rotation.y = -(state.windAngleDeg * Math.PI) / 180;
            layout.setScrubber({ value: v, valText: `${v}°` });
          } else {
            state.stagePct = Math.min(100, state.stagePct + dt * 16);
            if (state.stagePct >= 100) { state.playing = false; layout.setScrubber({ playText: '▶ 演进' }); }
            if (Math.floor(t * 8) !== Math.floor((t - dt) * 8)) rebuild();
          }
        }
      });

      function renderLinked2D() {
        if (layout.isCollapsed()) return;
        const tab = layout.getActiveTab();
        const W = 760, H = 114;
        const modeTitle = { karst: '喀斯特峰林溶洞', river: '河流全流域地貌', aeolian: '风蚀蘑菇与新月沙丘', coastal: '海岸海蚀演化' }[state.mode];
        layout.setProfileMeta(`${modeTitle} · ${state.mode === 'aeolian' ? `风向偏角 ${Math.round(state.windAngleDeg)}°` : `演化度 ${Math.round(state.stagePct)}%`}`);

        if (tab === 'profile') {
          if (state.mode === 'karst') {
            const conn = state.stagePct >= 55;
            layout.setProfileHTML(`
              <svg viewBox="0 0 ${W} ${H}" style="width:100%;height:100%;display:block">
                <path d="M40,42 L110,12 L175,42 L240,8 L310,42 L400,42 L475,14 L550,42 L630,18 L715,42 L715,105 L40,105 Z" fill="#cbd5e1"/>
                <path d="M40,42 L110,12 L175,42 L240,8 L310,42 L400,42 L475,14 L550,42 L630,18 L715,42" fill="none" stroke="#1f5e3b" stroke-width="3"/>
                <rect x="190" y="54" width="380" height="44" rx="14" fill="#1e293b"/>
                <rect x="200" y="88" width="360" height="10" rx="4" fill="#0ea5e9"/>
                <polygon points="270,54 282,54 276,${54 + state.stagePct * 0.24}" fill="#d97706"/>
                <polygon points="270,88 282,88 276,${88 - state.stagePct * 0.20}" fill="#d97706"/>
                ${conn ? '<rect x="420" y="54" width="14" height="34" fill="#f59e0b"/>' : '<polygon points="420,54 434,54 427,70" fill="#f59e0b"/><polygon points="420,88 434,88 427,74" fill="#f59e0b"/>'}
                <text x="140" y="18" font-size="10" font-weight="800" fill="#166534">地表：峰丛/峰林</text>
                <text x="350" y="49" text-anchor="middle" font-size="10" font-weight="800" fill="#0369a1">↓ 落水洞下渗溶蚀</text>
                <text x="485" y="74" font-size="10" font-weight="800" fill="#fde68a">${conn ? '石柱已连通！(≥55%)' : '石钟乳↓ & 石笋↑ 生长中'}</text>
                <text x="380" y="108" text-anchor="middle" font-size="9.5" font-weight="700" fill="#0369a1">地下暗河排水通道（云贵高原地表易缺水根源）</text>
              </svg>`);
          } else if (state.mode === 'river') {
            layout.setProfileHTML(`
              <svg viewBox="0 0 ${W} ${H}" style="width:100%;height:100%;display:block">
                <path d="M40,14 Q180,55 340,76 T710,92 L710,104 L40,104 Z" fill="#dcfce7" stroke="#1f5e3b" stroke-width="2"/>
                <path d="M40,14 Q180,55 340,76 T710,92" fill="none" stroke="#0284c7" stroke-width="3.2"/>
                ${[
                  [110, 32, '① 上游 V形谷', '下切侵蚀·流速最快'],
                  [275, 62, '② 冲积扇', '出山口·顶粗缘细'],
                  [465, 78, '③ 蛇曲河漫滩', '侧蚀·凹岸蚀凸岸积'],
                  [650, 86, '④ 河口三角洲', '顶托沉积·颗粒最细'],
                ].map(([x, y, t1, t2]) => `<circle cx="${x}" cy="${y}" r="4.5" fill="#e11d48"/><text x="${x}" y="${y - 16}" text-anchor="middle" font-size="10" font-weight="800" fill="#173d28">${t1}</text><text x="${x}" y="${y - 5}" text-anchor="middle" font-size="9" fill="#475569">${t2}</text>`).join('')}
              </svg>`);
          } else if (state.mode === 'aeolian') {
            layout.setProfileHTML(`
              <svg viewBox="0 0 ${W} ${H}" style="width:100%;height:100%;display:block">
                <rect x="40" y="88" width="680" height="14" fill="#d6b485"/>
                <path d="M125,88 L138,58 L112,42 L116,18 L184,18 L188,42 L162,58 L175,88 Z" fill="#7a4d2b" stroke="#4a2c16" stroke-width="1.6"/>
                <path d="M350,88 Q465,52 545,22 Q565,64 600,88 Z" fill="#b87e42" stroke="#5c3616" stroke-width="1.6"/>
                <line x1="60" y1="68" x2="132" y2="68" stroke="#d97706" stroke-width="2.2" stroke-dasharray="4,2"/>
                <text x="150" y="13" text-anchor="middle" font-size="10" font-weight="800" fill="#7c2d12">风蚀蘑菇(近地粗沙磨细颈部)</text>
                <text x="455" y="42" text-anchor="middle" font-size="10" font-weight="800" fill="#0369a1">风向 → 缓迎风坡</text>
                <text x="635" y="54" text-anchor="middle" font-size="10" font-weight="800" fill="#b91c1c">陡背风坡(滑落面)</text>
                <text x="480" y="106" text-anchor="middle" font-size="9.5" font-weight="700" fill="#475569">口诀：迎风坡缓、背风坡陡；新月两翼顺风指向下风向！</text>
              </svg>`);
          } else {
            const collapsed = state.stagePct >= 82;
            layout.setProfileHTML(`
              <svg viewBox="0 0 ${W} ${H}" style="width:100%;height:100%;display:block">
                <rect x="40" y="70" width="680" height="34" fill="#bae6fd"/>
                <path d="M40,22 L260,22 L280,70 L40,70 Z" fill="#475569"/>
                ${collapsed
                  ? '<rect x="385" y="30" width="38" height="44" fill="#475569" rx="3"/><text x="404" y="20" text-anchor="middle" font-size="10.5" font-weight="800" fill="#b91c1c">拱桥崩塌 → 孤立海蚀柱！(≥82%)</text>'
                  : '<path d="M260,22 L425,22 L425,74 L385,74 L385,42 L305,42 L305,74 L260,74 Z" fill="#475569"/><text x="345" y="16" text-anchor="middle" font-size="10.5" font-weight="800" fill="#0369a1">海蚀穴贯通 → 海蚀拱桥（调高过82%看崩塌）</text>'}
                <path d="M510,74 Q600,56 710,74 Z" fill="#e6c48a"/>
                <text x="150" y="48" text-anchor="middle" font-size="10" font-weight="800" fill="#fff">海蚀崖与海蚀平台</text>
                <text x="610" y="64" text-anchor="middle" font-size="10" font-weight="800" fill="#92400e">海积沙滩 / 沙坝</text>
              </svg>`);
          }
        } else if (tab === 'force') {
          layout.setProfileHTML(`
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;height:100%;align-items:center;font-size:11px;color:#1e293b">
              <div style="padding:8px 10px;border-radius:8px;background:#f0fdf4;border:1px solid #bbf7d0;line-height:1.5">
                <div style="font-weight:800;color:#166534">⚡ 当前地貌核心外力公式 / 物理规律</div>
                <div style="margin-top:3px">${state.mode === 'karst' ? '溶蚀：CaCO₃ + H₂O + CO₂ → Ca(HCO₃)₂；淀积：逆向析出成石钟乳/石笋/石柱。' : state.mode === 'river' ? '流速越大搬运粒径越粗：冲积扇顶砾石粗 → 中游砂土 → 河口三角洲细粉砂淤泥。' : state.mode === 'aeolian' ? '风沙含沙量 80% 集中在离地 <1m 跃移层 → 岩石底部磨蚀最剧，形成“蘑菇颈”！' : '基岩海岸以海浪拍击侵蚀（崖/穴/拱桥/柱）为主；淤泥/沙质海岸以海浪堆积（沙滩）为主。'}</div>
              </div>
              <div style="padding:8px 10px;border-radius:8px;background:#fffbeb;border:1px solid #fde68a;line-height:1.5">
                <div style="font-weight:800;color:#b45309">🧭 必修一第4章第2节 · 地貌观察三步法</div>
                <div style="margin-top:3px">① <b>顺序：</b>宏观 → 微观、面 → 点；② <b>高度：</b>海拔与相对高度；③ <b>坡度与坡向：</b>等高线密陡疏缓，区分阳/阴坡与迎/背风坡。</div>
              </div>
            </div>`);
        } else {
          layout.setProfileHTML(`
            <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;height:100%;align-items:stretch;font-size:10.5px;color:#1e293b">
              ${[
                ['karst', '🦇 喀斯特地貌', '#1f5e3b', '流水溶蚀+淀积', '云贵高原·桂林'],
                ['river', '🏞️ 河流地貌', '#0284c7', '下蚀/侧蚀/堆积', '虎跳峡·长江口'],
                ['aeolian', '🏜️ 风沙地貌', '#b45309', '风力磨蚀+风积', '新疆·河西走廊'],
                ['coastal', '🌊 海岸地貌', '#0f766e', '海浪侵蚀+堆积', '山东/海南/台湾'],
              ].map(([k, n, c, f, loc]) => `
                <div style="padding:6px 8px;border-radius:8px;background:${k === state.mode ? '#ecfdf5' : '#f8fafc'};border:1.5px solid ${k === state.mode ? c : '#d5e2d8'};display:flex;flex-direction:column;justify-content:space-between">
                  <div style="font-weight:800;color:#173d28">${n}</div>
                  <div style="color:#475569">${f}</div>
                  <div style="color:${c};font-weight:700">${loc}</div>
                </div>`).join('')}
            </div>`);
        }
      }

      function updateHUD() {
        const meta = {
          karst: ['喀斯特峰林溶洞', '#1f5e3b', 'CaCO₃ + H₂O + CO₂ 溶蚀与淀积', state.stagePct >= 55 ? '晚期：石钟乳与石笋已连通成石柱！' : '早中期：溶洞与暗河持续扩大'],
          river: ['河流全流域地貌', '#0284c7', '上游下切 → 出山堆积 → 中下游侧蚀 → 河口堆积', '颗粒分选：冲积扇顶粗 → 三角洲最细'],
          aeolian: ['风蚀蘑菇与新月沙丘', '#b45309', '近地粗沙磨蚀(蘑菇颈) + 风积沙波纹新月沙丘', `当前风向偏角 ${Math.round(state.windAngleDeg)}°（迎风缓 / 背风陡）`],
          coastal: ['海岸海蚀与堆积地貌', '#0f766e', '海浪侵蚀(玄武岩) + 海浪堆积(沙滩沙坝)', state.stagePct >= 82 ? '晚期：海蚀拱桥崩塌成孤立海蚀柱！' : '中期：海蚀穴贯通成海蚀拱桥'],
        }[state.mode];

        layout.setHeading(`四大地貌 · ${meta[0]}`, meta[2]);
        layout.setProbeHTML(`
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:3px">
            <span style="display:inline-flex;align-items:center;gap:5px;font-size:12.5px;font-weight:800;color:#173d28">
              <span style="width:10px;height:10px;border-radius:50%;background:${meta[1]};display:inline-block"></span>
              ${meta[0]}
            </span>
            <span style="font-size:11px;font-weight:700;padding:1px 6px;border-radius:99px;background:#eaf3ec;color:#1f5e3b">${state.mode === 'aeolian' ? `${Math.round(state.windAngleDeg)}°` : `${Math.round(state.stagePct)}%`}</span>
          </div>
          <div style="font-size:11px;color:#475569;line-height:1.4">${meta[3]}</div>
        `);
        layout.setLegend(state.mode === 'karst'
          ? [{ dot: '#1e4d30', label: '峰林/峰丛' }, { dot: '#4b5563', label: '石灰岩体' }, { dot: '#b89668', label: '石钟乳/石笋/石柱' }, { dot: '#0369a1', label: '地下暗河' }]
          : state.mode === 'river'
          ? [{ dot: '#3b3835', label: '上游V形谷' }, { dot: '#8b6239', label: '出山冲积扇' }, { dot: '#225433', label: '中游河漫滩' }, { dot: '#7d5d34', label: '河口三角洲' }]
          : state.mode === 'aeolian'
          ? [{ dot: '#5e3a20', label: '水平层理砂岩' }, { dot: '#a8713c', label: '缓迎风坡(沙波纹)' }, { dot: '#4e2d12', label: '陡背风坡(滑落面)' }, { dot: '#d4a36a', label: '跃移/悬移沙粒' }]
          : [{ dot: '#374151', label: '海蚀崖/拱桥/柱' }, { dot: '#0369a1', label: '拍岸海浪' }, { dot: '#d6b485', label: '海积沙滩沙坝' }]);

        if (state.mode === 'aeolian') {
          layout.setScrubber({ min: -60, max: 60, step: 1, value: Math.round(state.windAngleDeg), label: '盛行风向偏角', valText: `${Math.round(state.windAngleDeg)}°` });
        } else {
          layout.setScrubber({ min: 20, max: 100, step: 1, value: Math.round(state.stagePct), label: '地质演化进度', valText: `${Math.round(state.stagePct)}%` });
        }
        renderLinked2D();
      }

      function rebuild() {
        if (state.mode === 'karst') buildKarstScene();
        else if (state.mode === 'river') buildRiverScene();
        else if (state.mode === 'aeolian') buildAeolianScene();
        else buildCoastalScene();
        updateHUD();
        renderInspector();
      }

      function renderInspector() {
        inspectorEl.innerHTML = `
          <div class="panel-card">
            <div class="panel-title"><span>📘 人教版必修一 · 第4章《地貌》</span></div>
            <div class="chip-grid" id="lf-modes">
              <button class="btn-chip ${state.mode === 'karst' ? 'active' : ''}" data-m="karst">🦇 喀斯特峰林溶洞</button>
              <button class="btn-chip ${state.mode === 'river' ? 'active' : ''}" data-m="river">🏞️ 河流全流域地貌</button>
              <button class="btn-chip ${state.mode === 'aeolian' ? 'active' : ''}" data-m="aeolian">🏜️ 风蚀蘑菇与沙丘</button>
              <button class="btn-chip ${state.mode === 'coastal' ? 'active' : ''}" data-m="coastal">🌊 海岸海蚀演化</button>
            </div>
          </div>

          ${(state.mode === 'karst' || state.mode === 'coastal') ? `
            <div class="panel-card">
              <div class="panel-title"><span>⏳ 地质演化 · 条件调控</span></div>
              <div class="control-row">
                <div class="control-label"><span>演化阶段</span><span class="control-val" id="lf-st-v">${Math.round(state.stagePct)}%</span></div>
                <input type="range" id="lf-st" min="20" max="100" value="${Math.round(state.stagePct)}" style="accent-color:#1f5e3b"/>
              </div>
              <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px">
                <button class="btn btn-sm" id="lf-reset-p">↺ 恢复预设</button>
                <button class="btn btn-sm" id="lf-save-a" style="border-color:#1f5e3b;color:#1f5e3b">📌 保存为 A 组对照</button>
              </div>
              ${state.savedGroupA ? `<div style="margin-top:7px;padding:6px 8px;border-radius:7px;background:#fefce8;border:1px solid #fde047;font-size:11px;color:#713f12"><b>📌 A 组快照：</b>${state.savedGroupA}</div>` : ''}
            </div>
          ` : ''}

          ${state.mode === 'aeolian' ? `
            <div class="panel-card">
              <div class="panel-title"><span>🌬️ 盛行风向旋转实验（沙丘风向判定）</span></div>
              <div class="control-row">
                <div class="control-label"><span>盛行风向偏角</span><span class="control-val" id="lf-wa-v">${Math.round(state.windAngleDeg)}°</span></div>
                <input type="range" id="lf-wa" min="-60" max="60" value="${Math.round(state.windAngleDeg)}" style="accent-color:#1f5e3b"/>
              </div>
              <div style="padding:7px 9px;border-radius:8px;background:#fefce8;border:1px solid #fde68a;font-size:11.5px;color:#574312;line-height:1.55;margin-top:6px">
                • <b>风蚀蘑菇</b>：深色粗沙粒主要贴地跃移(&lt;1米)，磨蚀水平层理岩石下部，形成“颈细顶宽”！<br/>
                • <b>新月沙丘</b>：亮棕波纹面=<b>缓迎风坡</b>，深影陡滑落面=<b>背风坡</b>，两翼尖端指向下风向！
              </div>
            </div>
          ` : ''}

          <div class="panel-card">
            <div class="panel-title"><span>🧭 第4章 · 地貌判读要点</span></div>
            <div style="padding:7px 9px;border-radius:8px;background:#fefce8;border:1px solid #fde68a;font-size:11.5px;line-height:1.55;color:#574312">
              • <b>观察顺序：</b>从宏观到微观、从面到点。<br/>
              • <b>三大要素：</b>高度（海拔与相对高差）、坡度（等高线密陡疏缓）、坡向（阳/阴坡与迎/背风坡）。
            </div>
          </div>`;

        inspectorEl.querySelectorAll('#lf-modes [data-m]').forEach((b) => {
          b.onclick = () => { state.mode = b.dataset.m; state.playing = false; layout.setScrubber({ playText: '▶ 演进' }); rebuild(); };
        });
        const stEl = inspectorEl.querySelector('#lf-st');
        if (stEl) stEl.oninput = (e) => { state.stagePct = Number(e.target.value); inspectorEl.querySelector('#lf-st-v').textContent = `${e.target.value}%`; rebuild(); };
        const rp = inspectorEl.querySelector('#lf-reset-p');
        if (rp) rp.onclick = () => { state.stagePct = 75; state.windAngleDeg = 0; applyCam('iso'); rebuild(); };
        const sa = inspectorEl.querySelector('#lf-save-a');
        if (sa) sa.onclick = () => { state.savedGroupA = `${state.mode} · 演化 ${Math.round(state.stagePct)}%`; renderInspector(); window.GeoLab.toast('📌 已保存当前地貌阶段为 A 组对照！'); };
        const waEl = inspectorEl.querySelector('#lf-wa');
        if (waEl) waEl.oninput = (e) => {
          state.windAngleDeg = Number(e.target.value);
          inspectorEl.querySelector('#lf-wa-v').textContent = `${e.target.value}°`;
          if (dyn.duneGroup) dyn.duneGroup.rotation.y = -(state.windAngleDeg * Math.PI) / 180;
          updateHUD();
        };
      }

      window.GeoLab.bindLiveCustomizer({
        moduleId: 'landforms-pack-3d',
        moduleName: '必修一第4章 · 四大地貌演化 3D',
        placeholder: '如：看风蚀蘑菇与沙丘 / 喀斯特溶洞 / 河流冲积扇 / 海蚀拱桥崩塌',
        quickChips: [
          { label: '🏜️ 风蚀蘑菇与沙丘', cmd: '沙丘' },
          { label: '🦇 喀斯特溶洞石柱', cmd: '喀斯特' },
          { label: '🏞️ V谷冲积扇三角洲', cmd: '河流地貌' },
          { label: '🌊 海蚀拱桥→海蚀柱', cmd: '海蚀柱' },
        ],
        onReset: () => { state.mode = 'karst'; state.stagePct = 75; rebuild(); },
        onCommand: (text) => {
          if (/河流|V形|冲积扇|三角洲/.test(text)) { state.mode = 'river'; rebuild(); return { handled: true, msg: '🏞️ 已切至河流全流域地貌 3D！' }; }
          if (/风沙|沙丘|蘑菇|雅丹/.test(text)) { state.mode = 'aeolian'; rebuild(); return { handled: true, msg: '🏜️ 已切至写实层理风蚀蘑菇与新月沙丘 3D！' }; }
          if (/海岸|海蚀|拱桥|海蚀柱|沙滩/.test(text)) { state.mode = 'coastal'; if (/崩塌|海蚀柱/.test(text)) state.stagePct = 92; rebuild(); return { handled: true, msg: '🌊 已切至海岸地貌演化 3D！' }; }
          if (/喀斯特|溶洞|石钟乳|峰林/.test(text)) { state.mode = 'karst'; rebuild(); return { handled: true, msg: '🦇 已切至喀斯特峰林与地下溶洞 3D！' }; }
          return { handled: false };
        },
      });

      rebuild();
      return () => stage.dispose();
    },
  });
})();
