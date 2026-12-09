/* PEP Compulsory 1 Chapters 1 & 2: Sculpted Museum-Grade 3D Earth Cutaway (P/S Waves) + Interactive "Blanket" Atmospheric Heating Diorama + Solar Aurora + Vertical Layers */
(function () {
  // Procedural PBR Geological Textures (deep, rich, high-contrast — NEVER washed-out!)
  function makeMagmaTex(c1, c2, c3) {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = c1;
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 42; i++) {
      const x = (Math.sin(i * 19.3) * 0.5 + 0.5) * 256;
      const y = (Math.cos(i * 31.7) * 0.5 + 0.5) * 256;
      const r = 18 + (i % 6) * 9;
      const g = ctx.createRadialGradient(x, y, 2, x, y, r);
      g.addColorStop(0, i % 2 === 0 ? c3 : c2);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.encoding = THREE.sRGBEncoding;
    return t;
  }

  function makeGlobeCrustTex() {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 256;
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, '#0c2340');
    g.addColorStop(0.5, '#0e4166');
    g.addColorStop(1, '#0c2340');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 256);
    // Subtle ocean trenches
    ctx.strokeStyle = 'rgba(56,189,248,0.18)';
    ctx.lineWidth = 1;
    for (let x = 0; x < 512; x += 32) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 256); ctx.stroke(); }
    for (let y = 0; y < 256; y += 32) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(512, y); ctx.stroke(); }
    // Deep forest-olive continents with mountain relief tint
    const lands = [
      [[260, 40], [340, 32], [440, 48], [420, 108], [350, 128], [280, 98]],
      [[242, 102], [292, 105], [312, 152], [282, 198], [248, 162]],
      [[55, 42], [132, 38], [160, 74], [120, 118], [80, 92]],
      [[130, 130], [168, 145], [156, 212], [134, 198]],
      [[396, 154], [442, 156], [446, 190], [404, 194]],
    ];
    lands.forEach((pts) => {
      ctx.beginPath();
      pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
      ctx.closePath();
      ctx.fillStyle = '#1f5e3b';
      ctx.fill();
      ctx.strokeStyle = '#3b8255';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    });
    const t = new THREE.CanvasTexture(c);
    t.encoding = THREE.sRGBEncoding;
    return t;
  }

  function makeFarmlandTex(isNight) {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = isNight ? '#15241c' : '#244528';
    ctx.fillRect(0, 0, 512, 256);
    // Textured crop furrow rows for rich 3D scale & depth
    for (let y = 0; y < 256; y += 10) {
      ctx.fillStyle = y % 20 === 0
        ? (isNight ? '#1b3024' : '#2e5731')
        : (isNight ? '#111d16' : '#1e3a21');
      ctx.fillRect(0, y, 512, 5);
    }
    // Warm earthen plowed patch around farmhouse
    ctx.fillStyle = isNight ? '#2b1f16' : '#4a3320';
    ctx.fillRect(190, 82, 145, 92);
    for (let y = 86; y < 170; y += 8) {
      ctx.fillStyle = isNight ? '#3a291c' : '#5e4229';
      ctx.fillRect(194, y, 137, 3);
    }
    const t = new THREE.CanvasTexture(c);
    t.encoding = THREE.sRGBEncoding;
    return t;
  }

  // Build volumetric glowing curved/straight energy pipe with arrowhead cone
  function buildEnergyPipe(pts, radius, color, opacity = 0.88) {
    const g = new THREE.Group();
    const curve = new THREE.CatmullRomCurve3(pts);
    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 36, radius, 12, false),
      new THREE.MeshStandardMaterial({
        color, emissive: color, emissiveIntensity: 0.55,
        transparent: true, opacity, roughness: 0.25,
      })
    );
    g.add(tube);
    const end = pts[pts.length - 1];
    const prev = pts[pts.length - 2];
    const dir = new THREE.Vector3().subVectors(end, prev).normalize();
    const head = new THREE.Mesh(
      new THREE.ConeGeometry(radius * 2.5, radius * 5.2, 16),
      new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.72, roughness: 0.2 })
    );
    head.position.copy(end);
    head.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    g.add(head);
    return { group: g, curve };
  }

  window.GeoLab.registerModule({
    id: 'earth-sphere-atmo-3d',
    title: '必修一第1–2章 · 地球立体剖切(地震波) × 大气受热「保温棉被」× 极光分层 3D',
    shortTitle: '圈层与大气受热 3D',
    subtitle: '立体浮雕剖切地球P/S波实时震动 · 农田熏烟3D能量流管秒懂大气逆辐射 · 太阳极光与垂直分层',
    category: '3d',
    icon: '🔥',
    badge: '必修一',
    badgeClass: 'd3',
    pill: '人教版必修一第1–2章 · 高立体感动态机理（小白也能秒懂！）',
    mount({ stageEl, hudEl, inspectorEl }) {
      hudEl.innerHTML = '';

      const state = {
        mode: 'seismic_layers',
        guideStep: 0,
        waveDepthKm: 0,
        wavePlaying: true,
        highlightLitho: true,
        weatherPreset: 'sunny_day',
        isNight: false,
        cloudCover: 18,
        greenhouse: 45,
        smokeOn: false,
        solarIntensity: 68,
        probeAltKm: 18,
        showLabels: true,
        savedGroupA: null,
      };

      const layout = window.GeoLab.createScientific3DLayout(stageEl, {
        heading: '地球圈层与大气受热 3D',
        subtitle: '立体剖切P/S地震波 × 大气受热「保温棉被」× 太阳极光 × 垂直分层',
        stageBg: '#0b1629',
        compass: '🧭 0 km 地表 ↓ 6371 km 地心',
        profileTitle: '📊 地震波速 / 大气能量收支 / 气温垂直折线 2D 联动',
        playLabel: '💥 重放震波',
        scrubLabel: '探测深度',
        min: 0, max: 6371, step: 50, value: 0, valText: '0 km',
        extraText: '🪨 高亮岩石圈',
        tabs: [
          { id: 'graph', label: '课本图谱' },
          { id: 'guide', label: '小白速懂' },
          { id: 'compare', label: '情景对比' },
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
          if (state.mode === 'seismic_layers') {
            state.wavePlaying = false;
            state.waveDepthKm = v;
            layout.setScrubber({ playText: '▶ 播放震波', valText: `${v} km` });
            updateSeismicHUD();
          } else if (state.mode === 'atmo_heating') {
            state.cloudCover = v;
            state.weatherPreset = '';
            const cl = inspectorEl.querySelector('#esa-cl'); const vl = inspectorEl.querySelector('#esa-cl-v');
            if (cl) cl.value = v; if (vl) vl.textContent = `${v}%`;
            buildAtmoHeatingScene(); updateHUD();
          } else if (state.mode === 'atmo_vertical') {
            state.probeAltKm = v;
            const al = inspectorEl.querySelector('#esa-alt'); const vl = inspectorEl.querySelector('#esa-alt-v');
            if (al) al.value = v; if (vl) vl.textContent = `${v} km`;
            if (dyn.probeBar) dyn.probeBar.position.y = (state.probeAltKm / 90) * 6.0;
            updateHUD();
          } else {
            state.solarIntensity = v;
            const si = inspectorEl.querySelector('#esa-si'); const vl = inspectorEl.querySelector('#esa-si-v');
            if (si) si.value = v; if (vl) vl.textContent = `${v}%`;
            updateHUD();
          }
        },
        onPlayToggle: () => {
          if (state.mode === 'seismic_layers') {
            state.waveDepthKm = 0;
            state.wavePlaying = true;
            layout.setScrubber({ playText: '💥 重放震波' });
          } else if (state.mode === 'atmo_heating') {
            const arr = ['sunny_day', 'cloudy_day', 'clear_night', 'smoke_night'];
            applyWeatherPreset(arr[(arr.indexOf(state.weatherPreset) + 1) % arr.length]);
          }
        },
        onExtraClick: () => {
          if (state.mode === 'seismic_layers') {
            state.highlightLitho = !state.highlightLitho;
            buildSeismicLayersScene(); renderInspector();
          } else if (state.mode === 'atmo_heating') {
            applyWeatherPreset(state.isNight ? 'sunny_day' : 'smoke_night');
          }
        },
      });

      const stage = window.GeoLab.createThreeStage(layout.hostEl, {
        bgHex: 0x091324,
        studioDome: true,
        skyTop: '#060d1c',
        skyMid: '#0f1d35',
        skyBottom: '#060b16',
        defaultLights: false,
        cameraPos: [6.4, 4.5, 7.6],
        target: [0.2, 0.1, 0],
        fov: 39,
        exposure: 0.96,
      });
      const { scene, camera, controls } = stage;

      function applyCam(mode) {
        layout.setActiveCam(mode);
        if (state.mode === 'seismic_layers') {
          if (mode === 'iso') { camera.position.set(6.4, 4.5, 7.6); controls.target.set(0.2, 0.1, 0); }
          else if (mode === 'front') { camera.position.set(0.2, 0.4, 9.6); controls.target.set(0.2, 0.1, 0); }
          else { camera.position.set(0.2, 9.6, 1.5); controls.target.set(0.2, 0.1, 0); }
        } else {
          if (mode === 'iso') { camera.position.set(2.2, 4.6, 10.6); controls.target.set(0, 1.4, 0); }
          else if (mode === 'front') { camera.position.set(0, 2.0, 11.4); controls.target.set(0, 1.5, 0); }
          else { camera.position.set(0, 12.2, 2.2); controls.target.set(0, 0.6, 0); }
        }
        controls.update();
      }

      const make3DLabel = (txt, opts = {}) => {
        if (!state.showLabels) return new THREE.Group();
        return window.GeoLab.make3DLabel(txt, Object.assign({
          theme: 'paper',
          dotColor: opts.border || '#0284c7',
          border: opts.border || '#0284c7',
          fontSize: 20,
          scale: 0.0054,
        }, opts, { fontSize: 20, scale: 0.0054 }));
      };

      // Controlled cinematic 3-point lighting (deep shadows, ZERO washed-out glare!)
      const hemi = new THREE.HemisphereLight(0x93c5fd, 0x0f172a, 0.42);
      scene.add(hemi);
      const keyLight = new THREE.DirectionalLight(0xfff3d6, 1.15);
      keyLight.position.set(9, 13, 8);
      keyLight.castShadow = true;
      scene.add(keyLight);
      const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.48);
      rimLight.position.set(-10, 6, -9);
      scene.add(rimLight);

      const worldGroup = new THREE.Group();
      scene.add(worldGroup);
      let dyn = {};

      function clearWorld() {
        while (worldGroup.children.length) worldGroup.remove(worldGroup.children[0]);
        dyn = {};
      }

      // =========================================================================
      // SCENE 1: SCULPTED STEPPED 3D CUTAWAY EARTH + VIBRATING P/S SEISMIC WAVES
      // =========================================================================
      function buildSeismicLayersScene() {
        clearWorld();
        scene.background = new THREE.Color(0x050a14);
        keyLight.intensity = 1.1;
        camera.position.set(6.2, 4.3, 7.4);
        controls.target.set(0.2, 0.05, 0);
        controls.update();

        const crustTex = makeGlobeCrustTex();
        const magmaTex = makeMagmaTex('#b45309', '#f59e0b', '#fef08a');
        const mantleTex = makeMagmaTex('#7f1d1d', '#b91c1c', '#ef4444');
        const asthenoTex = makeMagmaTex('#991b1b', '#f97316', '#fbbf24');

        // Glowing Inner Core Light casting dramatic warm 3D illumination across cutaway cavity!
        const coreLight = new THREE.PointLight(0xffb703, 2.4, 9.5);
        coreLight.position.set(0.65, 0.65, 0.65);
        worldGroup.add(coreLight);

        // 1. Solid Outer Globe Shell (3/4 shell with crisp continent relief)
        const rOuter = 3.05;
        const topShell = new THREE.Mesh(
          new THREE.SphereGeometry(rOuter, 56, 28, Math.PI / 2, Math.PI * 1.5, 0, Math.PI / 2),
          new THREE.MeshStandardMaterial({ map: crustTex, roughness: 0.72, metalness: 0.08 })
        );
        const botShell = new THREE.Mesh(
          new THREE.SphereGeometry(rOuter, 56, 28, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2),
          new THREE.MeshStandardMaterial({ map: crustTex, roughness: 0.72, metalness: 0.08 })
        );
        worldGroup.add(topShell, botShell);

        // 2. Sculpted Concentric Cutaway Shells (REAL 3D stepped depth, NOT flat paper rings!)
        // Stepped radii give tangible physical 3D relief to Crust, Lithosphere, Asthenosphere, Lower Mantle, Liquid Outer Core, Solid Inner Core!
        const shells = [
          { rIn: 2.86, rOut: 3.05, col: 0x475569, tex: null, em: 0x0284c7, emI: state.highlightLitho ? 0.35 : 0.05, off: 0.0 },
          { rIn: 2.66, rOut: 2.86, col: 0x64748b, tex: null, em: 0x0ea5e9, emI: state.highlightLitho ? 0.45 : 0.05, off: 0.015 },
          { rIn: 2.42, rOut: 2.66, col: 0xdc2626, tex: asthenoTex, em: 0xf97316, emI: 0.42, off: 0.03 }, // Asthenosphere (软流层岩浆源)
          { rIn: 1.66, rOut: 2.42, col: 0x991b1b, tex: mantleTex, em: 0x7f1d1d, emI: 0.22, off: 0.045 },  // Lower Mantle
          { rIn: 0.82, rOut: 1.66, col: 0xd97706, tex: magmaTex, em: 0xf59e0b, emI: 0.48, off: 0.06 },   // Liquid Outer Core
        ];

        shells.forEach((sh) => {
          const mat = new THREE.MeshStandardMaterial({
            color: sh.col, map: sh.tex, emissive: sh.em, emissiveIntensity: sh.emI,
            roughness: 0.52, metalness: 0.06, side: THREE.DoubleSide,
          });
          const rg = new THREE.RingGeometry(sh.rIn, sh.rOut, 48, 1, 0, Math.PI / 2);
          const fXY = new THREE.Mesh(rg, mat); fXY.position.z = sh.off;
          const fYZ = new THREE.Mesh(rg, mat); fYZ.rotation.y = -Math.PI / 2; fYZ.position.x = sh.off;
          const fXZ = new THREE.Mesh(rg, mat); fXZ.rotation.x = Math.PI / 2; fXZ.position.y = sh.off;
          worldGroup.add(fXY, fYZ, fXZ);
        });

        // 3. PROTRUDING 3D GLOWING SOLID INNER CORE SPHERE (instant visceral 3D depth!)
        const innerCore = new THREE.Mesh(
          new THREE.SphereGeometry(0.86, 36, 28),
          new THREE.MeshStandardMaterial({
            color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 0.85, roughness: 0.25, metalness: 0.35,
          })
        );
        worldGroup.add(innerCore);

        // Swirling Translucent Liquid Outer Core Dome protruding gently inside the cavity!
        const outerCoreDome = new THREE.Mesh(
          new THREE.SphereGeometry(1.64, 36, 20, 0, Math.PI / 2, 0, Math.PI / 2),
          new THREE.MeshPhysicalMaterial({
            map: magmaTex, color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 0.45,
            transparent: true, opacity: 0.55, roughness: 0.25,
          })
        );
        worldGroup.add(outerCoreDome);

        // Glowing 3D Beveled Tubes along the 2 Key Discontinuities (莫霍界面 33km & 古登堡界面 2900km)!
        const mkArcTube = (r, col) => {
          const pts = [];
          for (let i = 0; i <= 28; i++) {
            const a = (i / 28) * (Math.PI / 2);
            pts.push(new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, 0.08));
          }
          return new THREE.Mesh(
            new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 32, 0.036, 8, false),
            new THREE.MeshBasicMaterial({ color: col })
          );
        };
        worldGroup.add(mkArcTube(2.86, 0x38bdf8), mkArcTube(1.66, 0xfef08a));

        // 4. Tactile 3D Seismic Probe Borehole Shaft + Vibrating Rock Beads (P-wave = vertical bounce! S-wave = lateral sway!)
        const shaftX = 0.72, shaftZ = 0.72;
        const pNodes = [], sNodes = [];
        for (let k = 0; k < 14; k++) {
          const frac = k / 13; // 0 surface -> 1 center
          const r = 3.0 - frac * 2.8;
          const pn = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 12), new THREE.MeshBasicMaterial({ color: 0xfacc15 }));
          pn.userData = { baseR: r, depthKm: frac * 6371 };
          worldGroup.add(pn);
          pNodes.push(pn);

          // S-wave nodes ONLY exist down to Gutenberg (r >= 1.66, depth <= 2900km)!
          if (r >= 1.64) {
            const sn = new THREE.Mesh(new THREE.OctahedronGeometry(0.095, 0), new THREE.MeshBasicMaterial({ color: 0x22d3ee }));
            sn.userData = { baseR: r, depthKm: frac * 6371 };
            worldGroup.add(sn);
            sNodes.push(sn);
          }
        }

        // Red "S-Wave Blocked!" Spark Ring right at the 2900km Gutenberg liquid wall!
        const sBlockMarker = new THREE.Mesh(
          new THREE.TorusGeometry(0.28, 0.04, 10, 24),
          new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.9 })
        );
        sBlockMarker.position.set(1.18, 1.18, 0.16);
        worldGroup.add(sBlockMarker);

        // Epicenter pulsing red beacon on top
        const epi = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 16), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
        epi.position.set(0.35, 3.06, 0.35);
        worldGroup.add(epi);

        // Clean, well-spaced beginner labels (ZERO edge clipping!)
        const lbs = [
          [0.35, 3.55, 0.35, '💥 震源：黄球P波(上下颠) / 青钻S波(左右晃)', '#fde047'],
          [2.35, 2.65, 0.35, state.highlightLitho ? '🥚 岩石圈=地壳+上地幔顶(像蛋壳)' : '🪨 地壳 & 莫霍面33km(双加速)', '#7dd3fc'],
          [2.25, 1.65, 0.45, '🌋 软流层（岩浆发源地）', '#fb923c'],
          [1.65, 0.72, 0.55, '🚫 古登堡2900km：S波撞液态外核消失！', '#fca5a5'],
          [0.65, -0.35, 1.55, '🟡 固态内核 (蛋黄) · 🟠 液态外核', '#fde047'],
        ];
        lbs.forEach(([lx, ly, lz, txt, col]) => {
          const lb = make3DLabel(txt, { fontSize: 17, scale: 0.0041, border: col });
          lb.position.set(lx, ly, lz);
          worldGroup.add(lb);
        });

        stage.setPinParent(worldGroup);
        dyn = { magmaTex, asthenoTex, innerCore, outerCoreDome, pNodes, sNodes, sBlockMarker, epi };
      }

      // =========================================================================
      // SCENE 2: HIGH-CRAFT 3D ATMOSPHERIC HEATING DIORAMA ("大气保温棉被"小白秒懂!)
      // =========================================================================
      function buildAtmoHeatingScene() {
        clearWorld();
        scene.background = new THREE.Color(state.isNight ? 0x040711 : 0x0a1930);
        keyLight.intensity = state.isNight ? 0.35 : 1.05;
        camera.position.set(0.5, 4.9, 11.4);
        controls.target.set(0, 1.65, 0);
        controls.update();

        // 1. Sculpted 3D Farmland & Geological Soil Cutaway Diorama Block!
        const farmTex = makeFarmlandTex(state.isNight);
        const groundTop = new THREE.Mesh(
          new THREE.BoxGeometry(10.6, 0.32, 4.8),
          new THREE.MeshStandardMaterial({
            map: farmTex,
            emissive: state.isNight ? 0x2c1106 : 0x7c2d12,
            emissiveIntensity: state.isNight ? (0.1 + state.greenhouse * 0.002) : (0.36 * (1 - state.cloudCover / 135)),
            roughness: 0.88,
          })
        );
        groundTop.position.set(0, -0.16, 0);
        groundTop.receiveShadow = true;
        const soilCut = new THREE.Mesh(
          new THREE.BoxGeometry(10.6, 0.85, 4.8),
          new THREE.MeshStandardMaterial({ color: 0x3b2618, roughness: 0.94 })
        );
        soilCut.position.set(0, -0.74, 0);
        worldGroup.add(groundTop, soilCut);

        // Low sculpted distant hills at back (-Z) for rich 3D parallax depth
        const hillMat = new THREE.MeshStandardMaterial({ color: state.isNight ? 0x102018 : 0x1c4529, roughness: 0.9 });
        [[-3.6, -1.6, 1.6, 1.25], [-1.4, -1.8, 1.9, 1.55], [2.8, -1.6, 1.8, 1.3]].forEach(([hx, hz, hr, hh]) => {
          const hm = new THREE.Mesh(new THREE.ConeGeometry(hr, hh, 7), hillMat);
          hm.position.set(hx, hh / 2 - 0.05, hz);
          worldGroup.add(hm);
        });

        // 3D Cozy Farmhouse + Chimney (relatable everyday scale for students!)
        const house = new THREE.Group();
        const wall = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.72, 0.85), new THREE.MeshStandardMaterial({ color: 0xd6cfc2, roughness: 0.85 }));
        wall.position.y = 0.36;
        const roof = new THREE.Mesh(new THREE.ConeGeometry(0.88, 0.52, 4), new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.82 }));
        roof.rotation.y = Math.PI / 4; roof.position.y = 0.96;
        const win = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.24, 0.06), new THREE.MeshBasicMaterial({ color: state.isNight ? 0xfef08a : 0x38bdf8 }));
        win.position.set(0, 0.38, 0.43);
        const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.55, 0.18), new THREE.MeshStandardMaterial({ color: 0x57534e }));
        chimney.position.set(0.32, 0.98, -0.15);
        house.add(wall, roof, win, chimney);
        house.position.set(0.8, 0, 0.55);
        worldGroup.add(house);

        // 3D Trees around farmhouse
        const tTrunk = new THREE.MeshStandardMaterial({ color: 0x4a2e19 });
        const tLeaf = new THREE.MeshStandardMaterial({ color: state.isNight ? 0x133822 : 0x1f5c34, roughness: 0.88 });
        [[-2.6, 0.6], [-1.9, 1.1], [2.4, 0.9], [3.3, -0.3]].forEach(([tx, tz]) => {
          const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 0.4, 6), tTrunk);
          tr.position.set(tx, 0.2, tz);
          const lf = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.8, 7), tLeaf);
          lf.position.set(tx, 0.72, tz);
          worldGroup.add(tr, lf);
        });

        // 3D Live Glass Thermometer Standing on the Right Side (instant temperature readout for beginners!)
        const dayT = Math.round(32 - state.cloudCover * 0.13);
        const nightT = Math.round(2 + state.cloudCover * 0.10 + state.greenhouse * 0.08 + (state.smokeOn ? 4 : 0));
        const curT = state.isNight ? nightT : dayT;
        const thermH = Math.max(0.35, Math.min(2.1, ((curT + 5) / 40) * 2.1));
        const thermTube = new THREE.Mesh(
          new THREE.CylinderGeometry(0.14, 0.14, 2.3, 14),
          new THREE.MeshPhysicalMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.25, roughness: 0.1 })
        );
        thermTube.position.set(4.55, 1.25, 1.1);
        const thermCol = curT >= 22 ? 0xef4444 : curT >= 10 ? 0xf59e0b : 0x38bdf8;
        const thermFill = new THREE.Mesh(
          new THREE.CylinderGeometry(0.09, 0.09, thermH, 12),
          new THREE.MeshStandardMaterial({ color: thermCol, emissive: thermCol, emissiveIntensity: 0.55 })
        );
        thermFill.position.set(4.55, 0.15 + thermH / 2, 1.1);
        const thermBulb = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 14), new THREE.MeshStandardMaterial({ color: thermCol, emissive: thermCol, emissiveIntensity: 0.6 }));
        thermBulb.position.set(4.55, 0.18, 1.1);
        worldGroup.add(thermTube, thermFill, thermBulb);
        const tLbl = make3DLabel(`🌡️ 地表 ${curT}°C${curT <= 4 ? ' (霜冻警报!)' : ''}`, { fontSize: 17, scale: 0.0042, border: curT <= 4 ? '#38bdf8' : '#fb923c' });
        tLbl.position.set(4.35, 2.75, 1.1);
        worldGroup.add(tLbl);

        // 2. 3D Translucent "Atmospheric Insulation Blanket" Slab (大气保温棉被层: 水汽 + CO2 + 烟雾)
        const blanketThick = 0.55 + ((state.greenhouse + (state.smokeOn ? 30 : 0)) / 130) * 0.75;
        const blanketOp = 0.15 + ((state.greenhouse + (state.smokeOn ? 35 : 0)) / 135) * 0.30;
        const blanket = new THREE.Mesh(
          new THREE.BoxGeometry(10.5, blanketThick, 4.6),
          new THREE.MeshPhysicalMaterial({
            color: state.smokeOn ? 0x94a3b8 : 0x38bdf8,
            emissive: state.smokeOn ? 0x475569 : 0x0c4a6e,
            emissiveIntensity: 0.25,
            transparent: true, opacity: blanketOp, roughness: 0.4, depthWrite: false,
          })
        );
        blanket.position.set(0, 2.75, 0);
        worldGroup.add(blanket);

        // 3. Sculpted Volumetric 3D Cloud Deck (scales dynamically with cloudCover!)
        const cloudGroup = new THREE.Group();
        const cCount = Math.round(state.cloudCover / 13);
        const cMat = new THREE.MeshStandardMaterial({ color: state.isNight ? 0x475569 : 0xcbd5e1, roughness: 0.92 });
        for (let i = 0; i < cCount; i++) {
          const cg = new THREE.Group();
          const cx = -3.7 + i * 1.15;
          [[0, 0, 0, 0.52], [0.42, -0.05, 0.1, 0.38], [-0.42, -0.06, -0.08, 0.4], [0.1, 0.16, 0, 0.35]].forEach(([ox, oy, oz, r]) => {
            const p = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), cMat);
            p.position.set(ox, oy, oz);
            cg.add(p);
          });
          cg.position.set(cx, 3.55 + (i % 2) * 0.18, ((i % 3) - 1) * 0.5);
          cloudGroup.add(cg);
        }
        worldGroup.add(cloudGroup);

        // 4. VOLUMETRIC 3D ENERGY PIPES + ANIMATED ENERGY FLOW BEADS!
        const pipes = [];
        const beadList = [];

        function addFlowBeads(curve, color, count, size, speed) {
          const mat = new THREE.MeshBasicMaterial({ color });
          const geo = new THREE.SphereGeometry(size, 10, 10);
          for (let i = 0; i < count; i++) {
            const m = new THREE.Mesh(geo, mat);
            worldGroup.add(m);
            beadList.push({ mesh: m, curve, phase: i / count, speed });
          }
        }

        if (!state.isNight) {
          // Radiant 3D Sun + Corona in upper left
          const sun = new THREE.Mesh(new THREE.SphereGeometry(0.68, 24, 18), new THREE.MeshBasicMaterial({ color: 0xfde047 }));
          sun.position.set(-4.35, 4.95, 0);
          const sunGlow = new THREE.Sprite(new THREE.SpriteMaterial({
            map: window.GeoLab.tex.glowSprite('#fef08a', 'rgba(245,158,11,0)'),
            transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
          }));
          sunGlow.scale.set(3.2, 3.2, 1);
          sunGlow.position.copy(sun.position);
          worldGroup.add(sun, sunGlow);

          // ① Solar Shortwave Beam penetrating to Ground (thinner when thick clouds block it!)
          const solRad = 0.08 + (1 - state.cloudCover / 135) * 0.09;
          const pSol = buildEnergyPipe([
            new THREE.Vector3(-4.0, 4.55, 0.1),
            new THREE.Vector3(-3.1, 2.4, 0.1),
            new THREE.Vector3(-2.1, 0.18, 0.1),
          ], solRad, 0xfacc15, 0.85);
          worldGroup.add(pSol.group);
          addFlowBeads(pSol.curve, 0xffffff, 6, solRad * 1.4, 0.65);
          pipes.push(pSol);

          // Cloud Mirror Reflection Bounce Back to Space (thick & vivid when cloudy!)
          if (state.cloudCover >= 18) {
            const refRad = 0.05 + (state.cloudCover / 100) * 0.10;
            const pRef = buildEnergyPipe([
              new THREE.Vector3(-3.35, 3.45, 0.35),
              new THREE.Vector3(-2.45, 4.15, 0.35),
              new THREE.Vector3(-1.35, 4.85, 0.35),
            ], refRad, 0xfef08a, 0.78);
            worldGroup.add(pRef.group);
            addFlowBeads(pRef.curve, 0xfef08a, 4, refRad * 1.3, 0.6);
          }
        } else {
          // Crescent Moon in dark night sky
          const moon = new THREE.Mesh(new THREE.SphereGeometry(0.45, 20, 16), new THREE.MeshBasicMaterial({ color: 0xe2e8f0 }));
          moon.position.set(-4.1, 4.75, -0.5);
          worldGroup.add(moon);
        }

        // ② Ground Longwave Heat Waves Rising UP into Atmosphere Blanket (大地暖大气 — Wavy 3D Tube!)
        const grdRad = state.isNight ? 0.095 : 0.12;
        const pGrd = buildEnergyPipe([
          new THREE.Vector3(-0.65, 0.12, 0.2),
          new THREE.Vector3(-0.92, 0.9, 0.2),
          new THREE.Vector3(-0.42, 1.7, 0.2),
          new THREE.Vector3(-0.65, 2.55, 0.2),
        ], grdRad, 0xf97316, 0.9);
        worldGroup.add(pGrd.group);
        addFlowBeads(pGrd.curve, 0xfed7aa, 6, grdRad * 1.35, 0.48);

        // ③ Atmospheric Counter-Radiation Flowing DOWN Back to Ground (大气逆辐射 · 保温棉被!)
        const backPower = Math.min(1, (state.cloudCover * 0.45 + state.greenhouse * 0.55 + (state.smokeOn ? 38 : 0)) / 100);
        const backRad = 0.045 + backPower * 0.125;
        const pBack = buildEnergyPipe([
          new THREE.Vector3(2.15, 2.6, 0.25),
          new THREE.Vector3(2.42, 1.8, 0.25),
          new THREE.Vector3(1.92, 1.0, 0.25),
          new THREE.Vector3(2.15, 0.22, 0.25),
        ], backRad, 0xef4444, 0.92);
        worldGroup.add(pBack.group);
        addFlowBeads(pBack.curve, 0xfecaca, Math.max(3, Math.round(backPower * 8)), backRad * 1.35, 0.52);

        // ④ Heat Escaping into Space (huge on clear cloudless night → frost!!)
        const escPower = Math.max(0.25, 1.05 - backPower * 0.78);
        const escRad = 0.04 + escPower * 0.08;
        const pEsc = buildEnergyPipe([
          new THREE.Vector3(0.45, 2.85, -0.2),
          new THREE.Vector3(0.65, 3.85, -0.2),
          new THREE.Vector3(0.95, 4.9, -0.2),
        ], escRad, 0x94a3b8, 0.72);
        worldGroup.add(pEsc.group);
        addFlowBeads(pEsc.curve, 0xe2e8f0, 4, escRad * 1.3, 0.45);

        // ⑤ Billowing 3D Smoke Plumes rising from chimney when "农田熏烟防霜冻" is active!
        const smokePuffs = [];
        if (state.smokeOn) {
          const smMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.62, roughness: 0.95 });
          for (let i = 0; i < 12; i++) {
            const sp = new THREE.Mesh(new THREE.SphereGeometry(0.18 + (i % 3) * 0.08, 10, 8), smMat);
            worldGroup.add(sp);
            smokePuffs.push({ mesh: sp, phase: i / 12 });
          }
        }

        // Beginner-Friendly Everyday Metaphor Callouts!
        const lbs = [
          [-2.2, 4.95, 0.2, state.isNight ? '🌙 夜晚无阳光（全看棉被厚不厚！）' : '① 太阳短波（细金光穿过空气→晒烫地面）', '#fde047'],
          [-0.7, 1.4, 1.55, '② 地面长波 ↑（地面烤热近地面空气）', '#fb923c'],
          [2.15, 1.4, 1.55, backPower >= 0.62 ? '③ 大气逆辐射 ↓（厚棉被锁温！）' : '③ 逆辐射弱 ↓（棉被太薄热量跑光！）', '#fca5a5'],
          [0.0, 3.35, 1.9, state.smokeOn ? '🌫️ 农田熏烟加厚「保温棉被」防霜冻！' : '☁️ 大气「保温棉被层」(云 + 水汽 + CO₂)', '#7dd3fc'],
        ];
        lbs.forEach(([lx, ly, lz, txt, col]) => {
          const lb = make3DLabel(txt, { fontSize: 17, scale: 0.0041, border: col });
          lb.position.set(lx, ly, lz);
          worldGroup.add(lb);
        });

        stage.setPinParent(worldGroup);
        dyn = { beadList, smokePuffs, cloudGroup };
      }

      // =========================================================================
      // SCENE 3: SOLAR LAYERS + AURORA (DEEP SPACE HIGH CONTRAST)
      // =========================================================================
      function buildSolarAuroraScene() {
        clearWorld();
        scene.background = new THREE.Color(0x03060f);
        keyLight.intensity = 1.1;
        camera.position.set(0.4, 4.4, 11.2);
        controls.target.set(0.2, 0, 0);
        controls.update();

        const sunTex = makeMagmaTex('#b45309', '#f59e0b', '#fef08a');
        const sunG = new THREE.Group();
        sunG.position.set(-4.1, 0, 0);
        const photosphere = new THREE.Mesh(
          new THREE.SphereGeometry(2.0, 36, 28),
          new THREE.MeshStandardMaterial({ map: sunTex, emissive: 0xd97706, emissiveIntensity: 0.72, roughness: 0.55 })
        );
        sunG.add(photosphere);
        [[0.88, 0.52, 1.74], [1.32, -0.35, 1.48], [0.42, -0.75, 1.84]].forEach(([sx, sy, sz]) => {
          const sp = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 12), new THREE.MeshBasicMaterial({ color: 0x3b1204 }));
          sp.position.set(sx, sy, sz);
          sunG.add(sp);
        });
        const prominence = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.085, 12, 32, Math.PI), new THREE.MeshBasicMaterial({ color: 0xf97316 }));
        prominence.position.set(1.62, 1.0, 0.3); prominence.rotation.z = -0.75;
        const flare = new THREE.Sprite(new THREE.SpriteMaterial({
          map: window.GeoLab.tex.glowSprite('#ffffff', 'rgba(251,146,60,0)'),
          transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
        }));
        flare.position.set(1.7, 0.35, 1.2); flare.scale.set(1.9, 1.9, 1);
        sunG.add(prominence, flare);
        worldGroup.add(sunG);

        const earthG = new THREE.Group();
        earthG.position.set(4.2, 0, 0);
        const eMesh = new THREE.Mesh(new THREE.SphereGeometry(1.12, 32, 24), new THREE.MeshStandardMaterial({ map: makeGlobeCrustTex(), roughness: 0.6 }));
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2;
          const pts = [];
          for (let t = -1; t <= 1.01; t += 0.1) {
            const ang = t * (Math.PI / 2);
            const r = 2.3 * Math.cos(ang) * Math.cos(ang);
            pts.push(new THREE.Vector3(Math.cos(a) * r, Math.sin(ang) * r * 1.15, Math.sin(a) * r));
          }
          earthG.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.4 })));
        }
        const auroraMat = new THREE.MeshBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.82, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false });
        const auroraN = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.58, 0.42, 28, 1, true), auroraMat);
        auroraN.position.y = 1.2;
        const auroraS = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.45, 0.42, 28, 1, true), auroraMat);
        auroraS.position.y = -1.2;
        earthG.add(eMesh, auroraN, auroraS);
        worldGroup.add(earthG);

        const swCount = 150;
        const swGeo = new THREE.BufferGeometry();
        swGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(swCount * 3), 3));
        worldGroup.add(new THREE.Points(swGeo, new THREE.PointsMaterial({ color: 0xfde047, size: 0.15, transparent: true, opacity: 0.92 })));

        [[-3.6, 2.75, 0, '☀️ 光球(黑子11年) · 色球(耀斑/日珥)', '#fde047'],
         [0.1, 1.75, 0, '⚡ 日冕高速带电太阳风 →', '#fb923c'],
         [3.6, 2.25, 0, '🌌 极地高层大气极光 + 磁暴', '#34d399']].forEach(([lx, ly, lz, txt, col]) => {
          const lb = make3DLabel(txt, { fontSize: 17, scale: 0.0041, border: col });
          lb.position.set(lx, ly, lz);
          worldGroup.add(lb);
        });
        stage.setPinParent(worldGroup);
        dyn = { swGeo, swCount, flare, auroraN, sunTex };
      }

      // =========================================================================
      // SCENE 4: VERTICAL ATMOSPHERIC LAYERS + 3D TEMPERATURE CURVE
      // =========================================================================
      function buildAtmoVerticalScene() {
        clearWorld();
        scene.background = new THREE.Color(0x040916);
        keyLight.intensity = 1.05;
        camera.position.set(0.8, 4.1, 11.8);
        controls.target.set(0.2, 2.7, 0);
        controls.update();

        const base = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.5, 3.8), new THREE.MeshStandardMaterial({ map: makeFarmlandTex(false), roughness: 0.88 }));
        base.position.set(0, -0.25, 0);
        worldGroup.add(base);

        const strata = [
          { y0: 0, h: 1.55, col: 0x0284c7, op: 0.24, lb: '① 对流层(0-12km)：每升100m降0.6°C·云雨集中' },
          { y0: 1.55, h: 2.45, col: 0x7c3aed, op: 0.20, lb: '② 平流层(12-50km)：臭氧吸紫外升温·客机巡航' },
          { y0: 4.0, h: 2.2, col: 0x1e3a8a, op: 0.18, lb: '③ 高层大气(50km+)：电离层反射无线电·极光' },
        ];
        strata.forEach((st) => {
          const m = new THREE.Mesh(
            new THREE.BoxGeometry(7.2, st.h - 0.04, 3.0),
            new THREE.MeshPhysicalMaterial({ color: st.col, transparent: true, opacity: st.op, depthWrite: false })
          );
          m.position.set(-0.7, st.y0 + st.h / 2, 0);
          worldGroup.add(m);
          const lb = make3DLabel(st.lb, { fontSize: 17, scale: 0.0041, border: `#${st.col.toString(16).padStart(6, '0')}` });
          lb.position.set(-1.6, st.y0 + st.h * 0.55, 1.75);
          worldGroup.add(lb);
        });

        const ozone = new THREE.Mesh(new THREE.BoxGeometry(7.24, 0.34, 3.04), new THREE.MeshBasicMaterial({ color: 0xa855f7, transparent: true, opacity: 0.38, depthWrite: false }));
        ozone.position.set(-0.7, 2.38, 0);
        worldGroup.add(ozone);

        const plane = new THREE.Group();
        const fuselage = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.9, 10), new THREE.MeshStandardMaterial({ color: 0xf8fafc }));
        fuselage.rotation.z = Math.PI / 2;
        const wings = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.03, 1.05), new THREE.MeshStandardMaterial({ color: 0x38bdf8 }));
        const tail = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.24, 0.04), new THREE.MeshStandardMaterial({ color: 0xef4444 }));
        tail.position.set(-0.36, 0.12, 0);
        plane.add(fuselage, wings, tail);
        plane.position.set(-2.5, 2.02, 0.5);
        worldGroup.add(plane);

        const tPts = [
          new THREE.Vector3(4.1, 0.05, 0),
          new THREE.Vector3(2.4, 1.55, 0),
          new THREE.Vector3(3.7, 4.00, 0),
          new THREE.Vector3(2.1, 5.25, 0),
          new THREE.Vector3(4.2, 6.15, 0),
        ];
        const tCurve = new THREE.Mesh(
          new THREE.TubeGeometry(new THREE.CatmullRomCurve3(tPts), 64, 0.075, 10, false),
          new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 0.5 })
        );
        worldGroup.add(tCurve);
        const tLbl = make3DLabel('🌡️ 气温垂直折线', { fontSize: 17, scale: 0.0041, border: '#ef4444' });
        tLbl.position.set(3.2, 6.48, 0);
        worldGroup.add(tLbl);

        const probeBar = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.05, 3.2), new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.65 }));
        probeBar.position.set(0.1, (state.probeAltKm / 90) * 6.0, 0);
        worldGroup.add(probeBar);

        stage.setPinParent(worldGroup);
        dyn = { plane, probeBar };
      }

      // =========================================================================
      // CONTINUOUS REAL-TIME ANIMATION LOOP
      // =========================================================================
      let tAcc = 0;
      stage.setTick((dt) => {
        tAcc += dt;
        if (state.mode === 'seismic_layers' && dyn.pNodes) {
          // Gently swirl molten magma textures for tactile alive 3D feeling!
          if (dyn.magmaTex) { dyn.magmaTex.offset.x += dt * 0.06; dyn.magmaTex.offset.y += dt * 0.04; }
          if (dyn.asthenoTex) { dyn.asthenoTex.offset.x -= dt * 0.03; }
          if (dyn.innerCore) dyn.innerCore.rotation.y += dt * 0.35;

          if (state.wavePlaying) {
            state.waveDepthKm = (state.waveDepthKm + dt * 1150) % 6371;
          }
          const dir = new THREE.Vector3(0.55, 0.65, 0.52).normalize();
          const side = new THREE.Vector3(1, 0, -1).normalize();
          // P-wave rock beads: vibrate LONGITUDINALLY along travel axis (上下颠簸!)
          dyn.pNodes.forEach((pn) => {
            const dist = Math.abs(pn.userData.depthKm - state.waveDepthKm);
            const active = Math.exp(-Math.pow(dist / 650, 2));
            const pulse = Math.sin(tAcc * 26 - pn.userData.baseR * 5) * 0.14 * active;
            pn.position.copy(dir).multiplyScalar(pn.userData.baseR + pulse);
            pn.scale.setScalar(0.75 + active * 0.9);
          });
          // S-wave rock diamonds: sway TRANSVERSELY (左右摇晃!) and VANISH past 2900km Gutenberg liquid wall!
          const sFront = state.waveDepthKm * 0.62;
          dyn.sNodes.forEach((sn) => {
            const alive = sFront < 2900;
            const dist = Math.abs(sn.userData.depthKm - sFront);
            const active = alive ? Math.exp(-Math.pow(dist / 520, 2)) : 0;
            const sway = Math.sin(tAcc * 20 - sn.userData.baseR * 6) * 0.24 * active;
            sn.position.copy(dir).multiplyScalar(sn.userData.baseR).addScaledVector(side, sway);
            sn.scale.setScalar(0.65 + active * 0.95);
          });
          if (dyn.sBlockMarker) {
            const hit = sFront >= 2650 && sFront <= 3500;
            dyn.sBlockMarker.visible = hit;
            dyn.sBlockMarker.scale.setScalar(1 + Math.sin(tAcc * 18) * 0.25);
          }
          updateSeismicHUD();
        } else if (state.mode === 'atmo_heating' && dyn.beadList) {
          // Flowing glowing beads along every 3D energy pipe!
          dyn.beadList.forEach((b) => {
            const u = (b.phase + tAcc * b.speed) % 1;
            b.curve.getPoint(u, b.mesh.position);
          });
          if (dyn.smokePuffs) {
            dyn.smokePuffs.forEach((sp) => {
              const u = (sp.phase + tAcc * 0.22) % 1;
              sp.mesh.position.set(1.12 + Math.sin(u * 6 + sp.phase * 10) * 0.35 + u * 0.85, 1.25 + u * 1.75, 0.4 + Math.cos(u * 5) * 0.25);
              sp.mesh.scale.setScalar(0.7 + u * 2.1);
            });
          }
          if (dyn.cloudGroup) dyn.cloudGroup.position.x = Math.sin(tAcc * 0.25) * 0.28;
        } else if (state.mode === 'solar_aurora' && dyn.swGeo) {
          if (dyn.sunTex) dyn.sunTex.offset.x += dt * 0.04;
          const spd = 1.6 + (state.solarIntensity / 100) * 2.8;
          const a = dyn.swGeo.attributes.position;
          for (let i = 0; i < dyn.swCount; i++) {
            const p = (tAcc * spd * 0.28 + i * 0.073) % 1;
            const x = -2.1 + p * 6.3;
            const spread = (i % 15 - 7) * 0.16;
            const deflect = x > 2.4 ? Math.sign(spread || 1) * (x - 2.4) * 0.55 : 0;
            a.setXYZ(i, x, spread + deflect, Math.sin(i * 1.9 + tAcc * 2) * 0.65);
          }
          a.needsUpdate = true;
          const pulse = 0.75 + Math.sin(tAcc * 5) * 0.25 * (state.solarIntensity / 100);
          dyn.flare.scale.setScalar(1.4 + (state.solarIntensity / 100) * 1.2 * pulse);
          dyn.auroraN.material.opacity = 0.28 + (state.solarIntensity / 100) * 0.62 * pulse;
        } else if (state.mode === 'atmo_vertical' && dyn.plane) {
          dyn.plane.position.x = -3.8 + ((tAcc * 1.1) % 7.2);
        }
      });

      function buildSeismicCurveSVG() {
        const dFrac = Math.min(1, state.waveDepthKm / 6371);
        const yCur = 12 + dFrac * 86;
        return `
          <svg viewBox="0 0 280 108" style="width:100%;height:108px;border-radius:8px;background:#0f172a;border:1px solid rgba(56,189,248,0.28);display:block;">
            <line x1="36" y1="18" x2="268" y2="18" stroke="#38bdf8" stroke-dasharray="3 3" opacity="0.7"/>
            <text x="266" y="16" text-anchor="end" font-size="8.5" fill="#7dd3fc">莫霍33km(双加速)</text>
            <line x1="36" y1="51" x2="268" y2="51" stroke="#facc15" stroke-dasharray="4 3" opacity="0.8"/>
            <text x="266" y="49" text-anchor="end" font-size="8.5" fill="#fde047">古登堡2900km(S波消失!)</text>
            <path d="M88,12 L94,18 L128,51" fill="none" stroke="#22d3ee" stroke-width="2.6"/>
            <circle cx="128" cy="51" r="4" fill="#ef4444"/>
            <path d="M126,12 L144,18 L244,51 L162,53 L205,98" fill="none" stroke="#facc15" stroke-width="2.6"/>
            <line x1="36" y1="${yCur.toFixed(1)}" x2="268" y2="${yCur.toFixed(1)}" stroke="#ef4444" stroke-width="1.3" opacity="0.9"/>
            <text x="4" y="16" font-size="8.5" fill="#94a3b8">0km</text>
            <text x="4" y="54" font-size="8.5" fill="#94a3b8">2900</text>
            <text x="4" y="100" font-size="8.5" fill="#94a3b8">6371</text>
            <text x="112" y="34" font-size="9" font-weight="700" fill="#22d3ee">横波 S</text>
            <text x="218" y="34" font-size="9" font-weight="700" fill="#facc15">纵波 P</text>
          </svg>`;
      }

      function renderLinked2D() {
        if (layout.isCollapsed()) return;
        const tab = layout.getActiveTab();
        const W = 760, H = 114;

        if (tab === 'graph') {
          if (state.mode === 'seismic_layers') {
            const dFrac = Math.min(1, state.waveDepthKm / 6371);
            const xCur = 54 + dFrac * 660;
            layout.setProfileHTML(`
              <svg viewBox="0 0 ${W} ${H}" style="width:100%;height:100%;display:block">
                <rect x="54" y="14" width="300" height="78" fill="#fef9c3" opacity="0.35"/>
                <rect x="354" y="14" width="234" height="78" fill="#ffedd5" opacity="0.45"/>
                <rect x="588" y="14" width="126" height="78" fill="#fef3c7" opacity="0.55"/>
                <line x1="76" y1="14" x2="76" y2="92" stroke="#0284c7" stroke-dasharray="3,2"/>
                <line x1="354" y1="14" x2="354" y2="92" stroke="#dc2626" stroke-dasharray="4,3" stroke-width="1.6"/>
                <path d="M54,70 L76,60 L354,32" fill="none" stroke="#0284c7" stroke-width="2.8"/>
                <circle cx="354" cy="32" r="5" fill="#dc2626"/>
                <path d="M54,54 L76,42 L354,18 L360,52 L588,38 L714,34" fill="none" stroke="#d97706" stroke-width="2.8"/>
                <line x1="${xCur.toFixed(1)}" y1="14" x2="${xCur.toFixed(1)}" y2="92" stroke="#e11d48" stroke-width="2"/>
                <text x="190" y="25" font-size="10" font-weight="800" fill="#b45309">━ 纵波 P（固液气全穿 · 2900km骤降）</text>
                <text x="190" y="76" font-size="10" font-weight="800" fill="#0369a1">━ 横波 S（只穿固体 · 撞2900km液态外核消失！）</text>
                <text x="354" y="106" text-anchor="middle" font-size="9.5" font-weight="800" fill="#dc2626">古登堡界面 2900km</text>
                <text x="54" y="106" font-size="9.5" fill="#64748b">0km(莫霍33km)</text>
                <text x="714" y="106" text-anchor="end" font-size="9.5" fill="#64748b">地心 6371km</text>
              </svg>`);
          } else if (state.mode === 'atmo_heating') {
            const refl = Math.round(12 + state.cloudCover * 0.45);
            const groundAbs = Math.max(15, 72 - refl);
            const backRad = Math.round(35 + state.cloudCover * 0.32 + state.greenhouse * 0.3 + (state.smokeOn ? 18 : 0));
            layout.setProfileHTML(`
              <svg viewBox="0 0 ${W} ${H}" style="width:100%;height:100%;display:block">
                <rect x="44" y="84" width="672" height="18" fill="#2e5731" rx="3"/>
                <rect x="190" y="16" width="380" height="20" fill="#cbd5e1" rx="9" opacity="${(0.35 + state.cloudCover * 0.006).toFixed(2)}"/>
                <line x1="120" y1="10" x2="120" y2="82" stroke="#eab308" stroke-width="5"/>
                <line x1="255" y1="24" x2="310" y2="10" stroke="#64748b" stroke-width="3" stroke-dasharray="4,2"/>
                <line x1="395" y1="82" x2="395" y2="32" stroke="#f97316" stroke-width="5"/>
                <line x1="540" y1="36" x2="540" y2="82" stroke="#dc2626" stroke-width="${(2.5 + backRad * 0.05).toFixed(1)}"/>
                <text x="132" y="56" text-anchor="start" font-size="10" font-weight="800" fill="#a16207">①太阳短波(${groundAbs}%)</text>
                <text x="290" y="52" text-anchor="middle" font-size="9.5" font-weight="700" fill="#475569">云反射(${refl}%)</text>
                <text x="406" y="56" text-anchor="start" font-size="10" font-weight="800" fill="#c2410c">②地面长波烤热大气</text>
                <text x="554" y="56" text-anchor="start" font-size="10" font-weight="800" fill="#b91c1c">③大气逆辐射「棉被」(${backRad})</text>
                <text x="380" y="97" text-anchor="middle" font-size="10" font-weight="800" fill="#ffffff">太阳暖大地 → 大地暖大气（直接热源！）→ 大气还大地（保温防霜冻！）</text>
              </svg>`);
          } else if (state.mode === 'atmo_vertical') {
            const xCur = 54 + (state.probeAltKm / 90) * 660;
            layout.setProfileHTML(`
              <svg viewBox="0 0 ${W} ${H}" style="width:100%;height:100%;display:block">
                <rect x="54" y="14" width="88" height="78" fill="#dbeafe" opacity="0.6"/>
                <rect x="142" y="14" width="280" height="78" fill="#fef3c7" opacity="0.45"/>
                <rect x="422" y="14" width="292" height="78" fill="#ede9fe" opacity="0.45"/>
                <polyline points="54,28 142,84 422,34 610,88 714,24" fill="none" stroke="#e11d48" stroke-width="2.8"/>
                <line x1="${xCur.toFixed(1)}" y1="14" x2="${xCur.toFixed(1)}" y2="92" stroke="#1f5e3b" stroke-width="2"/>
                <text x="98" y="25" text-anchor="middle" font-size="9.5" font-weight="800" fill="#0369a1">对流层(0-12km)</text>
                <text x="282" y="25" text-anchor="middle" font-size="9.5" font-weight="800" fill="#b45309">平流层(12-50km · 臭氧吸紫外升温 · 客机)</text>
                <text x="565" y="25" text-anchor="middle" font-size="9.5" font-weight="800" fill="#6d28d9">高层大气(电离层反射无线电/极光)</text>
                <text x="380" y="106" text-anchor="middle" font-size="9.5" fill="#475569">红线 = 气温随海拔“降 → 升 → 降 → 升”典型折线（当前探测 ${state.probeAltKm} km）</text>
              </svg>`);
          } else {
            layout.setProfileHTML(`
              <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;height:100%;align-items:center;font-size:11px;color:#1e293b">
                <div style="padding:8px;border-radius:8px;background:#fffbeb;border:1px solid #fde68a"><b>☀️ 光球层 · 太阳黑子</b><br/>肉眼可见最亮层，周期约 11 年（黑子多=太阳活动高峰）。</div>
                <div style="padding:8px;border-radius:8px;background:#fef2f2;border:1px solid #fecaca"><b>🔥 色球层 · 耀斑/日珥</b><br/>突然爆发现象，释放高能带电粒子冲击地球电离层致短波中断。</div>
                <div style="padding:8px;border-radius:8px;background:#f0fdf4;border:1px solid #bbf7d0"><b>🌌 日冕层 · 太阳风/极光</b><br/>高速带电粒子沿地磁线轰击两极高层大气发光成极光并致磁暴！</div>
              </div>`);
          }
        } else if (tab === 'guide') {
          layout.setProfileHTML(`
            <div style="padding:8px 11px;border-radius:8px;background:#fefce8;border:1px solid #fde68a;font-size:11.5px;line-height:1.55;color:#574312;height:100%;display:flex;align-items:center">
              ${state.mode === 'seismic_layers' ? GUIDE_TEXTS[state.guideStep || 1] : state.mode === 'atmo_heating' ? '<b>大白话记“棉被”原理：</b>① 白天厚云像镜子反射阳光→气温偏低；② 夜晚厚云/农田熏烟像棉被增强<b>大气逆辐射</b>捂住地面热量→夜晚偏暖防霜冻！所以<b>阴天昼夜温差小，晴天温差大</b>！' : '<b>垂直分层记忆口诀：</b>对流层（天气现象、越往上越冷）→ 平流层（臭氧层吸紫外线越往上越热、大气平流适宜客机）→ 高层大气（电离层反射无线电短波、高纬极光）。'}
            </div>`);
        } else {
          layout.setProfileHTML(`
            <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;height:100%;align-items:stretch;font-size:10.5px;color:#1e293b">
              ${[
                ['☀️ 晴天白昼', '#d97706', '云少削弱弱', '地面吸热最多·气温最高'],
                ['☁️ 阴天白昼', '#64748b', '厚云强反射', '阳光被挡·白天凉爽'],
                ['🌙 晴朗夜晚', '#0284c7', '逆辐射极弱', '散热快·易发霜冻温差大'],
                ['🔥 农田熏烟', '#dc2626', '人工加厚棉被', '增强大气逆辐射保温防冻'],
              ].map(([t, c, s, r]) => `
                <div style="padding:6px 8px;border-radius:8px;background:#f8fafc;border:1px solid #cbd5e1;border-top:3px solid ${c};display:flex;flex-direction:column;justify-content:space-between">
                  <div style="font-weight:800;color:${c}">${t}</div>
                  <div style="font-weight:700">${s}</div>
                  <div style="color:#475569">${r}</div>
                </div>`).join('')}
            </div>`);
        }
      }

      function updateSeismicHUD() {
        if (state.mode !== 'seismic_layers') return;
        const d = Math.round(state.waveDepthKm);
        const zone = d < 33 ? '地壳(薄蛋壳·固态)' : d < 2900 ? '地幔(厚蛋白·含软流层)' : d < 5150 ? '液态外核(S波被挡!)' : '固态内核(高压金属球)';
        layout.setHeading('地球立体剖切 · 地震波探测', '莫霍 33km 双加速 · 古登堡 2900km 横波消失证液态外核');
        layout.setProfileMeta(`探测深度 ${d} km · ${zone}`);
        layout.setLegend([{ dot: '#38bdf8', label: '岩石圈(地壳+上地幔顶)' }, { dot: '#facc15', label: '纵波P(全穿透)' }, { dot: '#22d3ee', label: '横波S(遇液消失)' }, { dot: '#f97316', label: '液态外核' }]);
        layout.setScrubber({ min: 0, max: 6371, step: 50, value: d, label: '地震波深度', valText: `${d} km`, extraText: '🪨 切换岩石圈' });
        layout.setProbeHTML(`
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:3px">
            <span style="font-size:12.5px;font-weight:800;color:#173d28">🌋 ${zone}</span>
            <span style="font-size:11px;font-weight:700;padding:1px 6px;border-radius:99px;background:#fef3c7;color:#b45309">${d} km</span>
          </div>
          <div style="font-size:11px;color:#475569;line-height:1.4">${d * 0.62 < 2900 ? '🟢 横波(S)左右摇晃穿透固态层' : '🔴 撞上2900km液态外核！横波彻底消失！'}</div>
        `);
        const host = inspectorEl.querySelector('#esa-curve-host');
        if (host) host.innerHTML = buildSeismicCurveSVG();
        renderLinked2D();
      }

      function updateHUD() {
        if (state.mode === 'seismic_layers') { updateSeismicHUD(); return; }
        if (state.mode === 'atmo_heating') {
          const dayT = Math.round(32 - state.cloudCover * 0.13);
          const nightT = Math.round(2 + state.cloudCover * 0.10 + state.greenhouse * 0.08 + (state.smokeOn ? 4 : 0));
          const diff = Math.max(4, dayT - nightT);
          layout.setHeading('大气受热过程 · 保温棉被 3D', '太阳暖大地 → 大地暖大气 → 大气逆辐射还大地');
          layout.setCompass('🧭 太阳短波 ↓ · 地面长波 ↑ · 逆辐射 ↓');
          layout.setProfileMeta(`地表 ${state.isNight ? nightT : dayT}℃ · 昼夜温差 ${diff}℃ · 云量 ${state.cloudCover}%`);
          layout.setLegend([{ dot: '#eab308', label: '太阳短波辐射' }, { dot: '#f97316', label: '地面长波辐射' }, { dot: '#dc2626', label: '大气逆辐射(棉被)' }]);
          layout.setScrubber({ min: 0, max: 100, step: 1, value: state.cloudCover, label: '云层厚度', valText: `${state.cloudCover}%`, playText: '🔄 切情景', extraText: state.isNight ? '☀️ 切白昼' : '🔥 切熏烟夜' });
          layout.setProbeHTML(`
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:3px">
              <span style="font-size:12.5px;font-weight:800;color:#173d28">🌡️ 地表温度 ${state.isNight ? nightT : dayT}℃</span>
              <span style="font-size:11px;font-weight:700;padding:1px 6px;border-radius:99px;background:#fef2f2;color:#dc2626">温差 ${diff}℃</span>
            </div>
            <div style="font-size:11px;color:#475569;line-height:1.4">${state.isNight ? (state.smokeOn || state.cloudCover >= 60 ? '厚棉被捂住热量→夜晚暖和防霜冻' : '无云无棉被→热量跑光易霜冻！') : (state.cloudCover >= 60 ? '厚云反射阳光→白天凉爽' : '阳光直晒大地→地面烤热空气')}</div>
          `);
        } else if (state.mode === 'solar_aurora') {
          layout.setHeading('太阳大气三层与极光 3D', '光球黑子 · 色球耀斑 · 日冕太阳风冲击磁层');
          layout.setProfileMeta(`太阳活动强度 ${state.solarIntensity}% · 11年周期`);
          layout.setLegend([{ dot: '#f59e0b', label: '光球/黑子' }, { dot: '#ef4444', label: '色球耀斑' }, { dot: '#22c55e', label: '两极极光' }]);
          layout.setScrubber({ min: 10, max: 100, step: 1, value: state.solarIntensity, label: '太阳活动强度', valText: `${state.solarIntensity}%`, extraText: '' });
          layout.setProbeHTML(`<div style="font-size:12px;font-weight:800;color:#173d28">☀️ 太阳活动强度 ${state.solarIntensity}%</div><div style="font-size:11px;color:#475569">干扰无线电短波通信 · 引发磁暴 · 高纬夜空现极光</div>`);
        } else {
          const km = state.probeAltKm;
          const layer = km <= 12 ? '对流层(天气复杂·-0.6℃/100m)' : km <= 50 ? '平流层(臭氧吸紫外·客机巡航)' : '高层大气(电离层反射短波·极光)';
          layout.setHeading('大气垂直分层 3D 探空', '对流层 → 平流层(臭氧) → 高层大气(电离层)');
          layout.setCompass('🧭 0 km 地表 ↑ 90 km 高层大气');
          layout.setProfileMeta(`探测高度 ${km} km · ${layer}`);
          layout.setLegend([{ dot: '#38bdf8', label: '对流层(0-12km)' }, { dot: '#f59e0b', label: '平流层(12-50km)' }, { dot: '#8b5cf6', label: '高层大气(50km+)' }]);
          layout.setScrubber({ min: 0, max: 90, step: 1, value: km, label: '探空高度', valText: `${km} km`, extraText: '' });
          layout.setProbeHTML(`
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:3px">
              <span style="font-size:12.5px;font-weight:800;color:#173d28">🛫 探空气球测点</span>
              <span style="font-size:11px;font-weight:700;padding:1px 6px;border-radius:99px;background:#eaf3ec;color:#1f5e3b">${km} km</span>
            </div>
            <div style="font-size:11px;color:#475569;line-height:1.4">${layer}</div>
          `);
        }
        renderLinked2D();
      }

      function applyWeatherPreset(key) {
        state.weatherPreset = key;
        if (key === 'sunny_day') { state.isNight = false; state.cloudCover = 12; state.greenhouse = 40; state.smokeOn = false; }
        else if (key === 'cloudy_day') { state.isNight = false; state.cloudCover = 88; state.greenhouse = 65; state.smokeOn = false; }
        else if (key === 'clear_night') { state.isNight = true; state.cloudCover = 0; state.greenhouse = 20; state.smokeOn = false; }
        else if (key === 'smoke_night') { state.isNight = true; state.cloudCover = 55; state.greenhouse = 85; state.smokeOn = true; }
        rebuild();
      }

      function rebuild() {
        if (state.mode === 'seismic_layers') buildSeismicLayersScene();
        else if (state.mode === 'atmo_heating') buildAtmoHeatingScene();
        else if (state.mode === 'solar_aurora') buildSolarAuroraScene();
        else buildAtmoVerticalScene();
        updateHUD();
        renderInspector();
      }

      const GUIDE_TEXTS = [
        '🎓 点上方任意步骤，3D 镜头会自动对准对应层位并用大白话带你彻底看懂！',
        '🥚 <strong>第1步·把地球想成半熟鸡蛋：</strong>最外薄蛋壳=<strong>地壳</strong>；中间厚蛋白=<strong>地幔</strong>（上部软流层藏着岩浆）；最里蛋黄=<strong>地核</strong>（外液态滚烫流浆、内固态金属球）。',
        '⚡ <strong>第2步·33km 莫霍界面：</strong>看黄球(P波)与青钻(S波)穿过 33km 蓝色界线时<strong>同时明显加速</strong>，说明下面地幔岩石更致密！',
        '🚫 <strong>第3步·2900km 古登堡界面（必考！）：</strong>青钻横波(S波)只能穿固体，一撞到 2900km 发光液态外核就<strong>瞬间消失</strong>，这就是科学家知道外核是液体的铁证！',
        '🪨 <strong>第4步·高频易错陷阱：</strong>看蓝色发光外缘——<strong>岩石圈 = 地壳 + 上地幔顶部（软流层以上）</strong>！千万别把岩石圈当成只有地壳！',
      ];

      function renderInspector() {
        inspectorEl.innerHTML = `
          <div class="panel-card">
            <div class="panel-title"><span>📘 人教版必修一 · 第1–2章《宇宙与大气》</span></div>
            <div class="chip-grid" id="esa-modes">
              <button class="btn-chip ${state.mode === 'seismic_layers' ? 'active' : ''}" data-m="seismic_layers">🌋 地球立体剖切&地震波</button>
              <button class="btn-chip ${state.mode === 'atmo_heating' ? 'active' : ''}" data-m="atmo_heating">🔥 大气受热「棉被」3D</button>
              <button class="btn-chip ${state.mode === 'solar_aurora' ? 'active' : ''}" data-m="solar_aurora">☀️ 太阳活动与极光</button>
              <button class="btn-chip ${state.mode === 'atmo_vertical' ? 'active' : ''}" data-m="atmo_vertical">🛫 大气垂直分层</button>
            </div>
          </div>

          ${state.mode === 'seismic_layers' ? `
            <div class="panel-card">
              <div class="panel-title"><span>🎓 小白 4 步秒懂导览（点哪步讲哪步）</span></div>
              <div class="chip-grid" id="esa-guide-btns">
                <button class="btn-chip ${state.guideStep === 1 ? 'active' : ''}" data-g="1">① 鸡蛋三层</button>
                <button class="btn-chip ${state.guideStep === 2 ? 'active' : ''}" data-g="2">② 莫霍双加速</button>
                <button class="btn-chip ${state.guideStep === 3 ? 'active' : ''}" data-g="3">③ S波消失证液态</button>
                <button class="btn-chip ${state.guideStep === 4 ? 'active' : ''}" data-g="4">④ 岩石圈≠地壳</button>
              </div>
              <div style="font-size:11.5px;line-height:1.55;color:var(--text-secondary);margin-top:8px;padding:8px;border-radius:8px;background:var(--bg-surface-2);border:1px solid var(--border)">
                ${GUIDE_TEXTS[state.guideStep]}
              </div>
            </div>
            <div class="panel-card">
              <div class="panel-title"><span>📈 课本原图同步对照：P/S 地震波速曲线</span></div>
              <div id="esa-curve-host">${buildSeismicCurveSVG()}</div>
              <div style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap">
                <button class="btn btn-primary btn-sm" id="esa-pulse">💥 重放震波</button>
                <label style="font-size:11.5px;display:flex;align-items:center;gap:4px;cursor:pointer">
                  <input type="checkbox" id="esa-litho" ${state.highlightLitho ? 'checked' : ''}/> 蓝光高亮「岩石圈」
                </label>
              </div>
            </div>
          ` : ''}

          ${state.mode === 'atmo_heating' ? `
            <div class="panel-card">
              <div class="panel-title"><span>🎓 4 大生活情景一键对比（秒懂保温原理！）</span></div>
              <div class="chip-grid" id="esa-wpresets">
                <button class="btn-chip ${state.weatherPreset === 'sunny_day' ? 'active' : ''}" data-wp="sunny_day">☀️ 晴天白昼(直晒)</button>
                <button class="btn-chip ${state.weatherPreset === 'cloudy_day' ? 'active' : ''}" data-wp="cloudy_day">☁️ 阴天白昼(云反射)</button>
                <button class="btn-chip ${state.weatherPreset === 'clear_night' ? 'active' : ''}" data-wp="clear_night">🌙 晴朗夜晚(易霜冻!)</button>
                <button class="btn-chip ${state.weatherPreset === 'smoke_night' ? 'active' : ''}" data-wp="smoke_night">🔥 农田熏烟(厚棉被)</button>
              </div>
              <div class="control-row" style="margin-top:8px">
                <div class="control-label"><span>☁️ 云层厚度（白天像镜子 / 晚上像棉被）</span><span class="control-val" id="esa-cl-v">${state.cloudCover}%</span></div>
                <input type="range" id="esa-cl" min="0" max="100" value="${state.cloudCover}"/>
              </div>
              <div class="control-row">
                <div class="control-label"><span>🌫️ 温室气体/烟雾厚度（越厚逆辐射越粗！）</span><span class="control-val" id="esa-gh-v">${state.greenhouse}%</span></div>
                <input type="range" id="esa-gh" min="15" max="100" value="${state.greenhouse}"/>
              </div>
              <div style="font-size:11.5px;line-height:1.55;color:var(--text-secondary);margin-top:6px;padding:8px;border-radius:8px;background:var(--bg-surface-2)">
                <strong>三句话背熟必拿满分：</strong><br/>
                1. <strong>太阳暖大地</strong>：金色短波穿过空气先晒烫农田。<br/>
                2. <strong>大地暖大气</strong>：烫地面发橙色长波把空气烤热（所以海拔越高越冷！）。<br/>
                3. <strong>大气还大地</strong>：云和烟像大棉被，把红色逆辐射捂回地面防霜冻！
              </div>
            </div>
          ` : ''}

          ${state.mode === 'solar_aurora' ? `
            <div class="panel-card">
              <div class="panel-title"><span>☀️ 太阳活动 11 年周期强度调节</span></div>
              <div class="control-row">
                <div class="control-label"><span>黑子/耀斑/太阳风强度</span><span class="control-val" id="esa-si-v">${state.solarIntensity}%</span></div>
                <input type="range" id="esa-si" min="10" max="100" value="${state.solarIntensity}"/>
              </div>
            </div>
          ` : ''}

          ${state.mode === 'atmo_vertical' ? `
            <div class="panel-card">
              <div class="panel-title"><span>🛫 垂直高度探针（0–90 km）</span></div>
              <div class="control-row">
                <div class="control-label"><span>探测海拔高度</span><span class="control-val" id="esa-alt-v">${state.probeAltKm} km</span></div>
                <input type="range" id="esa-alt" min="0" max="90" value="${state.probeAltKm}"/>
              </div>
            </div>
          ` : ''}`;

        inspectorEl.querySelectorAll('#esa-modes [data-m]').forEach((b) => {
          b.onclick = () => { state.mode = b.dataset.m; rebuild(); };
        });
        if (state.mode === 'seismic_layers') {
          inspectorEl.querySelectorAll('#esa-guide-btns [data-g]').forEach((b) => {
            b.onclick = () => {
              state.guideStep = Number(b.dataset.g);
              if (state.guideStep === 2) state.waveDepthKm = 180;
              if (state.guideStep === 3) state.waveDepthKm = 4500;
              if (state.guideStep === 4) { state.highlightLitho = true; buildSeismicLayersScene(); }
              renderInspector();
            };
          });
          inspectorEl.querySelector('#esa-pulse').onclick = () => { state.waveDepthKm = 0; state.wavePlaying = true; };
          inspectorEl.querySelector('#esa-litho').onchange = (e) => { state.highlightLitho = e.target.checked; buildSeismicLayersScene(); };
        }
        if (state.mode === 'atmo_heating') {
          inspectorEl.querySelectorAll('#esa-wpresets [data-wp]').forEach((b) => {
            b.onclick = () => applyWeatherPreset(b.dataset.wp);
          });
          inspectorEl.querySelector('#esa-cl').oninput = (e) => { state.cloudCover = Number(e.target.value); state.weatherPreset = ''; inspectorEl.querySelector('#esa-cl-v').textContent = `${e.target.value}%`; buildAtmoHeatingScene(); updateHUD(); };
          inspectorEl.querySelector('#esa-gh').oninput = (e) => { state.greenhouse = Number(e.target.value); state.weatherPreset = ''; inspectorEl.querySelector('#esa-gh-v').textContent = `${e.target.value}%`; buildAtmoHeatingScene(); updateHUD(); };
        }
        if (state.mode === 'solar_aurora') {
          inspectorEl.querySelector('#esa-si').oninput = (e) => { state.solarIntensity = Number(e.target.value); inspectorEl.querySelector('#esa-si-v').textContent = `${e.target.value}%`; updateHUD(); };
        }
        if (state.mode === 'atmo_vertical') {
          inspectorEl.querySelector('#esa-alt').oninput = (e) => {
            state.probeAltKm = Number(e.target.value);
            inspectorEl.querySelector('#esa-alt-v').textContent = `${e.target.value} km`;
            if (dyn.probeBar) dyn.probeBar.position.y = (state.probeAltKm / 90) * 6.0;
            updateHUD();
          };
        }
      }

      window.GeoLab.bindLiveCustomizer({
        moduleId: 'earth-sphere-atmo-3d',
        moduleName: '必修一第1–2章 · 圈层与大气受热 3D',
        placeholder: '如：看大气受热 / 农田熏烟防霜冻 / 晴朗夜晚霜冻 / 古登堡S波消失',
        quickChips: [
          { label: '🔥 大气受热3D', cmd: '大气受热' },
          { label: '🌫️ 农田熏烟保温', cmd: '农田熏烟' },
          { label: '🌙 晴夜霜冻对比', cmd: '晴夜霜冻' },
          { label: '🌋 地球剖切地震波', cmd: '地震波' },
        ],
        onReset: () => { state.mode = 'seismic_layers'; state.guideStep = 0; rebuild(); },
        onCommand: (text) => {
          if (/熏烟|霜冻|保温|受热|逆辐射/.test(text)) {
            state.mode = 'atmo_heating';
            if (/熏烟/.test(text)) applyWeatherPreset('smoke_night');
            else if (/晴夜|霜冻/.test(text)) applyWeatherPreset('clear_night');
            else if (/阴天/.test(text)) applyWeatherPreset('cloudy_day');
            else rebuild();
            return { handled: true, msg: '🔥 已切至立体大气受热「保温棉被」3D 动态演示！' };
          }
          if (/太阳|黑子|极光/.test(text)) { state.mode = 'solar_aurora'; rebuild(); return { handled: true, msg: '☀️ 已切至太阳活动与极光 3D！' }; }
          if (/分层|平流层|臭氧/.test(text)) { state.mode = 'atmo_vertical'; rebuild(); return { handled: true, msg: '🛫 已切至大气垂直分层 3D！' }; }
          if (/地震|圈层|古登堡|岩石圈/.test(text)) { state.mode = 'seismic_layers'; state.waveDepthKm = 0; rebuild(); return { handled: true, msg: '🌋 已切至立体剖切地球与 P/S 地震波演示！' }; }
          return { handled: false };
        },
      });

      rebuild();
      return () => stage.dispose();
    },
  });
})();
