/* Module 5: Volumetric 3D Thermal Circulation (Clouds + Rain + Curved Streamlines + Waves) & Walker/El Niño Diorama */
(function () {
  window.GeoLab.registerModule({
    id: 'atmosphere-ocean-3d',
    title: '大气热力环流 × 厄尔尼诺海-气耦合 3D 立体流场',
    shortTitle: '大气与海气 3D',
    subtitle: '平滑3D流线与云雨动画 · 弯曲等压面 · 太平洋海温斜温层翻转',
    category: '3d',
    icon: '🌪️',
    badge: '3D',
    pill: '3D 平滑流线 × 云雨 × 海温剖面',
    mount({ stageEl, hudEl, inspectorEl }) {
      hudEl.innerHTML = '';

      const params = {
        sceneMode: 'thermal',
        thermalState: 'day',
        ensoState: 'normal',
        showIsobars: true,
        showLabels: true,
        playing: false,
        savedGroupA: null,
      };

      const layout = window.GeoLab.createScientific3DLayout(stageEl, {
        heading: '热力环流与厄尔尼诺海-气耦合',
        subtitle: '拖动旋转 · 联动 2D 等压面弯曲图（高压上凸/低压下凹）与太平洋温跃层翻转',
        compass: '🧭 陆地/西太 (-X) ⇄ 海洋/东太 (+X)',
        profileTitle: '📊 等压面弯曲与海-气耦合 2D 图谱联动',
        playLabel: '▶ 自动轮播',
        scrubLabel: '环流情景',
        min: 0, max: 2, step: 1, value: 0, valText: '☀️ 白天海风',
        tabs: [
          { id: 'diagram', label: '剖面图谱' },
          { id: 'gradient', label: '温压梯度' },
          { id: 'compare', label: '旱涝对比' },
        ],
        toggles: [
          { id: 'isobars', label: '弯曲等压面', active: true },
          { id: 'labels', label: '引线标注', active: true },
        ],
        onCamera: (c) => applyCam(c),
        onToggle: (id, act) => {
          if (id === 'isobars') { params.showIsobars = act; rebuildScene(); renderInspector(); }
          if (id === 'labels') { params.showLabels = act; rebuildScene(); }
        },
        onTabChange: () => renderLinked2D(),
        onScrub: (v) => {
          params.playing = false;
          layout.setScrubber({ playText: '▶ 自动轮播' });
          if (params.sceneMode === 'thermal') {
            params.thermalState = ['day', 'night', 'urban'][v] || 'day';
          } else {
            params.ensoState = ['normal', 'elnino', 'lanina'][v] || 'normal';
          }
          rebuildScene(); renderInspector();
        },
        onPlayToggle: () => {
          params.playing = !params.playing;
          layout.setScrubber({ playText: params.playing ? '⏸ 暂停' : '▶ 自动轮播' });
        },
      });

      const stage = window.GeoLab.createThreeStage(layout.hostEl, {
        studioPreset: 'botanical',
        cameraPos: [0.4, 4.8, 12.6],
        target: [0, 0.35, 0],
        fov: 38,
        exposure: 0.90,
      });
      const { scene, camera, controls } = stage;

      function applyCam(mode) {
        layout.setActiveCam(mode);
        if (mode === 'iso') { camera.position.set(4.2, 5.2, 11.8); controls.target.set(0, 0.35, 0); }
        else if (mode === 'front') { camera.position.set(0, 1.4, 13.0); controls.target.set(0, 0.35, 0); }
        else { camera.position.set(0, 13.2, 2.2); controls.target.set(0, 0, 0); }
        controls.update();
      }

      const root = new THREE.Group();
      scene.add(root);

      let streamCones = [];
      let rainStreaks = [];
      let animatedWater = null;
      let clouds = [];

      function clearRoot() {
        while (root.children.length) root.remove(root.children[0]);
        streamCones = [];
        rainStreaks = [];
        animatedWater = null;
        clouds = [];
      }

      // Build soft multi-puff 3D cumulus cloud + animated falling rain streaks
      function addCloudAndRain(cx, cy, rainYBot, intensity = 1) {
        const cg = new THREE.Group();
        const cMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.95, metalness: 0.0 });
        const puffs = [
          [0, 0, 0, 0.56], [-0.55, -0.08, 0.1, 0.42], [0.58, -0.06, -0.1, 0.45],
          [-0.22, 0.24, -0.12, 0.38], [0.28, 0.2, 0.14, 0.36], [0, -0.05, 0.36, 0.34],
        ];
        puffs.forEach(([x, y, z, r]) => {
          const m = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 14), cMat);
          m.position.set(x, y, z);
          cg.add(m);
        });
        cg.position.set(cx, cy, 0);
        root.add(cg);
        clouds.push({ group: cg, baseX: cx, phase: Math.random() * 6 });

        const rMat = new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.62 });
        const count = Math.round(22 * intensity);
        for (let i = 0; i < count; i++) {
          const st = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.32, 6), rMat);
          const rx = cx + (Math.random() - 0.5) * 1.4;
          const rz = (Math.random() - 0.5) * 1.2;
          const ry = rainYBot + Math.random() * (cy - 0.35 - rainYBot);
          st.position.set(rx, ry, rz);
          root.add(st);
          rainStreaks.push({ mesh: st, topY: cy - 0.35, botY: rainYBot, speed: 2.2 + Math.random() * 1.1 });
        }
      }

      // Build smooth curved 3D convection streamline loop + gliding directional arrow cones
      function addSmoothConvectionLoop(xL, xR, yLow, yHigh, clockwise) {
        const mx = (xL + xR) / 2;
        const my = (yLow + yHigh) / 2;
        const pts = clockwise
          ? [
              new THREE.Vector3(xL, my, 0),
              new THREE.Vector3(xL * 0.85, yHigh, 0),
              new THREE.Vector3(mx, yHigh + 0.18, 0),
              new THREE.Vector3(xR * 0.85, yHigh, 0),
              new THREE.Vector3(xR, my, 0),
              new THREE.Vector3(xR * 0.85, yLow, 0),
              new THREE.Vector3(mx, yLow - 0.12, 0),
              new THREE.Vector3(xL * 0.85, yLow, 0),
            ]
          : [
              new THREE.Vector3(xR, my, 0),
              new THREE.Vector3(xR * 0.85, yHigh, 0),
              new THREE.Vector3(mx, yHigh + 0.18, 0),
              new THREE.Vector3(xL * 0.85, yHigh, 0),
              new THREE.Vector3(xL, my, 0),
              new THREE.Vector3(xL * 0.85, yLow, 0),
              new THREE.Vector3(mx, yLow - 0.12, 0),
              new THREE.Vector3(xR * 0.85, yLow, 0),
            ];

        [-0.75, 0, 0.75].forEach((zOff) => {
          const zPts = pts.map((v) => new THREE.Vector3(v.x, v.y, zOff));
          const curve = new THREE.CatmullRomCurve3(zPts, true, 'catmullrom', 0.45);

          // Translucent glass guide tube
          const tube = new THREE.Mesh(
            new THREE.TubeGeometry(curve, 72, 0.045, 10, true),
            new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.24 })
          );
          root.add(tube);

          // 14 glowing directional cones + soft halos gliding seamlessly along the curve!
          const coneGeo = new THREE.ConeGeometry(0.12, 0.34, 12);
          coneGeo.rotateX(Math.PI / 2); // Align cone tip with +Z for lookAt()
          for (let i = 0; i < 14; i++) {
            const mat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
            const cone = new THREE.Mesh(coneGeo, mat);
            root.add(cone);
            streamCones.push({ mesh: cone, curve, t: i / 14 });
          }
        });
      }

      // Translucent curved 3D isobar surface ("高压上凸，低压下凹")
      function makeIsobarSurface(yBase, leftDelta, rightDelta, color) {
        const geo = new THREE.PlaneGeometry(8.6, 3.1, 44, 10);
        geo.rotateX(-Math.PI / 2);
        const pos = geo.attributes.position;
        for (let i = 0; i < pos.count; i++) {
          const x = pos.getX(i);
          const bl = Math.exp(-Math.pow((x + 2.2) / 1.75, 2)) * leftDelta;
          const br = Math.exp(-Math.pow((x - 2.2) / 1.75, 2)) * rightDelta;
          pos.setY(i, yBase + bl + br);
        }
        geo.computeVertexNormals();
        const g = new THREE.Group();
        g.add(
          new THREE.Mesh(geo, new THREE.MeshPhongMaterial({ color, transparent: true, opacity: 0.22, side: THREE.DoubleSide })),
          new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color, wireframe: true, transparent: true, opacity: 0.36 }))
        );
        return g;
      }

      function rebuildScene() {
        clearRoot();

        // Museum stone base tray
        const tray = new THREE.Mesh(
          new THREE.BoxGeometry(10.0, 0.2, 4.2),
          new THREE.MeshStandardMaterial({ color: 0xc5d2c9, roughness: 0.82, metalness: 0.06 })
        );
        tray.position.set(0, -2.35, 0);
        root.add(tray);

        if (params.sceneMode === 'thermal') {
          const isDay = params.thermalState === 'day';
          const isUrban = params.thermalState === 'urban';

          // Sculpted coastal terrain or green suburb on left
          const leftMat = new THREE.MeshStandardMaterial({
            map: window.GeoLab.tex.soil('coast', isUrban ? '#2d6a3e' : '#855834', '#3f6212', '#5c3a21'),
            bumpMap: window.GeoLab.tex.bump('soil', 1), bumpScale: 0.05, roughness: 0.9,
          });
          const leftGeo = new THREE.BoxGeometry(4.5, 1.0, 3.6, 20, 2, 12);
          const lp = leftGeo.attributes.position;
          for (let i = 0; i < lp.count; i++) {
            if (lp.getY(i) > 0) {
              const x = lp.getX(i);
              const z = lp.getZ(i);
              // Gentle coastal hill sloping down toward ocean on right edge
              const slopeDown = x > 1.4 ? -(x - 1.4) * 0.42 : Math.sin(x * 1.1) * 0.16 + Math.cos(z * 1.4) * 0.1;
              lp.setY(i, 0.5 + slopeDown);
            }
          }
          leftGeo.computeVertexNormals();
          const leftMesh = new THREE.Mesh(leftGeo, leftMat);
          leftMesh.position.set(-2.25, -1.65, 0);
          root.add(leftMesh);

          // Animated ocean OR glowing modern city skyline on right!
          if (isUrban) {
            const road = new THREE.Mesh(
              new THREE.BoxGeometry(4.5, 0.9, 3.6),
              new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.85 })
            );
            road.position.set(2.25, -1.7, 0);
            root.add(road);

            // Illuminated high-rise city cluster
            const winTex = window.GeoLab.tex.rock('city', '#334155', '#fde047', 0.35, 14);
            for (let b = 0; b < 12; b++) {
              const bh = 0.65 + (b % 4) * 0.38;
              const bld = new THREE.Mesh(
                new THREE.BoxGeometry(0.42, bh, 0.42),
                new THREE.MeshStandardMaterial({ map: winTex, emissive: 0xf59e0b, emissiveIntensity: 0.22, roughness: 0.45, metalness: 0.3 })
              );
              bld.position.set(1.0 + (b % 4) * 0.78, -1.25 + bh / 2, Math.floor(b / 4 - 1) * 0.95);
              root.add(bld);
            }
            // Suburb trees on left
            for (let t = 0; t < 6; t++) {
              const cr = new THREE.Mesh(new THREE.DodecahedronGeometry(0.26, 1), new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.85 }));
              cr.position.set(-3.6 + (t % 3) * 1.1, -0.88, t < 3 ? -0.7 : 0.7);
              root.add(cr);
            }
          } else {
            const wTex = window.GeoLab.tex.water();
            animatedWater = wTex;
            const sea = new THREE.Mesh(
              new THREE.BoxGeometry(4.5, 0.82, 3.6),
              new THREE.MeshPhongMaterial({ map: wTex, color: 0x0ea5e9, shininess: 75, transparent: true, opacity: 0.92 })
            );
            sea.position.set(2.25, -1.72, 0);
            root.add(sea);

            // Glowing Day Sun OR Silver Night Moon orb in sky!
            const orb = new THREE.Mesh(
              new THREE.SphereGeometry(0.45, 24, 24),
              new THREE.MeshBasicMaterial({ color: isDay ? 0xfde047 : 0xe2e8f0 })
            );
            orb.position.set(isDay ? -3.4 : 3.4, 3.2, -1.6);
            root.add(orb);
            const halo = new THREE.Sprite(new THREE.SpriteMaterial({
              map: window.GeoLab.tex.glowSprite(isDay ? 'rgba(253,224,71,0.85)' : 'rgba(226,232,240,0.5)', 'rgba(0,0,0,0)'),
              blending: THREE.AdditiveBlending, transparent: true,
            }));
            halo.scale.set(2.8, 2.8, 1);
            halo.position.copy(orb.position);
            root.add(halo);
          }

          const leftWarm = isDay;
          addSmoothConvectionLoop(-2.3, 2.3, -0.68, 2.1, leftWarm);
          // Volumetric cloud & rain over rising warm air column!
          addCloudAndRain(leftWarm ? -2.2 : 2.2, 2.55, -1.1, 0.95);

          if (params.showIsobars) {
            root.add(makeIsobarSurface(-0.65, leftWarm ? -0.38 : 0.38, leftWarm ? 0.38 : -0.38, 0x38bdf8));
            root.add(makeIsobarSurface(2.15, leftWarm ? 0.42 : -0.38, leftWarm ? -0.38 : 0.42, 0xf59e0b));
          }

          if (params.showLabels) {
            const lblL = window.GeoLab.make3DLabel(
              isUrban ? '郊区绿地(冷·高压)' : isDay ? '陆地升温快(热·低压上升)' : '陆地降温快(冷·高压下沉)',
              { theme: 'paper', dotColor: leftWarm ? '#ef4444' : '#0284c7', border: leftWarm ? '#ef4444' : '#0284c7', fontSize: 22, scale: 0.0062 }
            );
            lblL.position.set(-2.2, -2.1, 1.95);
            root.add(lblL);

            const lblR = window.GeoLab.make3DLabel(
              isUrban ? '城市热岛(热·低压上升)' : isDay ? '海洋升温慢(冷·吹海风)' : '海洋降温慢(暖·吹陆风)',
              { theme: 'paper', dotColor: !leftWarm ? '#ef4444' : '#0284c7', border: !leftWarm ? '#ef4444' : '#0284c7', fontSize: 22, scale: 0.0062 }
            );
            lblR.position.set(2.2, -2.1, 1.95);
            root.add(lblR);
          }

          const tIdx = { day: 0, night: 1, urban: 2 }[params.thermalState] || 0;
          const tName = { day: '☀️ 白天海风', night: '🌙 夜晚陆风', urban: '🏙️ 城市热岛' }[params.thermalState];
          layout.setHeading(`热力环流 · ${tName}`, '地表冷热不均 → 垂直升降 → 气压差 → 水平风与等压面弯曲');
          layout.setLegend([{ dot: '#f97316', label: '暖空气上升' }, { dot: '#0284c7', label: '冷空气下沉' }, { dot: '#38bdf8', label: '近地面等压面' }, { dot: '#f59e0b', label: '高空等压面' }]);
          layout.setScrubber({ min: 0, max: 2, step: 1, value: tIdx, label: '热力情景', valText: tName });
          layout.setProbeHTML(`
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:3px">
              <span style="font-size:12.5px;font-weight:800;color:#173d28">${tName}</span>
              <span style="font-size:11px;font-weight:700;padding:1px 6px;border-radius:99px;background:#eaf3ec;color:#1f5e3b">高压上凸·低压下凹</span>
            </div>
            <div style="font-size:11px;color:#475569;line-height:1.4">近地面风向：<b>${isUrban ? '郊区 → 市区' : isDay ? '海洋 → 陆地(海风)' : '陆地 → 海洋(陆风)'}</b></div>
          `);
        } else {
          // Pacific ENSO 3D Cutaway with Smooth Vertex-Color Thermocline Gradient + Volumetric Clouds/Rain
          const st = params.ensoState;
          const isElNino = st === 'elnino';
          const isLaNina = st === 'lanina';

          // Ocean volume with vertex-colored temperature gradient (cold abyss blue -> cyan -> warm orange -> fiery red)
          const oGeo = new THREE.BoxGeometry(8.2, 2.2, 3.4, 48, 16, 4);
          const op = oGeo.attributes.position;
          const oCols = new Float32Array(op.count * 3);
          const cCold = new THREE.Color(0x0c345a);
          const cMid = new THREE.Color(0x0284c7);
          const cWarm = new THREE.Color(0xf97316);
          const cHot = new THREE.Color(0xef4444);

          for (let i = 0; i < op.count; i++) {
            const x = op.getX(i); // -4.1 (West) .. +4.1 (East)
            const y = op.getY(i); // -1.1 (bottom) .. +1.1 (surface)
            const t = (x + 4.1) / 8.2; // 0 West .. 1 East
            const depthNorm = (1.1 - y) / 2.2; // 0 at surface .. 1 at bottom

            // Thermocline depth shifts dramatically between Normal / El Nino / La Nina!
            const thermoDepth = isElNino
              ? (0.28 + t * 0.45)
              : isLaNina
              ? (0.78 - t * 0.72)
              : (0.62 - t * 0.54);

            const col = new THREE.Color();
            if (depthNorm < thermoDepth * 0.55) {
              col.lerpColors(cWarm, cHot, Math.max(0, 1 - depthNorm / Math.max(0.1, thermoDepth)));
            } else if (depthNorm < thermoDepth) {
              col.lerpColors(cMid, cWarm, 1 - (depthNorm - thermoDepth * 0.55) / Math.max(0.1, thermoDepth * 0.45));
            } else {
              col.lerpColors(cCold, cMid, Math.max(0, 1 - (depthNorm - thermoDepth) / 0.45));
            }
            oCols[i * 3] = col.r; oCols[i * 3 + 1] = col.g; oCols[i * 3 + 2] = col.b;
          }
          oGeo.setAttribute('color', new THREE.BufferAttribute(oCols, 3));
          const oceanMesh = new THREE.Mesh(oGeo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.35, metalness: 0.1 }));
          oceanMesh.position.set(0, -1.15, 0);
          root.add(oceanMesh);

          // West Land (Indonesia/Australia) & East Andes Mountain Coast (Peru)
          const westMat = new THREE.MeshStandardMaterial({
            map: window.GeoLab.tex.soil('west', isElNino ? '#b45309' : '#15803d', '#ca8a04', '#166534'), roughness: 0.9,
          });
          const westLand = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.45, 3.45), westMat);
          westLand.position.set(-4.65, -1.35, 0);
          root.add(westLand);

          const eastMat = new THREE.MeshStandardMaterial({
            map: window.GeoLab.tex.rock('andes', isElNino ? '#3f6212' : '#b8945e', '#78350f', 0.3, 8), roughness: 0.88,
          });
          const eastLand = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.35, 3.45), eastMat);
          eastLand.position.set(4.65, -0.9, 0);
          root.add(eastLand);

          // Walker Circulation smooth curved 3D loop + Rain clouds over warm rising branch!
          addSmoothConvectionLoop(-2.9, 2.9, 0.28, 2.55, !isElNino);
          addCloudAndRain(isElNino ? 2.6 : -2.8, 2.95, 0.05, isLaNina ? 1.35 : 1.0);

          // Upwelling cold arrows on Peru coast in Normal / La Nina
          if (!isElNino) {
            [2.6, 3.15, 3.65].forEach((ux) => {
              root.add(new THREE.ArrowHelper(new THREE.Vector3(0, 1, 0), new THREE.Vector3(ux, -2.0, 0), isLaNina ? 1.65 : 1.35, 0x38bdf8, 0.3, 0.2));
            });
          }

          if (params.showLabels) {
            const lw = window.GeoLab.make3DLabel(
              isElNino ? '西岸(澳/印)：下沉大旱山火' : '西岸(澳/印)：暖池上升暴雨',
              { theme: 'paper', dotColor: isElNino ? '#ef4444' : '#16a34a', border: isElNino ? '#ef4444' : '#16a34a', fontSize: 21, scale: 0.0062 }
            );
            lw.position.set(-2.5, 3.45, 0);
            root.add(lw);

            const le = window.GeoLab.make3DLabel(
              isElNino ? '东岸(秘鲁)：暖水上升洪涝+鱼损' : '东岸(秘鲁)：冷水上泛渔场+干旱',
              { theme: 'paper', dotColor: isElNino ? '#f97316' : '#0284c7', border: isElNino ? '#f97316' : '#0284c7', fontSize: 21, scale: 0.0062 }
            );
            le.position.set(2.5, 3.45, 0);
            root.add(le);
          }

          const eIdx = { normal: 0, elnino: 1, lanina: 2 }[st] || 0;
          const eName = isElNino ? '🔥 厄尔尼诺年' : isLaNina ? '❄️ 拉尼娜年' : '✅ 正常沃克环流';
          layout.setHeading(`海-气耦合 · ${eName}`, '东南信风强弱 → 太平洋斜温层翻转 → 秘鲁渔场与两岸旱涝');
          layout.setLegend([{ dot: '#ef4444', label: '表层暖水池' }, { dot: '#0c345a', label: '深层冷水上泛' }, { dot: '#f97316', label: '暖湿上升暴雨' }, { dot: '#0284c7', label: '信风/下沉干旱' }]);
          layout.setScrubber({ min: 0, max: 2, step: 1, value: eIdx, label: 'ENSO海气态', valText: eName });
          layout.setProbeHTML(`
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:3px">
              <span style="font-size:12.5px;font-weight:800;color:#173d28">${eName}</span>
              <span style="font-size:11px;font-weight:700;padding:1px 6px;border-radius:99px;background:${isElNino ? '#fef2f2;color:#dc2626' : '#f0f9ff;color:#0369a1'}">信风${isElNino ? '减弱' : isLaNina ? '偏强' : '正常'}</span>
            </div>
            <div style="font-size:11px;color:#475569;line-height:1.4">秘鲁渔场：<b>${isElNino ? '冷水上泛停滞·大幅减产' : '冷水上泛旺盛·丰收'}</b></div>
          `);
        }
        stage.setPinParent(root);
        renderLinked2D();
      }

      function renderLinked2D() {
        if (layout.isCollapsed()) return;
        const tab = layout.getActiveTab();
        const isThermal = params.sceneMode === 'thermal';
        const W = 760, H = 114;
        layout.setProfileMeta(isThermal
          ? `热力环流 · ${params.thermalState === 'day' ? '白天海风' : params.thermalState === 'night' ? '夜晚陆风' : '城市热岛'}`
          : `沃克环流 · ${params.ensoState === 'elnino' ? '厄尔尼诺异常' : params.ensoState === 'lanina' ? '拉尼娜异常' : '正常年份'}`);

        if (tab === 'diagram') {
          if (isThermal) {
            const leftWarm = params.thermalState === 'day';
            const lSfc = leftWarm ? 78 : 54, rSfc = leftWarm ? 54 : 78;
            const lTop = leftWarm ? 18 : 38, rTop = leftWarm ? 38 : 18;
            layout.setProfileHTML(`
              <svg viewBox="0 0 ${W} ${H}" style="width:100%;height:100%;display:block">
                <rect x="44" y="88" width="336" height="16" fill="#7c5634"/>
                <rect x="380" y="88" width="336" height="16" fill="${params.thermalState === 'urban' ? '#475569' : '#0ea5e9'}"/>
                <path d="M50,${lSfc} Q212,${lSfc + (leftWarm ? 10 : -10)} 380,66 Q548,${rSfc + (leftWarm ? -10 : 10)} 710,${rSfc}" fill="none" stroke="#0284c7" stroke-width="2.6"/>
                <path d="M50,${lTop} Q212,${lTop + (leftWarm ? -10 : 10)} 380,28 Q548,${rTop + (leftWarm ? 10 : -10)} 710,${rTop}" fill="none" stroke="#f59e0b" stroke-width="2.6"/>
                <text x="195" y="${lSfc - 6}" text-anchor="middle" font-size="10.5" font-weight="800" fill="${leftWarm ? '#dc2626' : '#0369a1'}">近地面：${leftWarm ? '热·低压下凹 ↑上升' : '冷·高压上凸 ↓下沉'}</text>
                <text x="565" y="${rSfc - 6}" text-anchor="middle" font-size="10.5" font-weight="800" fill="${!leftWarm ? '#dc2626' : '#0369a1'}">近地面：${!leftWarm ? '热·低压下凹 ↑上升' : '冷·高压上凸 ↓下沉'}</text>
                <text x="380" y="14" text-anchor="middle" font-size="10" font-weight="800" fill="#b45309">高空等压面（与近地面高低压完全相反！）</text>
                <text x="380" y="100" text-anchor="middle" font-size="10" font-weight="800" fill="#ffffff">近地面风向：${leftWarm ? '⬅ 由右向左吹' : '由左向右吹 ➡'}</text>
              </svg>`);
          } else {
            const isEl = params.ensoState === 'elnino', isLa = params.ensoState === 'lanina';
            const yW = isEl ? 58 : isLa ? 88 : 76, yE = isEl ? 82 : isLa ? 38 : 48;
            layout.setProfileHTML(`
              <svg viewBox="0 0 ${W} ${H}" style="width:100%;height:100%;display:block">
                <rect x="64" y="30" width="632" height="62" fill="#0c345a"/>
                <polygon points="64,30 696,30 696,${yE - 4} 64,${yW - 4}" fill="${isEl ? '#f97316' : '#ea580c'}" opacity="0.88"/>
                <line x1="64" y1="${yW - 4}" x2="696" y2="${yE - 4}" stroke="#fef08a" stroke-width="2.4" stroke-dasharray="5,3"/>
                <text x="150" y="20" text-anchor="middle" font-size="10.5" font-weight="800" fill="${isEl ? '#b91c1c' : '#15803d'}">西太(澳/印)：${isEl ? '下沉干旱山火' : '暖池上升暴雨'}</text>
                <text x="605" y="20" text-anchor="middle" font-size="10.5" font-weight="800" fill="${isEl ? '#ea580c' : '#0369a1'}">东太(秘鲁)：${isEl ? '暖水压制上泛·洪涝' : '冷水上泛渔场·干旱'}</text>
                <text x="380" y="106" text-anchor="middle" font-size="10" font-weight="800" fill="#1e293b">虚线 = 20℃ 斜温层（${isEl ? '厄尔尼诺：暖水东移，斜温层变平/东深！' : '正常/拉尼娜：信风吹送暖水西聚，东岸冷水涌升！'}）</text>
              </svg>`);
          }
        } else if (tab === 'gradient') {
          layout.setProfileHTML(`
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;height:100%;align-items:center;font-size:11px;color:#1e293b">
              <div style="padding:8px 10px;border-radius:8px;background:#fff7ed;border:1px solid #fed7aa;line-height:1.5">
                <div style="font-weight:800;color:#c2410c">🌡️ 气压与海拔双铁律</div>
                <div style="margin-top:3px">① 垂直方向：<b>近地面气压永远大于高空气压</b>；② 水平方向：<b>高压等压面上凸、低压下凹</b>，风由高压吹向低压。</div>
              </div>
              <div style="padding:8px 10px;border-radius:8px;background:#f0f9ff;border:1px solid #bae6fd;line-height:1.5">
                <div style="font-weight:800;color:#0369a1">🏙️ 城市规划必考应用</div>
                <div style="margin-top:3px">高污染大气工业必须布局在<b>城市热岛环流下沉距离之外</b>，防止近地面郊区风将废气吹回市区！</div>
              </div>
            </div>`);
        } else {
          layout.setProfileHTML(`
            <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;height:100%;align-items:stretch;font-size:10.5px;color:#1e293b">
              ${[
                ['✅ 正常沃克环流', '#15803d', '东南信风稳定', '西太暴雨 / 秘鲁冷水上泛渔场丰收'],
                ['🔥 厄尔尼诺年', '#dc2626', '信风减弱·暖水东移', '秘鲁洪涝鱼群死亡 / 澳洲印尼大旱山火 / 我国易暖冬'],
                ['❄️ 拉尼娜年', '#0284c7', '信风异常增强', '西太洪涝台风偏多 / 秘鲁更干冷 / 我国易冷冬'],
              ].map(([t, c, s, eff]) => `
                <div style="padding:6px 8px;border-radius:8px;background:#f8fafc;border:1px solid #cbd5e1;border-top:3px solid ${c};display:flex;flex-direction:column;justify-content:space-between">
                  <div style="font-weight:800;color:${c}">${t}</div>
                  <div style="font-weight:700;color:#334155">${s}</div>
                  <div style="color:#475569;line-height:1.35">${eff}</div>
                </div>`).join('')}
            </div>`);
        }
      }

      const tmpPos = new THREE.Vector3();
      const tmpNext = new THREE.Vector3();
      stage.setTick((dt, elapsed) => {
        if (animatedWater) animatedWater.offset.x -= dt * 0.16;
        streamCones.forEach((sc) => {
          sc.t = (sc.t + dt * 0.17) % 1;
          sc.curve.getPointAt(sc.t, tmpPos);
          sc.curve.getPointAt((sc.t + 0.015) % 1, tmpNext);
          sc.mesh.position.copy(tmpPos);
          sc.mesh.lookAt(tmpNext);
          // Color code ascending warm (red/orange) vs descending cool (cyan/blue)
          const dy = tmpNext.y - tmpPos.y;
          sc.mesh.material.color.setHex(dy > 0.01 ? 0xf97316 : dy < -0.01 ? 0x38bdf8 : tmpPos.y > 0.8 ? 0xfacc15 : 0x22d3ee);
        });
        rainStreaks.forEach((r) => {
          r.mesh.position.y -= dt * r.speed;
          if (r.mesh.position.y < r.botY) r.mesh.position.y = r.topY;
        });
        clouds.forEach((c) => {
          c.group.position.x = c.baseX + Math.sin(elapsed * 0.6 + c.phase) * 0.12;
        });
        if (params.playing && Math.floor(elapsed / 3.2) !== Math.floor((elapsed - dt) / 3.2)) {
          if (params.sceneMode === 'thermal') {
            const arr = ['day', 'night', 'urban'];
            params.thermalState = arr[(arr.indexOf(params.thermalState) + 1) % arr.length];
          } else {
            const arr = ['normal', 'elnino', 'lanina'];
            params.ensoState = arr[(arr.indexOf(params.ensoState) + 1) % arr.length];
          }
          rebuildScene(); renderInspector();
        }
      });

      function renderInspector() {
        const isThermal = params.sceneMode === 'thermal';
        inspectorEl.innerHTML = `
          <div class="panel-card">
            <div class="panel-title"><span>🌪️ 切换 3D 环流实验室</span></div>
            <div class="seg-control" id="ao-mode">
              <button class="seg-btn ${isThermal ? 'active' : ''}" data-m="thermal">🔥 热力环流与等压面</button>
              <button class="seg-btn ${!isThermal ? 'active' : ''}" data-m="enso">🌊 沃克环流与厄尔尼诺</button>
            </div>
          </div>

          <div class="panel-card">
            <div class="panel-title"><span>🎛️ 实时状态切换</span></div>
            ${isThermal ? `
              <div class="chip-grid" id="ao-th-btns">
                <button class="btn-chip ${params.thermalState === 'day' ? 'active' : ''}" data-s="day">☀️ 白天 · 海风</button>
                <button class="btn-chip ${params.thermalState === 'night' ? 'active' : ''}" data-s="night">🌙 夜晚 · 陆风</button>
                <button class="btn-chip ${params.thermalState === 'urban' ? 'active' : ''}" data-s="urban">🏙️ 城市热岛环流</button>
              </div>
              <label style="font-size:12px;display:flex;align-items:center;gap:6px;margin-top:10px;cursor:pointer">
                <input type="checkbox" id="ao-iso" ${params.showIsobars ? 'checked' : ''}/> 显示高空与近地面 3D 等压面弯曲
              </label>
            ` : `
              <div class="chip-grid" id="ao-en-btns">
                <button class="btn-chip ${params.ensoState === 'normal' ? 'active' : ''}" data-s="normal">✅ 正常沃克环流</button>
                <button class="btn-chip ${params.ensoState === 'elnino' ? 'active' : ''}" data-s="elnino">🔥 厄尔尼诺年</button>
                <button class="btn-chip ${params.ensoState === 'lanina' ? 'active' : ''}" data-s="lanina">❄️ 拉尼娜年</button>
              </div>
            `}
            <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:10px">
              <button class="btn btn-sm" id="ao-reset">↺ 恢复预设</button>
              <button class="btn btn-sm" id="ao-save-a" style="border-color:#1f5e3b;color:#1f5e3b">📌 保存为 A 组对照</button>
            </div>
            ${params.savedGroupA ? `<div style="margin-top:7px;padding:6px 8px;border-radius:7px;background:#fefce8;border:1px solid #fde047;font-size:11px;color:#713f12"><b>📌 A 组快照：</b>${params.savedGroupA}</div>` : ''}
          </div>

          <div class="panel-card">
            <div class="panel-title"><span>🧠 物理因果链与高考采分点</span></div>
            <div class="causal-chain">
              ${isThermal ? `
                <div class="causal-step"><span class="causal-tag tag-el">驱动源</span>地表冷热不均（比热容差异 / 城市人为热源）</div>
                <div class="causal-step"><span class="causal-tag tag-pr">垂直→水平</span>热处上升成近地面低压、高空高压并致云雨；冷处下沉成近地面高压、高空低压 → 水平风由高压吹向低压</div>
                <div class="causal-step"><span class="causal-tag tag-rs">等压面判读</span>永远满足“高压向高空凸、低压向近地面凹”，且上下层高低压完全相反！</div>
                <div class="causal-step"><span class="causal-tag tag-hm">城市规划</span>大气污染工业应布局在城市热岛环流下沉距离之外，并在城郊间建绿化通风廊道</div>
              ` : `
                <div class="causal-step"><span class="causal-tag tag-el">异常诱因</span>赤道东南信风异常减弱（甚至转为西风）</div>
                <div class="causal-step"><span class="causal-tag tag-pr">斜温层翻转</span>西太平洋堆积暖池回流东移 → 秘鲁沿岸冷水上泛停滞 → 东太平洋海温飙升转为剧烈上升气流与暴雨</div>
                <div class="causal-step"><span class="causal-tag tag-rs">两岸灾变</span>原本极旱的秘鲁沿岸暴雨洪涝且冷水鱼死亡；原本湿润的印尼与澳洲发生大旱与山火</div>
                <div class="causal-step"><span class="causal-tag tag-hm">防灾应对</span>布设太平洋海温浮标监测 ENSO 指数，提前预警防汛与远洋渔业调度</div>
              `}
            </div>
          </div>
        `;

        inspectorEl.querySelectorAll('#ao-mode .seg-btn').forEach((b) => {
          b.onclick = () => { params.sceneMode = b.dataset.m; rebuildScene(); renderInspector(); };
        });
        inspectorEl.querySelectorAll('#ao-th-btns .btn-chip').forEach((b) => {
          b.onclick = () => { params.thermalState = b.dataset.s; rebuildScene(); renderInspector(); };
        });
        inspectorEl.querySelectorAll('#ao-en-btns .btn-chip').forEach((b) => {
          b.onclick = () => { params.ensoState = b.dataset.s; rebuildScene(); renderInspector(); };
        });
        const isoEl = inspectorEl.querySelector('#ao-iso');
        if (isoEl) isoEl.onchange = (e) => { params.showIsobars = e.target.checked; rebuildScene(); };
        inspectorEl.querySelector('#ao-reset').onclick = () => { applyCam('iso'); rebuildScene(); };
        inspectorEl.querySelector('#ao-save-a').onclick = () => {
          params.savedGroupA = params.sceneMode === 'thermal' ? `热力环流(${params.thermalState})` : `ENSO(${params.ensoState})`;
          renderInspector();
          window.GeoLab.toast('📌 已保存当前海-气状态为 A 组对照！');
        };
      }

      rebuildScene();
      renderInspector();

      window.GeoLab.bindLiveCustomizer({
        moduleId: 'atmosphere-ocean-3d',
        moduleName: '大气与海气 3D',
        placeholder: '如：切到厄尔尼诺 / 拉尼娜 / 夜晚陆风 / 城市热岛 / 隐藏等压面',
        quickChips: [
          { label: '🔥 厄尔尼诺翻转', cmd: '切到厄尔尼诺' },
          { label: '❄️ 拉尼娜增强', cmd: '切到拉尼娜' },
          { label: '☀️ 白天海风', cmd: '切到白天海风' },
          { label: '🌙 夜晚陆风', cmd: '切到夜晚陆风' },
          { label: '🏙️ 城市热岛', cmd: '切到城市热岛' },
        ],
        getStateSummary: () => `模式:${params.sceneMode}, 热力:${params.thermalState}, ENSO:${params.ensoState}, 等压面:${params.showIsobars}`,
        onReset: () => { params.sceneMode = 'thermal'; params.thermalState = 'day'; params.ensoState = 'normal'; params.showIsobars = true; rebuildScene(); stage.resetCamera(); renderInspector(); },
        onCommand: (text) => {
          if (/^加标\s+(.+)/.test(text)) {
            const lbl = window.GeoLab.make3DLabel('📍 ' + text.replace(/^加标\s+/, '').trim(), { border: '#fde047', color: '#fef08a', scale: 0.006 });
            lbl.position.set(0, 3.1, 0.5);
            stage.scene.add(lbl);
            return { handled: true, msg: '📍 已在 3D 环流模型上方挂载空间标注！' };
          }
          if (/厄尔尼诺/.test(text)) { params.sceneMode = 'enso'; params.ensoState = 'elnino'; rebuildScene(); renderInspector(); return { handled: true, msg: '🔥 已切至厄尔尼诺年：东太平洋暖水东移 + 秘鲁暴雨 + 澳洲干旱！' }; }
          if (/拉尼娜/.test(text)) { params.sceneMode = 'enso'; params.ensoState = 'lanina'; rebuildScene(); renderInspector(); return { handled: true, msg: '❄️ 已切至拉尼娜年：信风与沃克环流异常增强！' }; }
          if (/沃克|正常|海气/.test(text)) { params.sceneMode = 'enso'; params.ensoState = 'normal'; rebuildScene(); renderInspector(); return { handled: true, msg: '🌊 已切至太平洋正常沃克环流 3D 剖面' }; }
          if (/陆风|夜/.test(text)) { params.sceneMode = 'thermal'; params.thermalState = 'night'; rebuildScene(); renderInspector(); return { handled: true, msg: '🌙 已切至夜晚陆风环流与等压面反转' }; }
          if (/热岛|城市/.test(text)) { params.sceneMode = 'thermal'; params.thermalState = 'urban'; rebuildScene(); renderInspector(); return { handled: true, msg: '🏙️ 已切至城市热岛环流 3D 场景' }; }
          if (/海风|白天|热力/.test(text)) { params.sceneMode = 'thermal'; params.thermalState = 'day'; rebuildScene(); renderInspector(); return { handled: true, msg: '☀️ 已切至白天海风热力环流' }; }
          if (/等压面/.test(text)) { params.showIsobars = !/隐|关/.test(text); rebuildScene(); renderInspector(); return { handled: true, msg: params.showIsobars ? '已显示 3D 弯曲等压面' : '已隐藏等压面' }; }
          return { handled: false };
        },
      });

      return () => stage.dispose();
    },
  });
})();
