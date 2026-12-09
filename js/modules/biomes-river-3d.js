/* Module 6 (Museum Botanical Edition): 「一座山，多种自然带」Isometric 3D Mountain Vertical Biomes (7-Stage Distinct 3D Flora) x Linked 2D Cross-Section Profile x Tectonic Uplift + River Diorama */
(function () {
  const BELT_DEFS = {
    broadleaf: {
      id: 'broadleaf', name: '常绿阔叶林/雨林', short: '常绿阔叶林',
      color: '#1f5433', hex: 0x1e4d30, dot: '#1a5a34',
      floraDesc: '高大茂密常绿阔叶乔木，圆阔郁闭树冠，叶片宽大革质',
    },
    mixed: {
      id: 'mixed', name: '落叶阔叶/针阔混交林', short: '落叶/混交林',
      color: '#4b6c30', hex: 0x44622b, dot: '#7d8a2d',
      floraDesc: '金黄/橄榄绿落叶阔叶树与深绿针叶树交错混生，季相色彩分明',
    },
    conifer: {
      id: 'conifer', name: '山地针叶林', short: '山地针叶林',
      color: '#204234', hex: 0x1d3b2f, dot: '#14412e',
      floraDesc: '尖塔状冷杉/云杉针叶乔木林立，抗寒耐雪，上界即明显「林线」',
    },
    shrub: {
      id: 'shrub', name: '高山灌丛', short: '高山灌丛',
      color: '#5f732e', hex: 0x556828, dot: '#5d7a28',
      floraDesc: '越过林线高大乔木骤然消失，转为贴地低矮垫状/簇状耐风灌丛',
    },
    meadow: {
      id: 'meadow', name: '高山草甸', short: '高山草甸',
      color: '#8e8a3f', hex: 0x7e7a36, dot: '#9b9542',
      floraDesc: '开阔无树高寒草甸，低矮耐寒草簇与高山野花覆盖坡面',
    },
    scree: {
      id: 'scree', name: '高山荒漠/裸岩', short: '荒漠/裸岩',
      color: '#636661', hex: 0x555854, dot: '#6b6f6c',
      floraDesc: '冻融风化强烈的灰褐碎石流石滩与裸露基岩，几无高等植被',
    },
    snow: {
      id: 'snow', name: '积雪冰川带', short: '积雪冰川',
      color: '#dce8f0', hex: 0xcbdbe6, dot: '#c6dce9',
      floraDesc: '越过雪线终年积雪与冰川覆盖，沟谷积雪舌向低处微倾延伸',
    },
    steppe: {
      id: 'steppe', name: '山地草原/荒漠', short: '干旱草原/荒漠',
      color: '#8a7342', hex: 0x7a6538, dot: '#947a44',
      floraDesc: '水分供给不足，森林带缺失，以稀疏耐旱禾草与荒漠灌木为主',
    },
  };

  const LEGEND_ORDER = ['broadleaf', 'mixed', 'conifer', 'shrub', 'meadow', 'scree', 'snow'];

  const MOUNTAIN_PRESETS = {
    ideal_tropical: {
      name: '理想热带高山（参考样板 · 7带完整演替）',
      shortName: '热带理想高山',
      baseA: 300, baseB: 300, peak: 6100, baseTemp: 27, moisture: 0.96,
      snowOffsetA: -220, snowOffsetB: 260,
      windDir: 'A',
      windLabel: '🌊 A坡迎湿润气流（降水丰沛 → 雪线更低）',
      labelA: 'A坡 (迎风·南坡)', labelB: 'B坡 (背风·北坡)',
      tectonicMode: 'collision',
      plateLeft: '海洋/南翼板块 (挤压推进 →)',
      plateRight: '大陆板块 (造山隆起 ↑)',
      note: '山麓海拔仅300m、热量高达27℃且水分充沛(0.96)，相对高度达5800m，从山麓常绿阔叶林→落叶/混交林→尖顶针叶林→明显林线与高山灌丛→高山草甸→裸岩流石滩→山顶积雪冰川，7阶植被形态对比极其鲜明！',
    },
    himalaya: {
      name: '喜马拉雅山（南北坡不对称 × 板块碰撞）',
      shortName: '喜马拉雅山脉',
      baseA: 500, baseB: 4200, peak: 8848, baseTemp: 25, moisture: 0.94,
      snowOffsetA: -360, snowOffsetB: 640,
      windDir: 'A',
      windLabel: '🌊 印度洋西南暖湿季风（南坡迎风降雪 → 雪线5000m低于北坡6000m）',
      labelA: 'A坡 (南坡 · 迎风基带500m)', labelB: 'B坡 (北坡 · 青藏高原4200m)',
      tectonicMode: 'collision',
      plateLeft: '印度洋板块 (向北俯冲挤压 →)',
      plateRight: '亚欧板块 (青藏高原地壳增厚抬升 ↑)',
      note: '① 板块成因：约5000万年前印度洋板块撞击亚欧板块剧烈隆起。② 带谱差异：南坡基带500m且迎西南季风，7带完整；北坡起于4200m青藏高原，森林带完全缺失！③ 雪线反常：南坡虽为阳坡却降雪丰沛，雪线低约1000米！',
    },
    tianshan: {
      name: '新疆天山（北坡迎西风 + 阴坡独有云杉林）',
      shortName: '新疆天山山脉',
      baseA: 1100, baseB: 700, peak: 5400, baseTemp: 15, moisture: 0.44,
      snowOffsetA: 420, snowOffsetB: -220,
      windDir: 'B',
      windLabel: '🌬️ 大西洋/北冰洋湿润西风（B北坡迎风 + 阴坡弱蒸发 → 独有云杉针叶林！）',
      labelA: 'A坡 (南坡 · 塔里木干旱背风)', labelB: 'B坡 (北坡 · 迎西风云杉林)',
      tectonicMode: 'uplift',
      plateLeft: '塔里木刚性地块 (南坡背风极旱)',
      plateRight: '准噶尔盆地地块 (北坡迎湿润西风)',
      note: '【高考必考反常】天山南坡背风干旱无森林；北坡虽是阴坡，却面向准噶尔盆地开口迎受西风水汽，加之阴坡蒸发弱水分充足，在山腰(1600–2800m)独有茂密山地云杉针叶林，雪线也低于南坡！',
    },
    kilimanjaro: {
      name: '乞力马扎罗山（赤道 3°S × 东非裂谷火山）',
      shortName: '乞力马扎罗山',
      baseA: 800, baseB: 1100, peak: 5895, baseTemp: 28, moisture: 0.88,
      snowOffsetA: -280, snowOffsetB: 240,
      windDir: 'A',
      windLabel: '🌊 印度洋东南信风（南坡迎风多雨，雨林带发育且雪线更低）',
      labelA: 'A坡 (南坡 · 迎风多雨)', labelB: 'B坡 (北坡 · 背风草原)',
      tectonicMode: 'rift',
      plateLeft: '非洲板块西翼 (东非裂谷张裂岩浆上涌 ↑)',
      plateRight: '索马里次板块 (裂谷张裂火山锥抬升)',
      note: '位于赤道(3°S)东非大裂谷张裂带，山麓炎热(28℃)而主峰高达5895m，海拔每升1000m降约6℃，在一座山体上完整浓缩了从赤道热带雨林到极地冰雪带的自然奇观！',
    },
  };

  // Multi-octave ridged fBM for sculptural, gully-carved alpine relief!
  function fbm(x, z) {
    return (
      Math.sin(x * 1.1 + z * 0.85) * 0.48 +
      Math.cos(x * 2.25 - z * 1.95) * 0.26 +
      Math.sin(x * 4.5 + z * 3.7) * 0.13 +
      Math.cos(x * 7.8 - z * 6.2) * 0.06
    );
  }
  function ridgedNoise(x, z) {
    const n1 = 1 - Math.abs(Math.sin(x * 1.35 + z * 0.95));
    const n2 = 1 - Math.abs(Math.cos(x * 2.8 - z * 2.4));
    return (n1 * 0.65 + n2 * 0.35) - 0.52;
  }

  function seededRand(seed) {
    let s = seed >>> 0;
    return () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  function makeArrow3D(color, len = 1.4, headLen = 0.34, headRad = 0.14) {
    const g = new THREE.Group();
    const shaftLen = Math.max(0.2, len - headLen);
    const mat = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.35, roughness: 0.35 });
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, shaftLen, 10), mat);
    shaft.rotation.z = -Math.PI / 2; shaft.position.x = shaftLen / 2;
    const head = new THREE.Mesh(new THREE.ConeGeometry(headRad, headLen, 14), mat);
    head.rotation.z = -Math.PI / 2; head.position.x = shaftLen + headLen / 2;
    g.add(shaft, head);
    return g;
  }

  // Ecological physics: temperature, moisture, snowline, treeline, and 7-stage biome classification!
  function computeEcoModel(p) {
    const pr = MOUNTAIN_PRESETS[p.mPreset] || MOUNTAIN_PRESETS.ideal_tropical;
    const uplift = Math.max(0.2, p.upliftPct / 100);
    const baseA = Math.round(p.baseElev);
    const baseB = p.mPreset === 'himalaya'
      ? Math.round(baseA + (4200 - 500) * uplift)
      : p.mPreset === 'tianshan'
      ? Math.max(200, baseA - 400)
      : p.mPreset === 'kilimanjaro'
      ? baseA + 300
      : baseA;
    const peak = Math.max(baseA + 1200, Math.round(baseA + (p.peakElev - baseA) * uplift));

    // Snowline tracks the warmest-month 0°C isotherm + windward/leeward precipitation offset
    const zeroIsoElev = baseA + ((p.baseTemp + 2.6) / 0.006);
    const moistureShift = (0.8 - p.moisture) * 900;
    const snowA = Math.round(Math.max(baseA + 1600, zeroIsoElev - 120 + moistureShift + (pr.snowOffsetA || 0)));
    const snowB = Math.round(Math.max(baseB + 900, zeroIsoElev - 120 + moistureShift + (pr.snowOffsetB || 0)));

    // Treeline sits ~1200–1450m below snowline (where warmest-month avg ≈ 10°C)
    const treeLineA = Math.round(snowA - 1350);
    const treeLineB = Math.round(snowB - 1350);

    function sampleSlope(elev, side) {
      const isB = side === 'B';
      const windward = (pr.windDir === 'A' && !isB) || (pr.windDir === 'B' && isB);
      const localBase = isB ? baseB : baseA;
      const snowL = isB ? snowB : snowA;
      const treeL = isB ? treeLineB : treeLineA;

      // Temperature drops 0.6°C per 100m; B slope slightly cooler if shaded
      const aspectTemp = isB && p.mPreset !== 'kilimanjaro' ? -1.1 : 0.4;
      const tempC = +(p.baseTemp - (elev - baseA) * 0.006 + aspectTemp).toFixed(1);

      // Orographic moisture peaks in mid-elevation cloud belt, boosted on windward slope!
      const rel = Math.max(0, Math.min(1, (elev - localBase) / Math.max(1000, peak - localBase)));
      const cloudBump = Math.sin(Math.min(1, rel * 1.35) * Math.PI) * 0.24;
      const windBias = windward ? 0.16 : -0.22;
      const moist = +Math.max(0.08, Math.min(1.0, p.moisture + cloudBump + windBias - (rel > 0.72 ? (rel - 0.72) * 0.55 : 0))).toFixed(2);

      // Classify exact elevation vegetation belt!
      let beltKey = 'broadleaf';
      if (elev >= snowL) {
        beltKey = 'snow';
      } else if (elev >= snowL - 520) {
        beltKey = 'scree';
      } else if (elev >= snowL - 1020) {
        beltKey = 'meadow';
      } else if (elev >= treeL) {
        beltKey = 'shrub';
      } else {
        // Below treeline: moisture decides Forest vs Arid Steppe/Desert!
        const aridNoForest =
          (p.mPreset === 'himalaya' && isB) ||
          (p.mPreset === 'tianshan' && !isB) ||
          (p.mPreset === 'tianshan' && isB && elev < 1550) ||
          (moist < 0.44);

        if (aridNoForest) {
          beltKey = 'steppe';
        } else if (p.mPreset === 'tianshan' && isB) {
          beltKey = 'conifer'; // Iconic Tianshan north slope spruce belt!
        } else if (elev >= treeL - 950 || tempC < 9.5) {
          beltKey = 'conifer';
        } else if (elev >= treeL - 1850 || tempC < 16.0) {
          beltKey = 'mixed';
        } else {
          beltKey = 'broadleaf';
        }
      }
      return { elev: Math.round(elev), tempC, moist, beltKey, belt: BELT_DEFS[beltKey], snowL, treeL, windward };
    }

    // Build ordered slope belt intervals for 2D linked cross-section & summary table!
    function buildBands(side) {
      const lo = side === 'B' ? baseB : baseA;
      const hi = peak;
      const steps = 120;
      const bands = [];
      for (let i = 0; i < steps; i++) {
        const e0 = lo + (hi - lo) * (i / steps);
        const e1 = lo + (hi - lo) * ((i + 1) / steps);
        const mid = (e0 + e1) * 0.5;
        const k = sampleSlope(mid, side).beltKey;
        if (!bands.length || bands[bands.length - 1].key !== k) {
          bands.push({ key: k, def: BELT_DEFS[k], min: Math.round(e0), max: Math.round(e1) });
        } else {
          bands[bands.length - 1].max = Math.round(e1);
        }
      }
      return bands;
    }

    return {
      pr, uplift, baseA, baseB, peak, snowA, snowB, treeLineA, treeLineB,
      sampleSlope,
      bandsA: buildBands('A'),
      bandsB: buildBands('B'),
    };
  }

  // Marching-squares crisp 3D elevation contour lines draped cleanly across terrain grid!
  function buildContourLines(gridW, gridD, segX, segZ, gridY, gridElev, levels, lift = 0.028) {
    const verts = [];
    const cols = segX + 1;
    const dx = gridW / segX;
    const dz = gridD / segZ;
    const x0 = -gridW / 2;
    const z0 = -gridD / 2;

    function interp(p1, p2, e1, e2, lv) {
      const t = Math.max(0, Math.min(1, (lv - e1) / ((e2 - e1) || 1e-6)));
      return [
        p1[0] + (p2[0] - p1[0]) * t,
        p1[1] + (p2[1] - p1[1]) * t + lift,
        p1[2] + (p2[2] - p1[2]) * t,
      ];
    }

    for (let li = 0; li < levels.length; li++) {
      const lv = levels[li];
      for (let iz = 0; iz < segZ; iz++) {
        for (let ix = 0; ix < segX; ix++) {
          const i00 = iz * cols + ix;
          const i10 = i00 + 1;
          const i01 = (iz + 1) * cols + ix;
          const i11 = i01 + 1;
          const e00 = gridElev[i00], e10 = gridElev[i10], e01 = gridElev[i01], e11 = gridElev[i11];
          const minE = Math.min(e00, e10, e01, e11);
          const maxE = Math.max(e00, e10, e01, e11);
          if (lv <= minE || lv >= maxE) continue;

          const p00 = [x0 + ix * dx, gridY[i00], z0 + iz * dz];
          const p10 = [x0 + (ix + 1) * dx, gridY[i10], z0 + iz * dz];
          const p01 = [x0 + ix * dx, gridY[i01], z0 + (iz + 1) * dz];
          const p11 = [x0 + (ix + 1) * dx, gridY[i11], z0 + (iz + 1) * dz];

          const pts = [];
          if ((e00 < lv) !== (e10 < lv)) pts.push(interp(p00, p10, e00, e10, lv));
          if ((e10 < lv) !== (e11 < lv)) pts.push(interp(p10, p11, e10, e11, lv));
          if ((e11 < lv) !== (e01 < lv)) pts.push(interp(p11, p01, e11, e01, lv));
          if ((e01 < lv) !== (e00 < lv)) pts.push(interp(p01, p00, e01, e00, lv));

          if (pts.length >= 2) {
            verts.push(...pts[0], ...pts[1]);
            if (pts.length === 4) verts.push(...pts[2], ...pts[3]);
          }
        }
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
    return new THREE.LineSegments(
      geo,
      new THREE.LineBasicMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.42 })
    );
  }

  // Build crisp Botanical Diorama Terrain Block with layered geological side-skirt!
  function buildSolidDiorama(W, D, segX, segZ, baseY, heightAndColorFn) {
    const group = new THREE.Group();
    const topGeo = new THREE.PlaneGeometry(W, D, segX, segZ);
    topGeo.rotateX(-Math.PI / 2);

    const pos = topGeo.attributes.position;
    const cols = new Float32Array(pos.count * 3);
    const gridY = new Float32Array(pos.count);
    const gridElev = new Float32Array(pos.count);

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i);
      const r = heightAndColorFn(x, z);
      pos.setY(i, r.y);
      gridY[i] = r.y;
      gridElev[i] = r.elev || 0;
      cols[i * 3] = r.color.r; cols[i * 3 + 1] = r.color.g; cols[i * 3 + 2] = r.color.b;
    }
    topGeo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
    topGeo.computeVertexNormals();

    const topMesh = new THREE.Mesh(
      topGeo,
      new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, metalness: 0.02 })
    );
    topMesh.castShadow = true;
    topMesh.receiveShadow = true;
    group.add(topMesh);

    // Clean warm-slate sedimentary cutaway edges (matching botanical museum slabs!)
    const skirtMat = new THREE.MeshStandardMaterial({
      map: window.GeoLab.tex.rock('botanical_cut', '#606d64', '#38443d', 0.24, 9),
      roughness: 0.92,
      side: THREE.DoubleSide,
    });
    const colsPerRow = segX + 1;
    function addWall(indices) {
      const verts = [], uvs = [];
      for (let k = 0; k < indices.length - 1; k++) {
        const i0 = indices[k], i1 = indices[k + 1];
        const x0 = pos.getX(i0), y0 = pos.getY(i0), z0 = pos.getZ(i0);
        const x1 = pos.getX(i1), y1 = pos.getY(i1), z1 = pos.getZ(i1);
        const u0 = k / (indices.length - 1), u1 = (k + 1) / (indices.length - 1);
        verts.push(x0, y0, z0, x0, baseY, z0, x1, y1, z1);
        verts.push(x1, y1, z1, x0, baseY, z0, x1, baseY, z1);
        uvs.push(u0, 1, u0, 0, u1, 1, u1, 1, u0, 0, u1, 0);
      }
      const wGeo = new THREE.BufferGeometry();
      wGeo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
      wGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
      wGeo.computeVertexNormals();
      group.add(new THREE.Mesh(wGeo, skirtMat));
    }

    const frontIdx = [], backIdx = [], leftIdx = [], rightIdx = [];
    for (let ix = 0; ix <= segX; ix++) { backIdx.push(ix); frontIdx.push(segZ * colsPerRow + ix); }
    for (let iz = 0; iz <= segZ; iz++) { leftIdx.push(iz * colsPerRow); rightIdx.push(iz * colsPerRow + segX); }
    addWall(frontIdx); addWall(backIdx); addWall(leftIdx); addWall(rightIdx);

    return { group, gridY, gridElev };
  }

  window.GeoLab.registerModule({
    id: 'biomes-river-3d',
    title: '一座山，多种自然带 · 3D 立体垂直带谱 × 植被演替 × 板块隆起沙盘',
    shortTitle: '垂直带谱与板块 3D',
    subtitle: '7阶明显3D植被形态随海拔演替 · 等高线等轴山体 · 联动2D剖面与登山测点 · 板块隆起',
    category: '3d',
    icon: '⛰️',
    badge: '3D',
    pill: '7阶3D植被演替 × 山体带谱联动 × 板块碰撞',
    mount({ stageEl, hudEl, inspectorEl }) {
      hudEl.innerHTML = '';

      // Split Stage Architecture (matching the museum-grade scientific teaching software reference!)
      stageEl.innerHTML = `
        <div id="br-shell" style="width:100%;height:100%;display:flex;flex-direction:column;background:#edf3ee;overflow:hidden;position:relative;">
          <!-- Top 3D Isometric Botanical Diorama -->
          <div id="br-3d-wrap" style="flex:1 1 65%;min-height:240px;position:relative;overflow:hidden;">
            <div id="br-3d-host" style="width:100%;height:100%;position:relative;"></div>

            <!-- Floating Top Toolbar (Camera Views + Visual Toggles) -->
            <div style="position:absolute;top:10px;left:10px;right:10px;z-index:20;display:flex;justify-content:space-between;align-items:flex-start;gap:8px;pointer-events:none;flex-wrap:wrap;">
              <div style="pointer-events:auto;background:rgba(255,255,255,0.92);backdrop-filter:blur(6px);border:1px solid #cddbd1;border-radius:10px;padding:5px 10px;box-shadow:0 3px 10px rgba(15,23,42,0.08);">
                <div style="font-size:13px;font-weight:800;color:#173d28;line-height:1.2" id="br-stage-heading">一座山，多种自然带</div>
                <div style="font-size:10.5px;color:#526b5c;margin-top:1px" id="br-stage-sub">拖动旋转 · 随海拔攀升观察7阶植被形态剧变</div>
              </div>
              <div id="br-top-controls" style="pointer-events:auto;display:flex;gap:4px;flex-wrap:wrap;background:rgba(255,255,255,0.92);backdrop-filter:blur(6px);border:1px solid #cddbd1;border-radius:10px;padding:4px 6px;box-shadow:0 3px 10px rgba(15,23,42,0.08);">
                <button class="btn-chip active" data-cam="iso" style="font-size:11px;padding:3px 8px">斜视</button>
                <button class="btn-chip" data-cam="front" style="font-size:11px;padding:3px 8px">正视</button>
                <button class="btn-chip" data-cam="top" style="font-size:11px;padding:3px 8px">俯视</button>
                <span style="width:1px;background:#cbd5e1;margin:2px 2px"></span>
                <button class="btn-chip active" id="br-btn-contour" style="font-size:11px;padding:3px 8px">等高线</button>
                <button class="btn-chip active" id="br-btn-labels" style="font-size:11px;padding:3px 8px">引线标注</button>
                <button class="btn-chip active" id="br-btn-plates" style="font-size:11px;padding:3px 8px">板块剖面</button>
                <button class="btn-chip active" id="br-btn-monsoon" style="font-size:11px;padding:3px 8px">季风雨雪</button>
              </div>
            </div>

            <!-- Floating Bottom-Left Ecological Probe Card (Exactly like Reference!) -->
            <div id="br-probe-card" style="position:absolute;left:10px;bottom:10px;z-index:20;background:rgba(255,255,255,0.95);backdrop-filter:blur(6px);border:1px solid #c5d7ca;border-radius:11px;padding:8px 11px;max-width:265px;box-shadow:0 6px 18px rgba(15,23,42,0.12);color:#1e293b;"></div>

            <!-- Floating Bottom-Right North Compass -->
            <div style="position:absolute;right:10px;bottom:10px;z-index:20;background:rgba(255,255,255,0.9);border:1px solid #cddbd1;border-radius:999px;padding:4px 9px;font-size:11px;font-weight:800;color:#1f5e3b;box-shadow:0 2px 8px rgba(15,23,42,0.08);">
              🧭 A坡(南) ⇄ B坡(北)
            </div>
          </div>

          <!-- Compact Single-Row 7-Belt Botanical Legend Strip -->
          <div id="br-legend-bar" style="flex:0 0 auto;display:flex;align-items:center;justify-content:center;gap:10px;flex-wrap:wrap;padding:5px 10px;background:#f4f8f5;border-top:1px solid #d5e2d8;font-size:11px;color:#334155;">
            ${LEGEND_ORDER.map((k) => {
              const b = BELT_DEFS[k];
              return `<span style="display:inline-flex;align-items:center;gap:4px;white-space:nowrap;font-weight:600"><span style="width:9px;height:9px;border-radius:50%;background:${b.dot};border:1px solid rgba(15,23,42,0.22);display:inline-block"></span>${b.short}</span>`;
            }).join('')}
          </div>

          <!-- Linked 2D Cross-Section Profile Panel (山体与带谱联动!) -->
          <div id="br-profile-panel" style="flex:0 0 auto;background:#ffffff;border-top:1px solid #cbd8ce;padding:7px 12px 8px;display:flex;flex-direction:column;gap:5px;">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
              <div style="display:flex;align-items:center;gap:6px;">
                <span style="font-size:12px;font-weight:800;color:#173d28">📊 山体与带谱联动</span>
                <span id="br-profile-meta" style="font-size:11px;color:#64748b"></span>
              </div>
              <div style="display:flex;gap:4px;" id="br-prof-tabs">
                <button class="btn-chip active" data-ptab="belts" style="font-size:11px;padding:2px 8px">带谱剖面</button>
                <button class="btn-chip" data-ptab="climate" style="font-size:11px;padding:2px 8px">水热曲线</button>
                <button class="btn-chip" data-ptab="snow" style="font-size:11px;padding:2px 8px">雪线对比</button>
                <button class="btn-chip" id="br-prof-toggle" style="font-size:11px;padding:2px 8px">收起</button>
              </div>
            </div>
            <div id="br-profile-svg-wrap" style="width:100%;height:118px;position:relative;"></div>
            <div id="br-climb-bar" style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <button class="btn btn-sm" id="br-climb-play" style="background:#1f5e3b;color:#fff;border-color:#1f5e3b;font-weight:700;padding:3px 10px;font-size:11.5px">▶ 登山</button>
              <span style="font-size:11.5px;font-weight:700;color:#334155;white-space:nowrap">海拔高度</span>
              <input type="range" id="br-climb-slider" min="300" max="6100" step="20" value="3200" style="flex:1;min-width:120px;accent-color:#1f5e3b" />
              <span id="br-climb-val" style="font-size:12px;font-weight:800;color:#1f5e3b;min-width:54px;text-align:right">3200 m</span>
              <button class="btn btn-sm" id="br-probe-side" style="font-size:11px;padding:3px 8px;border-color:#1f5e3b;color:#1f5e3b;font-weight:700">测点: A坡(南)</button>
            </div>
          </div>
        </div>
      `;

      const host = stageEl.querySelector('#br-3d-host');
      const probeCardEl = stageEl.querySelector('#br-probe-card');
      const profileSvgWrap = stageEl.querySelector('#br-profile-svg-wrap');
      const profileMetaEl = stageEl.querySelector('#br-profile-meta');
      const climbSlider = stageEl.querySelector('#br-climb-slider');
      const climbValEl = stageEl.querySelector('#br-climb-val');
      const climbPlayBtn = stageEl.querySelector('#br-climb-play');
      const probeSideBtn = stageEl.querySelector('#br-probe-side');
      const legendBar = stageEl.querySelector('#br-legend-bar');
      const profilePanel = stageEl.querySelector('#br-profile-panel');

      // Botanical Museum Daylight Three.js Stage (Rich matte contrast, ZERO washed-out pastel glare!)
      const stage = window.GeoLab.createThreeStage(host, {
        studioPreset: 'botanical',
        cameraPos: [8.4, 6.8, 9.4],
        target: [0, 0.75, 0],
        fov: 38,
        exposure: 0.88,
      });
      const { scene, camera, controls } = stage;

      const root = new THREE.Group();
      scene.add(root);

      const params = {
        subMode: 'mountain', // 'mountain' | 'river'
        mPreset: 'ideal_tropical',
        baseElev: 300,
        peakElev: 6100,
        baseTemp: 27,
        moisture: 0.96,
        upliftPct: 100,
        playUplift: false,
        showContours: true,
        showLabels: true,
        showPlates: false, // clean botanical slab by default; toggle ON anytime (auto-ON for Himalaya!)
        showMonsoon: false, // toggle ON anytime (auto-ON for Himalaya / Tianshan!)
        profileTab: 'belts', // 'belts' | 'climate' | 'snow'
        profileCollapsed: window.innerWidth <= 900,
        probeElev: 3150,
        probeSide: 'A', // 'A' (South/-X) | 'B' (North/+X)
        climbing: false,
        savedGroupA: null,
        riverStage: 'upper',
      };

      let animRefs = {};
      let currentEco = computeEcoModel(params);
      let currentGetMtn = null;
      let probeGroup = null;

      function clearRoot() {
        while (root.children.length) {
          const ch = root.children[0];
          root.remove(ch);
        }
        animRefs = {};
        probeGroup = null;
      }

      function applyCameraPreset(mode) {
        stageEl.querySelectorAll('#br-top-controls [data-cam]').forEach((b) => b.classList.toggle('active', b.dataset.cam === mode));
        if (mode === 'iso') {
          camera.position.set(8.8, 7.2, 9.8);
          controls.target.set(0, 0.45, 0);
        } else if (mode === 'front') {
          camera.position.set(0.0, 2.8, 13.8);
          controls.target.set(0, 0.55, 0);
        } else if (mode === 'top') {
          camera.position.set(0.0, 14.5, 2.2);
          controls.target.set(0, 0.2, 0);
        }
        controls.update();
      }

      // Sync the 3D glowing mountaineer probe marker, floating bottom-left card, and 2D profile dot!
      function updateProbeVisuals() {
        if (params.subMode !== 'mountain' || !currentEco) return;
        const lo = params.probeSide === 'B' ? currentEco.baseB : currentEco.baseA;
        const hi = currentEco.peak;
        params.probeElev = Math.max(lo, Math.min(hi, params.probeElev));
        climbSlider.min = String(lo);
        climbSlider.max = String(hi);
        climbSlider.value = String(Math.round(params.probeElev));
        climbValEl.textContent = `${Math.round(params.probeElev)} m`;
        probeSideBtn.textContent = params.probeSide === 'A' ? '测点: A坡(南)' : '测点: B坡(北)';

        const info = currentEco.sampleSlope(params.probeElev, params.probeSide);
        const slopeLabel = params.probeSide === 'A' ? 'A坡 (南坡)' : 'B坡 (北坡)';
        probeCardEl.innerHTML = `
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:3px">
            <span style="display:inline-flex;align-items:center;gap:5px;font-size:13px;font-weight:800;color:#173d28">
              <span style="width:11px;height:11px;border-radius:50%;background:${info.belt.dot};border:1.5px solid #1f5e3b;display:inline-block"></span>
              ${info.belt.name}
            </span>
            <span style="font-size:11px;font-weight:700;padding:1px 6px;border-radius:99px;background:#eaf3ec;color:#1f5e3b">${info.elev} m</span>
          </div>
          <div style="font-size:11px;color:#475569;margin-bottom:3px">
            <b>${slopeLabel}</b> · 🌡️ 气温 <b>${info.tempC}℃</b> · 💧 水分 <b>${info.moist}</b>
          </div>
          <div style="font-size:10.5px;color:#526b5c;line-height:1.4">${info.belt.floraDesc}</div>
        `;

        // Move 3D climbing probe beacon right onto the matching elevation on A or B slope!
        if (probeGroup && currentGetMtn) {
          const sign = params.probeSide === 'B' ? 1 : -1;
          let bestX = sign * 1.5, bestY = 0, bestDiff = 1e9;
          for (let step = 0; step <= 60; step++) {
            const x = sign * (0.05 + (step / 60) * 4.35);
            const r = currentGetMtn(x, 0.25);
            const diff = Math.abs(r.elev - params.probeElev);
            if (diff < bestDiff) { bestDiff = diff; bestX = x; bestY = r.y; }
          }
          probeGroup.position.set(bestX, bestY + 0.04, 0.25);
        }

        renderLinked2DProfile();
      }

      // Render crisp Linked 2D Cross-Section SVG (带谱剖面 / 水热曲线 / 雪线对比)
      function renderLinked2DProfile() {
        if (params.subMode !== 'mountain' || params.profileCollapsed) {
          profileSvgWrap.style.display = 'none';
          return;
        }
        profileSvgWrap.style.display = 'block';
        const eco = currentEco;
        const W = 760, H = 116;
        const padL = 44, padR = 24, padT = 10, padB = 20;
        const plotW = W - padL - padR;
        const plotH = H - padT - padB;
        const maxE = Math.ceil((eco.peak + 400) / 1000) * 1000;
        const yOf = (e) => padT + plotH * (1 - Math.max(0, Math.min(maxE, e)) / maxE);
        const cx = padL + plotW * 0.5;
        const xA = padL + 16;
        const xB = W - padR - 16;

        profileMetaEl.textContent = `${eco.pr.shortName} · 相对高度 ${eco.peak - eco.baseA}m · A坡${eco.bandsA.length}带 / B坡${eco.bandsB.length}带`;

        if (params.profileTab === 'belts') {
          // Helper: x on A slope (left) and B slope (right) for any elevation e
          const slopeXA = (e) => {
            const t = Math.max(0, Math.min(1, (e - eco.baseA) / Math.max(1, eco.peak - eco.baseA)));
            return xA + (cx - xA) * Math.pow(t, 0.92);
          };
          const slopeXB = (e) => {
            const t = Math.max(0, Math.min(1, (e - eco.baseB) / Math.max(1, eco.peak - eco.baseB)));
            return xB - (xB - cx) * Math.pow(t, 0.92);
          };

          // Y-axis ticks & dashed horizontal reference lines
          const stepE = maxE >= 7000 ? 2000 : 1500;
          let gridSvg = '';
          for (let e = 0; e <= maxE; e += stepE) {
            const y = yOf(e);
            gridSvg += `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="#e2e8f0" stroke-dasharray="3,3" stroke-width="1"/>`;
            gridSvg += `<text x="${padL - 5}" y="${y + 3}" text-anchor="end" font-size="9.5" fill="#64748b">${e}m</text>`;
          }

          // A-Slope (Left) Horizontal Elevation Band Slices
          let bandsSvg = '';
          eco.bandsA.forEach((b) => {
            const y0 = yOf(b.min), y1 = yOf(b.max);
            const xl0 = slopeXA(b.min), xl1 = slopeXA(b.max);
            bandsSvg += `<polygon points="${xl0.toFixed(1)},${y0.toFixed(1)} ${cx.toFixed(1)},${y0.toFixed(1)} ${cx.toFixed(1)},${y1.toFixed(1)} ${xl1.toFixed(1)},${y1.toFixed(1)}" fill="${b.def.color}" stroke="rgba(255,255,255,0.45)" stroke-width="0.7"/>`;
            if (y0 - y1 > 11) {
              const mx = (xl0 + xl1) * 0.25 + cx * 0.5;
              const txtCol = b.key === 'snow' || b.key === 'meadow' ? '#1e293b' : '#ffffff';
              bandsSvg += `<text x="${mx.toFixed(1)}" y="${((y0 + y1) / 2 + 3).toFixed(1)}" text-anchor="middle" font-size="9" font-weight="700" fill="${txtCol}">${b.def.short}</text>`;
            }
          });

          // B-Slope (Right) Horizontal Elevation Band Slices
          eco.bandsB.forEach((b) => {
            const y0 = yOf(b.min), y1 = yOf(b.max);
            const xr0 = slopeXB(b.min), xr1 = slopeXB(b.max);
            bandsSvg += `<polygon points="${cx.toFixed(1)},${y0.toFixed(1)} ${xr0.toFixed(1)},${y0.toFixed(1)} ${xr1.toFixed(1)},${y1.toFixed(1)} ${cx.toFixed(1)},${y1.toFixed(1)}" fill="${b.def.color}" stroke="rgba(255,255,255,0.45)" stroke-width="0.7"/>`;
            if (y0 - y1 > 11) {
              const mx = (xr0 + xr1) * 0.25 + cx * 0.5;
              const txtCol = b.key === 'snow' || b.key === 'meadow' ? '#1e293b' : '#ffffff';
              bandsSvg += `<text x="${mx.toFixed(1)}" y="${((y0 + y1) / 2 + 3).toFixed(1)}" text-anchor="middle" font-size="9" font-weight="700" fill="${txtCol}">${b.def.short}</text>`;
            }
          });

          // If B base is elevated (e.g. Himalaya Tibetan Plateau 4200m), shade underground plateau plinth clearly!
          if (eco.baseB > eco.baseA + 300) {
            const yb = yOf(eco.baseB), ya = yOf(eco.baseA);
            bandsSvg += `<polygon points="${cx},${ya} ${xB},${ya} ${xB},${yb} ${cx},${yb}" fill="#d6d3cb" stroke="#94a3b8" stroke-width="0.8"/>`;
            bandsSvg += `<text x="${(cx + xB) / 2}" y="${(ya + yb) / 2 + 3}" text-anchor="middle" font-size="9.5" font-weight="700" fill="#475569">高原基座 (${eco.baseB}m)</text>`;
          }

          // Snowline Dashed Reference Markers
          let snowSvg = '';
          if (eco.snowA < eco.peak) {
            const ySA = yOf(eco.snowA), xSA = slopeXA(eco.snowA);
            snowSvg += `<line x1="${xSA - 22}" y1="${ySA}" x2="${cx}" y2="${ySA}" stroke="#0284c7" stroke-width="1.5" stroke-dasharray="4,2"/>`;
            snowSvg += `<text x="${xSA - 25}" y="${ySA + 3}" text-anchor="end" font-size="9.5" font-weight="800" fill="#0369a1">A雪线 ${eco.snowA}m</text>`;
          }
          if (eco.snowB < eco.peak) {
            const ySB = yOf(eco.snowB), xSB = slopeXB(eco.snowB);
            snowSvg += `<line x1="${cx}" y1="${ySB}" x2="${xSB + 22}" y2="${ySB}" stroke="#d97706" stroke-width="1.5" stroke-dasharray="4,2"/>`;
            snowSvg += `<text x="${xSB + 25}" y="${ySB + 3}" text-anchor="start" font-size="9.5" font-weight="800" fill="#b45309">B雪线 ${eco.snowB}m</text>`;
          }

          // Live Climbing Probe Dot on active slope!
          const px = params.probeSide === 'B' ? slopeXB(params.probeElev) : slopeXA(params.probeElev);
          const py = yOf(params.probeElev);
          const probeSvg = `
            <line x1="${padL}" y1="${py}" x2="${W - padR}" y2="${py}" stroke="#e11d48" stroke-width="1" stroke-dasharray="2,2" opacity="0.7"/>
            <circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="5.5" fill="#e11d48" stroke="#ffffff" stroke-width="2"/>
            <text x="${(px + (params.probeSide === 'B' ? 9 : -9)).toFixed(1)}" y="${(py - 5).toFixed(1)}" text-anchor="${params.probeSide === 'B' ? 'start' : 'end'}" font-size="10" font-weight="800" fill="#be123c">${Math.round(params.probeElev)}m</text>
          `;

          profileSvgWrap.innerHTML = `
            <svg viewBox="0 0 ${W} ${H}" style="width:100%;height:100%;display:block">
              ${gridSvg}
              ${bandsSvg}
              <line x1="${cx}" y1="${yOf(eco.peak)}" x2="${cx}" y2="${yOf(eco.baseA)}" stroke="rgba(255,255,255,0.65)" stroke-dasharray="3,2" stroke-width="1"/>
              ${snowSvg}
              ${probeSvg}
              <text x="${xA + 18}" y="${H - 4}" font-size="10" font-weight="800" fill="#1f5e3b">◀ ${eco.pr.labelA}</text>
              <text x="${cx}" y="${H - 4}" text-anchor="middle" font-size="10" font-weight="800" fill="#334155">主峰 ${eco.peak}m</text>
              <text x="${xB - 18}" y="${H - 4}" text-anchor="end" font-size="10" font-weight="800" fill="#b45309">${eco.pr.labelB} ▶</text>
            </svg>`;
        } else if (params.profileTab === 'climate') {
          // Real Temperature (-0.6°C/100m) + Moisture curves vs Elevation
          const lo = params.probeSide === 'B' ? eco.baseB : eco.baseA;
          const hi = eco.peak;
          const tPts = [], mPts = [];
          for (let i = 0; i <= 32; i++) {
            const e = lo + (hi - lo) * (i / 32);
            const s = eco.sampleSlope(e, params.probeSide);
            const x = padL + (plotW * i) / 32;
            const yt = padT + plotH * (1 - (s.tempC + 25) / 58);
            const ym = padT + plotH * (1 - s.moist);
            tPts.push(`${x.toFixed(1)},${Math.max(padT, Math.min(padT + plotH, yt)).toFixed(1)}`);
            mPts.push(`${x.toFixed(1)},${Math.max(padT, Math.min(padT + plotH, ym)).toFixed(1)}`);
          }
          const curFrac = (params.probeElev - lo) / Math.max(1, hi - lo);
          const curX = padL + plotW * curFrac;
          const curInfo = eco.sampleSlope(params.probeElev, params.probeSide);
          const yZero = padT + plotH * (1 - 25 / 58);
          profileSvgWrap.innerHTML = `
            <svg viewBox="0 0 ${W} ${H}" style="width:100%;height:100%;display:block">
              <line x1="${padL}" y1="${yZero}" x2="${W - padR}" y2="${yZero}" stroke="#cbd5e1" stroke-dasharray="4,3"/>
              <text x="${padL - 4}" y="${yZero + 3}" text-anchor="end" font-size="9.5" fill="#64748b">0°C</text>
              <polyline points="${mPts.join(' ')}" fill="none" stroke="#0284c7" stroke-width="2.4"/>
              <polyline points="${tPts.join(' ')}" fill="none" stroke="#e11d48" stroke-width="2.4"/>
              <line x1="${curX}" y1="${padT}" x2="${curX}" y2="${padT + plotH}" stroke="#1f5e3b" stroke-dasharray="3,2" stroke-width="1.4"/>
              <text x="${padL + 8}" y="${padT + 11}" font-size="10" font-weight="700" fill="#e11d48">━ 气温递减率 (-0.6℃/100m)：当前 ${curInfo.tempC}℃</text>
              <text x="${padL + 275}" y="${padT + 11}" font-size="10" font-weight="700" fill="#0284c7">━ 地形云雨水分指数：当前 ${curInfo.moist}</text>
              <text x="${padL}" y="${H - 4}" font-size="9.5" fill="#64748b">山麓 ${lo}m</text>
              <text x="${W - padR}" y="${H - 4}" text-anchor="end" font-size="9.5" fill="#64748b">山顶 ${hi}m</text>
            </svg>`;
        } else {
          // Snowline & Treeline Contrast Card
          const diff = eco.snowB - eco.snowA;
          const lowerSide = diff > 0 ? 'A坡(南坡)' : diff < 0 ? 'B坡(北坡)' : '两坡持平';
          profileSvgWrap.innerHTML = `
            <div style="display:grid;grid-template-columns:1fr 1fr 1.3fr;gap:8px;height:100%;align-items:center;font-size:11.5px;color:#1e293b">
              <div style="padding:8px 10px;border-radius:8px;background:#f0f9ff;border:1px solid #bae6fd">
                <div style="font-weight:800;color:#0369a1">❄️ A坡雪线 / 林线</div>
                <div style="font-size:15px;font-weight:900;margin-top:2px">${eco.snowA}m <span style="font-size:11px;font-weight:600;color:#475569">/ 林线 ${eco.treeLineA}m</span></div>
                <div style="font-size:10.5px;color:#475569;margin-top:2px">基带 ${eco.baseA}m · 共 ${eco.bandsA.length} 个自然带</div>
              </div>
              <div style="padding:8px 10px;border-radius:8px;background:#fffbeb;border:1px solid #fde68a">
                <div style="font-weight:800;color:#b45309">❄️ B坡雪线 / 林线</div>
                <div style="font-size:15px;font-weight:900;margin-top:2px">${eco.snowB}m <span style="font-size:11px;font-weight:600;color:#475569">/ 林线 ${eco.treeLineB}m</span></div>
                <div style="font-size:10.5px;color:#475569;margin-top:2px">基带 ${eco.baseB}m · 共 ${eco.bandsB.length} 个自然带</div>
              </div>
              <div style="padding:8px 10px;border-radius:8px;background:#f0fdf4;border:1px solid #bbf7d0;line-height:1.45">
                <div style="font-weight:800;color:#166534">🎯 雪线高低判读（相差 ${Math.abs(diff)}m）</div>
                <div style="font-size:11px;color:#334155;margin-top:2px"><b>${lowerSide}雪线更低</b>：${eco.pr.windLabel.replace(/^[^\s]+\s/, '')}</div>
              </div>
            </div>`;
        }
      }

      // =========================================================================
      // REBUILD 3D MOUNTAIN (7-STAGE DISTINCT FLORA + CONTOURS + PLATES) OR RIVER
      // =========================================================================
      function rebuild() {
        clearRoot();

        const isMtn = params.subMode === 'mountain';
        legendBar.style.display = isMtn ? 'flex' : 'none';
        profilePanel.style.display = isMtn ? 'flex' : 'none';
        probeCardEl.style.display = isMtn ? 'block' : 'none';
        stageEl.querySelector('#br-stage-heading').textContent = isMtn ? '一座山，多种自然带' : '河流上中下游地貌演变 3D';

        if (isMtn) {
          currentEco = computeEcoModel(params);
          const eco = currentEco;
          const pr = eco.pr;
          const W = 9.4, D = 9.4;
          const baseY = -1.25;
          const scaleY = 4.35 / Math.max(5800, eco.peak);

          // Sculpted sharp alpine massif with radial rock ridges & carved gullies (ZERO flat plateau top!)
          const getMtn = (x, z) => {
            const isB = x > 0;
            const side = isB ? 'B' : 'A';
            const blendB = 1 / (1 + Math.exp(-x * 1.15));
            const baseBlend = eco.baseA * (1 - blendB) + eco.baseB * blendB;

            // Sharp peaked central alpine pyramid + two lower flanking shoulders (normalized smoothly below 1.0!)
            const distMain = Math.hypot(x / (isB ? 2.6 : 2.85), z / 2.75);
            const mainPeak = Math.exp(-Math.pow(distMain, 1.38) * 1.18);
            const sub1 = Math.exp(-((x + 1.45) * (x + 1.45) + (z - 1.35) * (z - 1.35)) * 0.55) * 0.36;
            const sub2 = Math.exp(-((x - 1.5) * (x - 1.5) + (z + 1.15) * (z + 1.15)) * 0.58) * 0.34;
            const rawRidge = Math.max(mainPeak, mainPeak * 0.76 + sub1 + sub2);
            // Smooth radial gullies & sharp alpine spurs radiating from summit
            const ang = Math.atan2(z, x);
            const spur = Math.cos(ang * 5 + distMain * 1.4) * 0.085 * Math.sin(Math.min(1, distMain) * Math.PI);
            const ridge = Math.max(0, Math.min(0.985, rawRidge + spur));

            const gully = ridgedNoise(x * 1.35, z * 1.35) * 420 * Math.pow(ridge, 0.8) * eco.uplift;
            const micro = fbm(x * 1.9, z * 1.9) * 140 * ridge;
            const elev = Math.max(baseBlend, Math.min(eco.peak, baseBlend + ridge * (eco.peak - baseBlend) + gully + micro));
            const y = (elev - eco.baseA) * scaleY - 0.85;

            const snowGullyAdjust = gully < -30 ? 220 : 0;
            const sample = eco.sampleSlope(elev + snowGullyAdjust, side);
            const c = new THREE.Color(sample.belt.hex);
            // Dramatic ridge-vs-gully shading so alpine facets & belts pop like a carved physical model!
            const shade = 0.90 + Math.max(-0.14, Math.min(0.12, (gully / 1400) + spur * 1.4));
            c.multiplyScalar(shade);
            return { y, elev, isB, side, sample, color: c };
          };
          currentGetMtn = getMtn;

          // 1. Sculpted 3D Isometric Terrain Diorama
          const segX = 96, segZ = 96;
          const { group: diorama, gridY, gridElev } = buildSolidDiorama(W, D, segX, segZ, baseY, (x, z) => {
            const r = getMtn(x, z);
            return { y: r.y, elev: r.elev, color: r.color };
          });
          root.add(diorama);

          // 2. Crisp 3D Elevation Contour Lines (等高线!)
          if (params.showContours) {
            const stepC = eco.peak >= 7000 ? 800 : 600;
            const levels = [];
            for (let lv = Math.ceil((eco.baseA + 300) / stepC) * stepC; lv < eco.peak - 150; lv += stepC) {
              levels.push(lv);
            }
            root.add(buildContourLines(W, D, segX, segZ, gridY, gridElev, levels, 0.028));
          }

          // 3. SUPER-DISTINCT 7-STAGE 3D BOTANICAL VEGETATION CLUSTERS (InstancedMesh -> 60 FPS!)
          const rand = seededRand(20261125);
          const buckets = {
            broadTrunk: [], broadCrown1: [], broadCrown2: [],
            mixedTrunk: [], mixedAutumn: [], mixedOlive: [], mixedPine: [],
            coniferTrunk: [], coniferLow: [], coniferTop: [],
            shrubMound: [],
            meadowTuft: [], meadowFlower: [],
            screeRock: [],
            steppeTuft: [],
          };

          const dummy = new THREE.Object3D();
          const pushInst = (arr, x, y, z, sx, sy, sz, ry = 0) => {
            arr.push([x, y, z, sx, sy, sz, ry]);
          };

          // Scatter 1380 candidate flora anchor points organically across the entire mountain so EVERY elevation tier is unmistakably rich!
          for (let i = 0; i < 1380; i++) {
            const x = (rand() - 0.5) * (W - 0.75);
            const z = (rand() - 0.5) * (D - 0.75);
            const r = getMtn(x, z);
            const bk = r.sample.beltKey;
            const sc = 0.8 + rand() * 0.46;
            const ry = rand() * Math.PI * 2;

            if (bk === 'broadleaf') {
              // Lush dense rounded emerald broadleaf canopy + visible dark brown trunk!
              if (rand() > 0.62) continue;
              const hT = 0.16 * sc;
              pushInst(buckets.broadTrunk, x, r.y + hT * 0.5, z, 0.03 * sc, hT, 0.03 * sc, ry);
              pushInst(buckets.broadCrown1, x, r.y + hT + 0.09 * sc, z, 0.155 * sc, 0.13 * sc, 0.155 * sc, ry);
              pushInst(buckets.broadCrown2, x + 0.055 * sc * Math.cos(ry), r.y + hT + 0.05 * sc, z + 0.055 * sc * Math.sin(ry), 0.11 * sc, 0.095 * sc, 0.11 * sc, ry);
            } else if (bk === 'mixed') {
              // Unmistakable Rich Amber / Golden-Olive Deciduous Trees mixed with dark conifers!
              if (rand() > 0.78) continue;
              const hT = 0.15 * sc;
              pushInst(buckets.mixedTrunk, x, r.y + hT * 0.5, z, 0.028 * sc, hT, 0.028 * sc, ry);
              const pick = rand();
              if (pick < 0.44) {
                pushInst(buckets.mixedAutumn, x, r.y + hT + 0.08 * sc, z, 0.14 * sc, 0.12 * sc, 0.14 * sc, ry);
              } else if (pick < 0.74) {
                pushInst(buckets.mixedOlive, x, r.y + hT + 0.08 * sc, z, 0.135 * sc, 0.115 * sc, 0.135 * sc, ry);
              } else {
                pushInst(buckets.mixedPine, x, r.y + hT + 0.14 * sc, z, 0.105 * sc, 0.28 * sc, 0.105 * sc, ry);
              }
            } else if (bk === 'conifer') {
              // Dense razor-sharp 2-tier dark pine/spruce spires wrapping the mid-upper slope up to Treeline!
              if (rand() > 0.9) continue;
              const hT = 0.12 * sc;
              pushInst(buckets.coniferTrunk, x, r.y + hT * 0.5, z, 0.024 * sc, hT, 0.024 * sc, ry);
              pushInst(buckets.coniferLow, x, r.y + hT + 0.13 * sc, z, 0.115 * sc, 0.26 * sc, 0.115 * sc, ry);
              pushInst(buckets.coniferTop, x, r.y + hT + 0.27 * sc, z, 0.082 * sc, 0.24 * sc, 0.082 * sc, ry);
            } else if (bk === 'shrub') {
              // Above Treeline! Dense low bumpy dwarf-shrub cushions (ZERO tall trees!)
              if (rand() > 0.82) continue;
              pushInst(buckets.shrubMound, x, r.y + 0.036 * sc, z, 0.11 * sc, 0.056 * sc, 0.10 * sc, ry);
            } else if (bk === 'meadow') {
              // Open alpine pasture: fine golden-green grass tufts + alpine blossoms!
              if (rand() > 0.68) continue;
              pushInst(buckets.meadowTuft, x, r.y + 0.024 * sc, z, 0.06 * sc, 0.042 * sc, 0.06 * sc, ry);
              if (rand() < 0.24) {
                pushInst(buckets.meadowFlower, x + 0.03, r.y + 0.038 * sc, z - 0.02, 0.026 * sc, 0.026 * sc, 0.026 * sc, ry);
              }
            } else if (bk === 'scree') {
              // Barren alpine talus: angular dark weathered granite boulders!
              if (rand() > 0.68) continue;
              pushInst(buckets.screeRock, x, r.y + 0.036 * sc, z, 0.105 * sc, 0.072 * sc, 0.092 * sc, ry);
            } else if (bk === 'steppe') {
              if (rand() > 0.45) continue;
              pushInst(buckets.steppeTuft, x, r.y + 0.024 * sc, z, 0.065 * sc, 0.038 * sc, 0.065 * sc, ry);
            }
          }

          function addInstanced(arr, geo, mat, castShadow = true) {
            if (!arr.length) return;
            const im = new THREE.InstancedMesh(geo, mat, arr.length);
            im.castShadow = castShadow;
            im.receiveShadow = true;
            for (let i = 0; i < arr.length; i++) {
              const [x, y, z, sx, sy, sz, ry] = arr[i];
              dummy.position.set(x, y, z);
              dummy.rotation.set(0, ry, 0);
              dummy.scale.set(sx, sy, sz);
              dummy.updateMatrix();
              im.setMatrixAt(i, dummy.matrix);
            }
            im.instanceMatrix.needsUpdate = true;
            root.add(im);
          }

          const trunkGeo = new THREE.CylinderGeometry(0.7, 1.0, 1.0, 6);
          const puffGeo = new THREE.DodecahedronGeometry(1.0, 1);
          const coneGeo = new THREE.ConeGeometry(1.0, 1.0, 7);
          const rockGeo = new THREE.DodecahedronGeometry(1.0, 0);

          const trunkMat = new THREE.MeshStandardMaterial({ color: 0x452b18, roughness: 0.94 });
          addInstanced(buckets.broadTrunk, trunkGeo, trunkMat, false);
          addInstanced(buckets.broadCrown1, puffGeo, new THREE.MeshStandardMaterial({ color: 0x104525, roughness: 0.88 }));
          addInstanced(buckets.broadCrown2, puffGeo, new THREE.MeshStandardMaterial({ color: 0x1b5e34, roughness: 0.88 }));

          addInstanced(buckets.mixedTrunk, trunkGeo, trunkMat, false);
          addInstanced(buckets.mixedAutumn, puffGeo, new THREE.MeshStandardMaterial({ color: 0xa6651c, roughness: 0.88 }));
          addInstanced(buckets.mixedOlive, puffGeo, new THREE.MeshStandardMaterial({ color: 0x5c7822, roughness: 0.88 }));
          addInstanced(buckets.mixedPine, coneGeo, new THREE.MeshStandardMaterial({ color: 0x113d2a, roughness: 0.9 }));

          addInstanced(buckets.coniferTrunk, trunkGeo, trunkMat, false);
          addInstanced(buckets.coniferLow, coneGeo, new THREE.MeshStandardMaterial({ color: 0x0b2d1f, roughness: 0.9 }));
          addInstanced(buckets.coniferTop, coneGeo, new THREE.MeshStandardMaterial({ color: 0x134230, roughness: 0.9 }));

          addInstanced(buckets.shrubMound, puffGeo, new THREE.MeshStandardMaterial({ color: 0x465c1d, roughness: 0.92 }), false);
          addInstanced(buckets.meadowTuft, coneGeo, new THREE.MeshStandardMaterial({ color: 0x76822f, roughness: 0.92 }), false);
          addInstanced(buckets.meadowFlower, puffGeo, new THREE.MeshStandardMaterial({ color: 0xd9be4c, roughness: 0.82 }), false);
          addInstanced(buckets.screeRock, rockGeo, new THREE.MeshStandardMaterial({ color: 0x4f5457, roughness: 0.96 }), false);
          addInstanced(buckets.steppeTuft, coneGeo, new THREE.MeshStandardMaterial({ color: 0x736230, roughness: 0.94 }), false);

          // 4. CRISP LARGE SCIENTIFIC WHITE-PILL CALLOUTS WITH LEADER LINES (Super legible, zero overlap!)
          if (params.showLabels) {
            const makeCallout = window.GeoLab.makeCallout3D;
            const pickPointForElev = (targetElev, side, zTarget) => {
              const sign = side === 'B' ? 1 : -1;
              let best = { x: sign * 1.5, y: 0.5, diff: 1e9 };
              for (let s = 0; s <= 55; s++) {
                const x = sign * (0.08 + (s / 55) * 4.25);
                const r = getMtn(x, zTarget);
                const d = Math.abs(r.elev - targetElev);
                if (d < best.diff) best = { x, y: r.y, diff: d };
              }
              return [best.x, best.y + 0.08, zTarget];
            };

            // Snowline callouts cleanly spaced on Left (A坡) & Upper-Right (B坡)
            if (eco.snowA < eco.peak) {
              const aPt = pickPointForElev(eco.snowA, 'A', 0.25);
              root.add(makeCallout(`A坡雪线 ${eco.snowA}m`, aPt, [-4.3, aPt[1] + 0.85, 0.3], { dotColor: '#0284c7', border: '#0284c7', fontSize: 24, scale: 0.0074 }));
            }
            if (eco.snowB < eco.peak) {
              const diff = eco.snowB - eco.snowA;
              const diffTxt = diff === 0 ? '' : diff > 0 ? ` (高${diff}m)` : ` (低${Math.abs(diff)}m)`;
              const bPt = pickPointForElev(eco.snowB, 'B', -0.2);
              root.add(makeCallout(`B坡雪线 ${eco.snowB}m${diffTxt}`, bPt, [4.55, bPt[1] + 0.95, -0.35], { dotColor: '#d97706', border: '#d97706', fontSize: 24, scale: 0.0074 }));
            }

            // Stack the 7 elevation belt badges cleanly down the Right/Front flank (evenly spaced Y ladder, ZERO overlap!)
            const showBelts = eco.bandsA.filter((b) => b.max - b.min >= 240);
            const nB = showBelts.length;
            showBelts.forEach((b, idx) => {
              const midE = (b.min + b.max) * 0.5;
              // Put upper belts toward B-right ladder and lower belts staggered cleanly!
              const isLeftSide = idx === 1 || idx === 3;
              const side = isLeftSide ? 'A' : 'B';
              const zAnchor = isLeftSide ? 0.95 : 0.85;
              const pt = pickPointForElev(midE, side, zAnchor);
              const ladderY = -0.25 + (idx / Math.max(1, nB - 1)) * 3.85;
              const lx = isLeftSide ? -4.35 : 4.45;
              const lz = isLeftSide ? 1.55 : (1.15 - idx * 0.14);
              root.add(makeCallout(b.def.short, pt, [lx, ladderY, lz], { dotColor: b.def.dot, border: '#1f5e3b', fontSize: 22, scale: 0.0068 }));
            });

            // Foothill corner badges (A山麓 / B山麓)
            const footA = getMtn(-3.8, 3.8);
            const footB = getMtn(3.8, 3.8);
            const lblA = window.GeoLab.make3DLabel(`A 山麓 (${eco.baseA}m)`, { theme: 'paper', fontSize: 22, scale: 0.0066, dotColor: '#1f5e3b' });
            lblA.position.set(-3.6, footA.y + 0.52, 3.9);
            const lblB = window.GeoLab.make3DLabel(`B 山麓 (${eco.baseB}m)`, { theme: 'paper', fontSize: 22, scale: 0.0066, dotColor: '#d97706' });
            lblB.position.set(3.6, footB.y + 0.52, 3.9);
            root.add(lblA, lblB);
          }

          // 5. LIVE 3D CLIMBING PROBE BEACON (Moves up/down the slope with the 2D profile slider!)
          probeGroup = new THREE.Group();
          const pole = new THREE.Mesh(
            new THREE.CylinderGeometry(0.032, 0.032, 0.72, 10),
            new THREE.MeshStandardMaterial({ color: 0xe11d48, emissive: 0xbe123c, emissiveIntensity: 0.35 })
          );
          pole.position.y = 0.36;
          const orb = new THREE.Mesh(
            new THREE.SphereGeometry(0.13, 16, 16),
            new THREE.MeshStandardMaterial({ color: 0xf43f5e, emissive: 0xe11d48, emissiveIntensity: 0.45 })
          );
          orb.position.y = 0.76;
          const halo = new THREE.Mesh(
            new THREE.RingGeometry(0.16, 0.24, 24),
            new THREE.MeshBasicMaterial({ color: 0xe11d48, side: THREE.DoubleSide, transparent: true, opacity: 0.75 })
          );
          halo.rotation.x = -Math.PI / 2;
          halo.position.y = 0.03;
          probeGroup.add(pole, orb, halo);
          root.add(probeGroup);

          // 6. OPTIONAL UNDERGROUND PLATE TECTONIC COLLISION SLAB (Toggleable!)
          const plateArrows = [];
          if (params.showPlates) {
            const plateY = baseY - 0.85;
            const astheno = new THREE.Mesh(
              new THREE.BoxGeometry(W + 0.1, 0.65, D + 0.06),
              new THREE.MeshStandardMaterial({ color: 0xa63228, emissive: 0xc2410c, emissiveIntensity: 0.38, roughness: 0.65 })
            );
            astheno.position.set(0, plateY - 0.78, 0);
            root.add(astheno);

            const leftPlate = new THREE.Mesh(
              new THREE.BoxGeometry(W / 2 + 0.3, 0.74, D + 0.02),
              new THREE.MeshStandardMaterial({ color: 0x5c6873, roughness: 0.9 })
            );
            leftPlate.position.set(-W / 4 - 0.12, plateY - 0.08, 0);
            if (pr.tectonicMode === 'collision') leftPlate.rotation.z = -0.15 * eco.uplift;
            root.add(leftPlate);

            const rightPlate = new THREE.Mesh(
              new THREE.BoxGeometry(W / 2 + 0.2, 0.88 + eco.uplift * 0.28, D + 0.02),
              new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.9 })
            );
            rightPlate.position.set(W / 4 + 0.04, plateY + 0.06, 0);
            root.add(rightPlate);

            const seam = new THREE.Mesh(
              new THREE.BoxGeometry(0.16, 1.38, D + 0.1),
              new THREE.MeshBasicMaterial({ color: 0xea580c, transparent: true, opacity: 0.88 })
            );
            seam.position.set(-0.18, plateY - 0.04, 0);
            seam.rotation.z = pr.tectonicMode === 'rift' ? 0 : -0.42;
            root.add(seam);

            const aL = makeArrow3D(0xea580c, 1.55);
            aL.position.set(-3.4, plateY - 0.05, D / 2 + 0.15);
            if (pr.tectonicMode === 'rift') aL.rotation.y = Math.PI;
            const aR = makeArrow3D(0x0284c7, 1.55);
            aR.position.set(3.4, plateY + 0.1, D / 2 + 0.15);
            if (pr.tectonicMode !== 'rift') aR.rotation.y = Math.PI;
            root.add(aL, aR);
            plateArrows.push(aL, aR);

            const lp1 = window.GeoLab.make3DLabel(pr.plateLeft, { theme: 'paper', fontSize: 16, scale: 0.0040, border: '#ea580c', dotColor: '#ea580c' });
            lp1.position.set(-2.5, plateY - 0.65, D / 2 + 0.35);
            const lp2 = window.GeoLab.make3DLabel(pr.plateRight, { theme: 'paper', fontSize: 16, scale: 0.0040, border: '#0284c7', dotColor: '#0284c7' });
            lp2.position.set(2.5, plateY - 0.65, D / 2 + 0.35);
            root.add(lp1, lp2);
          }

          // 7. OPTIONAL ANIMATED OROGRAPHIC MONSOON AIRFLOW + CLOUDS + SNOW
          let flowGeo = null, precipGeo = null, cloudGroup = null;
          if (params.showMonsoon) {
            const windSide = pr.windDir === 'A' ? -1 : 1;
            flowGeo = new THREE.BufferGeometry();
            flowGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(80 * 3), 3));
            root.add(new THREE.Points(flowGeo, new THREE.PointsMaterial({ color: 0x0284c7, size: 0.18, transparent: true, opacity: 0.85 })));

            cloudGroup = new THREE.Group();
            const cMat = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.82, roughness: 0.92 });
            for (let i = 0; i < 6; i++) {
              const sp = new THREE.Mesh(new THREE.SphereGeometry(0.42 + (i % 3) * 0.12, 12, 10), cMat);
              sp.scale.set(1.25, 0.62, 1.05);
              sp.position.set(windSide * (1.7 + (i % 3) * 0.55), 1.8 + (i % 2) * 0.45, ((i % 4) - 1.5) * 0.95);
              cloudGroup.add(sp);
            }
            root.add(cloudGroup);

            precipGeo = new THREE.BufferGeometry();
            precipGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(90 * 3), 3));
            root.add(new THREE.Points(precipGeo, new THREE.PointsMaterial({ color: 0x0ea5e9, size: 0.14, transparent: true, opacity: 0.82 })));
          }

          stage.setPinParent(root);
          animRefs = { mode: 'mountain', pr, flowGeo, precipGeo, cloudGroup, plateArrows, halo };
          updateProbeVisuals();
        } else {
          // Daylight Botanical 3D River Valley Diorama!
          const st = params.riverStage;
          const W = 9.2, D = 6.2, baseY = -1.5;
          const waterLevel = st === 'upper' ? -0.68 : st === 'middle' ? -0.32 : -0.18;
          const treePts = [];

          const { group: diorama } = buildSolidDiorama(W, D, 88, 58, baseY, (x, z) => {
            let y = 0;
            let color = new THREE.Color(0x3a6f42);
            const n = fbm(x * 1.4, z * 1.4) * 0.22;
            if (st === 'upper') {
              const center = Math.sin(z * 0.45) * 0.45;
              const dist = Math.abs(x - center);
              y = dist < 0.55 ? -0.95 : Math.min(2.65, -0.75 + (dist - 0.55) * 1.05 + n);
              color = dist < 1.35 ? new THREE.Color(0x6e6c67) : new THREE.Color(0x2f683f);
            } else if (st === 'middle') {
              const center = Math.sin(z * 0.92) * 1.85;
              const dist = Math.abs(x - center);
              y = dist < 0.65 ? -0.68 : 0.08 + Math.min(0.9, (dist - 0.65) * 0.2) + n * 0.45;
              color = dist < 1.15 ? new THREE.Color(0xb6935c) : new THREE.Color(0x3a7445);
            } else {
              const inSea = z > 0.35;
              const isIsland = Math.pow((x - 0.1) / 1.45, 2) + Math.pow((z - 1.15) / 0.85, 2) < 1;
              const inRiver = !inSea && Math.abs(x) < 0.78 + Math.max(0, z + 2.9) * 0.16;
              if (isIsland) { y = 0.08 + n * 0.15; color = new THREE.Color(0x4b7d3b); }
              else if (inSea || inRiver) { y = -0.58; color = new THREE.Color(0x3b5870); }
              else { y = 0.26 + n * 0.2; color = new THREE.Color(0x346f43); }
            }
            if (y > 0.25 && Math.random() < 0.06) treePts.push([x, y, z]);
            return { y, elev: 0, color };
          });
          root.add(diorama);

          // Add riparian broadleaf trees along riverbanks!
          const tMat = new THREE.MeshStandardMaterial({ color: 0x1e6036, roughness: 0.86 });
          const tGeo = new THREE.DodecahedronGeometry(0.13, 1);
          treePts.slice(0, 120).forEach(([tx, ty, tz]) => {
            const m = new THREE.Mesh(tGeo, tMat);
            m.position.set(tx, ty + 0.13, tz);
            root.add(m);
          });

          const wTex = window.GeoLab.tex.water();
          const waterPlane = new THREE.Mesh(
            new THREE.PlaneGeometry(W - 0.08, D - 0.08),
            new THREE.MeshPhongMaterial({ map: wTex, color: 0x0ea5e9, transparent: true, opacity: 0.82, shininess: 85 })
          );
          waterPlane.rotation.x = -Math.PI / 2;
          waterPlane.position.y = waterLevel;
          root.add(waterPlane);

          if (st === 'middle') {
            const houseMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.8 });
            const roofMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.85 });
            [[0.35, 1.5], [0.65, 1.85], [0.25, 2.1]].forEach(([hx, hz]) => {
              const h = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.2, 0.24), houseMat);
              h.position.set(hx, 0.22, hz);
              const rf = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.14, 4), roofMat);
              rf.rotation.y = Math.PI / 4; rf.position.set(hx, 0.39, hz);
              root.add(h, rf);
            });
          }

          const lblTxt = st === 'upper' ? '上游下切侵蚀 · 虎跳峡 V 形峡谷'
            : st === 'middle' ? '中游侧蚀 · 凹岸侵蚀建港 / 凸岸堆积成聚落'
            : '河口堆积 · 长江口崇明岛 (北半球右偏南支深)';
          root.add(window.GeoLab.makeCallout3D(lblTxt, [0, 0.35, 0], [0, 2.65, 0], { dotColor: '#0284c7', border: '#0284c7', fontSize: 18, scale: 0.0046 }));

          stage.setPinParent(root);
          animRefs = { mode: 'river', wTex };
        }
      }

      // Wire Stage Top Controls & Climbing Bar
      stageEl.querySelectorAll('#br-top-controls [data-cam]').forEach((b) => {
        b.onclick = () => applyCameraPreset(b.dataset.cam);
      });
      const syncToggleBtn = (id, key) => {
        const el = stageEl.querySelector(id);
        if (!el) return;
        el.classList.toggle('active', !!params[key]);
        el.onclick = () => {
          params[key] = !params[key];
          el.classList.toggle('active', !!params[key]);
          rebuild();
          renderInspector();
        };
      };
      syncToggleBtn('#br-btn-contour', 'showContours');
      syncToggleBtn('#br-btn-labels', 'showLabels');
      syncToggleBtn('#br-btn-plates', 'showPlates');
      syncToggleBtn('#br-btn-monsoon', 'showMonsoon');

      stageEl.querySelectorAll('#br-prof-tabs [data-ptab]').forEach((b) => {
        b.onclick = () => {
          params.profileTab = b.dataset.ptab;
          params.profileCollapsed = false;
          stageEl.querySelector('#br-prof-toggle').textContent = '收起';
          stageEl.querySelectorAll('#br-prof-tabs [data-ptab]').forEach((x) => x.classList.toggle('active', x === b));
          renderLinked2DProfile();
        };
      });
      const profToggle = stageEl.querySelector('#br-prof-toggle');
      profToggle.textContent = params.profileCollapsed ? '展开剖面' : '收起';
      profToggle.onclick = () => {
        params.profileCollapsed = !params.profileCollapsed;
        profToggle.textContent = params.profileCollapsed ? '展开剖面' : '收起';
        renderLinked2DProfile();
      };

      climbSlider.oninput = (e) => {
        params.climbing = false;
        climbPlayBtn.textContent = '▶ 登山';
        params.probeElev = Number(e.target.value);
        updateProbeVisuals();
      };
      climbPlayBtn.onclick = () => {
        params.climbing = !params.climbing;
        if (params.climbing && params.probeElev >= currentEco.peak - 100) {
          params.probeElev = params.probeSide === 'B' ? currentEco.baseB : currentEco.baseA;
        }
        climbPlayBtn.textContent = params.climbing ? '⏸ 暂停' : '▶ 登山';
      };
      probeSideBtn.onclick = () => {
        params.probeSide = params.probeSide === 'A' ? 'B' : 'A';
        updateProbeVisuals();
      };

      function loadPreset(key) {
        const pr = MOUNTAIN_PRESETS[key];
        if (!pr) return;
        params.mPreset = key;
        params.baseElev = pr.baseA;
        params.peakElev = pr.peak;
        params.baseTemp = pr.baseTemp;
        params.moisture = pr.moisture;
        params.upliftPct = 100;
        params.playUplift = false;
        params.showPlates = key === 'himalaya' || key === 'kilimanjaro';
        params.showMonsoon = key === 'himalaya' || key === 'tianshan';
        params.probeSide = key === 'tianshan' ? 'B' : 'A';
        params.probeElev = Math.round((pr.baseA + pr.peak) * 0.52);
        stageEl.querySelector('#br-btn-plates').classList.toggle('active', params.showPlates);
        stageEl.querySelector('#br-btn-monsoon').classList.toggle('active', params.showMonsoon);
        rebuild();
        renderInspector();
      }

      // Animation Loop (Climbing Probe + Tectonic Uplift + Monsoon Airflow!)
      let t = 0;
      let upliftAcc = 0;
      let climbAcc = 0;
      stage.setTick((dt) => {
        t += dt;
        if (animRefs.mode === 'mountain') {
          if (animRefs.halo) {
            const s = 1 + Math.sin(t * 4.2) * 0.22;
            animRefs.halo.scale.set(s, s, 1);
          }
          if (params.climbing && currentEco) {
            const span = Math.max(1000, currentEco.peak - (params.probeSide === 'B' ? currentEco.baseB : currentEco.baseA));
            params.probeElev += dt * (span * 0.14);
            if (params.probeElev >= currentEco.peak) {
              params.probeElev = currentEco.peak;
              params.climbing = false;
              climbPlayBtn.textContent = '▶ 登山';
            }
            climbAcc += dt;
            if (climbAcc >= 0.06 || !params.climbing) {
              climbAcc = 0;
              updateProbeVisuals();
            }
          }
          if (params.playUplift) {
            params.upliftPct += dt * 16;
            if (params.upliftPct >= 100) { params.upliftPct = 100; params.playUplift = false; renderInspector(); }
            upliftAcc += dt;
            if (upliftAcc >= 0.12) {
              upliftAcc = 0;
              rebuild();
              const sl = inspectorEl.querySelector('#br-up');
              const lv = inspectorEl.querySelector('#br-up-v');
              if (sl) sl.value = Math.round(params.upliftPct);
              if (lv) lv.textContent = `${Math.round(params.upliftPct)}%`;
              return;
            }
          }
          if (animRefs.flowGeo) {
            const windSide = animRefs.pr.windDir === 'A' ? -1 : 1;
            const a = animRefs.flowGeo.attributes.position;
            for (let i = 0; i < 80; i++) {
              const u = (t * 0.45 + i * 0.041) % 1;
              const x = windSide * (4.6 - u * 4.4);
              const y = 0.05 + Math.pow(u, 1.3) * 3.1 + Math.sin(u * 8 + i) * 0.12;
              const z = ((i * 11) % 14 - 7) * 0.35;
              a.setXYZ(i, x, y, z);
            }
            a.needsUpdate = true;
          }
          if (animRefs.precipGeo) {
            const windSide = animRefs.pr.windDir === 'A' ? -1 : 1;
            const a = animRefs.precipGeo.attributes.position;
            for (let i = 0; i < 90; i++) {
              const u = (t * 1.15 + i * 0.043) % 1;
              const x = windSide * (0.45 + (i % 11) * 0.28);
              const y = 2.4 - u * 2.2;
              const z = ((i * 7) % 12 - 6) * 0.35;
              a.setXYZ(i, x, y, z);
            }
            a.needsUpdate = true;
          }
          if (animRefs.cloudGroup) animRefs.cloudGroup.position.y = Math.sin(t * 1.3) * 0.07;
          if (animRefs.plateArrows && animRefs.plateArrows.length === 2) {
            const shove = Math.sin(t * 3.2) * 0.16;
            const sign = animRefs.pr.tectonicMode === 'rift' ? -1 : 1;
            animRefs.plateArrows[0].position.x = -3.4 + shove * sign;
            animRefs.plateArrows[1].position.x = 3.4 - shove * sign;
          }
        } else if (animRefs.mode === 'river' && animRefs.wTex) {
          animRefs.wTex.offset.y -= dt * 0.35;
        }
      });

      // Right-Side Scientific Parameter Panel (垂直分异 · 条件)
      function renderInspector() {
        const isMtn = params.subMode === 'mountain';
        const eco = currentEco || computeEcoModel(params);
        const pr = eco.pr;

        inspectorEl.innerHTML = `
          <div class="panel-card">
            <div class="panel-title"><span>⛰️ 模式切换</span></div>
            <div class="chip-grid" id="br-sub">
              <button class="btn-chip ${isMtn ? 'active' : ''}" data-s="mountain">🏔️ 山地垂直自然带 3D</button>
              <button class="btn-chip ${!isMtn ? 'active' : ''}" data-s="river">🌊 河流地貌演变 3D</button>
            </div>
          </div>

          ${isMtn ? `
            <div class="panel-card">
              <div class="panel-title"><span>🌍 经典山体样板预设</span></div>
              <div class="chip-grid" id="br-presets">
                <button class="btn-chip ${params.mPreset === 'ideal_tropical' ? 'active' : ''}" data-p="ideal_tropical">🌿 热带高山(7带全谱)</button>
                <button class="btn-chip ${params.mPreset === 'himalaya' ? 'active' : ''}" data-p="himalaya">🏔️ 喜马拉雅(碰撞不对称)</button>
                <button class="btn-chip ${params.mPreset === 'tianshan' ? 'active' : ''}" data-p="tianshan">🌲 天山北坡(云杉反常)</button>
                <button class="btn-chip ${params.mPreset === 'kilimanjaro' ? 'active' : ''}" data-p="kilimanjaro">🦒 乞力马扎罗(赤道)</button>
              </div>
            </div>

            <div class="panel-card">
              <div class="panel-title"><span>🎛️ 垂直分异 · 条件调控（拖动立见植被演替！）</span></div>
              <div class="control-row">
                <div class="control-label"><span>山麓海拔 (决定基带)</span><span class="control-val" id="br-base-v">${params.baseElev} m</span></div>
                <input type="range" id="br-base" min="0" max="2800" step="50" value="${params.baseElev}" style="accent-color:#1f5e3b"/>
              </div>
              <div class="control-row">
                <div class="control-label"><span>山顶海拔</span><span class="control-val" id="br-peak-v">${params.peakElev} m</span></div>
                <input type="range" id="br-peak" min="2600" max="8848" step="50" value="${params.peakElev}" style="accent-color:#1f5e3b"/>
                <div style="font-size:11px;color:#1f5e3b;font-weight:700;margin-top:2px">相对高度：${Math.max(0, eco.peak - eco.baseA)} m（高差越大，带谱越丰富）</div>
              </div>
              <div class="control-row">
                <div class="control-label"><span>山麓热量指标 (纬度/气候带)</span><span class="control-val" id="br-temp-v">${params.baseTemp} ℃</span></div>
                <input type="range" id="br-temp" min="8" max="29" step="1" value="${params.baseTemp}" style="accent-color:#1f5e3b"/>
                <div style="font-size:10.5px;color:var(--text-muted)">26℃+ 热带基带 · 18℃ 亚热带 · 10℃ 温带（降温→所有植被带整体下移！）</div>
              </div>
              <div class="control-row">
                <div class="control-label"><span>水分供给 (降水充沛度)</span><span class="control-val" id="br-moist-v">${params.moisture.toFixed(2)}</span></div>
                <input type="range" id="br-moist" min="0.20" max="1.00" step="0.02" value="${params.moisture}" style="accent-color:#1f5e3b"/>
                <div style="font-size:10.5px;color:var(--text-muted)">拉低至 0.40 以下可直观观察干旱山地“森林带消失→变荒漠草原”！</div>
              </div>
              <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px">
                <button class="btn btn-sm" id="br-reset-preset">↺ 恢复当前预设</button>
                <button class="btn btn-sm" id="br-save-a" style="border-color:#1f5e3b;color:#1f5e3b">📌 保存为 A 组对照</button>
              </div>
              ${params.savedGroupA ? `
                <div style="margin-top:7px;padding:6px 8px;border-radius:7px;background:#fefce8;border:1px solid #fde047;font-size:11px;color:#713f12">
                  <b>📌 A 组对照快照：</b>${params.savedGroupA.name} · 相对高差 ${params.savedGroupA.rel}m · 雪线 A:${params.savedGroupA.snowA}m / B:${params.savedGroupA.snowB}m · 带谱数 ${params.savedGroupA.cnt}
                </div>` : ''}
            </div>

            <div class="panel-card">
              <div class="panel-title"><span>🪨 板块碰撞隆起时间轴（5000万年前→今日）</span></div>
              <div class="control-row">
                <div class="control-label"><span>造山隆起进度</span><span class="control-val" id="br-up-v">${Math.round(params.upliftPct)}%</span></div>
                <input type="range" id="br-up" min="20" max="100" value="${Math.round(params.upliftPct)}" style="accent-color:#1f5e3b"/>
              </div>
              <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px">
                <button class="btn btn-primary btn-sm" id="br-play-up">${params.playUplift ? '⏸ 暂停隆起' : '▶ 动态演进：板块隆起→带谱分化'}</button>
              </div>
              <div style="margin-top:8px;padding:7px 9px;border-radius:8px;background:#fefce8;border:1px solid #fde68a;font-size:11.5px;line-height:1.55;color:#574312">
                ${pr.note}
              </div>
            </div>
          ` : `
            <div class="panel-card">
              <div class="panel-title"><span>🌊 河流上中下游三阶段</span></div>
              <div class="chip-grid" id="br-rstages">
                <button class="btn-chip ${params.riverStage === 'upper' ? 'active' : ''}" data-r="upper">上游 · V形峡谷</button>
                <button class="btn-chip ${params.riverStage === 'middle' ? 'active' : ''}" data-r="middle">中游 · 蛇曲凹凸岸</button>
                <button class="btn-chip ${params.riverStage === 'lower' ? 'active' : ''}" data-r="lower">河口 · 崇明岛堆积</button>
              </div>
            </div>
          `}
        `;

        inspectorEl.querySelectorAll('#br-sub [data-s]').forEach((b) => {
          b.onclick = () => { params.subMode = b.dataset.s; rebuild(); renderInspector(); };
        });

        if (isMtn) {
          inspectorEl.querySelectorAll('#br-presets [data-p]').forEach((b) => {
            b.onclick = () => loadPreset(b.dataset.p);
          });
          inspectorEl.querySelector('#br-base').oninput = (e) => {
            params.baseElev = Number(e.target.value);
            if (params.peakElev < params.baseElev + 1400) params.peakElev = params.baseElev + 1400;
            inspectorEl.querySelector('#br-base-v').textContent = `${params.baseElev} m`;
            rebuild();
          };
          inspectorEl.querySelector('#br-peak').oninput = (e) => {
            params.peakElev = Number(e.target.value);
            inspectorEl.querySelector('#br-peak-v').textContent = `${params.peakElev} m`;
            rebuild();
          };
          inspectorEl.querySelector('#br-temp').oninput = (e) => {
            params.baseTemp = Number(e.target.value);
            inspectorEl.querySelector('#br-temp-v').textContent = `${params.baseTemp} ℃`;
            rebuild();
          };
          inspectorEl.querySelector('#br-moist').oninput = (e) => {
            params.moisture = Number(e.target.value);
            inspectorEl.querySelector('#br-moist-v').textContent = params.moisture.toFixed(2);
            rebuild();
          };
          inspectorEl.querySelector('#br-reset-preset').onclick = () => loadPreset(params.mPreset);
          inspectorEl.querySelector('#br-save-a').onclick = () => {
            params.savedGroupA = {
              name: pr.shortName,
              rel: eco.peak - eco.baseA,
              snowA: eco.snowA,
              snowB: eco.snowB,
              cnt: eco.bandsA.length,
            };
            renderInspector();
            window.GeoLab.toast('📌 已保存当前山体带谱为 A 组对照快照！');
          };
          inspectorEl.querySelector('#br-up').oninput = (e) => {
            params.upliftPct = Number(e.target.value);
            params.playUplift = false;
            inspectorEl.querySelector('#br-up-v').textContent = `${params.upliftPct}%`;
            rebuild();
          };
          inspectorEl.querySelector('#br-play-up').onclick = () => {
            if (!params.playUplift) {
              if (params.upliftPct >= 95) params.upliftPct = 20;
              params.showPlates = true;
              stageEl.querySelector('#br-btn-plates').classList.add('active', true);
              params.playUplift = true;
            } else {
              params.playUplift = false;
            }
            renderInspector();
          };
        } else {
          inspectorEl.querySelectorAll('#br-rstages [data-r]').forEach((b) => {
            b.onclick = () => { params.riverStage = b.dataset.r; rebuild(); renderInspector(); };
          });
        }
      }

      window.GeoLab.bindLiveCustomizer({
        moduleId: 'biomes-river-3d',
        moduleName: '一座山，多种自然带 3D',
        placeholder: '如：开始登山 / 喜马拉雅板块隆起 / 天山北坡云杉 / 降水分看森林消失 / 俯视',
        quickChips: [
          { label: '▶ 自动登山看7阶植被', cmd: '开始登山' },
          { label: '🏔️ 喜马拉雅+板块隆起', cmd: '喜马拉雅隆起' },
          { label: '🌲 天山北坡云杉林', cmd: '天山' },
          { label: '🏜️ 干旱无森林对照', cmd: '干旱对照' },
          { label: '🔭 俯视带谱同心环', cmd: '俯视' },
        ],
        onReset: () => loadPreset('ideal_tropical'),
        onCommand: (text) => {
          if (/登山|爬山/.test(text)) {
            params.subMode = 'mountain';
            params.probeElev = currentEco.baseA;
            params.climbing = true;
            climbPlayBtn.textContent = '⏸ 暂停';
            return { handled: true, msg: '▶ 已开启自动登山测点，请观察3D植被形态与下方带谱同步演替！' };
          }
          if (/喜马拉雅|隆起|板块/.test(text)) {
            params.subMode = 'mountain';
            loadPreset('himalaya');
            if (/隆起/.test(text)) { params.upliftPct = 20; params.playUplift = true; rebuild(); renderInspector(); }
            return { handled: true, msg: '🏔️ 已切至喜马拉雅南北坡不对称 + 印度洋板块俯冲碰撞 3D！' };
          }
          if (/天山|云杉/.test(text)) { params.subMode = 'mountain'; loadPreset('tianshan'); return { handled: true, msg: '🌲 已切至天山南北坡（北坡西风迎风坡独有云杉针叶林）！' }; }
          if (/乞力|赤道/.test(text)) { params.subMode = 'mountain'; loadPreset('kilimanjaro'); return { handled: true, msg: '🦒 已切至乞力马扎罗赤道雪峰 3D！' }; }
          if (/干旱|降水分|无森林/.test(text)) { params.subMode = 'mountain'; params.moisture = 0.28; rebuild(); renderInspector(); return { handled: true, msg: '🏜️ 已下调水分供给至 0.28，直观观察森林带退化为草原/荒漠！' }; }
          if (/俯视/.test(text)) { applyCameraPreset('top'); return { handled: true, msg: '🔭 已切换为俯视视角观察植被同心圆分层！' }; }
          if (/正视/.test(text)) { applyCameraPreset('front'); return { handled: true, msg: '👀 已切换为正视剖面视角！' }; }
          if (/河流|凹凸岸|V形|崇明/.test(text)) { params.subMode = 'river'; params.riverStage = /凹凸/.test(text) ? 'middle' : /崇明/.test(text) ? 'lower' : 'upper'; rebuild(); renderInspector(); return { handled: true, msg: '🌊 已切至河流地貌 3D！' }; }
          return { handled: false };
        },
      });

      rebuild();
      renderInspector();
      return () => stage.dispose();
    },
  });
})();
