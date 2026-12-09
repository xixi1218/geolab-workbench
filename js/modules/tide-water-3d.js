/* PEP Compulsory 1 Chapter 3: Ultra-Detailed 3D Tides (Sun-Earth-Moon Bulge Ellipsoid + Qiantang Bore) x Water Cycle x Ocean Properties */
(function () {
  // Build crisp procedural Earth canvas texture for the 3D Tidal globe
  function makeTideEarthTexture() {
    const c = document.createElement('canvas');
    c.width = 1024; c.height = 512;
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0, '#1e3a5f');
    g.addColorStop(0.5, '#0369a1');
    g.addColorStop(1, '#1e3a5f');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1024, 512);

    // Subtle lat/lon graticule
    ctx.strokeStyle = 'rgba(186,230,253,0.22)';
    ctx.lineWidth = 1;
    for (let x = 0; x <= 1024; x += 64) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 512); ctx.stroke(); }
    for (let y = 0; y <= 512; y += 64) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1024, y); ctx.stroke(); }
    // Equator
    ctx.strokeStyle = 'rgba(250,204,21,0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, 256); ctx.lineTo(1024, 256); ctx.stroke();

    // Stylized continents (recognizable Eurasia, Africa, Americas, Australia, Antarctica)
    ctx.fillStyle = '#22c55e';
    ctx.strokeStyle = '#86efac';
    ctx.lineWidth = 1.5;
    const blobs = [
      // Eurasia
      [[540, 80], [640, 65], [780, 75], [875, 115], [845, 195], [760, 225], [705, 250], [630, 200], [565, 190], [515, 140]],
      // Africa
      [[495, 195], [580, 198], [625, 255], [600, 350], [545, 375], [510, 315], [472, 255]],
      // N America
      [[125, 78], [240, 70], [315, 115], [275, 195], [210, 220], [165, 175]],
      // S America
      [[255, 245], [318, 265], [338, 325], [295, 415], [268, 405], [248, 325]],
      // Australia
      [[790, 305], [872, 302], [888, 362], [818, 374], [782, 345]],
      // Greenland
      [[345, 35], [425, 32], [412, 85], [358, 90]],
    ];
    blobs.forEach((pts) => {
      ctx.beginPath();
      pts.forEach(([x, y], i) => { if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); });
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });
    // Polar ice caps
    ctx.fillStyle = 'rgba(241,245,249,0.88)';
    ctx.fillRect(0, 0, 1024, 24);
    ctx.fillRect(0, 482, 1024, 30);

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function makeMoonTexture() {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 65; i++) {
      const x = (Math.sin(i * 12.9898) * 0.5 + 0.5) * 512;
      const y = (Math.sin(i * 78.233) * 0.5 + 0.5) * 256;
      const r = 4 + (i % 7) * 3.5;
      ctx.fillStyle = i % 3 === 0 ? 'rgba(100,116,139,0.42)' : 'rgba(148,163,184,0.35)';
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(248,250,252,0.38)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function makeArrow3D(color, len = 1.6, headLen = 0.36, headRad = 0.14) {
    const g = new THREE.Group();
    const shaftLen = Math.max(0.2, len - headLen);
    const mat = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.38, roughness: 0.3 });
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, shaftLen, 12), mat);
    shaft.rotation.z = -Math.PI / 2;
    shaft.position.x = shaftLen / 2;
    const head = new THREE.Mesh(new THREE.ConeGeometry(headRad, headLen, 16), mat);
    head.rotation.z = -Math.PI / 2;
    head.position.x = shaftLen + headLen / 2;
    g.add(shaft, head);
    return g;
  }

  window.GeoLab.registerModule({
    id: 'tide-water-3d',
    title: '必修一第3章 · 潮汐运动（大小潮/钱塘江大潮）× 水循环 × 海水性质 3D',
    shortTitle: '潮汐与水循环 3D',
    subtitle: '日地月双峰引潮椭球 · 农历大小潮 · 钱塘江喇叭口涌潮 · 立体水循环与盐度马鞍曲线',
    category: '3d',
    icon: '🌊',
    badge: '必修一',
    badgeClass: 'd3',
    pill: '人教版必修一第3章 · 细致 3D 潮汐运动与水循环机理',
    mount({ stageEl, hudEl, inspectorEl }) {
      hudEl.innerHTML = '';

      const state = {
        sceneMode: 'tides_orbit', // 'tides_orbit' | 'qiantang_bore' | 'water_cycle' | 'ocean_props'
        lunarDay: 15,
        earthHour: 12.0,
        autoRotate: true,
        autoOrbitMoon: false,
        showForces: true,
        showSunRing: true,
        showLabels: true,
        boreTidePower: 92,
        boreMonsoon: 80,
        urbanHardening: 25,
        vegCover: 75,
        probeLat: 30,
        savedGroupA: null,
      };

      const layout = window.GeoLab.createScientific3DLayout(stageEl, {
        heading: '潮汐运动与地球上的水 3D',
        subtitle: '日地月引潮椭球 × 钱塘江喇叭口涌潮 × 海绵城市水循环 × 盐度马鞍曲线',
        stageBg: '#0b1424',
        compass: '🧭 日地月几何 · 1日2次潮汐',
        profileTitle: '📊 24小时潮位 / 径流 / 温盐密 2D 图谱联动',
        playLabel: '⏸ 暂停自转',
        scrubLabel: '观测港时刻',
        min: 0, max: 24, step: 0.2, value: state.earthHour, valText: '12:00',
        extraText: '🌕 切大小潮',
        cameras: [
          { id: 'wide', label: '斜视全景' },
          { id: 'top', label: '课本俯视' },
          { id: 'close', label: '椭球特写' },
        ],
        tabs: [
          { id: 'curve', label: '实时图谱' },
          { id: 'mech', label: '原理解析' },
          { id: 'compare', label: '大小潮/对比' },
        ],
        toggles: [
          { id: 'forces', label: '引潮箭头', active: true },
          { id: 'sunring', label: '太阳虚线', active: true },
        ],
        onCamera: (c) => applyCam(c),
        onToggle: (id, act) => {
          if (id === 'forces') { state.showForces = act; updateTidesOrbitGeometry(); renderInspector(); }
          if (id === 'sunring') { state.showSunRing = act; updateTidesOrbitGeometry(); renderInspector(); }
        },
        onTabChange: () => renderLinked2D(),
        onScrub: (v) => {
          if (state.sceneMode === 'tides_orbit') {
            state.earthHour = v;
            state.autoRotate = false;
            layout.setScrubber({ playText: '▶ 自转演示' });
            updateTidesOrbitGeometry(); updateHUDAndGauge();
          } else if (state.sceneMode === 'qiantang_bore') {
            state.boreTidePower = v;
            const el = inspectorEl.querySelector('#tw-bp'); const vl = inspectorEl.querySelector('#tw-bp-v');
            if (el) el.value = v; if (vl) vl.textContent = `${v}%`;
            updateHUDAndGauge();
          } else if (state.sceneMode === 'water_cycle') {
            state.urbanHardening = v;
            const el = inspectorEl.querySelector('#tw-uh'); const vl = inspectorEl.querySelector('#tw-uh-v');
            if (el) el.value = v; if (vl) vl.textContent = `${v}%`;
            buildWaterCycleScene(); updateHUDAndGauge();
          } else {
            state.probeLat = v;
            const el = inspectorEl.querySelector('#tw-lat'); const vl = inspectorEl.querySelector('#tw-lat-v');
            if (el) el.value = v; if (vl) vl.textContent = v >= 0 ? `${v}°N` : `${-v}°S`;
            if (dynRefs.probePlane) dynRefs.probePlane.position.x = (state.probeLat / 60) * 5.5;
            updateHUDAndGauge();
          }
        },
        onPlayToggle: () => {
          if (state.sceneMode === 'tides_orbit') {
            state.autoRotate = !state.autoRotate;
            layout.setScrubber({ playText: state.autoRotate ? '⏸ 暂停自转' : '▶ 自转演示' });
            const cb = inspectorEl.querySelector('#tw-arot');
            if (cb) cb.checked = state.autoRotate;
          } else {
            state.autoOrbitMoon = !state.autoOrbitMoon;
            layout.setScrubber({ playText: state.autoOrbitMoon ? '⏸ 暂停' : '▶ 演示' });
          }
        },
        onExtraClick: () => {
          if (state.sceneMode === 'tides_orbit') {
            state.lunarDay = state.lunarDay === 15 ? 8 : 15;
            updateTidesOrbitGeometry(); updateHUDAndGauge(); renderInspector();
          } else if (state.sceneMode === 'water_cycle') {
            state.urbanHardening = state.urbanHardening > 50 ? 15 : 88;
            buildWaterCycleScene(); updateHUDAndGauge(); renderInspector();
          }
        },
      });

      const stage = window.GeoLab.createThreeStage(layout.hostEl, {
        bgHex: 0x091326,
        studioDome: false,
        defaultLights: false,
        cameraPos: [0.6, 7.2, 9.6],
        target: [0.4, 0, 0],
        fov: 40,
      });
      const { scene, camera, controls } = stage;
      const make3DLabel = (txt, opts = {}) => window.GeoLab.make3DLabel(txt, Object.assign({
        theme: 'paper',
        dotColor: opts.border || '#0284c7',
        border: opts.border || '#0284c7',
        fontSize: 20,
        scale: 0.0054,
      }, opts, { fontSize: 20, scale: 0.0054 }));

      function applyCam(mode) {
        layout.setActiveCam(mode);
        if (state.sceneMode === 'tides_orbit') {
          if (mode === 'wide') { camera.position.set(1.0, 12.8, 19.2); controls.target.set(0.9, 0, 0); }
          else if (mode === 'top') { camera.position.set(1.0, 17.8, 0.25); controls.target.set(1.0, 0, 0); }
          else { camera.position.set(0.3, 4.6, 6.2); controls.target.set(0, 0, 0); }
        } else {
          if (mode === 'wide') { camera.position.set(1.2, 5.4, 10.6); controls.target.set(0, 0.8, 0); }
          else if (mode === 'top') { camera.position.set(0, 12.6, 1.8); controls.target.set(0, 0.3, 0); }
          else { camera.position.set(0.2, 2.8, 7.4); controls.target.set(0, 0.7, 0); }
        }
        controls.update();
      }

      const worldGroup = new THREE.Group();
      scene.add(worldGroup);

      // Ambient + Studio lights reused across scenes
      const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x0f172a, 0.55);
      scene.add(hemiLight);
      const sunDirLight = new THREE.DirectionalLight(0xfffbeb, 1.85);
      sunDirLight.position.set(16, 4, 3);
      scene.add(sunDirLight);
      const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.42);
      rimLight.position.set(-10, 8, -10);
      scene.add(rimLight);

      let dynRefs = {};

      function clearWorld() {
        while (worldGroup.children.length) {
          const obj = worldGroup.children[0];
          worldGroup.remove(obj);
        }
        dynRefs = {};
      }

      // Helper: lunar phase info from lunarDay (1..30)
      function getLunarMeta(day) {
        // day 1 -> angle 0 (New Moon, between Earth & Sun at +X)
        // day 8 -> 90° (First Quarter), day 15 -> 180° (Full Moon), day 22.5 -> 270° (Last Quarter)
        const angle = ((day - 1) / 29.53) * Math.PI * 2;
        const alignFactor = Math.abs(Math.cos(angle)); // 1.0 at Spring Tide (0/180), 0.0 at Neap Tide (90/270)
        const isSpring = alignFactor >= 0.72;
        const isNeap = alignFactor <= 0.32;
        let phaseName = '娥眉月/凸月（过渡潮）';
        let icon = '🌔';
        if (day <= 2 || day >= 29) { phaseName = '新月（朔 · 大潮）'; icon = '🌑'; }
        else if (day >= 6.5 && day <= 9.5) { phaseName = '上弦月（小潮）'; icon = '🌓'; }
        else if (day >= 13.5 && day <= 16.5) { phaseName = '满月（望 · 大潮）'; icon = '🌕'; }
        else if (day >= 21 && day <= 24) { phaseName = '下弦月（小潮）'; icon = '🌗'; }
        const maxRange = 2.2 + alignFactor * 3.8; // meters tidal range (2.2m neap -> 6.0m spring)
        return { angle, alignFactor, isSpring, isNeap, phaseName, icon, maxRange };
      }

      // Compute exact normalized tidal elevation at longitude theta (world angle around Y)
      function evalTideDelta(theta, moonAngle) {
        const aMoon = 0.56;
        const aSun = 0.26;
        return aMoon * Math.cos(2 * (theta - moonAngle)) + aSun * Math.cos(2 * theta);
      }

      // =========================================================================
      // SCENE 1: 3D SUN-EARTH-MOON TIDAL BULGE ELLIPSOID (FLAGSHIP!)
      // =========================================================================
      function buildTidesOrbitScene() {
        clearWorld();
        scene.background = new THREE.Color(0x040916);
        sunDirLight.position.set(16, 2.5, 1.5);
        sunDirLight.intensity = 1.9;
        hemiLight.intensity = 0.42;
        camera.position.set(1.0, 12.8, 19.2);
        controls.target.set(0.9, 0, 0);
        controls.update();

        // 1. Starfield
        const starGeo = new THREE.BufferGeometry();
        const starPos = new Float32Array(700 * 3);
        for (let i = 0; i < 700; i++) {
          const r = 28 + Math.random() * 24;
          const th = Math.random() * Math.PI * 2;
          const ph = Math.acos(2 * Math.random() - 1);
          starPos[i * 3] = r * Math.sin(ph) * Math.cos(th);
          starPos[i * 3 + 1] = r * Math.cos(ph);
          starPos[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th);
        }
        starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
        worldGroup.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xe2e8f0, size: 0.12, transparent: true, opacity: 0.78 })));

        // 2. Subtle Ecliptic Orbital Plane Disc & Moon Orbit Ring (compact radius 3.65 so Sun+Earth+Moon fit cleanly together!)
        const orbitR = 3.65;
        const orbitPts = [];
        for (let i = 0; i <= 128; i++) {
          const a = (i / 128) * Math.PI * 2;
          orbitPts.push(new THREE.Vector3(Math.cos(a) * orbitR, 0, -Math.sin(a) * orbitR));
        }
        const orbitLine = new THREE.Line(
          new THREE.BufferGeometry().setFromPoints(orbitPts),
          new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.52 })
        );
        worldGroup.add(orbitLine);

        // 4 Lunar Quarter Reference Markers on orbit (exact textbook schematic positions!)
        const qMarks = [
          [orbitR, 0, '初一·新月(大潮)', '#fbbf24'],
          [0, -orbitR, '初七八·上弦(小潮)', '#94a3b8'],
          [-orbitR, 0, '十五·满月(大潮)', '#fbbf24'],
          [0, orbitR, '廿二三·下弦(小潮)', '#94a3b8'],
        ];
        qMarks.forEach(([mx, mz, txt, col]) => {
          const dot = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 10), new THREE.MeshBasicMaterial({ color: col }));
          dot.position.set(mx, 0, mz);
          worldGroup.add(dot);
          const lb = make3DLabel(txt, { fontSize: 18, scale: 0.0052, bg: 'rgba(15,23,42,0.78)', border: col, color: col });
          lb.position.set(mx * 1.18, -0.45, mz * 1.18);
          worldGroup.add(lb);
        });

        // 3. 3D Glowing Sun on the Right (+X = 6.1) + Parallel Sunlight Rays (clearly visible right in frame!)
        const sunGroup = new THREE.Group();
        sunGroup.position.set(6.1, 0, 0);
        const sunCore = new THREE.Mesh(
          new THREE.SphereGeometry(0.95, 32, 24),
          new THREE.MeshBasicMaterial({ color: 0xfde047 })
        );
        const sunGlow = new THREE.Sprite(new THREE.SpriteMaterial({
          map: window.GeoLab.tex.glowSprite('#fef08a', 'rgba(245,158,11,0)'),
          transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
        }));
        sunGlow.scale.set(4.1, 4.1, 1);
        sunGroup.add(sunCore, sunGlow);
        const sunLbl = make3DLabel('☀️ 太阳 (引潮31%)', { fontSize: 21, scale: 0.0056, bg: 'rgba(120,53,15,0.9)', border: '#facc15', color: '#fef08a' });
        sunLbl.position.set(0, 1.48, 0);
        sunGroup.add(sunLbl);
        worldGroup.add(sunGroup);

        // Parallel solar rays from +X toward Earth
        [-1.15, 0, 1.15].forEach((rz) => {
          const rayPts = [new THREE.Vector3(5.05, 0, rz), new THREE.Vector3(2.45, 0, rz)];
          const ray = new THREE.Line(
            new THREE.BufferGeometry().setFromPoints(rayPts),
            new THREE.LineBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.42 })
          );
          worldGroup.add(ray);
        });

        // 4. 3D Rotating Earth + Equatorial Coastal Port Pin
        const earthR = 1.35;
        const earthSpinGroup = new THREE.Group();
        const earthMesh = new THREE.Mesh(
          new THREE.SphereGeometry(earthR, 48, 36),
          new THREE.MeshStandardMaterial({ map: makeTideEarthTexture(), roughness: 0.65, metalness: 0.05 })
        );
        earthSpinGroup.add(earthMesh);

        // Earth Axis
        const axisMesh = new THREE.Mesh(
          new THREE.CylinderGeometry(0.025, 0.025, 3.8, 8),
          new THREE.MeshBasicMaterial({ color: 0x94a3b8 })
        );
        earthSpinGroup.add(axisMesh);
        const nLbl = make3DLabel('N 北极', { fontSize: 18, scale: 0.0044, border: '#94a3b8' });
        nLbl.position.set(0, 2.08, 0);
        earthSpinGroup.add(nLbl);

        // Coastal Observer Port Beacon (rotates with Earth!)
        const portGroup = new THREE.Group();
        const portPin = new THREE.Mesh(
          new THREE.ConeGeometry(0.11, 0.36, 12),
          new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xdc2626, emissiveIntensity: 0.65 })
        );
        portPin.rotation.z = -Math.PI / 2;
        portPin.position.set(earthR + 0.14, 0, 0);
        const portRing = new THREE.Mesh(
          new THREE.RingGeometry(0.11, 0.19, 20),
          new THREE.MeshBasicMaterial({ color: 0xfef08a, side: THREE.DoubleSide })
        );
        portRing.rotation.y = Math.PI / 2;
        portRing.position.set(earthR + 0.03, 0, 0);
        const portLbl = make3DLabel('📍 观测港', { fontSize: 19, scale: 0.0048, bg: 'rgba(153,27,27,0.92)', border: '#fca5a5', color: '#ffffff' });
        portLbl.position.set(earthR + 0.55, 0.42, 0);
        portGroup.add(portPin, portRing, portLbl);
        earthSpinGroup.add(portGroup);
        worldGroup.add(earthSpinGroup);
        stage.setPinParent(earthSpinGroup);

        // 5. Solar Tidal Component Ring (Golden dashed ellipse along Sun-Earth axis)
        const sunTideGeo = new THREE.BufferGeometry();
        const sunTidePts = [];
        for (let i = 0; i <= 96; i++) {
          const th = (i / 96) * Math.PI * 2;
          const r = earthR + 0.32 + 0.24 * Math.cos(2 * th);
          sunTidePts.push(new THREE.Vector3(Math.cos(th) * r, 0.03, -Math.sin(th) * r));
        }
        sunTideGeo.setFromPoints(sunTidePts);
        const sunTideRing = new THREE.Line(
          sunTideGeo,
          new THREE.LineBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.68 })
        );
        worldGroup.add(sunTideRing);

        // 6. COMBINED 3D TRANSLUCENT OCEAN TIDAL BULGE SHELL (Real-time deformed sphere!)
        const tidalGeo = new THREE.SphereGeometry(1, 64, 36);
        const basePos = new Float32Array(tidalGeo.attributes.position.array);
        const tidalMat = new THREE.MeshPhysicalMaterial({
          color: 0x0ea5e9,
          emissive: 0x0284c7,
          emissiveIntensity: 0.22,
          transparent: true,
          opacity: 0.46,
          roughness: 0.15,
          metalness: 0.05,
          side: THREE.DoubleSide,
          depthWrite: false,
        });
        const tidalShell = new THREE.Mesh(tidalGeo, tidalMat);
        worldGroup.add(tidalShell);

        // Equatorial crisp glowing tide-contour ribbon right on the bulge!
        const eqTidePos = new Float32Array(129 * 3);
        const eqTideGeo = new THREE.BufferGeometry();
        eqTideGeo.setAttribute('position', new THREE.BufferAttribute(eqTidePos, 3));
        const eqTideLine = new THREE.Line(
          eqTideGeo,
          new THREE.LineBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.95 })
        );
        worldGroup.add(eqTideLine);

        // 7. 3D Orbiting Moon (lit accurately by +X Sun so real phases appear!)
        const moonGroup = new THREE.Group();
        const moonMesh = new THREE.Mesh(
          new THREE.SphereGeometry(0.46, 32, 24),
          new THREE.MeshStandardMaterial({ map: makeMoonTexture(), roughness: 0.88, metalness: 0.02 })
        );
        moonGroup.add(moonMesh);
        const moonLbl = make3DLabel('🌕 月球', { fontSize: 21, scale: 0.0054, bg: 'rgba(15,23,42,0.9)', border: '#38bdf8' });
        moonLbl.position.set(0, 0.85, 0);
        moonGroup.add(moonLbl);
        worldGroup.add(moonGroup);

        // 8. Dynamic Alignment Geometry Line (Straight line for Spring Tide vs 90° Right-Angle for Neap Tide)
        const alignGeo = new THREE.BufferGeometry();
        alignGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3));
        const alignLine = new THREE.Line(
          alignGeo,
          new THREE.LineBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.85 })
        );
        worldGroup.add(alignLine);

        // 9. Force Vector Arrows (Lunar Pull, Solar Pull, Centrifugal Far-Side Bulge!)
        const forceGroup = new THREE.Group();
        const lunarArrow = makeArrow3D(0x38bdf8, 1.55);
        const solarArrow = makeArrow3D(0xfacc15, 1.15);
        solarArrow.position.set(earthR + 0.55, 0.25, 0);
        const centriArrow = makeArrow3D(0xf472b6, 1.35);
        forceGroup.add(lunarArrow, solarArrow, centriArrow);
        worldGroup.add(forceGroup);

        // 10. Dynamic Bulge Callouts (Near High Tide, Far High Tide, Low Tide)
        const nearHighLbl = make3DLabel('🌊 向月高潮 (引力>离心力)', { fontSize: 19, scale: 0.0048, bg: 'rgba(3,105,161,0.9)', border: '#7dd3fc' });
        const farHighLbl = make3DLabel('🌊 背月高潮 (离心力>引力)', { fontSize: 19, scale: 0.0048, bg: 'rgba(131,24,67,0.88)', border: '#f472b6' });
        const lowTideLbl = make3DLabel('📉 低潮谷', { fontSize: 18, scale: 0.0044, bg: 'rgba(30,41,59,0.85)', border: '#94a3b8' });
        worldGroup.add(nearHighLbl, farHighLbl, lowTideLbl);

        dynRefs = {
          earthR, orbitR, earthSpinGroup, tidalGeo, basePos, tidalShell, eqTideGeo,
          sunTideRing, moonGroup, moonMesh, alignGeo, alignLine, forceGroup,
          lunarArrow, solarArrow, centriArrow, nearHighLbl, farHighLbl, lowTideLbl,
        };
        updateTidesOrbitGeometry();
      }

      function updateTidesOrbitGeometry() {
        if (state.sceneMode !== 'tides_orbit' || !dynRefs.tidalGeo) return;
        const { angle: moonAng, alignFactor, isSpring, isNeap } = getLunarMeta(state.lunarDay);
        const {
          earthR, orbitR, earthSpinGroup, tidalGeo, basePos, eqTideGeo, sunTideRing,
          moonGroup, alignGeo, alignLine, forceGroup, lunarArrow, centriArrow,
          nearHighLbl, farHighLbl, lowTideLbl,
        } = dynRefs;

        // Position Moon on orbit (angle=0 at +X toward Sun; counter-clockwise when viewed from North Pole!)
        const mx = Math.cos(moonAng) * orbitR;
        const mz = -Math.sin(moonAng) * orbitR;
        moonGroup.position.set(mx, 0, mz);

        // Rotate Earth based on local hour (12:00 = port facing +X Sun!)
        const portWorldAngle = ((state.earthHour - 12) / 24) * Math.PI * 2;
        earthSpinGroup.rotation.y = portWorldAngle;

        // Deform 3D Ocean Tidal Ellipsoid smoothly by true Lunar + Solar 2nd-harmonic potential!
        const posAttr = tidalGeo.attributes.position;
        const baseWaterR = earthR + 0.34;
        for (let i = 0; i < posAttr.count; i++) {
          const bx = basePos[i * 3];
          const by = basePos[i * 3 + 1];
          const bz = basePos[i * 3 + 2];
          const horiz = Math.hypot(bx, bz);
          const theta = Math.atan2(-bz, bx);
          const delta = evalTideDelta(theta, moonAng);
          // Bulge concentrated toward equator, tapered smoothly toward poles
          const latWeight = horiz * horiz;
          const r = baseWaterR + delta * 0.72 * latWeight;
          posAttr.setXYZ(i, bx * r, by * (earthR + 0.16), bz * r);
        }
        posAttr.needsUpdate = true;
        tidalGeo.computeVertexNormals();

        // Update crisp equatorial tide-contour ring
        const eqAttr = eqTideGeo.attributes.position;
        for (let i = 0; i <= 128; i++) {
          const th = (i / 128) * Math.PI * 2;
          const r = baseWaterR + evalTideDelta(th, moonAng) * 0.72 + 0.03;
          eqAttr.setXYZ(i, Math.cos(th) * r, 0.06, -Math.sin(th) * r);
        }
        eqAttr.needsUpdate = true;

        // Find resultant principal bulge axis angle for accurate labels & arrows!
        const sx = 0.56 * Math.cos(2 * moonAng) + 0.26;
        const sy = 0.56 * Math.sin(2 * moonAng);
        const peakAng = 0.5 * Math.atan2(sy, sx);
        const peakR = baseWaterR + evalTideDelta(peakAng, moonAng) * 0.72;
        const troughAng = peakAng + Math.PI / 2;
        const troughR = baseWaterR + evalTideDelta(troughAng, moonAng) * 0.72;

        // Position near/far high-tide labels aligned with moon side
        const nearSign = Math.cos(peakAng - moonAng) >= 0 ? 1 : -1;
        const nx = Math.cos(peakAng) * (peakR + 0.52) * nearSign;
        const nz = -Math.sin(peakAng) * (peakR + 0.52) * nearSign;
        nearHighLbl.position.set(nx, 0.52, nz);
        farHighLbl.position.set(-nx, 0.52, -nz);
        lowTideLbl.position.set(Math.cos(troughAng) * (troughR + 0.45), 0.3, -Math.sin(troughAng) * (troughR + 0.45));

        // Update Alignment guide (Moon -> Earth -> Sun)
        const alPos = alignGeo.attributes.position;
        alPos.setXYZ(0, mx, -0.02, mz);
        alPos.setXYZ(1, 0, -0.02, 0);
        alPos.setXYZ(2, 5.2, -0.02, 0);
        alPos.needsUpdate = true;
        alignLine.material.color.setHex(isSpring ? 0xfacc15 : isNeap ? 0x94a3b8 : 0x38bdf8);

        // Update Force Arrows
        forceGroup.visible = state.showForces;
        sunTideRing.visible = state.showSunRing;
        lunarArrow.rotation.y = moonAng;
        lunarArrow.position.set(Math.cos(moonAng) * (earthR + 0.5), 0.16, -Math.sin(moonAng) * (earthR + 0.5));
        centriArrow.rotation.y = moonAng + Math.PI;
        centriArrow.position.set(-Math.cos(moonAng) * (earthR + 0.5), 0.16, Math.sin(moonAng) * (earthR + 0.5));
      }

      // =========================================================================
      // SCENE 2: 3D QIANTANG RIVER FUNNEL TIDAL BORE (钱塘江大潮喇叭口 3D)
      // =========================================================================
      function buildQiantangBoreScene() {
        clearWorld();
        scene.background = new THREE.Color(0x0b192c);
        sunDirLight.position.set(10, 14, 10);
        sunDirLight.intensity = 1.45;
        hemiLight.intensity = 0.72;
        camera.position.set(3.2, 6.2, 9.5);
        controls.target.set(0, 0.3, 0);
        controls.update();

        // Sculpted 3D Funnel Estuary Terrain (Right +X = wide outer Hangzhou Bay, Left -X = narrow Qiantang River throat!)
        const segX = 72, segZ = 48;
        const geo = new THREE.PlaneGeometry(13, 8.6, segX, segZ);
        geo.rotateX(-Math.PI / 2);
        const pos = geo.attributes.position;
        const colArr = new Float32Array(pos.count * 3);
        const cTmp = new THREE.Color();

        for (let i = 0; i < pos.count; i++) {
          const x = pos.getX(i); // -6.5 (narrow inland) -> +6.5 (wide bay)
          const z = pos.getZ(i);
          const u = (x + 6.5) / 13.0; // 0 inland -> 1 sea
          // Exponential trumpet funnel half-width: 0.75 inland -> 3.65 outer bay!
          const halfW = 0.72 + Math.pow(u, 1.55) * 3.05;
          const distBank = Math.abs(z) - halfW;
          let y = -0.55;
          if (distBank < 0) {
            // Submerged sandbar shallowing inland (拦门沙抬升!)
            y = -0.62 + (1 - u) * 0.35 + Math.max(0, Math.sin(u * Math.PI) * 0.14);
            cTmp.setHex(0xb49562); // sandy riverbed
          } else {
            // Seawall embankment + green plains + distant low hills
            const t = Math.min(1, distBank / 1.8);
            y = 0.35 + Math.pow(t, 0.7) * 0.85 + Math.sin(x * 0.8 + z * 0.9) * 0.12 * t;
            cTmp.setHex(distBank < 0.28 ? 0x94a3b8 : 0x2f7d47); // grey seawall then green bank
          }
          pos.setY(i, y);
          colArr[i * 3] = cTmp.r; colArr[i * 3 + 1] = cTmp.g; colArr[i * 3 + 2] = cTmp.b;
        }
        geo.setAttribute('color', new THREE.BufferAttribute(colArr, 3));
        geo.computeVertexNormals();
        const land = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.84 }));
        worldGroup.add(land);
        stage.setPinParent(worldGroup);

        // Animated Dynamic Water Surface Plane (deformed in real time by surging tidal bore wave!)
        const wGeo = new THREE.PlaneGeometry(12.8, 7.6, 80, 28);
        wGeo.rotateX(-Math.PI / 2);
        const wMat = new THREE.MeshPhysicalMaterial({
          color: 0x0284c7, emissive: 0x0369a1, emissiveIntensity: 0.18,
          transparent: true, opacity: 0.82, roughness: 0.18, side: THREE.DoubleSide,
        });
        const waterMesh = new THREE.Mesh(wGeo, wMat);
        worldGroup.add(waterMesh);

        // White Frothy Bore Crest Particles riding right on the wave front!
        const foamCount = 120;
        const foamPos = new Float32Array(foamCount * 3);
        const foamGeo = new THREE.BufferGeometry();
        foamGeo.setAttribute('position', new THREE.BufferAttribute(foamPos, 3));
        const foamPts = new THREE.Points(foamGeo, new THREE.PointsMaterial({ color: 0xf8fafc, size: 0.24, transparent: true, opacity: 0.95 }));
        worldGroup.add(foamPts);

        // Southeast Monsoon Animated Wind Ribbons pushing directly into the funnel!
        const windArrows = [];
        for (let i = 0; i < 6; i++) {
          const wa = makeArrow3D(0x38bdf8, 1.35, 0.3, 0.12);
          wa.rotation.y = Math.PI - 0.18; // blowing from SE (+X, +Z) into NW (-X)
          wa.position.set(1.5 + (i % 3) * 2.1, 1.65 + (i % 2) * 0.25, -1.6 + Math.floor(i / 3) * 3.2);
          worldGroup.add(wa);
          windArrows.push(wa);
        }

        // Textbook Callout Labels
        const l1 = make3DLabel('🌊 外宽内窄「喇叭状」杭州湾口', { fontSize: 20, scale: 0.0052, border: '#38bdf8' });
        l1.position.set(3.8, 1.7, -2.5);
        const l2 = make3DLabel('⚡ 一线潮涌浪墙（河道骤窄水位猛抬！）', { fontSize: 21, scale: 0.0054, bg: 'rgba(14,116,144,0.92)', border: '#7dd3fc' });
        l2.position.set(-0.5, 2.25, 0);
        const l3 = make3DLabel('💨 夏秋东南季风推波助澜', { fontSize: 20, scale: 0.0052, bg: 'rgba(30,58,138,0.9)', border: '#60a5fa' });
        l3.position.set(3.2, 2.55, 2.2);
        const l4 = make3DLabel('⚠️ 河口拦门沙浅滩抬高潮头', { fontSize: 19, scale: 0.0048, bg: 'rgba(146,64,14,0.9)', border: '#fbbf24' });
        l4.position.set(-4.2, 1.5, 1.8);
        worldGroup.add(l1, l2, l3, l4);

        dynRefs = { wGeo, foamGeo, foamCount, windArrows, borePhase: 0, boreLbl: l2 };
      }

      // =========================================================================
      // SCENE 3: 3D WATER CYCLE CROSS-SECTION (水循环全过程 × 海绵城市 3D)
      // =========================================================================
      function buildWaterCycleScene() {
        clearWorld();
        scene.background = new THREE.Color(0x0b1830);
        sunDirLight.position.set(9, 15, 9);
        sunDirLight.intensity = 1.45;
        hemiLight.intensity = 0.72;
        camera.position.set(0.8, 5.8, 10.6);
        controls.target.set(0, 0.8, 0);
        controls.update();

        // 1. Cutaway Terrain Block: Snow Mountain (left -X) -> Foothills -> City Plain -> Ocean Basin (right +X)
        const geo = new THREE.BoxGeometry(12, 2.6, 5.2, 64, 8, 20);
        const pos = geo.attributes.position;
        const colArr = new Float32Array(pos.count * 3);
        const cTmp = new THREE.Color();

        for (let i = 0; i < pos.count; i++) {
          const x = pos.getX(i); // -6..+6
          const y = pos.getY(i); // -1.3..+1.3
          const z = pos.getZ(i);
          // Surface elevation profile
          let surfY = -0.35;
          if (x < 1.8) {
            const mt = Math.max(0, (-x - 1.2) / 4.8);
            const ridge = Math.pow(mt, 1.65) * 3.45 * (0.82 + 0.18 * Math.cos(z * 0.9));
            surfY = 0.18 + ridge;
            // Carve shallow river channel down the center z≈0
            const rDist = Math.abs(z - Math.sin(x * 0.6) * 0.45);
            if (rDist < 0.42 && x > -4.6) surfY -= (0.42 - rDist) * 0.55;
          } else {
            // Continental shelf dipping into ocean
            surfY = 0.18 - Math.min(1.15, (x - 1.8) * 0.34);
          }

          const ny = y > 0 ? (y / 1.3) * (surfY + 1.3) - 1.3 : y;
          pos.setY(i, ny);

          if (y > 1.15) {
            if (surfY > 2.65) cTmp.setHex(0xf8fafc); // alpine snow
            else if (x > 1.85) cTmp.setHex(0x9a7b4f); // seabed
            else if (x > -0.8 && x < 1.4 && state.urbanHardening > 50) cTmp.setHex(0x64748b); // hardened city asphalt
            else cTmp.setHex(0x2e8540); // vegetated slope
          } else {
            // Underground strata: top permeable soil, mid blue aquifer band, bottom dark bedrock
            if (ny > -0.45) cTmp.setHex(0x92623a);
            else if (ny > -0.88) cTmp.setHex(0x1d4ed8); // groundwater aquifer!
            else cTmp.setHex(0x334155); // impermeable bedrock
          }
          colArr[i * 3] = cTmp.r; colArr[i * 3 + 1] = cTmp.g; colArr[i * 3 + 2] = cTmp.b;
        }
        geo.setAttribute('color', new THREE.BufferAttribute(colArr, 3));
        geo.computeVertexNormals();
        const block = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 }));
        worldGroup.add(block);
        stage.setPinParent(worldGroup);

        // 2. Translucent Ocean Water Block on Right (+X = 1.8..6.0)
        const oceanMesh = new THREE.Mesh(
          new THREE.BoxGeometry(4.2, 1.05, 5.18),
          new THREE.MeshPhysicalMaterial({ color: 0x0284c7, transparent: true, opacity: 0.72, roughness: 0.15 })
        );
        oceanMesh.position.set(3.9, -0.34, 0);
        worldGroup.add(oceanMesh);

        // 3. Coastal City Buildings & Sponge-City Park Trees
        const cityMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.5 });
        [[0.2, 0.7, -1.2], [0.8, 0.95, -0.9], [0.5, 0.55, 1.1], [1.1, 0.78, 1.3]].forEach(([bx, bh, bz]) => {
          const b = new THREE.Mesh(new THREE.BoxGeometry(0.45, bh, 0.45), cityMat);
          b.position.set(bx, 0.18 + bh / 2, bz);
          worldGroup.add(b);
        });
        // City waterlogging puddle (grows when urbanHardening is high!)
        const floodPuddle = new THREE.Mesh(
          new THREE.BoxGeometry(1.9, 0.08, 3.6),
          new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, transparent: true, opacity: Math.max(0, (state.urbanHardening - 45) / 85) })
        );
        floodPuddle.position.set(0.6, 0.22, 0.1);
        worldGroup.add(floodPuddle);

        // Trees scaled by vegetation cover
        const treeCount = Math.round(state.vegCover / 10);
        const trunkMat = new THREE.MeshStandardMaterial({ color: 0x78350f });
        const leafMat = new THREE.MeshStandardMaterial({ color: 0x15803d });
        for (let i = 0; i < treeCount; i++) {
          const tx = -3.4 + (i % 5) * 0.72;
          const tz = (i % 2 === 0 ? -1.4 : 1.3) + Math.sin(i * 2.1) * 0.4;
          const mt = Math.max(0, (-tx - 1.2) / 4.8);
          const ty = 0.18 + Math.pow(mt, 1.65) * 3.45 * 0.88;
          const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.06, 0.25, 6), trunkMat);
          tr.position.set(tx, ty + 0.12, tz);
          const lf = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.5, 7), leafMat);
          lf.position.set(tx, ty + 0.44, tz);
          worldGroup.add(tr, lf);
        }

        // 4. Volumetric Clouds drifting from Ocean to Mountain (水汽输送!)
        const cloudGroup = new THREE.Group();
        const cloudMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.9 });
        [-3.2, -0.5, 3.2].forEach((cx, ci) => {
          const cg = new THREE.Group();
          [[0, 0, 0, 0.55], [0.45, -0.05, 0.1, 0.42], [-0.45, -0.06, -0.1, 0.44], [0.15, 0.15, -0.15, 0.38]].forEach(([ox, oy, oz, r]) => {
            const sp = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 12), cloudMat);
            sp.position.set(ox, oy, oz);
            cg.add(sp);
          });
          cg.position.set(cx, ci === 0 ? 4.2 : 3.9, 0);
          cloudGroup.add(cg);
        });
        worldGroup.add(cloudGroup);

        // Glowing Water Vapor Transport Sky Arrow (Ocean -> Land)
        const vapArrow = makeArrow3D(0x38bdf8, 3.8, 0.4, 0.16);
        vapArrow.rotation.y = Math.PI;
        vapArrow.position.set(2.5, 4.15, 0);
        worldGroup.add(vapArrow);

        // 5. Animated Cycle Particles (Evaporation, Rain, Surface Runoff, Infiltration, Groundwater)
        function makePts(n, hex, sz) {
          const g = new THREE.BufferGeometry();
          g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
          const p = new THREE.Points(g, new THREE.PointsMaterial({ color: hex, size: sz, transparent: true, opacity: 0.92 }));
          worldGroup.add(p);
          return g;
        }
        const evapGeo = makePts(70, 0xbae6fd, 0.16);
        const rainGeo = makePts(90, 0x38bdf8, 0.15);
        const runoffGeo = makePts(60, 0x0ea5e9, 0.2);
        const infilGeo = makePts(50, 0x22d3ee, 0.15);
        const groundGeo = makePts(50, 0x60a5fa, 0.18);

        // Labels matching textbook "水循环示意图"
        const labels = [
          [4.1, 2.3, 0, '① 海面蒸发 ↑', '#7dd3fc'],
          [0.6, 4.75, 0, '② 水汽输送 ← (海陆间大循环)', '#38bdf8'],
          [-3.4, 3.55, 0, '③ 陆地降水 ↓', '#60a5fa'],
          [-1.3, 1.35, 0.9, '④ 地表径流 →', '#0ea5e9'],
          [-1.5, -0.05, 2.75, '⑤ 下渗 ↓', '#22d3ee'],
          [0.4, -0.78, 2.75, '⑥ 地下径流 → 汇入海洋', '#60a5fa'],
        ];
        labels.forEach(([lx, ly, lz, txt, col]) => {
          const lb = make3DLabel(txt, { fontSize: 19, scale: 0.0048, border: col });
          lb.position.set(lx, ly, lz);
          worldGroup.add(lb);
        });

        dynRefs = { evapGeo, rainGeo, runoffGeo, infilGeo, groundGeo, cloudGroup };
      }

      // =========================================================================
      // SCENE 4: 3D OCEAN TEMPERATURE, SALINITY "SADDLE" & DENSITY PROFILE
      // =========================================================================
      function buildOceanPropsScene() {
        clearWorld();
        scene.background = new THREE.Color(0x071326);
        sunDirLight.position.set(8, 14, 10);
        sunDirLight.intensity = 1.45;
        hemiLight.intensity = 0.72;
        camera.position.set(0, 4.8, 11.4);
        controls.target.set(0, 0.5, 0);
        controls.update();

        // 3D Latitudinal Ocean Slab (60°S at x=-5.5 -> 0° at x=0 -> 60°N at x=+5.5, Depth y=+0.5 -> -2.8)
        const slabGeo = new THREE.BoxGeometry(11, 3.2, 3.2, 48, 20, 4);
        const pos = slabGeo.attributes.position;
        const colArr = new Float32Array(pos.count * 3);
        const cTmp = new THREE.Color();
        for (let i = 0; i < pos.count; i++) {
          const x = pos.getX(i);
          const y = pos.getY(i); // -1.6..+1.6
          const lat = (x / 5.5) * 60;
          const depthFrac = (1.6 - y) / 3.2; // 0 surface -> 1 abyss (4000m)
          const surfTemp = 27.5 * Math.cos((lat * Math.PI) / 145);
          // Sharp thermocline in top 25% (0..1000m) then uniform cold ~2°C!
          const temp = 2.0 + Math.max(0, surfTemp - 2.0) * Math.exp(-depthFrac * 6.5);
          const tNorm = Math.max(0, Math.min(1, temp / 28));
          cTmp.setHSL(0.62 - tNorm * 0.55, 0.78, 0.24 + tNorm * 0.34);
          colArr[i * 3] = cTmp.r; colArr[i * 3 + 1] = cTmp.g; colArr[i * 3 + 2] = cTmp.b;
        }
        slabGeo.setAttribute('color', new THREE.BufferAttribute(colArr, 3));
        const slab = new THREE.Mesh(slabGeo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.35, transparent: true, opacity: 0.88 }));
        slab.position.set(0, -1.0, 0);
        worldGroup.add(slab);
        stage.setPinParent(worldGroup);

        // 1000m Thermocline Marker Plane
        const thermoLine = new THREE.Mesh(
          new THREE.BoxGeometry(11.08, 0.04, 3.28),
          new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.72 })
        );
        thermoLine.position.set(0, -0.25, 0);
        worldGroup.add(thermoLine);

        // 3 Floating 3D Textbook Curves above Ocean Surface (y = 0.6 .. 3.4)
        function makeCurveTube(pts, hex) {
          const curve = new THREE.CatmullRomCurve3(pts);
          return new THREE.Mesh(
            new THREE.TubeGeometry(curve, 64, 0.065, 10, false),
            new THREE.MeshStandardMaterial({ color: hex, emissive: hex, emissiveIntensity: 0.45 })
          );
        }
        const tempPts = [], salPts = [], denPts = [];
        for (let lat = -60; lat <= 60; lat += 4) {
          const x = (lat / 60) * 5.5;
          const absL = Math.abs(lat);
          // Temperature: peak at 0°
          const tVal = 27.5 * Math.cos((absL * Math.PI) / 145);
          tempPts.push(new THREE.Vector3(x, 0.9 + (tVal / 28) * 2.3, -0.7));
          // Salinity "Saddle" Curve: dual peaks at ±30°, slight dip at 0°, lowest at ±60°!
          const salVal = 34.6 + 1.65 * Math.exp(-Math.pow((absL - 28) / 14, 2)) - 2.2 * Math.pow(absL / 60, 2.4);
          salPts.push(new THREE.Vector3(x, 0.9 + ((salVal - 32.0) / 4.5) * 2.3, 0.0));
          // Density: lowest at 0°, rising toward poles!
          const denVal = 1022.5 + 4.5 * Math.pow(absL / 60, 1.5);
          denPts.push(new THREE.Vector3(x, 0.9 + ((denVal - 1022) / 5.5) * 2.1, 0.7));
        }
        worldGroup.add(makeCurveTube(tempPts, 0xef4444));
        worldGroup.add(makeCurveTube(salPts, 0xfacc15));
        worldGroup.add(makeCurveTube(denPts, 0x38bdf8));

        // Movable Latitude Probe Slice
        const probePlane = new THREE.Mesh(
          new THREE.BoxGeometry(0.08, 6.2, 3.5),
          new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.42 })
        );
        probePlane.position.set((state.probeLat / 60) * 5.5, 0.5, 0);
        worldGroup.add(probePlane);

        // Labels (compact & pulled cleanly inside viewport bounds)
        const lbs = [
          [-4.9, 0.82, 1.85, '60°S', '#94a3b8'],
          [-2.35, 3.35, 0, '🟡 副热带盐度峰(36‰+)', '#facc15'],
          [0, 3.65, -0.7, '🔴 赤道温度峰 / 盐度略低', '#fca5a5'],
          [2.35, 3.35, 0, '🟡 副热带盐度峰(36‰+)', '#facc15'],
          [4.9, 0.82, 1.85, '60°N', '#94a3b8'],
          [3.6, -0.1, 1.75, '⚡ 1000m 温跃层界线', '#fef08a'],
          [0, -1.9, 1.75, '🧊 深层低温均匀层 (0–4°C)', '#7dd3fc'],
        ];
        lbs.forEach(([lx, ly, lz, txt, col]) => {
          const lb = make3DLabel(txt, { fontSize: 17, scale: 0.0042, border: col });
          lb.position.set(lx, ly, lz);
          worldGroup.add(lb);
        });

        dynRefs = { probePlane };
      }

      // =========================================================================
      // CONTINUOUS REAL-TIME ANIMATION LOOP
      // =========================================================================
      let clockT = 0;
      stage.setTick((dt) => {
        clockT += dt;
        if (state.sceneMode === 'tides_orbit') {
          let dirty = false;
          if (state.autoRotate) {
            state.earthHour = (state.earthHour + dt * 2.2) % 24;
            dirty = true;
          }
          if (state.autoOrbitMoon) {
            state.lunarDay = 1 + ((state.lunarDay - 1 + dt * 1.4) % 29.53);
            dirty = true;
          }
          if (dirty) {
            updateTidesOrbitGeometry();
            updateHUDAndGauge();
          }
        } else if (state.sceneMode === 'qiantang_bore' && dynRefs.wGeo) {
          const power = state.boreTidePower / 100;
          const wind = state.boreMonsoon / 100;
          dynRefs.borePhase = (dynRefs.borePhase + dt * (1.5 + wind * 0.9)) % 14.5;
          const frontX = 6.8 - dynRefs.borePhase; // rushes right (+6.8 sea) -> left (-7.7 river)
          const pos = dynRefs.wGeo.attributes.position;
          for (let i = 0; i < pos.count; i++) {
            const x = pos.getX(i);
            const z = pos.getZ(i);
            const u = Math.max(0, Math.min(1, (x + 6.5) / 13.0));
            const funnelAmp = (1.6 - u * 0.95) * (0.65 + power * 0.65 + wind * 0.35);
            const dx = x - frontX;
            let waveH = 0.05 + Math.sin(x * 1.8 + clockT * 4) * 0.03;
            if (dx > 0) {
              // Elevated water behind the bore front + steep crest wall!
              const crest = Math.exp(-Math.pow(dx * 1.6, 2)) * 0.85 * funnelAmp;
              const surgeBody = Math.min(1, dx * 0.9) * 0.45 * funnelAmp;
              waveH += crest + surgeBody;
            }
            pos.setY(i, waveH);
          }
          pos.needsUpdate = true;
          dynRefs.wGeo.computeVertexNormals();

          // Update white frothy crest line right along frontX inside the funnel banks!
          const uF = Math.max(0, Math.min(1, (frontX + 6.5) / 13.0));
          const halfW = 0.72 + Math.pow(uF, 1.55) * 3.05;
          const funnelAmp = (1.6 - uF * 0.95) * (0.65 + power * 0.65 + wind * 0.35);
          const fAttr = dynRefs.foamGeo.attributes.position;
          for (let i = 0; i < dynRefs.foamCount; i++) {
            const frac = (i / (dynRefs.foamCount - 1)) * 2 - 1;
            const fz = frac * (halfW - 0.12);
            const fx = frontX + Math.sin(i * 1.7 + clockT * 9) * 0.14;
            const fy = 0.2 + 0.92 * funnelAmp + Math.abs(Math.sin(i * 3.1 + clockT * 12)) * 0.25;
            fAttr.setXYZ(i, fx, fy, fz);
          }
          fAttr.needsUpdate = true;
          if (dynRefs.boreLbl) dynRefs.boreLbl.position.x = Math.max(-4.8, Math.min(4.8, frontX));
          dynRefs.windArrows.forEach((wa, idx) => {
            wa.visible = state.boreMonsoon > 5;
            wa.position.x = 5.5 - ((clockT * (1.2 + wind * 1.8) + idx * 1.4) % 8.5);
          });
        } else if (state.sceneMode === 'water_cycle' && dynRefs.evapGeo) {
          const hard = state.urbanHardening / 100;
          const veg = state.vegCover / 100;
          const upd = (geo, fn) => {
            const a = geo.attributes.position;
            for (let i = 0; i < a.count; i++) fn(a, i);
            a.needsUpdate = true;
          };
          // 1. Evaporation rising from ocean (+2.2..5.8)
          upd(dynRefs.evapGeo, (a, i) => {
            const t = (clockT * 0.45 + i * 0.13) % 1;
            a.setXYZ(i, 2.2 + (i % 14) * 0.26, 0.2 + t * 3.6, ((i * 7) % 10 - 5) * 0.38);
          });
          // 2. Rain falling from clouds onto land & ocean
          upd(dynRefs.rainGeo, (a, i) => {
            const t = (clockT * 1.3 + i * 0.09) % 1;
            const rx = -4.6 + (i % 18) * 0.56;
            a.setXYZ(i, rx, 3.85 - t * 3.4, ((i * 11) % 10 - 5) * 0.32);
          });
          // 3. Surface runoff flowing fast down slope to sea (faster when hardened!)
          upd(dynRefs.runoffGeo, (a, i) => {
            const t = (clockT * (0.35 + hard * 0.4) + i * 0.07) % 1;
            const rx = -4.6 + t * 6.5;
            const mt = Math.max(0, (-rx - 1.2) / 4.8);
            const ry = 0.24 + Math.pow(mt, 1.65) * 3.45 * 0.85;
            a.setXYZ(i, rx, ry, Math.sin(rx * 0.6) * 0.42 + ((i % 3) - 1) * 0.1);
          });
          // 4. Infiltration (strong when sponge city / vegetation high, suppressed when hardened!)
          const infilRatio = Math.max(0.12, (1 - hard * 0.82) * (0.55 + veg * 0.45));
          upd(dynRefs.infilGeo, (a, i) => {
            const active = i / a.count <= infilRatio;
            if (!active) { a.setXYZ(i, 0, -99, 0); return; }
            const t = (clockT * 0.42 + i * 0.11) % 1;
            const ix = -2.8 + (i % 10) * 0.42;
            a.setXYZ(i, ix, 0.35 - t * 1.15, 2.62);
          });
          // 5. Groundwater flowing steadily toward ocean
          upd(dynRefs.groundGeo, (a, i) => {
            const t = (clockT * 0.22 + i * 0.09) % 1;
            a.setXYZ(i, -4.4 + t * 6.4, -0.68 + Math.sin(i) * 0.12, 2.62);
          });
        }
      });

      function buildTideCurveSVG() {
        const { angle: moonAng, maxRange, isSpring, isNeap } = getLunarMeta(state.lunarDay);
        const W = 290, H = 96;
        const pts = [];
        for (let h = 0; h <= 24; h += 0.5) {
          const theta = ((h - 12) / 24) * Math.PI * 2;
          const norm = evalTideDelta(theta, moonAng) / 0.82; // -1..+1
          const x = 18 + (h / 24) * (W - 28);
          const y = H / 2 - norm * 30;
          pts.push(`${h === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`);
        }
        const curTheta = ((state.earthHour - 12) / 24) * Math.PI * 2;
        const curNorm = evalTideDelta(curTheta, moonAng) / 0.82;
        const curX = 18 + (state.earthHour / 24) * (W - 28);
        const curY = H / 2 - curNorm * 30;
        const curMeters = (2.5 + curNorm * (maxRange / 2)).toFixed(1);
        const strokeCol = isSpring ? '#f59e0b' : isNeap ? '#64748b' : '#0284c7';
        return `
          <svg viewBox="0 0 ${W} ${H}" style="width:100%;height:96px;border-radius:8px;background:#0f172a;border:1px solid rgba(56,189,248,0.28);display:block;">
            <!-- Night (汐) vs Day (潮) bands -->
            <rect x="18" y="6" width="${(W - 28) * 0.25}" height="${H - 22}" fill="rgba(30,41,59,0.75)"/>
            <rect x="${18 + (W - 28) * 0.25}" y="6" width="${(W - 28) * 0.5}" height="${H - 22}" fill="rgba(250,204,21,0.09)"/>
            <rect x="${18 + (W - 28) * 0.75}" y="6" width="${(W - 28) * 0.25}" height="${H - 22}" fill="rgba(30,41,59,0.75)"/>
            <line x1="18" y1="${H / 2}" x2="${W - 10}" y2="${H / 2}" stroke="rgba(148,163,184,0.35)" stroke-dasharray="3 3"/>
            <text x="${18 + (W - 28) * 0.5}" y="17" text-anchor="middle" font-size="9" fill="#fde047" opacity="0.85">☀️ 白天为「潮」</text>
            <text x="${18 + (W - 28) * 0.12}" y="17" text-anchor="middle" font-size="8.5" fill="#94a3b8">🌙 汐</text>
            <text x="${18 + (W - 28) * 0.88}" y="17" text-anchor="middle" font-size="8.5" fill="#94a3b8">🌙 汐</text>
            <path d="${pts.join(' ')}" fill="none" stroke="${strokeCol}" stroke-width="2.6"/>
            <line x1="${curX.toFixed(1)}" y1="8" x2="${curX.toFixed(1)}" y2="${H - 16}" stroke="#ef4444" stroke-dasharray="2 2"/>
            <circle cx="${curX.toFixed(1)}" cy="${curY.toFixed(1)}" r="4.8" fill="#ef4444" stroke="#ffffff" stroke-width="1.6"/>
            <text x="${Math.min(W - 36, Math.max(36, curX)).toFixed(1)}" y="${Math.max(26, curY - 8).toFixed(1)}" text-anchor="middle" font-size="9.5" font-weight="800" fill="#ffffff">${curMeters}m</text>
            <text x="18" y="${H - 4}" font-size="8.5" fill="#94a3b8">00:00</text>
            <text x="${18 + (W - 28) * 0.5}" y="${H - 4}" text-anchor="middle" font-size="8.5" fill="#94a3b8">12:00</text>
            <text x="${W - 10}" y="${H - 4}" text-anchor="end" font-size="8.5" fill="#94a3b8">24:00</text>
          </svg>`;
      }

      function renderLinked2D() {
        if (layout.isCollapsed()) return;
        const tab = layout.getActiveTab();
        const W = 760, H = 114;

        if (tab === 'curve') {
          if (state.sceneMode === 'tides_orbit') {
            const { angle: moonAng, maxRange, isSpring, isNeap } = getLunarMeta(state.lunarDay);
            const padL = 44, padR = 24, plotW = W - padL - padR;
            const pts = [];
            for (let h = 0; h <= 24; h += 0.5) {
              const theta = ((h - 12) / 24) * Math.PI * 2;
              const norm = evalTideDelta(theta, moonAng) / 0.82;
              const x = padL + (h / 24) * plotW;
              const y = 56 - norm * 32;
              pts.push(`${h === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`);
            }
            const curTheta = ((state.earthHour - 12) / 24) * Math.PI * 2;
            const curNorm = evalTideDelta(curTheta, moonAng) / 0.82;
            const curX = padL + (state.earthHour / 24) * plotW;
            const curY = 56 - curNorm * 32;
            const curMeters = (2.5 + curNorm * (maxRange / 2)).toFixed(1);
            const col = isSpring ? '#d97706' : isNeap ? '#64748b' : '#0284c7';
            layout.setProfileHTML(`
              <svg viewBox="0 0 ${W} ${H}" style="width:100%;height:100%;display:block">
                <rect x="${padL}" y="10" width="${plotW * 0.25}" height="82" fill="#e2e8f0" opacity="0.55"/>
                <rect x="${padL + plotW * 0.25}" y="10" width="${plotW * 0.5}" height="82" fill="#fef9c3" opacity="0.55"/>
                <rect x="${padL + plotW * 0.75}" y="10" width="${plotW * 0.25}" height="82" fill="#e2e8f0" opacity="0.55"/>
                <line x1="${padL}" y1="56" x2="${W - padR}" y2="56" stroke="#94a3b8" stroke-dasharray="4,3"/>
                <text x="${padL + plotW * 0.5}" y="22" text-anchor="middle" font-size="10" font-weight="800" fill="#b45309">☀️ 白天为「潮」（1日2次涨落）</text>
                <text x="${padL + plotW * 0.12}" y="22" text-anchor="middle" font-size="9.5" fill="#475569">🌙 夜间「汐」</text>
                <text x="${padL + plotW * 0.88}" y="22" text-anchor="middle" font-size="9.5" fill="#475569">🌙 夜间「汐」</text>
                <path d="${pts.join(' ')}" fill="none" stroke="${col}" stroke-width="2.8"/>
                <line x1="${curX.toFixed(1)}" y1="12" x2="${curX.toFixed(1)}" y2="92" stroke="#e11d48" stroke-dasharray="3,2" stroke-width="1.5"/>
                <circle cx="${curX.toFixed(1)}" cy="${curY.toFixed(1)}" r="5" fill="#e11d48" stroke="#fff" stroke-width="1.8"/>
                <text x="${Math.min(W - 55, Math.max(padL + 35, curX)).toFixed(1)}" y="${Math.max(32, curY - 9).toFixed(1)}" text-anchor="middle" font-size="10.5" font-weight="800" fill="#be123c">${curMeters} m</text>
                <text x="${padL}" y="107" font-size="9.5" fill="#64748b">00:00</text>
                <text x="${padL + plotW * 0.25}" y="107" text-anchor="middle" font-size="9.5" fill="#64748b">06:00</text>
                <text x="${padL + plotW * 0.5}" y="107" text-anchor="middle" font-size="9.5" fill="#64748b">12:00</text>
                <text x="${padL + plotW * 0.75}" y="107" text-anchor="middle" font-size="9.5" fill="#64748b">18:00</text>
                <text x="${W - padR}" y="107" text-anchor="end" font-size="9.5" fill="#64748b">24:00</text>
              </svg>`);
          } else if (state.sceneMode === 'water_cycle') {
            const hard = state.urbanHardening / 100;
            const peakY = 82 - (26 + hard * 44);
            const peakX = 360 - hard * 110;
            layout.setProfileHTML(`
              <svg viewBox="0 0 ${W} ${H}" style="width:100%;height:100%;display:block">
                <line x1="48" y1="92" x2="720" y2="92" stroke="#94a3b8"/>
                <path d="M50,90 Q240,86 385,56 Q520,82 710,90" fill="rgba(22,163,74,0.16)" stroke="#16a34a" stroke-width="2.4" stroke-dasharray="5,3"/>
                <path d="M50,90 Q${peakX - 75},86 ${peakX},${peakY} Q${peakX + 115},86 710,90" fill="rgba(225,29,72,0.18)" stroke="#e11d48" stroke-width="2.8"/>
                <text x="64" y="18" font-size="10.5" font-weight="800" fill="#16a34a">┅ 海绵城市/高植被洪峰（下渗多·洪峰平缓延迟）</text>
                <text x="360" y="18" font-size="10.5" font-weight="800" fill="#e11d48">━ 当前硬化地表径流过程线（硬化 ${state.urbanHardening}% → 洪峰提前暴涨！）</text>
                <text x="50" y="107" font-size="9.5" fill="#64748b">暴雨开始 0h</text>
                <text x="710" y="107" text-anchor="end" font-size="9.5" fill="#64748b">退水 24h</text>
              </svg>`);
          } else if (state.sceneMode === 'ocean_props') {
            const padL = 44, padR = 24, plotW = W - padL - padR;
            const tPts = [], sPts = [], dPts = [];
            for (let lat = -60; lat <= 60; lat += 4) {
              const absL = Math.abs(lat);
              const x = padL + ((lat + 60) / 120) * plotW;
              const temp = 27.5 * Math.cos((absL * Math.PI) / 145);
              const sal = 34.6 + 1.65 * Math.exp(-Math.pow((absL - 28) / 14, 2)) - 2.2 * Math.pow(absL / 60, 2.4);
              const den = 1022.5 + 4.5 * Math.pow(absL / 60, 1.5);
              tPts.push(`${x.toFixed(1)},${(90 - (temp / 32) * 70).toFixed(1)}`);
              sPts.push(`${x.toFixed(1)},${(90 - ((sal - 31.5) / 5.5) * 70).toFixed(1)}`);
              dPts.push(`${x.toFixed(1)},${(90 - ((den - 1022) / 5.5) * 70).toFixed(1)}`);
            }
            const px = padL + ((state.probeLat + 60) / 120) * plotW;
            layout.setProfileHTML(`
              <svg viewBox="0 0 ${W} ${H}" style="width:100%;height:100%;display:block">
                <polyline points="${tPts.join(' ')}" fill="none" stroke="#ef4444" stroke-width="2.4"/>
                <polyline points="${sPts.join(' ')}" fill="none" stroke="#0284c7" stroke-width="2.6"/>
                <polyline points="${dPts.join(' ')}" fill="none" stroke="#7c3aed" stroke-width="2.2" stroke-dasharray="4,2"/>
                <line x1="${px.toFixed(1)}" y1="12" x2="${px.toFixed(1)}" y2="92" stroke="#1f5e3b" stroke-width="1.8"/>
                <text x="52" y="16" font-size="10" font-weight="800" fill="#ef4444">━ 表层温度(赤道最高)</text>
                <text x="205" y="16" font-size="10" font-weight="800" fill="#0284c7">━ 盐度马鞍双峰(±30°副热带最高)</text>
                <text x="415" y="16" font-size="10" font-weight="800" fill="#7c3aed">┅ 密度(两极高·赤道低)</text>
                <text x="${padL}" y="107" font-size="9.5" fill="#64748b">60°S</text>
                <text x="${padL + plotW * 0.5}" y="107" text-anchor="middle" font-size="9.5" fill="#64748b">0° 赤道</text>
                <text x="${W - padR}" y="107" text-anchor="end" font-size="9.5" fill="#64748b">60°N</text>
              </svg>`);
          } else {
            const hPeak = (1.8 + (state.boreTidePower / 100) * 2.4 + (state.boreMonsoon / 100) * 1.4).toFixed(1);
            layout.setProfileHTML(`
              <svg viewBox="0 0 ${W} ${H}" style="width:100%;height:100%;display:block">
                <path d="M50,24 Q340,36 700,10 L700,98 Q340,72 50,84 Z" fill="#dbeafe" stroke="#0284c7" stroke-width="2"/>
                <path d="M180,44 L180,68 M270,41 L270,71 M380,36 L380,75" stroke="#0284c7" stroke-width="3"/>
                <text x="610" y="56" text-anchor="middle" font-size="11" font-weight="800" fill="#0369a1">⬅ 东海潮波涌入（宽100km）</text>
                <text x="190" y="56" text-anchor="middle" font-size="11" font-weight="800" fill="#be123c">河口骤窄束高 → 涌潮高 ${hPeak} m！</text>
                <text x="380" y="108" text-anchor="middle" font-size="9.5" fill="#475569">八月十八朔望大潮 + 外宽内窄喇叭口 + 夏秋东南季风推波 + 河口拦门沙浅滩</text>
              </svg>`);
          }
        } else if (tab === 'mech') {
          layout.setProfileHTML(`
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;height:100%;align-items:center;font-size:11px;color:#1e293b">
              <div style="padding:8px 10px;border-radius:8px;background:#f0f9ff;border:1px solid #bae6fd;line-height:1.5">
                <div style="font-weight:800;color:#0369a1">🌕 为何地球向月面与背月面同时涨潮？</div>
                <div style="margin-top:3px">向月面因<b>月球引力 &gt; 惯性离心力</b>隆起；背月面因<b>惯性离心力 &gt; 月球引力</b>同样向外隆起！故地球自转一周（24h）港口经历 2 次高潮与 2 次低潮。</div>
              </div>
              <div style="padding:8px 10px;border-radius:8px;background:#f0fdf4;border:1px solid #bbf7d0;line-height:1.5">
                <div style="font-weight:800;color:#166534">🌊 潮汐与水循环的人类利用</div>
                <div style="margin-top:3px">巨轮<b>乘高潮进港</b>、退潮滩涂赶海养殖、大潮差海湾建潮汐电站；城市铺设<b>透水砖/下凹绿地</b>增加下渗缓解内涝。</div>
              </div>
            </div>`);
        } else {
          layout.setProfileHTML(`
            <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;height:100%;align-items:stretch;font-size:10.5px;color:#1e293b">
              <div style="padding:7px 9px;border-radius:8px;background:#fffbeb;border:1px solid #fde68a">
                <div style="font-weight:800;color:#b45309">🌕 朔望大潮（初一 / 十五）</div>
                <div style="margin-top:3px;color:#475569">日地月共线（0°/180°），太阳与月球引潮力方向一致叠加，潮差最大！</div>
              </div>
              <div style="padding:7px 9px;border-radius:8px;background:#f8fafc;border:1px solid #cbd5e1">
                <div style="font-weight:800;color:#475569">🌓 两弦小潮（初八 / 廿三）</div>
                <div style="margin-top:3px;color:#475569">日地月呈 90° 直角，太阳与月球引潮力相互抵消，潮差最小。</div>
              </div>
              <div style="padding:7px 9px;border-radius:8px;background:#f0f9ff;border:1px solid #bae6fd">
                <div style="font-weight:800;color:#0369a1">🧂 极值海域记忆</div>
                <div style="margin-top:3px;color:#475569">红海(&gt;40‰副高强蒸发无河注入)最高；波罗的海(&lt;10‰高纬低蒸发多河注入)最低！</div>
              </div>
            </div>`);
        }
      }

      function updateHUDAndGauge() {
        if (state.sceneMode === 'tides_orbit') {
          const lm = getLunarMeta(state.lunarDay);
          const curTheta = ((state.earthHour - 12) / 24) * Math.PI * 2;
          const curNorm = evalTideDelta(curTheta, lm.angle) / 0.82;
          const tideHeight = (2.5 + curNorm * (lm.maxRange / 2)).toFixed(1);
          const tideStatus = curNorm > 0.45 ? '高潮窗口(宜乘潮进港)' : curNorm < -0.45 ? '低潮滩涂(宜退潮赶海)' : '涨落过渡(宜潮汐发电)';
          const hh = String(Math.floor(state.earthHour)).padStart(2, '0');
          const mm = String(Math.floor((state.earthHour % 1) * 60)).padStart(2, '0');
          layout.setHeading('潮汐运动 · 日地月引潮椭球', '初一/十五共线叠加成大潮 · 初八/廿三直角抵消成小潮');
          layout.setCompass('🧭 日地月几何 · 1日2次潮汐');
          layout.setProfileMeta(`${lm.icon} 农历${Math.round(state.lunarDay)}日(${lm.phaseName}) · 最大潮差 ${lm.maxRange.toFixed(1)}m`);
          layout.setLegend([{ dot: '#38bdf8', label: '月球引潮椭球' }, { dot: '#fde047', label: '太阳引潮力' }, { dot: '#ef4444', label: '观测港口位置' }]);
          layout.setScrubber({ min: 0, max: 24, step: 0.2, value: Number(state.earthHour.toFixed(1)), label: '观测港地方时', valText: `${hh}:${mm}`, extraText: state.lunarDay === 15 ? '🌓 切上弦小潮' : '🌕 切满月大潮' });
          layout.setProbeHTML(`
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:3px">
              <span style="font-size:12.5px;font-weight:800;color:#173d28">${lm.icon} 农历${Math.round(state.lunarDay)}日 · ${lm.phaseName}</span>
              <span style="font-size:11px;font-weight:700;padding:1px 6px;border-radius:99px;background:#f0f9ff;color:#0369a1">${hh}:${mm} · ${tideHeight}m</span>
            </div>
            <div style="font-size:11px;color:#475569;line-height:1.4">潮差 <b>${lm.maxRange.toFixed(1)}m</b> · ${tideStatus}</div>
          `);
          const gaugeHost = inspectorEl.querySelector('#tw-gauge-host');
          if (gaugeHost) gaugeHost.innerHTML = buildTideCurveSVG();
          const hrLbl = inspectorEl.querySelector('#tw-hr-v');
          if (hrLbl) hrLbl.textContent = `${hh}:${mm}`;
          const hrRng = inspectorEl.querySelector('#tw-hr');
          if (hrRng) hrRng.value = state.earthHour.toFixed(1);
        } else if (state.sceneMode === 'qiantang_bore') {
          const hPeak = (1.8 + (state.boreTidePower / 100) * 2.4 + (state.boreMonsoon / 100) * 1.4).toFixed(1);
          layout.setHeading('钱塘江大潮 · 喇叭口涌潮', '八月十八天文大潮 × 外宽内窄河口束窄 × 东南季风推波');
          layout.setCompass('🧭 东海涌入 ⬅ 杭州湾喇叭口');
          layout.setProfileMeta(`估算涌潮高度 ${hPeak} m · 天文潮 ${state.boreTidePower}% · 季风 ${state.boreMonsoon}%`);
          layout.setLegend([{ dot: '#0284c7', label: '涌潮波头' }, { dot: '#2d6a40', label: '喇叭口两岸' }, { dot: '#f59e0b', label: '东南季风推力' }]);
          layout.setScrubber({ min: 35, max: 100, step: 1, value: state.boreTidePower, label: '天文潮强度', valText: `${state.boreTidePower}%`, extraText: '' });
          layout.setProbeHTML(`
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:3px">
              <span style="font-size:12.5px;font-weight:800;color:#173d28">🌊 杭州湾钱塘江涌潮</span>
              <span style="font-size:11px;font-weight:700;padding:1px 6px;border-radius:99px;background:#fef2f2;color:#dc2626">浪高 ${hPeak} m</span>
            </div>
            <div style="font-size:11px;color:#475569;line-height:1.4">四大成因：朔望大潮 + 喇叭口束窄 + 东南季风 + 拦门沙浅滩</div>
          `);
        } else if (state.sceneMode === 'water_cycle') {
          const infilPct = Math.round(Math.max(8, (100 - state.urbanHardening * 0.78) * (0.5 + state.vegCover / 200)));
          const floodRisk = state.urbanHardening >= 65 ? '🔴 极高(城市看海!)' : state.urbanHardening >= 35 ? '🟡 中等' : '🟢 低(海绵下渗)';
          layout.setHeading('海陆间水循环 · 海绵城市实验', '蒸发 → 水汽输送 → 降水 → 地表径流 / 下渗 / 地下径流');
          layout.setCompass('🧭 内陆山地 ⇄ 海洋水汽循环');
          layout.setProfileMeta(`硬化率 ${state.urbanHardening}% · 植被 ${state.vegCover}% · 下渗率 ${infilPct}%`);
          layout.setLegend([{ dot: '#38bdf8', label: '海洋蒸发/水汽' }, { dot: '#0284c7', label: '地表/地下径流' }, { dot: '#16a34a', label: '林地涵养下渗' }, { dot: '#ef4444', label: '硬化内涝区' }]);
          layout.setScrubber({ min: 0, max: 100, step: 1, value: state.urbanHardening, label: '城市硬化率', valText: `${state.urbanHardening}%`, extraText: state.urbanHardening > 50 ? '🌿 切海绵城市' : '🏙️ 切硬化内涝' });
          layout.setProbeHTML(`
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:3px">
              <span style="font-size:12.5px;font-weight:800;color:#173d28">💧 城市水循环监测</span>
              <span style="font-size:11px;font-weight:700;padding:1px 6px;border-radius:99px;background:#eaf3ec;color:#1f5e3b">下渗 ${infilPct}%</span>
            </div>
            <div style="font-size:11px;color:#475569;line-height:1.4">内涝风险：<b>${floodRisk}</b>（拖动硬化率看洪峰线暴涨！）</div>
          `);
        } else {
          const absL = Math.abs(state.probeLat);
          const temp = (27.5 * Math.cos((absL * Math.PI) / 145)).toFixed(1);
          const sal = (34.6 + 1.65 * Math.exp(-Math.pow((absL - 28) / 14, 2)) - 2.2 * Math.pow(absL / 60, 2.4)).toFixed(2);
          const den = (1022.5 + 4.5 * Math.pow(absL / 60, 1.5)).toFixed(1);
          const latStr = state.probeLat >= 0 ? `${state.probeLat}°N` : `${-state.probeLat}°S`;
          layout.setHeading('海水温度 · 盐度 · 密度 3D', '表层盐度呈±30°副热带双峰「马鞍型」分布');
          layout.setCompass('🧭 60°S ⇄ 0°赤道 ⇄ 60°N');
          layout.setProfileMeta(`纬度 ${latStr} · 水温 ${temp}℃ · 盐度 ${sal}‰ · 密度 ${den}`);
          layout.setLegend([{ dot: '#ef4444', label: '表层水温' }, { dot: '#0284c7', label: '盐度(马鞍曲线)' }, { dot: '#7c3aed', label: '海水密度' }]);
          layout.setScrubber({ min: -60, max: 60, step: 2, value: state.probeLat, label: '探测纬度', valText: latStr, extraText: '' });
          layout.setProbeHTML(`
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:3px">
              <span style="font-size:12.5px;font-weight:800;color:#173d28">🌡️ 表层海水纬度测点</span>
              <span style="font-size:11px;font-weight:700;padding:1px 6px;border-radius:99px;background:#f0f9ff;color:#0369a1">${latStr}</span>
            </div>
            <div style="font-size:11px;color:#475569;line-height:1.4">水温 <b>${temp}℃</b> · 盐度 <b>${sal}‰</b> · 密度 <b>${den} kg/m³</b></div>
          `);
        }
        renderLinked2D();
      }

      function rebuildActiveScene() {
        if (state.sceneMode === 'tides_orbit') buildTidesOrbitScene();
        else if (state.sceneMode === 'qiantang_bore') buildQiantangBoreScene();
        else if (state.sceneMode === 'water_cycle') buildWaterCycleScene();
        else buildOceanPropsScene();
        updateHUDAndGauge();
        renderInspector();
      }

      function renderInspector() {
        const isOrbit = state.sceneMode === 'tides_orbit';
        const isBore = state.sceneMode === 'qiantang_bore';
        const isCycle = state.sceneMode === 'water_cycle';
        const isProps = state.sceneMode === 'ocean_props';

        inspectorEl.innerHTML = `
          <div class="panel-card">
            <div class="panel-title"><span>📘 人教版必修一 · 第3章《地球上的水》</span></div>
            <div class="chip-grid" id="tw-mode-chips">
              <button class="btn-chip ${isOrbit ? 'active' : ''}" data-m="tides_orbit">🌕 潮汐运动 3D</button>
              <button class="btn-chip ${isBore ? 'active' : ''}" data-m="qiantang_bore">🌊 钱塘江大潮 3D</button>
              <button class="btn-chip ${isCycle ? 'active' : ''}" data-m="water_cycle">💧 水循环全过程 3D</button>
              <button class="btn-chip ${isProps ? 'active' : ''}" data-m="ocean_props">🌡️ 海水温盐密 3D</button>
            </div>
          </div>

          ${isOrbit ? `
            <div class="panel-card">
              <div class="panel-title"><span>🌕 农历大小潮一键定位（参照课本原图）</span></div>
              <div class="chip-grid" id="tw-lunar-presets">
                <button class="btn-chip ${state.lunarDay <= 2 ? 'active' : ''}" data-d="1">🌑 初一新月 · 大潮</button>
                <button class="btn-chip ${state.lunarDay >= 7 && state.lunarDay <= 9 ? 'active' : ''}" data-d="8">🌓 初八上弦 · 小潮</button>
                <button class="btn-chip ${state.lunarDay >= 14 && state.lunarDay <= 16 ? 'active' : ''}" data-d="15">🌕 十五满月 · 大潮</button>
                <button class="btn-chip ${state.lunarDay >= 22 && state.lunarDay <= 24 ? 'active' : ''}" data-d="23">🌗 廿三下弦 · 小潮</button>
              </div>
              <div class="control-row" style="margin-top:8px">
                <div class="control-label"><span>农历日期（月球公转位置）</span><span class="control-val" id="tw-day-v">农历 ${Math.round(state.lunarDay)} 日</span></div>
                <input type="range" id="tw-day" min="1" max="30" step="0.5" value="${state.lunarDay}"/>
              </div>
              <div class="control-row">
                <div class="control-label"><span>地球自转时刻（观测港1日2次潮汐）</span><span class="control-val" id="tw-hr-v">${String(Math.floor(state.earthHour)).padStart(2, '0')}:00</span></div>
                <input type="range" id="tw-hr" min="0" max="24" step="0.2" value="${state.earthHour}"/>
              </div>
              <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px">
                <button class="btn btn-sm" id="tw-cam-wide">🔭 日地月全景</button>
                <button class="btn btn-sm" id="tw-cam-top">⬆️ 课本俯视平面图</button>
                <button class="btn btn-sm" id="tw-cam-close">🔍 引潮椭球特写</button>
              </div>
              <div style="display:flex;gap:10px;flex-wrap:wrap;font-size:11.5px;margin-top:6px">
                <label style="cursor:pointer"><input type="checkbox" id="tw-arot" ${state.autoRotate ? 'checked' : ''}/> 地球自转演示</label>
                <label style="cursor:pointer"><input type="checkbox" id="tw-amoon" ${state.autoOrbitMoon ? 'checked' : ''}/> 月球公转演示</label>
                <label style="cursor:pointer"><input type="checkbox" id="tw-fvec" ${state.showForces ? 'checked' : ''}/> 引潮力/离心力箭头</label>
                <label style="cursor:pointer"><input type="checkbox" id="tw-sring" ${state.showSunRing ? 'checked' : ''}/> 太阳引潮虚线</label>
              </div>
            </div>
            <div class="panel-card">
              <div class="panel-title"><span>📈 观测港 24 小时实时潮位涨落曲线</span></div>
              <div id="tw-gauge-host">${buildTideCurveSVG()}</div>
              <div style="font-size:11.5px;color:var(--text-secondary);line-height:1.5;margin-top:6px">
                <strong>为什么一天有两次涨落？</strong> 地球向月面因<strong>月球引力 &gt; 惯性离心力</strong>隆起；背月面因<strong>惯性离心力 &gt; 月球引力</strong>同样隆起！地球自转一周（24h），海岸港口先后穿过 2 个高潮峰与 2 个低潮谷（白天为潮、夜晚为汐）。
              </div>
            </div>
          ` : ''}

          ${isBore ? `
            <div class="panel-card">
              <div class="panel-title"><span>🌊 钱塘江大潮物理参数控制</span></div>
              <div class="control-row">
                <div class="control-label"><span>天文潮引潮力（初一/十五大潮）</span><span class="control-val" id="tw-bp-v">${state.boreTidePower}%</span></div>
                <input type="range" id="tw-bp" min="35" max="100" value="${state.boreTidePower}"/>
              </div>
              <div class="control-row">
                <div class="control-label"><span>夏秋东南季风助推风力</span><span class="control-val" id="tw-bm-v">${state.boreMonsoon}%</span></div>
                <input type="range" id="tw-bm" min="0" max="100" value="${state.boreMonsoon}"/>
              </div>
              <div style="font-size:11.5px;color:var(--text-secondary);line-height:1.55;margin-top:6px">
                <strong>课本四大成因闭环：</strong>① 农历八月十八日地月共线形成天文大潮；② 杭州湾<strong>外宽内窄喇叭状河口</strong>，潮水涌入急剧束窄抬高；③ 夏秋<strong>东南季风</strong>与潮向一致推波助澜；④ 河口拦门沙浅滩抬高波头。
              </div>
            </div>
          ` : ''}

          ${isCycle ? `
            <div class="panel-card">
              <div class="panel-title"><span>🏙️ 人类活动干预实验（海绵城市 vs 城市看海）</span></div>
              <div class="control-row">
                <div class="control-label"><span>城市不透水硬化率</span><span class="control-val" id="tw-uh-v">${state.urbanHardening}%</span></div>
                <input type="range" id="tw-uh" min="0" max="100" value="${state.urbanHardening}"/>
              </div>
              <div class="control-row">
                <div class="control-label"><span>流域植被覆盖率</span><span class="control-val" id="tw-vc-v">${state.vegCover}%</span></div>
                <input type="range" id="tw-vc" min="10" max="100" value="${state.vegCover}"/>
              </div>
              <div style="font-size:11.5px;color:var(--text-secondary);line-height:1.55;margin-top:6px">
                拖高「硬化率」即可在 3D 剖面直观看到：<strong>下渗蓝色粒子骤减 → 地表径流暴涨 → 城区出现积水内涝</strong>！人类改造地表径流与下渗，正是“海绵城市”透水砖与下凹绿地的地理原理。
              </div>
            </div>
          ` : ''}

          ${isProps ? `
            <div class="panel-card">
              <div class="panel-title"><span>🌡️ 纬度探针 × 马鞍型盐度曲线解析</span></div>
              <div class="control-row">
                <div class="control-label"><span>拖动 3D 纬度探针</span><span class="control-val" id="tw-lat-v">${state.probeLat >= 0 ? `${state.probeLat}°N` : `${-state.probeLat}°S`}</span></div>
                <input type="range" id="tw-lat" min="-60" max="60" step="2" value="${state.probeLat}"/>
              </div>
              <div style="font-size:11.5px;color:var(--text-secondary);line-height:1.55;margin-top:6px">
                <strong>为什么全球盐度呈“马鞍型”双峰？</strong><br/>
                • <strong>±30° 副热带最高</strong>：副高控制晴热少雨，蒸发量远大于降水量（如红海 &gt;40‰）。<br/>
                • <strong>0° 赤道略低</strong>：虽高温强蒸发，但赤道对流雨极丰沛稀释海水。<br/>
                • <strong>±60° 高纬最低</strong>：低温低蒸发 + 融冰与入海淡水稀释（如波罗的海 &lt;10‰）。
              </div>
            </div>
          ` : ''}

          <div class="panel-card">
            <div class="panel-title"><span>🎯 必修一高考答题模板（潮汐与水循环）</span></div>
            <div style="font-size:11.5px;line-height:1.55;color:var(--text-secondary)">
              • <strong>潮汐人类利用：</strong>大型货轮「乘潮进港」、退潮露滩涂「赶海与贝类养殖」、大潮差海湾建「潮汐能电站」。<br/>
              • <strong>3D 定点打笔记：</strong>点击顶栏「📍 定点打笔记」可直接在 3D 地球、钱塘江口或水循环剖面上钉住个人复习笔记！
            </div>
          </div>`;

        inspectorEl.querySelectorAll('#tw-mode-chips [data-m]').forEach((b) => {
          b.onclick = () => { state.sceneMode = b.dataset.m; rebuildActiveScene(); };
        });

        if (isOrbit) {
          inspectorEl.querySelectorAll('#tw-lunar-presets [data-d]').forEach((b) => {
            b.onclick = () => {
              state.lunarDay = Number(b.dataset.d);
              state.autoOrbitMoon = false;
              updateTidesOrbitGeometry(); updateHUDAndGauge(); renderInspector();
            };
          });
          inspectorEl.querySelector('#tw-day').oninput = (e) => {
            state.lunarDay = Number(e.target.value);
            inspectorEl.querySelector('#tw-day-v').textContent = `农历 ${Math.round(state.lunarDay)} 日`;
            updateTidesOrbitGeometry(); updateHUDAndGauge();
          };
          inspectorEl.querySelector('#tw-hr').oninput = (e) => {
            state.earthHour = Number(e.target.value);
            state.autoRotate = false;
            inspectorEl.querySelector('#tw-arot').checked = false;
            updateTidesOrbitGeometry(); updateHUDAndGauge();
          };
          inspectorEl.querySelector('#tw-cam-wide').onclick = () => { camera.position.set(1.0, 12.8, 19.2); controls.target.set(0.9, 0, 0); controls.update(); };
          inspectorEl.querySelector('#tw-cam-top').onclick = () => { camera.position.set(1.0, 17.8, 0.25); controls.target.set(1.0, 0, 0); controls.update(); };
          inspectorEl.querySelector('#tw-cam-close').onclick = () => { camera.position.set(0.3, 4.6, 6.2); controls.target.set(0, 0, 0); controls.update(); };
          inspectorEl.querySelector('#tw-arot').onchange = (e) => { state.autoRotate = e.target.checked; };
          inspectorEl.querySelector('#tw-amoon').onchange = (e) => { state.autoOrbitMoon = e.target.checked; };
          inspectorEl.querySelector('#tw-fvec').onchange = (e) => { state.showForces = e.target.checked; updateTidesOrbitGeometry(); };
          inspectorEl.querySelector('#tw-sring').onchange = (e) => { state.showSunRing = e.target.checked; updateTidesOrbitGeometry(); };
        }
        if (isBore) {
          inspectorEl.querySelector('#tw-bp').oninput = (e) => { state.boreTidePower = Number(e.target.value); inspectorEl.querySelector('#tw-bp-v').textContent = `${e.target.value}%`; updateHUDAndGauge(); };
          inspectorEl.querySelector('#tw-bm').oninput = (e) => { state.boreMonsoon = Number(e.target.value); inspectorEl.querySelector('#tw-bm-v').textContent = `${e.target.value}%`; updateHUDAndGauge(); };
        }
        if (isCycle) {
          inspectorEl.querySelector('#tw-uh').oninput = (e) => { state.urbanHardening = Number(e.target.value); inspectorEl.querySelector('#tw-uh-v').textContent = `${e.target.value}%`; buildWaterCycleScene(); updateHUDAndGauge(); };
          inspectorEl.querySelector('#tw-vc').oninput = (e) => { state.vegCover = Number(e.target.value); inspectorEl.querySelector('#tw-vc-v').textContent = `${e.target.value}%`; buildWaterCycleScene(); updateHUDAndGauge(); };
        }
        if (isProps) {
          inspectorEl.querySelector('#tw-lat').oninput = (e) => {
            state.probeLat = Number(e.target.value);
            inspectorEl.querySelector('#tw-lat-v').textContent = state.probeLat >= 0 ? `${state.probeLat}°N` : `${-state.probeLat}°S`;
            if (dynRefs.probePlane) dynRefs.probePlane.position.x = (state.probeLat / 60) * 5.5;
            updateHUDAndGauge();
          };
        }
      }

      window.GeoLab.bindLiveCustomizer({
        moduleId: 'tide-water-3d',
        moduleName: '必修一第3章 · 潮汐与水循环 3D',
        placeholder: '如：切大潮 / 切上弦小潮 / 钱塘江大潮 / 演示水循环城市内涝 / 盐度马鞍曲线',
        quickChips: [
          { label: '🌕 十五满月大潮', cmd: '十五大潮' },
          { label: '🌓 初八上弦小潮', cmd: '上弦小潮' },
          { label: '🌊 钱塘江大潮', cmd: '钱塘江大潮' },
          { label: '💧 水循环+城市看海', cmd: '城市内涝' },
          { label: '🌡️ 海水温盐密', cmd: '盐度曲线' },
        ],
        onReset: () => { state.sceneMode = 'tides_orbit'; state.lunarDay = 15; state.autoRotate = true; rebuildActiveScene(); },
        onCommand: (text) => {
          if (/钱塘/.test(text)) { state.sceneMode = 'qiantang_bore'; rebuildActiveScene(); return { handled: true, msg: '🌊 已切换至钱塘江喇叭口涌潮 3D 动态剖面！' }; }
          if (/水循环|内涝|海绵/.test(text)) {
            state.sceneMode = 'water_cycle';
            if (/内涝|看海|硬化/.test(text)) state.urbanHardening = 88;
            if (/海绵/.test(text)) state.urbanHardening = 12;
            rebuildActiveScene();
            return { handled: true, msg: '💧 已切换至 3D 水循环剖面并调整城市硬化率！' };
          }
          if (/盐度|温度|密度|马鞍|海水性质/.test(text)) { state.sceneMode = 'ocean_props'; rebuildActiveScene(); return { handled: true, msg: '🌡️ 已切换至海水温盐密 3D 马鞍曲线剖面！' }; }
          if (/小潮|上弦/.test(text)) { state.sceneMode = 'tides_orbit'; state.lunarDay = 8; rebuildActiveScene(); return { handled: true, msg: '🌓 已切换至初八上弦月·小潮（日地月 90° 引力抵消）！' }; }
          if (/下弦/.test(text)) { state.sceneMode = 'tides_orbit'; state.lunarDay = 23; rebuildActiveScene(); return { handled: true, msg: '🌗 已切换至廿三下弦月·小潮！' }; }
          if (/新月|初一/.test(text)) { state.sceneMode = 'tides_orbit'; state.lunarDay = 1; rebuildActiveScene(); return { handled: true, msg: '🌑 已切换至初一新月·大潮（日地月共线引力叠加）！' }; }
          if (/大潮|满月|十五/.test(text)) { state.sceneMode = 'tides_orbit'; state.lunarDay = 15; rebuildActiveScene(); return { handled: true, msg: '🌕 已切换至十五满月·大潮（引潮椭球拉至最长）！' }; }
          return { handled: false };
        },
      });

      rebuildActiveScene();
      return () => stage.dispose();
    },
  });
})();
