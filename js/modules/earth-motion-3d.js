/* Module 2: Planetarium-Grade 3D Earth Motion (2K Real Coastline Globe + High-Contrast 3D Graticule + 7 Continents Division + Live Landmark Pins & Customizer) */
(function () {
  let cachedWorld = null;
  async function loadWorldCountries() {
    if (cachedWorld) return cachedWorld;
    let topo = window.__GEOLAB_WORLD_110M__;
    if (!topo) {
      const res = await fetch('./data/world_110m.json');
      topo = await res.json();
    }
    cachedWorld = topojson.feature(topo, topo.objects.countries);
    return cachedWorld;
  }

  // Exact Three.js SphereGeometry spherical-to-Cartesian alignment (North-Pole CCW = West-to-East!)
  function latLonToVec3(lat, lon, radius = 2.025) {
    const phi = (lat * Math.PI) / 180;
    const lam = (lon * Math.PI) / 180;
    return new THREE.Vector3(
      radius * Math.cos(phi) * Math.cos(lam),
      radius * Math.sin(phi),
      -radius * Math.cos(phi) * Math.sin(lam)
    );
  }

  // Approximate 7-continent lookup by polygon centroid (lon, lat) for crisp 7-continent color division mode
  function detectContinent(name, lon, lat) {
    if (name === 'Antarctica' || lat < -60) return 'AN';
    if (name === 'Greenland' || lon < -28) return lat >= 12 ? 'NA' : 'SA';
    if (lon >= 110 && lat < -8) return 'OC';
    if (lon >= -25 && lon <= 52 && lat < 36 && !(lon > 35 && lat > 12)) return 'AF';
    if (lon >= -25 && lon <= 58 && lat >= 35) return 'EU';
    return 'AS';
  }

  const CONTINENT_PALETTE = {
    AS: '#34d399', // Asia - Jade Green
    EU: '#60a5fa', // Europe - Azure
    AF: '#fbbf24', // Africa - Warm Gold
    NA: '#4ade80', // North America - Mint
    SA: '#2dd4bf', // South America - Teal
    OC: '#fb923c', // Oceania - Coral Amber
    AN: '#f1f5f9', // Antarctica - Snow
  };

  /** Rasterize real 177-country GeoJSON onto 2048x1024 Earth texture (supports Natural Biome OR 7-Continent Division!) */
  function buildRealEarthTextures(worldGeo, continentMode = false) {
    const W = 2048;
    const H = 1024;
    const dayC = document.createElement('canvas');
    dayC.width = W; dayC.height = H;
    const ctx = dayC.getContext('2d');

    const specC = document.createElement('canvas');
    specC.width = W; specC.height = H;
    const sctx = specC.getContext('2d');

    const bumpC = document.createElement('canvas');
    bumpC.width = W; bumpC.height = H;
    const bctx = bumpC.getContext('2d');

    const og = ctx.createLinearGradient(0, 0, 0, H);
    og.addColorStop(0, '#08203a');
    og.addColorStop(0.25, '#0b3b68');
    og.addColorStop(0.5, '#075985');
    og.addColorStop(0.75, '#0b3b68');
    og.addColorStop(1, '#08203a');
    ctx.fillStyle = og;
    ctx.fillRect(0, 0, W, H);

    sctx.fillStyle = '#9aaec4';
    sctx.fillRect(0, 0, W, H);
    bctx.fillStyle = '#505050';
    bctx.fillRect(0, 0, W, H);

    const proj = (lon, lat) => [((lon + 180) / 360) * W, ((90 - lat) / 180) * H];

    const biomeFill = (name) => {
      if (['Antarctica', 'Greenland'].includes(name)) return '#eef2f6';
      if (['Saudi Arabia', 'Egypt', 'Libya', 'Algeria', 'Mali', 'Niger', 'Chad', 'Mauritania', 'W. Sahara', 'Sudan', 'Oman', 'Yemen', 'Iraq', 'Iran', 'Kazakhstan', 'Uzbekistan', 'Turkmenistan', 'Namibia'].includes(name)) return '#c7a46c';
      if (['Australia'].includes(name)) return '#b88450';
      if (['Brazil', 'Dem. Rep. Congo', 'Indonesia', 'Malaysia', 'Colombia', 'Venezuela', 'Peru', 'Papua New Guinea'].includes(name)) return '#1f6f43';
      if (['Russia', 'Canada', 'Norway', 'Sweden', 'Finland'].includes(name)) return '#3b6e52';
      if (['China'].includes(name)) return '#3d8b58';
      return '#347a4c';
    };

    const traceRing = (c, ring) => {
      ring.forEach(([lon, lat], i) => {
        const [x, y] = proj(lon, lat);
        if (i === 0) c.moveTo(x, y);
        else c.lineTo(x, y);
      });
      c.closePath();
    };

    // Shallow coastal shelf glow
    ctx.save();
    ctx.strokeStyle = continentMode ? 'rgba(186, 230, 253, 0.55)' : 'rgba(56, 189, 248, 0.34)';
    ctx.lineWidth = continentMode ? 8 : 6;
    (worldGeo.features || []).forEach((f) => {
      const g = f.geometry;
      if (!g) return;
      const polys = g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : [];
      ctx.beginPath();
      polys.forEach((poly) => poly.forEach((ring) => traceRing(ctx, ring)));
      ctx.stroke();
    });
    ctx.restore();

    // Fill real landmass polygons
    (worldGeo.features || []).forEach((f) => {
      const g = f.geometry;
      if (!g) return;
      const name = (f.properties && f.properties.name) || '';
      const polys = g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : [];

      let sumLon = 0, sumLat = 0, cnt = 0;
      if (polys[0] && polys[0][0]) {
        polys[0][0].forEach(([lo, la]) => { sumLon += lo; sumLat += la; cnt++; });
      }
      const cLon = cnt ? sumLon / cnt : 0;
      const cLat = cnt ? sumLat / cnt : 0;

      [ctx, sctx, bctx].forEach((c) => c.beginPath());
      polys.forEach((poly) => {
        poly.forEach((ring) => {
          traceRing(ctx, ring);
          traceRing(sctx, ring);
          traceRing(bctx, ring);
        });
      });

      ctx.fillStyle = continentMode ? CONTINENT_PALETTE[detectContinent(name, cLon, cLat)] : biomeFill(name);
      ctx.fill();
      ctx.strokeStyle = name === 'China' ? 'rgba(254, 240, 138, 0.95)' : (continentMode ? 'rgba(15, 23, 42, 0.55)' : 'rgba(226, 232, 240, 0.3)');
      ctx.lineWidth = name === 'China' ? 2.8 : 1.1;
      ctx.stroke();

      sctx.fillStyle = '#18181b';
      sctx.fill();

      bctx.fillStyle = ['Antarctica', 'China', 'India', 'Nepal', 'Peru', 'Chile'].includes(name) ? '#c8c8c8' : '#969696';
      bctx.fill();
    });

    if (!continentMode) {
      const blobs = [
        [88, 33, 140, 70, 'rgba(203, 182, 146, 0.55)'],
        [15, 22, 230, 85, 'rgba(222, 184, 122, 0.52)'],
        [-60, -5, 170, 85, 'rgba(16, 94, 52, 0.45)'],
        [-108, 42, 70, 110, 'rgba(168, 152, 128, 0.42)'],
        [-71, -20, 35, 170, 'rgba(180, 165, 145, 0.5)'],
      ];
      blobs.forEach(([lon, lat, rx, ry, col]) => {
        const [cx, cy] = proj(lon, lat);
        const rg = ctx.createRadialGradient(cx, cy, 4, cx, cy, Math.max(rx, ry));
        rg.addColorStop(0, col);
        rg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = rg;
        ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
      });
    }

    const dayTex = new THREE.CanvasTexture(dayC);
    dayTex.encoding = THREE.sRGBEncoding;
    dayTex.anisotropy = 8;
    const specTex = new THREE.CanvasTexture(specC);
    const bumpTex = new THREE.CanvasTexture(bumpC);
    return { dayTex, specTex, bumpTex };
  }

  function buildCloudTexture() {
    const c = document.createElement('canvas');
    c.width = 1024; c.height = 512;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 1024, 512);
    for (let i = 0; i < 220; i++) {
      const x = Math.random() * 1024;
      const y = 30 + Math.random() * 452;
      const rx = 18 + Math.random() * 54;
      const ry = 7 + Math.random() * 16;
      const g = ctx.createRadialGradient(x, y, 2, x, y, rx);
      g.addColorStop(0, `rgba(255,255,255,${0.2 + Math.random() * 0.32})`);
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.ellipse(x, y, rx, ry, (Math.random() - 0.5) * 0.4, 0, Math.PI * 2); ctx.fill();
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = THREE.RepeatWrapping;
    return t;
  }

  function buildAtmosphereMesh(radius = 2.18) {
    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      uniforms: { glowColor: { value: new THREE.Color(0x38bdf8) } },
      vertexShader: `
        varying vec3 vNormal;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }`,
      fragmentShader: `
        uniform vec3 glowColor;
        varying vec3 vNormal;
        void main() {
          float intensity = pow(0.68 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 3.2);
          gl_FragColor = vec4(glowColor, 1.0) * intensity * 1.1;
        }`,
    });
    return new THREE.Mesh(new THREE.SphereGeometry(radius, 64, 48), mat);
  }

  function dayOfYearToDateStr(doy) {
    const months = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    let d = ((Math.round(doy) - 1) % 365 + 365) % 365 + 1;
    let m = 0;
    while (m < 11 && d > months[m]) { d -= months[m]; m++; }
    return `${m + 1}月${d}日`;
  }

  // Built-in 7 Continents + 4 Oceans + Global & China Key Cities Dictionary (supports on-the-fly lookup!)
  const CONTINENTS_3D = [
    { name: '亚 洲', lat: 43, lon: 92, kind: 'continent' },
    { name: '欧 洲', lat: 52, lon: 18, kind: 'continent' },
    { name: '非 洲', lat: 6, lon: 20, kind: 'continent' },
    { name: '北美洲', lat: 44, lon: -102, kind: 'continent' },
    { name: '南美洲', lat: -14, lon: -58, kind: 'continent' },
    { name: '大洋洲', lat: -25, lon: 134, kind: 'continent' },
    { name: '南极洲', lat: -80, lon: 0, kind: 'continent' },
    { name: '太平洋', lat: 8, lon: -152, kind: 'ocean' },
    { name: '大西洋', lat: 18, lon: -38, kind: 'ocean' },
    { name: '印度洋', lat: -18, lon: 78, kind: 'ocean' },
    { name: '北冰洋', lat: 82, lon: 120, kind: 'ocean' },
  ];

  const DEFAULT_LANDMARKS = [
    { name: '★北京', lat: 39.9, lon: 116.4, color: '#ef4444' },
    { name: '广州(北回归线)', lat: 23.1, lon: 113.3, color: '#f97316' },
    { name: '伦敦(0°)', lat: 51.5, lon: -0.1, color: '#38bdf8' },
    { name: '纽约', lat: 40.7, lon: -74.0, color: '#60a5fa' },
    { name: '新加坡(赤道)', lat: 1.3, lon: 103.8, color: '#34d399' },
    { name: '开普敦', lat: -33.9, lon: 18.4, color: '#fbbf24' },
    { name: '悉尼', lat: -33.9, lon: 151.2, color: '#fb923c' },
    { name: '长城站(南极)', lat: -62.2, lon: -58.9, color: '#c084fc' },
  ];

  const QUICK_CITY_BANK = {
    '上海': [31.2, 121.5], '重庆': [29.6, 106.5], '海口': [20.0, 110.3], '汕头': [23.4, 116.7],
    '乌鲁木齐': [43.8, 87.6], '拉萨': [29.6, 91.1], '哈尔滨': [45.8, 126.6], '漠河': [53.5, 122.4],
    '东京': [35.7, 139.7], '莫斯科': [55.8, 37.6], '巴黎': [48.9, 2.4], '罗马': [41.9, 12.5],
    '开罗': [30.0, 31.2], '孟买': [19.1, 72.9], '巴西利亚': [-15.8, -47.9], '摩尔曼斯克': [69.0, 33.1],
    '中山站': [-69.4, 76.4], '黄河站': [78.9, 11.9], '三沙永兴岛': [16.8, 112.3],
  };

  window.GeoLab.registerModule({
    id: 'earth-motion-3d',
    title: '地球运动 3D 全息演示仪 · 高对比3D经纬网、七大洲划分与重镇坐标钉',
    shortTitle: '地球运动 3D',
    subtitle: '高显3D经纬网 · 七大洲标注 · 重点城市实时H角与地方时',
    category: '3d',
    icon: '🌍',
    badge: '3D',
    pill: '高对比 3D 经纬网 × 七大洲 × 现场定制',
    mount({ stageEl, hudEl, inspectorEl }) {
      hudEl.innerHTML = '';

      const layout = window.GeoLab.createScientific3DLayout(stageEl, {
        heading: '地球运动与黄赤交角 3D',
        subtitle: '拖动公转滑块观察太阳直射点回归、晨昏线摆动与各地正午太阳高度 H',
        stageBg: '#060c1a',
        compass: '🧭 北极上空逆时针(北逆南顺)',
        profileTitle: '📊 太阳直射点年回归 × 正午太阳高度 2D 图谱联动',
        playLabel: '▶ 连续公转',
        scrubLabel: '公转节气日',
        min: 1, max: 365, step: 1, value: 173, valText: '6月22日',
        extraText: '🗺️ 七大洲配色',
        cameras: [
          { id: 'side', label: '斜视标准' },
          { id: 'north', label: '北极俯视' },
          { id: 'south', label: '南极俯视' },
        ],
        legend: [
          { dot: '#facc15', label: '120°E北京时间/太阳光线' },
          { dot: '#f97316', label: '晨昏线大圆' },
          { dot: '#ef4444', label: '红色观测纬线 φ' },
          { dot: '#22c55e', label: '0°本初子午线' },
        ],
        tabs: [
          { id: 'dec', label: '直射点轨迹' },
          { id: 'alt', label: '正午高度H分布' },
          { id: 'seasons', label: '二分二至对比' },
        ],
        toggles: [
          { id: 'grat', label: '3D经纬网', active: true },
          { id: 'planes', label: '黄赤轨道面', active: true },
        ],
        onCamera: (c) => {
          layout.setActiveCam(c);
          if (c === 'north') { camera.position.set(0, 9.6, 0.2); controls.target.set(0, 0, 0); }
          else if (c === 'south') { camera.position.set(0, -9.6, 0.2); controls.target.set(0, 0, 0); }
          else { camera.position.set(0, 4.4, 10.8); controls.target.set(0, 0, 0); }
          controls.update();
        },
        onToggle: (id, act) => {
          if (id === 'grat') { params.showGraticule = act; persistPrefs(); rebuildGlobeOverlays(); renderInspector(); }
          if (id === 'planes') { params.showPlanes = act; sync3D(); renderInspector(); }
        },
        onTabChange: () => renderLinked2D(),
        onScrub: (v) => {
          params.autoOrbit = false;
          params.doy = v;
          layout.setScrubber({ playText: '▶ 连续公转', valText: dayOfYearToDateStr(v) });
          const rng = inspectorEl.querySelector('#em-doy'); const lbl = inspectorEl.querySelector('#em-doy-val');
          if (rng) rng.value = v; if (lbl) lbl.textContent = dayOfYearToDateStr(v);
          sync3D();
        },
        onPlayToggle: () => {
          params.autoOrbit = !params.autoOrbit;
          layout.setScrubber({ playText: params.autoOrbit ? '⏸ 暂停公转' : '▶ 连续公转' });
          const cb = inspectorEl.querySelector('#em-orbit');
          if (cb) cb.checked = params.autoOrbit;
        },
        onExtraClick: () => {
          params.continentTint = !params.continentTint;
          persistPrefs(); applyEarthTexture(); renderInspector();
        },
      });

      const stage = window.GeoLab.createThreeStage(layout.hostEl, {
        bgHex: 0x050b18,
        studioDome: false,
        cameraPos: [0, 4.4, 10.8],
        target: [0, 0, 0],
        defaultLights: false,
        exposure: 1.12,
      });
      const { scene, camera, controls } = stage;

      // Multi-brightness starfield
      const starGeo = new THREE.BufferGeometry();
      const starPos = [];
      for (let i = 0; i < 1400; i++) {
        const r = 38 + Math.random() * 55;
        const th = Math.random() * Math.PI * 2;
        const ph = Math.acos(2 * Math.random() - 1);
        starPos.push(r * Math.sin(ph) * Math.cos(th), r * Math.cos(ph), r * Math.sin(ph) * Math.sin(th));
      }
      starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starPos, 3));
      scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xe2e8f0, size: 0.14, transparent: true, opacity: 0.8 })));

      // Soft night-side ambient + Strong warm Sun Directional Light
      scene.add(new THREE.AmbientLight(0x334155, 0.56));
      const sunLight = new THREE.DirectionalLight(0xfffcf0, 2.45);
      sunLight.position.set(16, 0, 0);
      scene.add(sunLight);

      // Sun & Parallel Light Rays + Terminator Ring System
      const sunSystem = new THREE.Group();
      scene.add(sunSystem);

      const sunCore = new THREE.Mesh(new THREE.SphereGeometry(0.95, 32, 32), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
      sunCore.position.set(9.2, 0, 0);
      sunSystem.add(sunCore);

      const sunCorona = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: window.GeoLab.tex.glowSprite('rgba(253,224,71,0.9)', 'rgba(249,115,22,0)'),
          transparent: true,
          blending: THREE.AdditiveBlending,
        })
      );
      sunCorona.scale.set(5.4, 5.4, 1);
      sunCorona.position.copy(sunCore.position);
      sunSystem.add(sunCorona);

      [-1.4, -0.7, 0, 0.7, 1.4].forEach((y) => {
        const beam = new THREE.Mesh(
          new THREE.CylinderGeometry(y === 0 ? 0.022 : 0.01, y === 0 ? 0.022 : 0.01, 6.2, 8),
          new THREE.MeshBasicMaterial({ color: y === 0 ? 0xfacc15 : 0xfde047, transparent: true, opacity: y === 0 ? 0.9 : 0.35 })
        );
        beam.rotation.z = Math.PI / 2;
        beam.position.set(5.2, y, 0);
        sunSystem.add(beam);
      });

      const terminatorRing = new THREE.Mesh(
        new THREE.TorusGeometry(2.085, 0.028, 16, 128),
        new THREE.MeshBasicMaterial({ color: 0xf97316 })
      );
      terminatorRing.rotation.y = Math.PI / 2;
      sunSystem.add(terminatorRing);

      const subsolarPin = new THREE.Mesh(
        new THREE.SphereGeometry(0.088, 16, 16),
        new THREE.MeshBasicMaterial({ color: 0xfacc15 })
      );
      subsolarPin.position.set(2.075, 0, 0);
      sunSystem.add(subsolarPin);

      // Ecliptic plane ring
      const eclipticPlane = new THREE.Mesh(
        new THREE.RingGeometry(2.45, 5.1, 96),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.09, side: THREE.DoubleSide })
      );
      eclipticPlane.rotation.x = Math.PI / 2;
      scene.add(eclipticPlane);

      const eclipticEdge = new THREE.Mesh(
        new THREE.TorusGeometry(5.1, 0.015, 8, 128),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.35 })
      );
      eclipticEdge.rotation.x = Math.PI / 2;
      scene.add(eclipticEdge);

      // Earth Axial Tilt Group -> Spin Group (Earth + 3D Graticule + 7 Continents + City Pins ALL rotate locked together!)
      const tiltGroup = new THREE.Group();
      scene.add(tiltGroup);

      const spinGroup = new THREE.Group();
      // Start with China/Asia (108°E) facing dead-center toward camera (+Z)!
      spinGroup.rotation.y = -(108 * Math.PI) / 180 - Math.PI / 2;
      tiltGroup.add(spinGroup);
      if (stage.setPinParent) stage.setPinParent(spinGroup);

      const earthMat = new THREE.MeshPhongMaterial({
        color: 0xffffff,
        specular: new THREE.Color(0x38bdf8),
        shininess: 22,
        bumpScale: 0.045,
      });
      const earthMesh = new THREE.Mesh(new THREE.SphereGeometry(2.0, 96, 64), earthMat);
      spinGroup.add(earthMesh);

      // Dedicated 3D Overlay Sub-Groups inside spinGroup
      const graticuleGroup = new THREE.Group();
      const continentsGroup = new THREE.Group();
      const pinsGroup = new THREE.Group();
      spinGroup.add(graticuleGroup);
      spinGroup.add(continentsGroup);
      spinGroup.add(pinsGroup);

      // Track backface-cullable sprites ({ sprite, localDir })
      let frontCullSprites = [];

      // Load real 177-country GeoJSON and build BOTH Natural & 7-Continent textures!
      let alive = true;
      let texNatural = null;
      let texContinent = null;

      const STORAGE_KEY = 'geolab_earth3d_prefs_v1';
      let savedPrefs = {};
      try { savedPrefs = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'); } catch {}

      const params = {
        doy: 173,
        obliquity: 23.43,
        obsLat: 23.43,
        autoSpin: true,
        autoOrbit: false,
        showPlanes: true,
        showClouds: false, // Default off so crisp 3D graticule & continents pop immediately (user can toggle on!)
        showGraticule: savedPrefs.showGraticule !== undefined ? savedPrefs.showGraticule : true,
        gratBold: savedPrefs.gratBold !== undefined ? savedPrefs.gratBold : true, // High-visibility bold 3D graticule!
        gratStep: savedPrefs.gratStep || 30,
        showContinents: savedPrefs.showContinents !== undefined ? savedPrefs.showContinents : true,
        continentTint: savedPrefs.continentTint !== undefined ? savedPrefs.continentTint : false,
        showLandmarks: savedPrefs.showLandmarks !== undefined ? savedPrefs.showLandmarks : true,
        customPins: Array.isArray(savedPrefs.customPins) ? savedPrefs.customPins : [],
      };

      function persistPrefs() {
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify({
            showGraticule: params.showGraticule,
            gratBold: params.gratBold,
            gratStep: params.gratStep,
            showContinents: params.showContinents,
            continentTint: params.continentTint,
            showLandmarks: params.showLandmarks,
            customPins: params.customPins,
          }));
        } catch {}
      }

      function applyEarthTexture() {
        const pack = params.continentTint ? texContinent : texNatural;
        if (!pack) return;
        earthMat.map = pack.dayTex;
        earthMat.specularMap = pack.specTex;
        earthMat.bumpMap = pack.bumpTex;
        earthMat.needsUpdate = true;
      }

      loadWorldCountries().then((geo) => {
        if (!alive) return;
        texNatural = buildRealEarthTextures(geo, false);
        texContinent = buildRealEarthTextures(geo, true);
        applyEarthTexture();
      }).catch(() => {});

      // Drifting Cloud Sphere
      const cloudTex = buildCloudTexture();
      const cloudMesh = new THREE.Mesh(
        new THREE.SphereGeometry(2.045, 64, 48),
        new THREE.MeshPhongMaterial({ map: cloudTex, transparent: true, opacity: 0.45, depthWrite: false })
      );
      tiltGroup.add(cloudMesh);

      const atmosMesh = buildAtmosphereMesh(2.22);
      tiltGroup.add(atmosMesh);

      const eqPlane = new THREE.Mesh(
        new THREE.RingGeometry(2.09, 3.15, 72),
        new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.12, side: THREE.DoubleSide })
      );
      eqPlane.rotation.x = Math.PI / 2;
      tiltGroup.add(eqPlane);

      const axisMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.024, 0.024, 5.7, 16),
        new THREE.MeshStandardMaterial({ color: 0xf8fafc, metalness: 0.6, roughness: 0.3 })
      );
      tiltGroup.add(axisMesh);

      const northLbl = window.GeoLab.make3DLabel('N 北极点 (90°N)', { border: '#38bdf8', scale: 0.0064 });
      northLbl.position.set(0, 3.05, 0);
      tiltGroup.add(northLbl);

      const southLbl = window.GeoLab.make3DLabel('S 南极点 (90°S)', { border: '#94a3b8', scale: 0.0058 });
      southLbl.position.set(0, -3.05, 0);
      tiltGroup.add(southLbl);

      let latRing = new THREE.Mesh(new THREE.TorusGeometry(2.05, 0.022, 12, 96), new THREE.MeshBasicMaterial({ color: 0xf43f5e }));
      latRing.rotation.x = Math.PI / 2;
      tiltGroup.add(latRing);

      // --- BUILD HIGH-VISIBILITY 3D GRATICULE (Meridians + Parallels + 0°/180°/120°E + Tropics + Polar Circles!) ---
      function clearGroup(g) {
        while (g.children.length) {
          const ch = g.children.pop();
          if (ch.geometry) ch.geometry.dispose();
          if (ch.material) {
            if (ch.material.map) ch.material.map.dispose();
            ch.material.dispose();
          }
        }
      }

      function addSphereCurve(group, pts, color, radiusTube = 0.007, opacity = 0.85) {
        if (radiusTube > 0.004) {
          const curve = new THREE.CatmullRomCurve3(pts, false);
          const mesh = new THREE.Mesh(
            new THREE.TubeGeometry(curve, Math.max(24, pts.length * 2), radiusTube, 6, false),
            new THREE.MeshBasicMaterial({ color, transparent: opacity < 1, opacity })
          );
          group.add(mesh);
        } else {
          const geo = new THREE.BufferGeometry().setFromPoints(pts);
          group.add(new THREE.Line(geo, new THREE.LineBasicMaterial({ color, transparent: true, opacity })));
        }
      }

      function rebuildGlobeOverlays() {
        clearGroup(graticuleGroup);
        clearGroup(continentsGroup);
        clearGroup(pinsGroup);
        frontCullSprites = [];

        const R = 2.022;
        const bold = params.gratBold;
        const step = params.gratStep;

        if (params.showGraticule) {
          // Regular Meridians
          for (let lon = -180; lon < 180; lon += step) {
            const isPrime = lon === 0;
            const isDate = lon === -180;
            const isBeijing = lon === 120;
            const pts = [];
            for (let lat = -88; lat <= 88; lat += 4) pts.push(latLonToVec3(lat, lon, R));
            if (isPrime) {
              addSphereCurve(graticuleGroup, pts, 0x34d399, bold ? 0.014 : 0.009, 0.96);
            } else if (isDate) {
              addSphereCurve(graticuleGroup, pts, 0xf43f5e, bold ? 0.013 : 0.008, 0.92);
            } else if (isBeijing) {
              addSphereCurve(graticuleGroup, pts, 0xfbbf24, bold ? 0.013 : 0.008, 0.94);
            } else {
              addSphereCurve(graticuleGroup, pts, 0xe0f2fe, bold ? 0.0065 : 0.003, bold ? 0.62 : 0.36);
            }
          }
          // Ensure 120°E Beijing Time meridian even if step wasn't a divisor
          if (120 % step !== 0) {
            const pts = [];
            for (let lat = -88; lat <= 88; lat += 4) pts.push(latLonToVec3(lat, 120, R));
            addSphereCurve(graticuleGroup, pts, 0xfbbf24, bold ? 0.013 : 0.008, 0.94);
          }

          // Regular Parallels
          for (let lat = -60; lat <= 60; lat += step) {
            if (lat === 0) continue;
            const pts = [];
            for (let lon = -180; lon <= 180; lon += 5) pts.push(latLonToVec3(lat, lon, R));
            addSphereCurve(graticuleGroup, pts, 0xe0f2fe, bold ? 0.0065 : 0.003, bold ? 0.62 : 0.36);
          }

          // Key Special Parallels (always bold & bright!): Equator, Tropics (±obliquity), Polar Circles (±(90-obliquity))
          const specialParallels = [
            { lat: 0, color: 0x22d3ee, tube: bold ? 0.016 : 0.011, label: '0° 赤道' },
            { lat: params.obliquity, color: 0xfacc15, tube: bold ? 0.012 : 0.008, label: `北回归线` },
            { lat: -params.obliquity, color: 0xfacc15, tube: bold ? 0.012 : 0.008, label: `南回归线` },
            { lat: 90 - params.obliquity, color: 0xc084fc, tube: bold ? 0.011 : 0.007, label: `北极圈` },
            { lat: -(90 - params.obliquity), color: 0xc084fc, tube: bold ? 0.011 : 0.007, label: `南极圈` },
          ];
          specialParallels.forEach((sp) => {
            if (Math.abs(sp.lat) > 89 || Math.abs(sp.lat) < 0.01 && sp.label !== '0° 赤道') return;
            const pts = [];
            for (let lon = -180; lon <= 180; lon += 5) pts.push(latLonToVec3(sp.lat, lon, R + 0.003));
            addSphereCurve(graticuleGroup, pts, sp.color, sp.tube, 0.95);
          });

          // Key Meridian/Parallel Degree Badges right on the globe!
          [
            { text: '0° 本初子午线', lat: 14, lon: 0, border: '#34d399', color: '#6ee7b7' },
            { text: '120°E 北京时间', lat: 12, lon: 120, border: '#fbbf24', color: '#fde68a' },
            { text: '180° 日界线', lat: 14, lon: 180, border: '#f43f5e', color: '#fda4af' },
            { text: '0° 赤道', lat: 0, lon: 65, border: '#22d3ee', color: '#67e8f9' },
            { text: '0° 赤道', lat: 0, lon: -115, border: '#22d3ee', color: '#67e8f9' },
          ].forEach((tag) => {
            const sp = window.GeoLab.make3DLabel(tag.text, { bg: 'rgba(15,23,42,0.85)', border: tag.border, color: tag.color, fontSize: 18, scale: 0.0046 });
            const pos = latLonToVec3(tag.lat, tag.lon, 2.12);
            sp.position.copy(pos);
            graticuleGroup.add(sp);
            frontCullSprites.push({ sprite: sp, localDir: pos.clone().normalize() });
          });
        }

        // 7 Continents & 4 Oceans 3D Labels
        if (params.showContinents) {
          CONTINENTS_3D.forEach((ct) => {
            const isOcean = ct.kind === 'ocean';
            const sp = window.GeoLab.make3DLabel(ct.name, {
              bg: isOcean ? 'rgba(7, 89, 133, 0.72)' : 'rgba(15, 23, 42, 0.88)',
              border: isOcean ? '#38bdf8' : '#fbbf24',
              color: isOcean ? '#bae6fd' : '#fef08a',
              fontSize: isOcean ? 20 : 22,
              scale: isOcean ? 0.0052 : 0.0058,
            });
            const pos = latLonToVec3(ct.lat, ct.lon, 2.13);
            sp.position.copy(pos);
            continentsGroup.add(sp);
            frontCullSprites.push({ sprite: sp, localDir: pos.clone().normalize() });
          });
        }

        // Key Global/China Landmarks + User-Added Custom Pins!
        const activePins = [
          ...(params.showLandmarks ? DEFAULT_LANDMARKS : []),
          ...params.customPins,
        ];
        activePins.forEach((pt) => {
          const surfacePos = latLonToVec3(pt.lat, pt.lon, 2.025);
          const tipPos = latLonToVec3(pt.lat, pt.lon, 2.22);
          // Pin head + stem
          const dot = new THREE.Mesh(
            new THREE.SphereGeometry(0.042, 12, 12),
            new THREE.MeshBasicMaterial({ color: pt.color || '#f43f5e' })
          );
          dot.position.copy(surfacePos);
          pinsGroup.add(dot);

          const stemGeo = new THREE.BufferGeometry().setFromPoints([surfacePos, tipPos]);
          pinsGroup.add(new THREE.Line(stemGeo, new THREE.LineBasicMaterial({ color: pt.color || '#fde047' })));

          const sp = window.GeoLab.make3DLabel(`📍 ${pt.name}`, {
            bg: 'rgba(15, 23, 42, 0.9)',
            border: pt.color || '#f43f5e',
            color: '#ffffff',
            fontSize: 19,
            scale: 0.0052,
          });
          sp.position.copy(latLonToVec3(pt.lat, pt.lon, 2.29));
          pinsGroup.add(sp);
          frontCullSprites.push({ sprite: sp, localDir: surfacePos.clone().normalize() });
        });
      }

      function computeSolarMetrics() {
        const lambda = ((params.doy - 80) / 365) * Math.PI * 2;
        const epsRad = (params.obliquity * Math.PI) / 180;
        const decRad = Math.asin(Math.sin(epsRad) * Math.sin(lambda));
        const decDeg = (decRad * 180) / Math.PI;
        const phiRad = (params.obsLat * Math.PI) / 180;
        const H = Math.max(0, 90 - Math.abs(params.obsLat - decDeg));
        const cosW = -Math.tan(phiRad) * Math.tan(decRad);
        let dayStatus;
        if (cosW <= -1) dayStatus = '极昼 (24h)';
        else if (cosW >= 1) dayStatus = '极夜 (0h)';
        else {
          const hrs = (2 * Math.acos(cosW) * 180) / Math.PI / 15;
          const hh = Math.floor(hrs);
          const mm = Math.round((hrs - hh) * 60);
          dayStatus = `${hh}小时${String(mm).padStart(2, '0')}分`;
        }
        const sunriseDir = decDeg > 0.3 ? '东北升 / 西北落' : decDeg < -0.3 ? '东南升 / 西南落' : '正东升 / 正西落';
        const polarLat = (90 - params.obliquity).toFixed(2);
        return { lambda, decDeg, H, dayStatus, sunriseDir, polarLat };
      }

      function sync3D() {
        const m = computeSolarMetrics();
        const epsRad = (params.obliquity * Math.PI) / 180;
        tiltGroup.rotation.z = -epsRad;
        const sunYaw = m.lambda - Math.PI / 2;
        sunSystem.rotation.y = sunYaw;
        sunLight.position.set(Math.cos(-sunYaw) * 16, 0, Math.sin(-sunYaw) * 16);

        const phiRad = (params.obsLat * Math.PI) / 180;
        const r = Math.max(0.08, 2.05 * Math.cos(phiRad));
        const y = 2.05 * Math.sin(phiRad);
        latRing.geometry.dispose();
        latRing.geometry = new THREE.TorusGeometry(r, 0.024, 12, 96);
        latRing.position.y = y;

        eclipticPlane.visible = params.showPlanes;
        eclipticEdge.visible = params.showPlanes;
        eqPlane.visible = params.showPlanes;
        cloudMesh.visible = params.showClouds;

        const decTxt = `${Math.abs(m.decDeg).toFixed(2)}°${m.decDeg >= 0 ? 'N' : 'S'}`;
        const dateStr = dayOfYearToDateStr(params.doy);
        layout.setScrubber({ value: Math.round(params.doy), valText: dateStr });
        layout.setProfileMeta(`${dateStr} · 直射 ${decTxt} · 观测纬线 ${Math.abs(params.obsLat).toFixed(1)}°${params.obsLat >= 0 ? 'N' : 'S'} · H=${m.H.toFixed(1)}°`);
        layout.setProbeHTML(`
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:3px">
            <span style="font-size:12.5px;font-weight:800;color:#173d28">☀️ ${dateStr} · 直射 ${decTxt}</span>
            <span style="font-size:11px;font-weight:700;padding:1px 6px;border-radius:99px;background:#fef3c7;color:#b45309">H = ${m.H.toFixed(1)}°</span>
          </div>
          <div style="font-size:11px;color:#475569;line-height:1.4">昼长 <b>${m.dayStatus}</b> · 日出日落 <b>${m.sunriseDir}</b></div>
        `);
        renderLinked2D();
      }

      function renderLinked2D() {
        if (layout.isCollapsed()) return;
        const tab = layout.getActiveTab();
        const m = computeSolarMetrics();
        const W = 760, H = 114;
        const padL = 48, padR = 24, plotW = W - padL - padR;

        if (tab === 'dec') {
          const pts = [];
          for (let d = 1; d <= 365; d += 3) {
            const lam = ((d - 80) / 365) * Math.PI * 2;
            const dec = (Math.asin(Math.sin((params.obliquity * Math.PI) / 180) * Math.sin(lam)) * 180) / Math.PI;
            const x = padL + ((d - 1) / 364) * plotW;
            const y = 55 - (dec / 45) * 38;
            pts.push(`${d === 1 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`);
          }
          const yTropicN = 55 - (params.obliquity / 45) * 38;
          const yTropicS = 55 + (params.obliquity / 45) * 38;
          const cx = padL + ((params.doy - 1) / 364) * plotW;
          const cy = 55 - (m.decDeg / 45) * 38;
          layout.setProfileHTML(`
            <svg viewBox="0 0 ${W} ${H}" style="width:100%;height:100%;display:block">
              <line x1="${padL}" y1="55" x2="${W - padR}" y2="55" stroke="#94a3b8"/>
              <line x1="${padL}" y1="${yTropicN.toFixed(1)}" x2="${W - padR}" y2="${yTropicN.toFixed(1)}" stroke="#e11d48" stroke-dasharray="4,3"/>
              <line x1="${padL}" y1="${yTropicS.toFixed(1)}" x2="${W - padR}" y2="${yTropicS.toFixed(1)}" stroke="#e11d48" stroke-dasharray="4,3"/>
              <path d="${pts.join(' ')}" fill="none" stroke="#d97706" stroke-width="2.8"/>
              <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="5.5" fill="#e11d48" stroke="#fff" stroke-width="1.8"/>
              <text x="${padL - 5}" y="${(yTropicN + 3).toFixed(1)}" text-anchor="end" font-size="9" fill="#be123c">${params.obliquity.toFixed(1)}°N</text>
              <text x="${padL - 5}" y="58" text-anchor="end" font-size="9" fill="#475569">0°</text>
              <text x="${padL - 5}" y="${(yTropicS + 3).toFixed(1)}" text-anchor="end" font-size="9" fill="#be123c">${params.obliquity.toFixed(1)}°S</text>
              <text x="${padL + plotW * (80 / 365)}" y="106" text-anchor="middle" font-size="9.5" fill="#16a34a" font-weight="700">春分 3/21</text>
              <text x="${padL + plotW * (173 / 365)}" y="106" text-anchor="middle" font-size="9.5" fill="#dc2626" font-weight="700">夏至 6/22</text>
              <text x="${padL + plotW * (266 / 365)}" y="106" text-anchor="middle" font-size="9.5" fill="#d97706" font-weight="700">秋分 9/23</text>
              <text x="${padL + plotW * (356 / 365)}" y="106" text-anchor="middle" font-size="9.5" fill="#0284c7" font-weight="700">冬至 12/22</text>
            </svg>`);
        } else if (tab === 'alt') {
          const pts = [];
          for (let lat = -90; lat <= 90; lat += 3) {
            const hVal = Math.max(0, 90 - Math.abs(lat - m.decDeg));
            const x = padL + ((lat + 90) / 180) * plotW;
            const y = 92 - (hVal / 90) * 74;
            pts.push(`${lat === -90 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`);
          }
          const ox = padL + ((params.obsLat + 90) / 180) * plotW;
          const oy = 92 - (m.H / 90) * 74;
          layout.setProfileHTML(`
            <svg viewBox="0 0 ${W} ${H}" style="width:100%;height:100%;display:block">
              <line x1="${padL}" y1="92" x2="${W - padR}" y2="92" stroke="#94a3b8"/>
              <path d="${pts.join(' ')}" fill="none" stroke="#0284c7" stroke-width="2.8"/>
              <circle cx="${ox.toFixed(1)}" cy="${oy.toFixed(1)}" r="5" fill="#e11d48" stroke="#fff" stroke-width="1.8"/>
              <text x="${Math.min(W - 80, Math.max(padL + 60, ox)).toFixed(1)}" y="${Math.max(24, oy - 8).toFixed(1)}" text-anchor="middle" font-size="10" font-weight="800" fill="#be123c">观测纬线 H=${m.H.toFixed(1)}°</text>
              <text x="${padL}" y="107" font-size="9.5" fill="#64748b">90°S 南极</text>
              <text x="${padL + plotW * 0.5}" y="107" text-anchor="middle" font-size="9.5" fill="#64748b">0° 赤道（H = 90° - |φ - δ|，自直射点向南北两侧递减）</text>
              <text x="${W - padR}" y="107" text-anchor="end" font-size="9.5" fill="#64748b">90°N 北极</text>
            </svg>`);
        } else {
          layout.setProfileHTML(`
            <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;height:100%;align-items:stretch;font-size:10.5px;color:#1e293b">
              ${[
                ['🌱 春分 (3/21)', '#16a34a', '直射赤道 0°', '全球昼夜平分(12h)·正东升正西落'],
                ['☀️ 夏至 (6/22)', '#dc2626', '直射 23°26′N', '北半球昼最长·北极圈内极昼·东北升'],
                ['🍂 秋分 (9/23)', '#d97706', '直射赤道 0°', '全球昼夜平分(12h)·晨昏线过极点'],
                ['❄️ 冬至 (12/22)', '#0284c7', '直射 23°26′S', '北半球昼最短·南极圈内极昼·东南升'],
              ].map(([t, c, s, r]) => `
                <div style="padding:6px 8px;border-radius:8px;background:#f8fafc;border:1px solid #cbd5e1;border-top:3px solid ${c};display:flex;flex-direction:column;justify-content:space-between">
                  <div style="font-weight:800;color:${c}">${t}</div>
                  <div style="font-weight:700">${s}</div>
                  <div style="color:#475569;line-height:1.35">${r}</div>
                </div>`).join('')}
            </div>`);
        }
      }

      const tmpWorldPos = new THREE.Vector3();
      const tmpCamDir = new THREE.Vector3();

      stage.setTick((dt) => {
        if (params.autoSpin) {
          spinGroup.rotation.y += dt * 0.24;
          cloudMesh.rotation.y += dt * 0.30;
        }
        if (params.autoOrbit) {
          params.doy = (params.doy + dt * 22) % 365;
          const rng = inspectorEl.querySelector('#em-doy');
          const lbl = inspectorEl.querySelector('#em-doy-val');
          if (rng) rng.value = Math.round(params.doy);
          if (lbl) lbl.textContent = dayOfYearToDateStr(params.doy);
          sync3D();
        }
        // Smooth front-hemisphere visibility culling so far-side labels NEVER clutter front view!
        tmpCamDir.copy(camera.position).normalize();
        for (let i = 0; i < frontCullSprites.length; i++) {
          const item = frontCullSprites[i];
          item.sprite.getWorldPosition(tmpWorldPos);
          const dot = tmpWorldPos.normalize().dot(tmpCamDir);
          item.sprite.visible = dot > 0.16;
        }
      });

      function focusLatLon(lat, lon) {
        // Rotate spinGroup so (lat, lon) points straight along +Z (dead-center facing camera!)
        params.autoSpin = false;
        const targetLonRad = (lon * Math.PI) / 180;
        spinGroup.rotation.y = -targetLonRad - Math.PI / 2;
        params.obsLat = lat;
        sync3D();
      }

      function renderInspector() {
        const m = computeSolarMetrics();
        inspectorEl.innerHTML = `
          <div class="panel-card">
            <div class="panel-title"><span>🌐 地球仪经纬网 · 大洲划分 · 重点标注</span></div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:7px;font-size:12px;margin-bottom:8px;">
              <label style="display:flex;align-items:center;gap:5px;cursor:pointer"><input type="checkbox" id="em-grat" ${params.showGraticule ? 'checked' : ''}/> 3D 高亮经纬网</label>
              <label style="display:flex;align-items:center;gap:5px;cursor:pointer"><input type="checkbox" id="em-grat-bold" ${params.gratBold ? 'checked' : ''}/> 经纬线加粗显眼</label>
              <label style="display:flex;align-items:center;gap:5px;cursor:pointer"><input type="checkbox" id="em-cont" ${params.showContinents ? 'checked' : ''}/> 七大洲四大洋标注</label>
              <label style="display:flex;align-items:center;gap:5px;cursor:pointer"><input type="checkbox" id="em-ctint" ${params.continentTint ? 'checked' : ''}/> 七大洲分区配色</label>
              <label style="display:flex;align-items:center;gap:5px;cursor:pointer"><input type="checkbox" id="em-pins" ${params.showLandmarks ? 'checked' : ''}/> 重点城市坐标钉</label>
              <label style="display:flex;align-items:center;gap:5px;cursor:pointer"><input type="checkbox" id="em-clouds" ${params.showClouds ? 'checked' : ''}/> 动态大气云层</label>
            </div>
            <div class="control-row">
              <div class="control-label"><span>经纬网密度 & 相机快捷视角</span><span class="control-val">${params.gratStep}° 网</span></div>
              <div class="chip-grid">
                <button class="btn-chip ${params.gratStep === 30 ? 'active' : ''}" data-gstep="30">30° 网格</button>
                <button class="btn-chip ${params.gratStep === 15 ? 'active' : ''}" data-gstep="15">15° 时区网</button>
                <button class="btn-chip" id="em-cam-north">🧭 北极俯视</button>
                <button class="btn-chip" id="em-cam-south">🧭 南极俯视</button>
                <button class="btn-chip" id="em-reset-cam">🎯 侧视标准</button>
              </div>
            </div>
            ${params.customPins.length ? `
              <div style="margin-top:8px;padding-top:6px;border-top:1px dashed var(--border)">
                <div style="font-size:11px;font-weight:700;color:var(--accent);margin-bottom:4px">📍 已临时添加的地点（点击删除）：</div>
                <div class="chip-grid" id="em-custom-pins">
                  ${params.customPins.map((p, i) => `<button class="btn-chip" data-delpin="${i}">📍 ${p.name} ✕</button>`).join('')}
                </div>
              </div>` : ''}
          </div>

          <div class="panel-card">
            <div class="panel-title"><span>☀️ 二分二至快捷定位</span></div>
            <div class="chip-grid" id="em-solstices">
              <button class="btn-chip ${params.doy === 80 ? 'active' : ''}" data-doy="80">🌱 春分 (3/21)</button>
              <button class="btn-chip ${params.doy === 173 ? 'active' : ''}" data-doy="173">☀️ 夏至 (6/22)</button>
              <button class="btn-chip ${params.doy === 266 ? 'active' : ''}" data-doy="266">🍂 秋分 (9/23)</button>
              <button class="btn-chip ${params.doy === 356 ? 'active' : ''}" data-doy="356">❄️ 冬至 (12/22)</button>
            </div>
          </div>

          <div class="panel-card">
            <div class="panel-title"><span>🎛️ 地球运动核心参数控制</span></div>
            <div class="control-row">
              <div class="control-label"><span>公转日期（1—365天）</span><span class="control-val" id="em-doy-val">${dayOfYearToDateStr(params.doy)}</span></div>
              <input type="range" id="em-doy" min="1" max="365" value="${Math.round(params.doy)}" />
            </div>
            <div class="control-row">
              <div class="control-label"><span>黄赤交角 ε（五带联动）</span><span class="control-val" id="em-obl-val">${params.obliquity.toFixed(2)}°</span></div>
              <input type="range" id="em-obl" min="0" max="45" step="0.5" value="${params.obliquity}" />
              <div style="font-size:11px;color:var(--text-muted);margin-top:3px">
                回归线：<b>±${params.obliquity.toFixed(1)}°</b> · 极圈：<b>±${m.polarLat}°</b>
              </div>
            </div>
            <div class="control-row">
              <div class="control-label"><span>红色观测纬线 φ</span><span class="control-val" id="em-lat-val">${Math.abs(params.obsLat).toFixed(1)}°${params.obsLat >= 0 ? 'N' : 'S'}</span></div>
              <input type="range" id="em-lat" min="-85" max="85" step="0.5" value="${params.obsLat}" />
              <div class="chip-grid" style="margin-top:6px" id="em-lat-presets">
                <button class="btn-chip" data-lat="23.43">广东汕头 23.4°N</button>
                <button class="btn-chip" data-lat="40">北京 40°N</button>
                <button class="btn-chip" data-lat="0">赤道 0°</button>
                <button class="btn-chip" data-lat="66.56">北极圈 66.6°N</button>
              </div>
            </div>
            <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:10px">
              <label style="font-size:12px;display:flex;align-items:center;gap:4px;cursor:pointer"><input type="checkbox" id="em-spin" ${params.autoSpin ? 'checked' : ''}/> 地球自转</label>
              <label style="font-size:12px;display:flex;align-items:center;gap:4px;cursor:pointer"><input type="checkbox" id="em-orbit" ${params.autoOrbit ? 'checked' : ''}/> 连续公转</label>
              <label style="font-size:12px;display:flex;align-items:center;gap:4px;cursor:pointer"><input type="checkbox" id="em-planes" ${params.showPlanes ? 'checked' : ''}/> 黄赤轨道面</label>
            </div>
          </div>

          <div class="panel-card">
            <div class="panel-title"><span>📐 高考定量计算与采分链</span></div>
            <div class="causal-chain">
              <div class="causal-step"><span class="causal-tag tag-el">核心公式</span>正午太阳高度 <code>H = 90° - |φ - δ|</code>（同半球相减、异半球相加）</div>
              <div class="causal-step"><span class="causal-tag tag-pr">晨昏线判读</span>橙色大圆永远垂直于太阳光线；由夜入昼为晨线（赤道交点 6:00），由昼入夜为昏线（18:00）</div>
              <div class="causal-step"><span class="causal-tag tag-rs">经纬网锚点</span>绿色=0°本初子午线 · 金色=120°E北京时间 · 红色=180°日界线 · 青色=赤道</div>
            </div>
          </div>
        `;

        inspectorEl.querySelector('#em-grat').onchange = (e) => { params.showGraticule = e.target.checked; persistPrefs(); rebuildGlobeOverlays(); };
        inspectorEl.querySelector('#em-grat-bold').onchange = (e) => { params.gratBold = e.target.checked; persistPrefs(); rebuildGlobeOverlays(); };
        inspectorEl.querySelector('#em-cont').onchange = (e) => { params.showContinents = e.target.checked; persistPrefs(); rebuildGlobeOverlays(); };
        inspectorEl.querySelector('#em-ctint').onchange = (e) => { params.continentTint = e.target.checked; persistPrefs(); applyEarthTexture(); };
        inspectorEl.querySelector('#em-pins').onchange = (e) => { params.showLandmarks = e.target.checked; persistPrefs(); rebuildGlobeOverlays(); };
        inspectorEl.querySelector('#em-clouds').onchange = (e) => { params.showClouds = e.target.checked; sync3D(); };

        inspectorEl.querySelectorAll('[data-gstep]').forEach((b) => {
          b.onclick = () => { params.gratStep = Number(b.dataset.gstep); params.showGraticule = true; persistPrefs(); rebuildGlobeOverlays(); renderInspector(); };
        });
        inspectorEl.querySelector('#em-cam-north').onclick = () => { camera.position.set(0, 9.6, 0.2); controls.target.set(0, 0, 0); controls.update(); };
        inspectorEl.querySelector('#em-cam-south').onclick = () => { camera.position.set(0, -9.6, 0.2); controls.target.set(0, 0, 0); controls.update(); };
        inspectorEl.querySelector('#em-reset-cam').onclick = () => stage.resetCamera();

        inspectorEl.querySelectorAll('[data-delpin]').forEach((b) => {
          b.onclick = () => { params.customPins.splice(Number(b.dataset.delpin), 1); persistPrefs(); rebuildGlobeOverlays(); renderInspector(); };
        });

        inspectorEl.querySelectorAll('#em-solstices .btn-chip').forEach((b) => {
          b.onclick = () => { params.doy = Number(b.dataset.doy); params.autoOrbit = false; sync3D(); renderInspector(); };
        });
        inspectorEl.querySelector('#em-doy').oninput = (e) => {
          params.doy = Number(e.target.value);
          inspectorEl.querySelector('#em-doy-val').textContent = dayOfYearToDateStr(params.doy);
          sync3D();
        };
        inspectorEl.querySelector('#em-obl').oninput = (e) => {
          params.obliquity = Number(e.target.value);
          inspectorEl.querySelector('#em-obl-val').textContent = `${params.obliquity.toFixed(2)}°`;
          rebuildGlobeOverlays(); sync3D(); renderInspector();
        };
        inspectorEl.querySelector('#em-lat').oninput = (e) => {
          params.obsLat = Number(e.target.value);
          inspectorEl.querySelector('#em-lat-val').textContent = `${Math.abs(params.obsLat).toFixed(1)}°${params.obsLat >= 0 ? 'N' : 'S'}`;
          sync3D();
        };
        inspectorEl.querySelectorAll('#em-lat-presets .btn-chip').forEach((b) => {
          b.onclick = () => { params.obsLat = Number(b.dataset.lat); sync3D(); renderInspector(); };
        });
        inspectorEl.querySelector('#em-spin').onchange = (e) => { params.autoSpin = e.target.checked; };
        inspectorEl.querySelector('#em-orbit').onchange = (e) => { params.autoOrbit = e.target.checked; };
        inspectorEl.querySelector('#em-planes').onchange = (e) => { params.showPlanes = e.target.checked; sync3D(); };
      }

      rebuildGlobeOverlays();
      sync3D();
      renderInspector();

      // Bind Flagship Live Classroom Customizer for Earth Motion 3D!
      window.GeoLab.bindLiveCustomizer({
        moduleId: 'earth-motion-3d',
        moduleName: '地球运动 3D',
        placeholder: '如：经纬线调粗高亮 / 划分七大洲 / 标出上海 / 添加 22.3,114.2 香港',
        quickChips: [
          { label: '✨ 15°高对比经纬网', cmd: '经纬线加粗并切换15度时区网' },
          { label: '🗺️ 七大洲分区配色', cmd: '开启七大洲分区配色和标注' },
          { label: '📍 标出上海/拉萨/漠河', cmd: '标出上海和拉萨' },
          { label: '🧭 北极俯视(北逆)', cmd: '切到北极俯视' },
          { label: '❄️ 冬至日', cmd: '调到冬至日' },
        ],
        getStateSummary: () => `日期:${dayOfYearToDateStr(params.doy)}, 经纬网:${params.showGraticule ? params.gratStep + '°(加粗:' + params.gratBold + ')' : '关'}, 七大洲标注:${params.showContinents}, 分区色:${params.continentTint}, 自定义地点:${params.customPins.map((p) => p.name).join('/') || '无'}`,
        onReset: () => {
          params.doy = 173; params.obliquity = 23.43; params.obsLat = 23.43;
          params.autoSpin = true; params.showGraticule = true; params.gratBold = true; params.gratStep = 30;
          params.showContinents = true; params.continentTint = false; params.showLandmarks = true;
          params.customPins = [];
          persistPrefs(); applyEarthTexture(); rebuildGlobeOverlays(); sync3D(); stage.resetCamera(); renderInspector();
        },
        onCommand: (text) => {
          // 1. Exact coordinate pin: "添加 31.2,121.5 上海"
          const coordM = text.match(/(?:标出|标注|添加|加标)\s*(-?\d+(?:\.\d+)?)\s*[,，\s]\s*(-?\d+(?:\.\d+)?)\s*(.*)$/);
          if (coordM) {
            const lat = parseFloat(coordM[1]);
            const lon = parseFloat(coordM[2]);
            const name = (coordM[3] || `点(${lat.toFixed(1)},${lon.toFixed(1)})`).trim();
            params.customPins.push({ name, lat, lon, color: '#fde047' });
            persistPrefs(); rebuildGlobeOverlays(); focusLatLon(lat, lon); renderInspector();
            return { handled: true, msg: `📍 已在 3D 地球仪精准标出「${name}」并同步计算其正午太阳高度！` };
          }
          // 2. Named city/landmark lookup from QUICK_CITY_BANK + full 100+ BEIDOU_DATA index!
          const extraHits = [];
          Object.keys(QUICK_CITY_BANK).forEach((k) => {
            if (text.includes(k)) extraHits.push({ name: k, lat: QUICK_CITY_BANK[k][0], lon: QUICK_CITY_BANK[k][1] });
          });
          const BD = window.BEIDOU_DATA;
          if (!extraHits.length && BD) {
            const cleanQ = text.replace(/^(标出|标注|添加|加标|定位|显示)\s*/, '').trim();
            if (cleanQ.length >= 2) {
              const allIdx = [
                ...(BD.buildChinaSearchIndex ? BD.buildChinaSearchIndex() : []),
                ...(BD.buildWorldSearchIndex ? BD.buildWorldSearchIndex() : []),
              ];
              allIdx.forEach((item) => {
                const nm = item.label.replace(/^[^\u4e00-\u9fa5A-Za-z0-9]+/, '').split('（')[0].split('(')[0].split('·')[0].trim();
                if (nm && (cleanQ.includes(nm) || item.label.includes(cleanQ)) && !extraHits.some((e) => e.name === nm)) {
                  extraHits.push({ name: nm, lat: item.lat, lon: item.lon });
                }
              });
            }
          }
          if (extraHits.length) {
            extraHits.slice(0, 4).forEach((hit) => {
              if (!params.customPins.some((p) => p.name === hit.name)) {
                params.customPins.push({ name: hit.name, lat: hit.lat, lon: hit.lon, color: '#fde047' });
              }
            });
            persistPrefs(); rebuildGlobeOverlays(); focusLatLon(extraHits[0].lat, extraHits[0].lon); renderInspector();
            return { handled: true, msg: `📍 已在 3D 地球仪实时标出：${extraHits.slice(0, 4).map((h) => h.name).join('、')}，并已正对镜头观测！` };
          }
          // 3. Graticule visibility / thickness / spacing
          if (/经纬|时区|15度|30度|120/.test(text)) {
            params.showGraticule = !/关|隐藏/.test(text);
            if (/粗|明显|高亮|清晰|显眼/.test(text)) params.gratBold = true;
            if (/细/.test(text)) params.gratBold = false;
            if (/15/.test(text)) params.gratStep = 15;
            if (/30/.test(text)) params.gratStep = 30;
            persistPrefs(); rebuildGlobeOverlays(); renderInspector();
            return { handled: true, msg: `🌐 3D 经纬网已更新：${params.showGraticule ? `${params.gratStep}°网格 · ${params.gratBold ? '高对比加粗' : '标准细线'}（含0°/120°E/180°与五带线）` : '已隐藏'}` };
          }
          // 4. Continents division & tinting
          if (/大洲|大洋|分区|划分/.test(text)) {
            params.showContinents = !/关|隐藏/.test(text);
            if (/划分|配色|颜色|区分/.test(text)) params.continentTint = !/取消|恢复自然/.test(text);
            persistPrefs(); applyEarthTexture(); rebuildGlobeOverlays(); renderInspector();
            return { handled: true, msg: `🗺️ 已${params.continentTint ? '开启七大洲独立分区配色与' : '更新'}七大洲四大洋 3D 标注！` };
          }
          if (/重要地点|重点城市|城市|坐标钉/.test(text)) {
            params.showLandmarks = !/关|隐藏/.test(text);
            persistPrefs(); rebuildGlobeOverlays(); renderInspector();
            return { handled: true, msg: params.showLandmarks ? '📍 已显示全球与国内重点城市坐标钉' : '已隐藏默认城市坐标钉' };
          }
          if (/北极俯视|北极/.test(text)) { camera.position.set(0, 9.6, 0.2); controls.target.set(0, 0, 0); controls.update(); return { handled: true, msg: '🧭 已切至北极俯视（地球逆时针自转）' }; }
          if (/南极俯视|南极/.test(text)) { camera.position.set(0, -9.6, 0.2); controls.target.set(0, 0, 0); controls.update(); return { handled: true, msg: '🧭 已切至南极俯视（地球顺时针自转）' }; }
          if (/夏至|冬至|春分|秋分/.test(text)) {
            params.doy = /夏至/.test(text) ? 173 : /冬至/.test(text) ? 356 : /春分/.test(text) ? 80 : 266;
            params.autoOrbit = false; sync3D(); renderInspector();
            return { handled: true, msg: `☀️ 已定位至 ${dayOfYearToDateStr(params.doy)}` };
          }
          if (/暂停|停止自转|自转/.test(text)) {
            params.autoSpin = !/停/.test(text);
            renderInspector();
            return { handled: true, msg: params.autoSpin ? '▶️ 地球自转已恢复' : '⏸ 地球自转已暂停，便于课堂指认地点' };
          }
          return { handled: false };
        },
      });

      return () => { alive = false; stage.dispose(); };
    },
  });
})();
