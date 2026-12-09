/* PEP Compulsory 1 Chapter 6: High-Contrast Stormy 3D Typhoon Spiral + Dark-Contrast Landslide & Boulder Debris Flow Escape + Earthquake & 3S */
(function () {
  window.GeoLab.registerModule({
    id: 'natural-disasters-3d',
    title: '必修一第6章 · 台风立体结构 × 高对比滑坡泥石流逃生 × 地震与 3S 防灾 3D',
    shortTitle: '自然灾害与3S 3D',
    subtitle: '台风眼晴朗无风×眼墙狂风暴雨 · 深色高对比滑坡滑动面/巨石泥石流与科学逃生 · 3S协同',
    category: '3d',
    icon: '🌪️',
    badge: '必修一',
    badgeClass: 'd3',
    pill: '人教版必修一第6章 · 高对比度写实自然灾害动态演示',
    mount({ stageEl, hudEl, inspectorEl }) {
      hudEl.innerHTML = '';

      const state = {
        mode: 'typhoon', // 'typhoon' | 'debris_landslide' | 'seismic_3s'
        hemisphere: 'N',
        stormLevel: 85,
        rainTrigger: 82,
        showEscape: true,
        showLabels: true,
        playing: false,
        savedGroupA: null,
      };

      const layout = window.GeoLab.createScientific3DLayout(stageEl, {
        heading: '自然灾害与 3S 防灾沙盘',
        subtitle: '高对比防灾可视化 · 实时联动风压M型曲线、垂直逃生向量与 3S 分工',
        stageBg: '#0b1424',
        compass: '🧭 灾害预警 × 逃生方向',
        profileTitle: '📊 灾害剖面结构与预警阈值联动',
        playLabel: '▶ 强度演进',
        scrubLabel: '台风风力',
        min: 30, max: 100, step: 1, value: state.stormLevel, valText: `${state.stormLevel}%`,
        tabs: [
          { id: 'struct', label: '结构剖面' },
          { id: 'threshold', label: '致灾阈值' },
          { id: 'escape', label: '逃生与3S' },
        ],
        toggles: [
          { id: 'labels', label: '引线标注', active: true },
          { id: 'escape', label: '逃生箭头', active: true },
        ],
        onCamera: (c) => applyCam(c),
        onToggle: (id, act) => {
          if (id === 'labels') { state.showLabels = act; rebuild(); }
          if (id === 'escape') { state.showEscape = act; if (dyn.escapeGroup) dyn.escapeGroup.visible = act; renderInspector(); }
        },
        onTabChange: () => renderLinked2D(),
        onScrub: (v) => {
          state.playing = false;
          layout.setScrubber({ playText: '▶ 强度演进', valText: `${v}%` });
          if (state.mode === 'typhoon') {
            state.stormLevel = v;
            const sl = inspectorEl.querySelector('#nd-sl'); const vl = inspectorEl.querySelector('#nd-sl-v');
            if (sl) sl.value = v; if (vl) vl.textContent = `${v}%`;
          } else if (state.mode === 'debris_landslide') {
            state.rainTrigger = v;
            const sl = inspectorEl.querySelector('#nd-rt'); const vl = inspectorEl.querySelector('#nd-rt-v');
            if (sl) sl.value = v; if (vl) vl.textContent = `${v}%`;
          }
          updateHUD();
        },
        onPlayToggle: () => {
          state.playing = !state.playing;
          layout.setScrubber({ playText: state.playing ? '⏸ 暂停' : '▶ 强度演进' });
        },
      });

      const stage = window.GeoLab.createThreeStage(layout.hostEl, {
        bgHex: 0x0b1526,
        studioDome: true,
        skyTop: '#070e1b',
        skyMid: '#122036',
        skyBottom: '#070c16',
        defaultLights: false,
        cameraPos: [0.8, 5.6, 10.2],
        target: [0, 0.8, 0],
        fov: 40,
        exposure: 0.92,
      });
      const { scene, camera, controls } = stage;

      function applyCam(mode) {
        layout.setActiveCam(mode);
        if (mode === 'iso') { camera.position.set(1.0, 5.6, 10.2); controls.target.set(0, 0.9, 0); }
        else if (mode === 'front') { camera.position.set(0, 2.2, 12.0); controls.target.set(0, 1.0, 0); }
        else { camera.position.set(0, 12.8, 2.0); controls.target.set(0, 0.3, 0); }
        controls.update();
      }

      const make3DLabel = (txt, opts = {}) => {
        if (!state.showLabels) return new THREE.Group();
        return window.GeoLab.make3DLabel(txt, Object.assign({
          theme: 'paper',
          dotColor: opts.border || '#0284c7',
          border: opts.border || '#0284c7',
          fontSize: 21,
          scale: 0.0056,
        }, opts, { fontSize: 21, scale: 0.0056 }));
      };

      // Controlled stormy high-contrast lighting (deep shadows, crisp silhouette separation — NEVER washed-out!)
      const hemi = new THREE.HemisphereLight(0x94a3b8, 0x090d16, 0.36);
      scene.add(hemi);
      const keyLight = new THREE.DirectionalLight(0xe2e8f0, 1.02);
      keyLight.position.set(10, 11, 7);
      keyLight.castShadow = true;
      scene.add(keyLight);
      const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.38);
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
      // SCENE 1: 3D TYPHOON SPIRAL CLOUD WALL + CALM EYE + RAINBANDS
      // =========================================================================
      function buildTyphoonScene() {
        clearWorld();
        keyLight.intensity = 1.05;
        camera.position.set(0.6, 5.8, 9.8);
        controls.target.set(0, 1.1, 0);
        controls.update();

        const sea = new THREE.Mesh(
          new THREE.CylinderGeometry(5.6, 5.6, 0.35, 48),
          new THREE.MeshPhysicalMaterial({ color: 0x083358, emissive: 0x041e36, emissiveIntensity: 0.25, roughness: 0.22 })
        );
        sea.position.y = -0.18;
        worldGroup.add(sea);

        const spinGroup = new THREE.Group();
        const dir = state.hemisphere === 'N' ? 1 : -1;
        const cloudMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.92, transparent: true, opacity: 0.9 });
        const darkWallMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.94, transparent: true, opacity: 0.95 });

        for (let i = 0; i < 18; i++) {
          const a = (i / 18) * Math.PI * 2;
          const r = 1.25;
          for (let h = 0; h < 3; h++) {
            const sp = new THREE.Mesh(new THREE.SphereGeometry(0.42 + h * 0.14, 12, 10), h === 0 ? darkWallMat : cloudMat);
            sp.position.set(Math.cos(a) * (r + h * 0.22), 0.75 + h * 0.85, Math.sin(a) * (r + h * 0.22));
            spinGroup.add(sp);
          }
        }
        for (let arm = 0; arm < 4; arm++) {
          const baseA = (arm / 4) * Math.PI * 2;
          for (let k = 0; k < 14; k++) {
            const frac = k / 13;
            const r = 1.7 + frac * 3.4;
            const a = baseA - dir * frac * 2.1;
            const puff = new THREE.Mesh(new THREE.SphereGeometry(0.42 - frac * 0.12, 10, 8), cloudMat);
            puff.scale.set(1.25, 0.55, 1.15);
            puff.position.set(Math.cos(a) * r, 2.2 - frac * 0.75, Math.sin(a) * r);
            spinGroup.add(puff);
          }
        }
        worldGroup.add(spinGroup);

        const eyeColumn = new THREE.Mesh(
          new THREE.CylinderGeometry(0.68, 0.68, 3.1, 20, 1, true),
          new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false })
        );
        eyeColumn.position.y = 1.65;
        worldGroup.add(eyeColumn);

        const rainGeo = new THREE.BufferGeometry();
        rainGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(160 * 3), 3));
        worldGroup.add(new THREE.Points(rainGeo, new THREE.PointsMaterial({ color: 0x7dd3fc, size: 0.14, transparent: true, opacity: 0.88 })));

        [
          [0, 3.65, 0, '☀️ 中心台风眼（气压最低 · 下沉无风晴朗！）', '#fde047'],
          [-1.85, 2.95, 0.9, '⛈️ 眼墙旋涡风雨区（狂风暴雨！）', '#fca5a5'],
          [1.85, 1.65, 2.0, state.hemisphere === 'N' ? '🌀 北半球：近地面逆时针辐合 ↺' : '🌀 南半球：近地面顺时针辐合 ↻', '#7dd3fc'],
        ].forEach(([lx, ly, lz, txt, col]) => {
          const lb = make3DLabel(txt, { fontSize: 17, scale: 0.0042, border: col });
          lb.position.set(lx, ly, lz);
          worldGroup.add(lb);
        });

        stage.setPinParent(worldGroup);
        dyn = { spinGroup, rainGeo };
      }

      // =========================================================================
      // SCENE 2: HIGH-CONTRAST DARK STORMY LANDSLIDE & BOULDER DEBRIS FLOW + ESCAPE!
      // =========================================================================
      function buildDebrisLandslideScene() {
        clearWorld();
        keyLight.position.set(-9, 10, 6);
        keyLight.intensity = 0.92;
        camera.position.set(1.2, 5.5, 10.6);
        controls.target.set(0, 0.9, 0);
        controls.update();

        // 1. Deep Rain-Soaked Mountain Terrain Block (DARK forest green + wet slate crags + deep dark-muddy gully!)
        const geo = new THREE.PlaneGeometry(11.6, 8.2, 68, 52);
        geo.rotateX(-Math.PI / 2);
        const pos = geo.attributes.position;
        const colArr = new Float32Array(pos.count * 3);
        const cTmp = new THREE.Color();

        for (let i = 0; i < pos.count; i++) {
          const x = pos.getX(i);
          const z = pos.getZ(i); // -4.1 (peak) -> +4.1 (valley mouth)
          const slopeU = (4.1 - z) / 8.2;
          const gullyDist = Math.abs(x - 0.85);
          // Deep V-shaped mountain gully for dramatic debris-flow confinement!
          const gullyCut = Math.exp(-Math.pow(gullyDist / 1.15, 2)) * 1.65 * slopeU;
          const microRidge = Math.sin(x * 1.4 + z * 0.9) * 0.14 * slopeU;
          const y = Math.max(0.02, slopeU * 4.1 - gullyCut + microRidge);
          pos.setY(i, y);

          if (gullyDist < 0.72) {
            cTmp.setHex(0x2e1c10); // Dark wet muddy gully bed!
          } else if (y > 2.75) {
            cTmp.setHex(0x2d333d); // Wet dark slate rocky crest
          } else {
            // Deep rain-soaked mountain pine green (rich contrast against bright escape arrows & orange slip plane!)
            cTmp.setHex(0x163824).lerp(new THREE.Color(0x214d31), Math.min(1, y / 3.0));
          }
          colArr[i * 3] = cTmp.r; colArr[i * 3 + 1] = cTmp.g; colArr[i * 3 + 2] = cTmp.b;
        }
        geo.setAttribute('color', new THREE.BufferAttribute(colArr, 3));
        geo.computeVertexNormals();
        const mtnMesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.94 }));
        mtnMesh.receiveShadow = true;
        worldGroup.add(mtnMesh);

        // Dark Solid Cutaway Base Skirt sealing the terrain block cleanly
        const plinth = new THREE.Mesh(
          new THREE.BoxGeometry(11.6, 0.7, 8.2),
          new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.9 })
        );
        plinth.position.y = -0.34;
        worldGroup.add(plinth);

        // Dark Storm Clouds Looming Over Mountain Crest
        const stormMat = new THREE.MeshStandardMaterial({ color: 0x263142, roughness: 0.95, transparent: true, opacity: 0.88 });
        [[-2.5, 4.7, -2.5, 1.1], [0.8, 4.9, -2.8, 1.35], [3.2, 4.6, -2.2, 1.0]].forEach(([cx, cy, cz, r]) => {
          const cl = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), stormMat);
          cl.scale.set(1.5, 0.52, 1.1);
          cl.position.set(cx, cy, cz);
          worldGroup.add(cl);
        });

        // 2. HIGH-CONTRAST LANDSLIDE ZONE (Left Slope x = -2.6):
        //    - Glowing Amber-Crimson Slip Plane (滑动面/滑床) sharply visible beneath the sliding rock mass!
        const slipPlane = new THREE.Mesh(
          new THREE.BoxGeometry(2.55, 0.14, 3.8),
          new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xea580c, emissiveIntensity: 0.62, roughness: 0.4 })
        );
        slipPlane.position.set(-2.65, 1.62, 0.15);
        slipPlane.rotation.x = 0.45;
        worldGroup.add(slipPlane);

        //    - Dark Weathered Umber Fractured Landslide Mass (滑坡体) WITH Tilted Pine Trees Riding On Top!
        const slideGroup = new THREE.Group();
        const slideBody = new THREE.Mesh(
          new THREE.BoxGeometry(2.2, 0.78, 2.15),
          new THREE.MeshStandardMaterial({
            map: window.GeoLab.tex.rock('landslide_mass', '#573c28', '#2b1d12', 0.35, 8),
            roughness: 0.94,
          })
        );
        slideGroup.add(slideBody);
        // Tilted "drunken trees" on top of landslide block (classic geological indicator of slope creep!)
        const pineM = new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.9 });
        [[-0.6, 0.65, -0.4], [0.3, 0.65, 0.2], [0.7, 0.65, -0.5]].forEach(([tx, ty, tz]) => {
          const tr = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.58, 7), pineM);
          tr.position.set(tx, ty, tz);
          tr.rotation.x = 0.32; // visibly leaning downhill!
          slideGroup.add(tr);
        });
        slideGroup.rotation.x = 0.45;
        worldGroup.add(slideGroup);

        // Small Valley-Mouth Village Houses (for clear hazard context & scale!)
        const hWall = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.85 });
        const hRoof = new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.85 });
        [[2.1, 3.3], [2.7, 3.55], [-1.3, 3.45]].forEach(([hx, hz]) => {
          const b = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.32, 0.38), hWall);
          b.position.set(hx, 0.28, hz);
          const rf = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.22, 4), hRoof);
          rf.rotation.y = Math.PI / 4; rf.position.set(hx, 0.55, hz);
          worldGroup.add(b, rf);
        });

        // 3. 3D TUMBLING BOULDERS + THICK DARK MUDDY DEBRIS FLOW TORRENT rushing down the gully!
        const mudRibbon = new THREE.Mesh(
          new THREE.BoxGeometry(1.18, 0.24, 7.6),
          new THREE.MeshStandardMaterial({ color: 0x4a2b16, roughness: 0.45, metalness: 0.12 })
        );
        mudRibbon.position.set(0.85, 1.38, 0.05);
        mudRibbon.rotation.x = 0.41;
        worldGroup.add(mudRibbon);

        const boulders = [];
        const bGeo = new THREE.DodecahedronGeometry(0.22, 0);
        const bMat = new THREE.MeshStandardMaterial({ color: 0x5c4636, roughness: 0.88 });
        for (let i = 0; i < 26; i++) {
          const bm = new THREE.Mesh(bGeo, bMat);
          bm.scale.setScalar(0.65 + (i % 4) * 0.32);
          worldGroup.add(bm);
          boulders.push({ mesh: bm, phase: i / 26, lane: ((i % 5) - 2) * 0.2 });
        }

        // Crisp Blue Rainstorm Streaks
        const rainGeo = new THREE.BufferGeometry();
        rainGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(130 * 3), 3));
        worldGroup.add(new THREE.Points(rainGeo, new THREE.PointsMaterial({ color: 0x7dd3fc, size: 0.14, transparent: true, opacity: 0.78 })));

        // 4. HIGH-CONTRAST LUMINOUS ESCAPE ARROWS (Emerald Green Uphill vs Crimson Red Forbidden Downstream!)
        const escapeGroup = new THREE.Group();
        const mkEscArrow = (col, x, y, z, rotY, tiltZ = 0) => {
          const g = new THREE.Group();
          const m = new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.75 });
          const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 1.45, 12), m);
          sh.rotation.z = -Math.PI / 2; sh.position.x = 0.72;
          const hd = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.52, 14), m);
          hd.rotation.z = -Math.PI / 2; hd.position.x = 1.62;
          g.add(sh, hd);
          g.position.set(x, y, z);
          g.rotation.y = rotY;
          g.rotation.z = tiltZ;
          return g;
        };
        // ✅ Perpendicular LEFT & RIGHT uphill slopes!
        escapeGroup.add(mkEscArrow(0x22c55e, 1.25, 1.75, 1.2, 0, 0.25));
        escapeGroup.add(mkEscArrow(0x22c55e, 0.45, 1.75, 1.2, Math.PI, -0.25));
        // ❌ Forbidden running downstream along gully!
        escapeGroup.add(mkEscArrow(0xef4444, 0.85, 0.95, 1.7, -Math.PI / 2, 0));
        escapeGroup.visible = state.showEscape;
        worldGroup.add(escapeGroup);

        [
          [-2.8, 3.25, -0.4, '⛰️ 滑坡体沿橙红「滑动面」整体下滑', '#fb923c'],
          [0.85, 3.8, -2.5, '🌊 沟谷巨石泥石流（陡坡+松散碎屑+暴雨）', '#fbbf24'],
          [2.15, 2.55, 1.2, '✅ 科学逃生：垂直沟谷向两侧高坡跑！', '#4ade80'],
          [0.85, 0.65, 3.75, '❌ 严禁顺沟谷向下游跑！', '#fca5a5'],
        ].forEach(([lx, ly, lz, txt, col]) => {
          const lb = make3DLabel(txt, { fontSize: 17, scale: 0.0042, border: col });
          lb.position.set(lx, ly, lz);
          worldGroup.add(lb);
        });

        stage.setPinParent(worldGroup);
        dyn = { slideGroup, boulders, rainGeo, escapeGroup };
      }

      // =========================================================================
      // SCENE 3: EARTHQUAKE HYPOCENTER/ISOSEISMALS + 3S SATELLITES
      // =========================================================================
      function buildSeismic3SScene() {
        clearWorld();
        keyLight.intensity = 1.0;
        camera.position.set(1.2, 5.2, 10.6);
        controls.target.set(0, 1.2, 0);
        controls.update();

        const crust = new THREE.Mesh(
          new THREE.BoxGeometry(10.2, 2.2, 5.4),
          new THREE.MeshStandardMaterial({ color: 0x2b3444, roughness: 0.9, transparent: true, opacity: 0.88 })
        );
        crust.position.set(0, -1.1, 0);
        const topGround = new THREE.Mesh(
          new THREE.BoxGeometry(10.24, 0.16, 5.44),
          new THREE.MeshStandardMaterial({ color: 0x1d4b2d, roughness: 0.9 })
        );
        topGround.position.set(0, 0.02, 0);
        worldGroup.add(crust, topGround);

        const hypo = new THREE.Mesh(new THREE.SphereGeometry(0.26, 16, 16), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
        hypo.position.set(0, -1.35, 0);
        const depthLine = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.4, 8), new THREE.MeshBasicMaterial({ color: 0xfacc15 }));
        depthLine.position.set(0, -0.65, 0);
        const epi = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 14), new THREE.MeshBasicMaterial({ color: 0xfacc15 }));
        epi.position.set(0, 0.14, 0);
        worldGroup.add(hypo, depthLine, epi);

        const rings = [0xef4444, 0xf97316, 0xfacc15].map((col, idx) => {
          const r = new THREE.Mesh(
            new THREE.RingGeometry(0.6 + idx * 0.9, 0.74 + idx * 0.9, 40),
            new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide, transparent: true, opacity: 0.88 })
          );
          r.rotation.x = -Math.PI / 2;
          r.position.y = 0.13;
          worldGroup.add(r);
          return r;
        });

        function makeSat(x, y, z, col) {
          const g = new THREE.Group();
          const body = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.32, 0.32), new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.45 }));
          const panel = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.04, 0.42), new THREE.MeshStandardMaterial({ color: 0x1d4ed8 }));
          g.add(body, panel);
          g.position.set(x, y, z);
          return g;
        }
        const rsSat = makeSat(-2.6, 3.85, 0, 0x38bdf8);
        const rsCone = new THREE.Mesh(
          new THREE.ConeGeometry(1.65, 3.75, 24, 1, true),
          new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.18, side: THREE.DoubleSide, depthWrite: false })
        );
        rsCone.position.set(-2.6, 1.95, 0);

        const gnssSat = makeSat(2.6, 4.05, 0, 0x22c55e);
        const gnssBeam = new THREE.Line(
          new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(2.6, 4.0, 0), new THREE.Vector3(0, 0.15, 0)]),
          new THREE.LineBasicMaterial({ color: 0x4ade80 })
        );
        worldGroup.add(rsSat, rsCone, gnssSat, gnssBeam);

        [
          [-2.2, 4.55, 0, '📡 RS 遥感卫星（大范围灾情影像监测）', '#7dd3fc'],
          [2.2, 4.75, 0, '🛰️ GNSS 北斗/GPS（精准定位与微形变）', '#4ade80'],
          [0, 1.25, 2.2, '🧠 GIS 空间分析：叠合等震线规划救援', '#c4b5fd'],
          [0, -1.65, 2.8, '💥 震源（地下）→ 震中（1震级、多烈度）', '#fca5a5'],
        ].forEach(([lx, ly, lz, txt, col]) => {
          const lb = make3DLabel(txt, { fontSize: 17, scale: 0.0042, border: col });
          lb.position.set(lx, ly, lz);
          worldGroup.add(lb);
        });

        stage.setPinParent(worldGroup);
        dyn = { rings, rsSat, gnssSat };
      }

      let t = 0;
      stage.setTick((dt) => {
        t += dt;
        if (state.mode === 'typhoon' && dyn.spinGroup) {
          const dir = state.hemisphere === 'N' ? 1 : -1;
          dyn.spinGroup.rotation.y += dt * dir * (0.45 + (state.stormLevel / 100) * 1.1);
          const a = dyn.rainGeo.attributes.position;
          for (let i = 0; i < 160; i++) {
            const u = (t * 1.4 + i * 0.041) % 1;
            const ang = (i * 2.3) + t * dir * 1.8;
            const rad = 1.05 + (i % 12) * 0.25;
            a.setXYZ(i, Math.cos(ang) * rad, 2.6 - u * 2.6, Math.sin(ang) * rad);
          }
          a.needsUpdate = true;
        } else if (state.mode === 'debris_landslide' && dyn.slideGroup) {
          const trig = state.rainTrigger / 100;
          const slideOsc = trig > 0.35 ? ((t * (0.24 + trig * 0.34)) % 1) : 0.05;
          dyn.slideGroup.position.set(-2.65, 2.38 - slideOsc * 0.92, -0.55 + slideOsc * 1.95);

          // Tumbling 3D boulders surging rapidly down the dark ravine!
          dyn.boulders.forEach((b) => {
            const u = (b.phase + t * (0.32 + trig * 0.62)) % 1;
            const z = -3.65 + u * 7.55;
            const slopeU = (4.1 - z) / 8.2;
            const y = Math.max(0.24, slopeU * 2.65 + 0.22);
            b.mesh.position.set(0.85 + b.lane * (0.7 + u * 0.9), y, z);
            b.mesh.rotation.x += dt * (4 + trig * 6);
            b.mesh.rotation.z += dt * 3;
          });

          const ra = dyn.rainGeo.attributes.position;
          for (let i = 0; i < 130; i++) {
            if (state.rainTrigger < 20) { ra.setXYZ(i, 0, -99, 0); continue; }
            const u = (t * 1.65 + i * 0.037) % 1;
            ra.setXYZ(i, -4.5 + (i % 15) * 0.65, 5.2 - u * 4.6, ((i * 7) % 14 - 7) * 0.5);
          }
          ra.needsUpdate = true;
        } else if (state.mode === 'seismic_3s' && dyn.rings) {
          dyn.rings.forEach((r, idx) => {
            const s = 0.85 + ((t * 0.65 + idx * 0.33) % 1) * 0.55;
            r.scale.setScalar(s);
            r.material.opacity = Math.max(0.15, 1.0 - (s - 0.85) * 1.4);
          });
          dyn.rsSat.position.z = Math.sin(t * 0.9) * 1.4;
          dyn.gnssSat.position.z = Math.cos(t * 0.8) * 1.4;
        }
        if (state.playing) {
          if (state.mode === 'typhoon') {
            state.stormLevel = 30 + ((state.stormLevel - 30 + dt * 18) % 70);
            const v = Math.round(state.stormLevel);
            layout.setScrubber({ value: v, valText: `${v}%` });
            if (Math.floor(t * 6) !== Math.floor((t - dt) * 6)) updateHUD();
          } else if (state.mode === 'debris_landslide') {
            state.rainTrigger = (state.rainTrigger + dt * 20) % 100;
            const v = Math.round(state.rainTrigger);
            layout.setScrubber({ value: v, valText: `${v}%` });
            if (Math.floor(t * 6) !== Math.floor((t - dt) * 6)) updateHUD();
          }
        }
      });

      function renderLinked2D() {
        if (layout.isCollapsed()) return;
        const tab = layout.getActiveTab();
        const W = 760, H = 114;
        if (tab === 'struct') {
          if (state.mode === 'typhoon') {
            const pDip = 25 + (state.stormLevel / 100) * 58;
            const wPeak = 18 + (state.stormLevel / 100) * 60;
            layout.setProfileHTML(`
              <svg viewBox="0 0 ${W} ${H}" style="width:100%;height:100%;display:block">
                <rect x="335" y="14" width="90" height="84" fill="#fef9c3" opacity="0.65"/>
                <path d="M50,24 Q240,26 320,44 Q380,${24 + pDip} 440,44 Q520,26 710,24" fill="none" stroke="#0284c7" stroke-width="2.5"/>
                <path d="M50,92 Q250,86 322,${92 - wPeak} Q380,88 438,${92 - wPeak} Q510,86 710,92" fill="none" stroke="#e11d48" stroke-width="2.5"/>
                <text x="380" y="12" text-anchor="middle" font-size="10" font-weight="800" fill="#b45309">☀️ 台风眼（气压最低 · 下沉无风晴朗）</text>
                <text x="275" y="${Math.max(24, 86 - wPeak)}" text-anchor="end" font-size="10" font-weight="800" fill="#be123c">眼墙风速峰值(狂风暴雨)</text>
                <text x="64" y="18" font-size="10" font-weight="700" fill="#0284c7">━ 气压 V 型低谷</text>
                <text x="195" y="18" font-size="10" font-weight="700" fill="#e11d48">━ 风速 M 型双峰</text>
                <text x="380" y="109" text-anchor="middle" font-size="9.5" fill="#475569">${state.hemisphere === 'N' ? '北半球近地面逆时针辐合上升 ↺' : '南半球近地面顺时针辐合上升 ↻'} · 气压中心 ≈ ${Math.round(1010 - state.stormLevel * 0.72)} hPa</text>
              </svg>`);
          } else if (state.mode === 'debris_landslide') {
            layout.setProfileHTML(`
              <svg viewBox="0 0 ${W} ${H}" style="width:100%;height:100%;display:block">
                <polygon points="40,18 220,96 40,96" fill="#475569"/>
                <line x1="78" y1="34" x2="188" y2="82" stroke="#f97316" stroke-width="4"/>
                <rect x="92" y="28" width="54" height="24" transform="rotate(24 92 28)" fill="#7c4a26"/>
                <text x="145" y="18" text-anchor="middle" font-size="10.5" font-weight="800" fill="#c2410c">滑坡：岩土沿橙红滑动面整体下滑</text>
                <path d="M400,16 L510,94 L620,16" fill="none" stroke="#334155" stroke-width="3"/>
                <circle cx="510" cy="84" r="10" fill="#5c3616"/>
                <line x1="510" y1="84" x2="438" y2="48" stroke="#16a34a" stroke-width="3.5"/>
                <line x1="510" y1="84" x2="582" y2="48" stroke="#16a34a" stroke-width="3.5"/>
                <text x="510" y="16" text-anchor="middle" font-size="10.5" font-weight="800" fill="#15803d">✅ 泥石流逃生：垂直沟谷向两侧高坡跑！</text>
                <text x="510" y="109" text-anchor="middle" font-size="9.5" font-weight="700" fill="#b91c1c">❌ 严禁顺沟谷向下游狂奔（泥石流速度远超人类奔跑！）</text>
              </svg>`);
          } else {
            layout.setProfileHTML(`
              <svg viewBox="0 0 ${W} ${H}" style="width:100%;height:100%;display:block">
                <rect x="40" y="54" width="680" height="46" fill="#e2e8f0" rx="4"/>
                <line x1="40" y1="54" x2="720" y2="54" stroke="#1f5e3b" stroke-width="3"/>
                <circle cx="380" cy="88" r="8" fill="#ef4444"/><line x1="380" y1="80" x2="380" y2="54" stroke="#f59e0b" stroke-width="2" stroke-dasharray="3,2"/>
                <circle cx="380" cy="54" r="5" fill="#f59e0b"/>
                <text x="380" y="18" text-anchor="middle" font-size="10.5" font-weight="800" fill="#0369a1">📡 RS(看面监测灾情) + 🛰️ GNSS(精准定位形变) + 🧠 GIS(叠图决策救援)</text>
                <text x="380" y="45" text-anchor="middle" font-size="10" font-weight="800" fill="#b45309">震中（烈度通常最高）</text>
                <text x="380" y="110" text-anchor="middle" font-size="10" font-weight="700" fill="#b91c1c">震源（一次地震只有 1 个震级，但各地烈度不同！）</text>
              </svg>`);
          }
        } else if (tab === 'threshold') {
          const val = state.mode === 'typhoon' ? state.stormLevel : state.rainTrigger;
          const level = val >= 75 ? ['🔴 红色预警（极高风险）', '#dc2626', '#fef2f2'] : val >= 50 ? ['🟠 橙色预警（中高度风险）', '#d97706', '#fffbeb'] : ['🟢 蓝色关注（监测状态）', '#15803d', '#f0fdf4'];
          layout.setProfileHTML(`
            <div style="display:grid;grid-template-columns:1.2fr 1fr;gap:10px;height:100%;align-items:center;font-size:11.5px;color:#1e293b">
              <div style="padding:10px 12px;border-radius:9px;background:${level[2]};border:1.5px solid ${level[1]}">
                <div style="font-weight:800;color:${level[1]};font-size:13px">${level[0]}</div>
                <div style="margin-top:4px;font-size:11px;color:#334155">当前触发指标：<b>${Math.round(val)}%</b> · ${state.mode === 'typhoon' ? `中心风力约 ${Math.round(8 + val * 0.09)} 级，中心气压约 ${Math.round(1010 - val * 0.72)} hPa` : '短时强降雨冲刷松散碎屑并浸润滑动面，当强度超过 60% 极易爆发滑坡泥石流！'}</div>
              </div>
              <div style="padding:9px 11px;border-radius:9px;background:#f8fafc;border:1px solid #cbd5e1;font-size:11px;line-height:1.5">
                <b>防灾减灾黄金三原则：</b><br/>① 监测预警（RS/GNSS）→ ② 工程加固（护坡/排水沟）→ ③ 科学避险（远离陡谷/高空坠物）。
              </div>
            </div>`);
        } else {
          layout.setProfileHTML(`
            <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;height:100%;align-items:stretch;font-size:11px;color:#1e293b">
              <div style="padding:7px 9px;border-radius:8px;background:#f0f9ff;border:1px solid #bae6fd">
                <div style="font-weight:800;color:#0369a1">📡 RS 遥感 = “看得到”</div>
                <div style="margin-top:3px;color:#475569">获取大面积卫星影像，实时监测台风眼路径、洪水淹没范围、火点与植被受灾。</div>
              </div>
              <div style="padding:7px 9px;border-radius:8px;background:#f0fdf4;border:1px solid #bbf7d0">
                <div style="font-weight:800;color:#166534">🛰️ GNSS 北斗 = “定得准”</div>
                <div style="margin-top:3px;color:#475569">提供三维经纬高程坐标与毫米级边坡微形变监测，精准定位救援队位置。</div>
              </div>
              <div style="padding:7px 9px;border-radius:8px;background:#faf5ff;border:1px solid #e9d5ff">
                <div style="font-weight:800;color:#7c3aed">🧠 GIS 系统 = “算得出”</div>
                <div style="margin-top:3px;color:#475569">叠合地形、降雨与人口图层，评估风险等级并规划最优避难与物资救援路线。</div>
              </div>
            </div>`);
        }
      }

      function updateHUD() {
        if (state.mode === 'typhoon') {
          layout.setHeading('自然灾害 · 台风立体螺旋结构', '台风眼晴朗无风 × 眼墙狂风暴雨 × 南北半球地转偏向');
          layout.setProfileMeta(`台风强度 ${Math.round(state.stormLevel)}% · ${state.hemisphere === 'N' ? '北半球逆时针' : '南半球顺时针'}`);
          layout.setLegend([{ dot: '#fde047', label: '台风眼(无风)' }, { dot: '#475569', label: '眼墙旋涡风雨区' }, { dot: '#38bdf8', label: '螺旋雨带' }]);
          layout.setScrubber({ min: 30, max: 100, value: Math.round(state.stormLevel), label: '台风风力', valText: `${Math.round(state.stormLevel)}%` });
          layout.setProbeHTML(`
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:3px">
              <span style="font-size:12.5px;font-weight:800;color:#173d28">🌀 热带气旋（强低压中心）</span>
              <span style="font-size:11px;font-weight:700;padding:1px 6px;border-radius:99px;background:#fef2f2;color:#dc2626">${Math.round(1010 - state.stormLevel * 0.72)} hPa</span>
            </div>
            <div style="font-size:11px;color:#475569;line-height:1.4">${state.hemisphere === 'N' ? '北半球逆时针辐合上升' : '南半球顺时针辐合上升'} · 赤道无地转偏向力不形成台风</div>
          `);
        } else if (state.mode === 'debris_landslide') {
          layout.setHeading('自然灾害 · 滑坡与泥石流逃生', '深色高对比山体 · 橙红滑动面 · 垂直沟谷高坡逃生');
          layout.setProfileMeta(`降雨诱发强度 ${Math.round(state.rainTrigger)}% · ${state.rainTrigger >= 60 ? '高危爆发' : '监测警戒'}`);
          layout.setLegend([{ dot: '#f97316', label: '滑坡滑动面' }, { dot: '#5c4636', label: '巨石泥石流' }, { dot: '#22c55e', label: '✅ 垂直高坡逃生' }, { dot: '#ef4444', label: '❌ 严禁顺沟跑' }]);
          layout.setScrubber({ min: 0, max: 100, value: Math.round(state.rainTrigger), label: '短时暴雨强度', valText: `${Math.round(state.rainTrigger)}%` });
          layout.setProbeHTML(`
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:3px">
              <span style="font-size:12.5px;font-weight:800;color:#173d28">⛰️ 滑坡与泥石流监测</span>
              <span style="font-size:11px;font-weight:700;padding:1px 6px;border-radius:99px;background:${state.rainTrigger >= 60 ? '#fef2f2;color:#dc2626' : '#fefce8;color:#b45309'}">降雨 ${Math.round(state.rainTrigger)}%</span>
            </div>
            <div style="font-size:11px;color:#475569;line-height:1.4">逃生铁律：✅ 垂直沟谷向两侧高坡跑 · ❌ 严禁顺沟向下游跑</div>
          `);
        } else {
          layout.setHeading('自然灾害 · 地震与 3S 协同防灾', '震源与震中 · 一震级多烈度 · RS / GNSS / GIS 协同');
          layout.setProfileMeta('3S 防灾协同 · RS遥感 / GNSS北斗 / GIS空间分析');
          layout.setLegend([{ dot: '#ef4444', label: '震源/极震区' }, { dot: '#38bdf8', label: 'RS遥感扫描' }, { dot: '#22c55e', label: 'GNSS精准定位' }]);
          layout.setProbeHTML(`
            <div style="font-size:12.5px;font-weight:800;color:#173d28;margin-bottom:3px">📡 地震与 3S 协同监测</div>
            <div style="font-size:11px;color:#475569;line-height:1.4">1次地震只有 <b>1个震级</b>，多地有不同 <b>烈度</b>；RS看面、GNSS定点、GIS分析。</div>
          `);
        }
        renderLinked2D();
      }

      function rebuild() {
        if (state.mode === 'typhoon') buildTyphoonScene();
        else if (state.mode === 'debris_landslide') buildDebrisLandslideScene();
        else buildSeismic3SScene();
        updateHUD();
        renderInspector();
      }

      function renderInspector() {
        inspectorEl.innerHTML = `
          <div class="panel-card">
            <div class="panel-title"><span>📘 人教版必修一 · 第6章《自然灾害》</span></div>
            <div class="chip-grid" id="nd-modes">
              <button class="btn-chip ${state.mode === 'typhoon' ? 'active' : ''}" data-m="typhoon">🌀 台风螺旋结构</button>
              <button class="btn-chip ${state.mode === 'debris_landslide' ? 'active' : ''}" data-m="debris_landslide">⛰️ 滑坡与泥石流逃生</button>
              <button class="btn-chip ${state.mode === 'seismic_3s' ? 'active' : ''}" data-m="seismic_3s">📡 地震与 3S 防灾</button>
            </div>
          </div>

          ${state.mode === 'typhoon' ? `
            <div class="panel-card">
              <div class="panel-title"><span>🌀 台风旋转方向与风力调控</span></div>
              <div class="chip-grid" style="margin-bottom:8px">
                <button class="btn-chip ${state.hemisphere === 'N' ? 'active' : ''}" id="nd-hn">北半球（逆时针↺）</button>
                <button class="btn-chip ${state.hemisphere === 'S' ? 'active' : ''}" id="nd-hs">南半球（顺时针↻）</button>
              </div>
              <div class="control-row">
                <div class="control-label"><span>台风风力等级</span><span class="control-val" id="nd-sl-v">${Math.round(state.stormLevel)}%</span></div>
                <input type="range" id="nd-sl" min="30" max="100" value="${Math.round(state.stormLevel)}" style="accent-color:#1f5e3b"/>
              </div>
              <div style="margin-top:8px;padding:7px 9px;border-radius:8px;background:#fefce8;border:1px solid #fde68a;font-size:11.5px;color:#574312;line-height:1.5">
                <b>必考易错：</b>赤道附近地转偏向力为 0 <b>不形成台风</b>；台风眼经过时短暂风停放晴，随后眼墙再次袭来风向反转！
              </div>
            </div>
          ` : ''}

          ${state.mode === 'debris_landslide' ? `
            <div class="panel-card">
              <div class="panel-title"><span>⛈️ 暴雨诱发地质灾害与逃生演示</span></div>
              <div class="control-row">
                <div class="control-label"><span>短时强降雨强度</span><span class="control-val" id="nd-rt-v">${Math.round(state.rainTrigger)}%</span></div>
                <input type="range" id="nd-rt" min="0" max="100" value="${Math.round(state.rainTrigger)}" style="accent-color:#1f5e3b"/>
              </div>
              <div style="margin-top:8px;padding:7px 9px;border-radius:8px;background:#fefce8;border:1px solid #fde68a;font-size:11.5px;color:#574312;line-height:1.55">
                <b>画面区分：</b>左侧深褐岩土块带歪斜树木沿橙红<b>滑动面</b>下滑 = <b>滑坡</b>；右侧陡峻深谷挟带巨石奔涌 = <b>泥石流</b>。
              </div>
            </div>
          ` : ''}

          ${state.mode === 'seismic_3s' ? `
            <div class="panel-card">
              <div class="panel-title"><span>📡 3S 技术防灾秒选口诀</span></div>
              <div style="padding:7px 9px;border-radius:8px;background:#fefce8;border:1px solid #fde68a;font-size:11.5px;color:#574312;line-height:1.55">
                • <b>RS（遥感）</b>：看得到——卫星影像监测淹没/火情。<br/>
                • <b>GNSS（北斗/GPS）</b>：定得准——三维坐标与微形变监测。<br/>
                • <b>GIS（地理信息系统）</b>：算得出——叠图分析与救援路径规划。
              </div>
            </div>
          ` : ''}

          <div class="panel-card">
            <div style="display:flex;gap:6px;flex-wrap:wrap">
              <button class="btn btn-sm" id="nd-reset">↺ 恢复预设</button>
              <button class="btn btn-sm" id="nd-save-a" style="border-color:#1f5e3b;color:#1f5e3b">📌 保存为 A 组对照</button>
            </div>
            ${state.savedGroupA ? `<div style="margin-top:7px;padding:6px 8px;border-radius:7px;background:#fefce8;border:1px solid #fde047;font-size:11px;color:#713f12"><b>📌 A 组快照：</b>${state.savedGroupA}</div>` : ''}
          </div>`;

        inspectorEl.querySelectorAll('#nd-modes [data-m]').forEach((b) => {
          b.onclick = () => { state.mode = b.dataset.m; state.playing = false; layout.setScrubber({ playText: '▶ 强度演进' }); rebuild(); };
        });
        if (state.mode === 'typhoon') {
          inspectorEl.querySelector('#nd-hn').onclick = () => { state.hemisphere = 'N'; rebuild(); };
          inspectorEl.querySelector('#nd-hs').onclick = () => { state.hemisphere = 'S'; rebuild(); };
          inspectorEl.querySelector('#nd-sl').oninput = (e) => { state.stormLevel = Number(e.target.value); inspectorEl.querySelector('#nd-sl-v').textContent = `${e.target.value}%`; updateHUD(); };
        }
        if (state.mode === 'debris_landslide') {
          inspectorEl.querySelector('#nd-rt').oninput = (e) => { state.rainTrigger = Number(e.target.value); inspectorEl.querySelector('#nd-rt-v').textContent = `${e.target.value}%`; updateHUD(); };
        }
        inspectorEl.querySelector('#nd-reset').onclick = () => { state.stormLevel = 85; state.rainTrigger = 82; applyCam('iso'); rebuild(); };
        inspectorEl.querySelector('#nd-save-a').onclick = () => {
          state.savedGroupA = `${state.mode} · ${state.mode === 'typhoon' ? `风力 ${Math.round(state.stormLevel)}%` : `暴雨 ${Math.round(state.rainTrigger)}%`}`;
          renderInspector();
          window.GeoLab.toast('📌 已保存当前防灾状态为 A 组对照！');
        };
      }

      window.GeoLab.bindLiveCustomizer({
        moduleId: 'natural-disasters-3d',
        moduleName: '必修一第6章 · 自然灾害与 3S 3D',
        placeholder: '如：看滑坡与泥石流 / 台风眼 / 切南半球台风 / 地震与3S',
        quickChips: [
          { label: '⛰️ 滑坡与泥石流逃生', cmd: '泥石流' },
          { label: '🌀 台风立体结构', cmd: '台风' },
          { label: '📡 地震与 3S 协同', cmd: '3S' },
        ],
        onReset: () => { state.mode = 'typhoon'; state.hemisphere = 'N'; rebuild(); },
        onCommand: (text) => {
          if (/滑坡|泥石流|逃生/.test(text)) { state.mode = 'debris_landslide'; rebuild(); return { handled: true, msg: '⛰️ 已切至深色高对比滑坡与巨石泥石流逃生 3D！' }; }
          if (/地震|3S|遥感|北斗|GIS/.test(text)) { state.mode = 'seismic_3s'; rebuild(); return { handled: true, msg: '📡 已切至地震等震线与 3S 防灾协同 3D！' }; }
          if (/台风|气旋/.test(text)) { state.mode = 'typhoon'; if (/南半球/.test(text)) state.hemisphere = 'S'; rebuild(); return { handled: true, msg: '🌀 已切至台风 3D 立体螺旋结构！' }; }
          return { handled: false };
        },
      });

      rebuild();
      return () => stage.dispose();
    },
  });
})();
