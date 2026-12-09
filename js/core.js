/* GeoLab Core Runtime: Extensible GeoModuleRegistry + High-Craft PBR Three.js Engine + Procedural Texture Factory */
(function () {
  const CUSTOM_MODULES_KEY = 'geolab_custom_modules_v1';
  const CUSTOM_GIS_KEY = 'geolab_custom_gis_layers_v1';

  const state = {
    modules: [],
    activeId: null,
    activeCleanup: null,
    theme: localStorage.getItem('geolab_theme') || 'light',
  };

  function toast(msg, ms = 2400) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.remove('show'), ms);
  }

  function copyText(text, label = '已复制到剪贴板') {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => toast(label)).catch(() => fallbackCopy(text, label));
    } else {
      fallbackCopy(text, label);
    }
  }

  function fallbackCopy(text, label) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); toast(label); } catch (e) { toast('复制失败，请手动选中复制'); }
    document.body.removeChild(ta);
  }

  function registerModule(mod) {
    const idx = state.modules.findIndex((m) => m.id === mod.id);
    if (idx >= 0) state.modules[idx] = mod;
    else state.modules.push(mod);
    renderNav();
  }

  function getCustomModuleSpecs() {
    try { return JSON.parse(localStorage.getItem(CUSTOM_MODULES_KEY) || '[]'); } catch { return []; }
  }

  function saveCustomModuleSpec(spec) {
    const list = getCustomModuleSpecs().filter((x) => x.id !== spec.id);
    list.unshift(spec);
    localStorage.setItem(CUSTOM_MODULES_KEY, JSON.stringify(list));
    if (window.GeoLab.registerDynamicSpec) window.GeoLab.registerDynamicSpec(spec);
  }

  function deleteCustomModuleSpec(id) {
    const list = getCustomModuleSpecs().filter((x) => x.id !== id);
    localStorage.setItem(CUSTOM_MODULES_KEY, JSON.stringify(list));
    state.modules = state.modules.filter((m) => m.id !== id);
    renderNav();
    if (state.activeId === id && state.modules.length) activateModule(state.modules[0].id);
  }

  function getCustomGisLayers() {
    try { return JSON.parse(localStorage.getItem(CUSTOM_GIS_KEY) || '[]'); } catch { return []; }
  }

  function saveCustomGisLayers(arr) {
    localStorage.setItem(CUSTOM_GIS_KEY, JSON.stringify(arr));
  }

  /* ============================================================================
   * PROCEDURAL PBR TEXTURE FACTORY (Zero external images, realistic geological materials!)
   * ============================================================================ */
  const texCache = {};

  function createNoiseCanvas(w, h, drawFn) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    drawFn(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c);
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = 4;
    return t;
  }

  const tex = {
    /** Layered sedimentary / metamorphic / granite rock texture */
    rock(key, baseHex, stripeHex, grain = 0.25, bands = 10) {
      const id = `rock_${key}_${baseHex}_${stripeHex}_${bands}`;
      if (texCache[id]) return texCache[id];
      const t = createNoiseCanvas(256, 256, (ctx, w, h) => {
        ctx.fillStyle = baseHex;
        ctx.fillRect(0, 0, w, h);
        // Subtle geological bedding strata
        for (let b = 0; b < bands; b++) {
          const y = (b / bands) * h + (Math.random() - 0.5) * 6;
          const bh = 3 + Math.random() * 9;
          ctx.fillStyle = stripeHex;
          ctx.globalAlpha = 0.14 + Math.random() * 0.22;
          ctx.beginPath();
          ctx.moveTo(0, y);
          for (let x = 0; x <= w; x += 32) {
            ctx.lineTo(x, y + Math.sin(x * 0.04 + b) * 3.5);
          }
          ctx.lineTo(w, y + bh);
          ctx.lineTo(0, y + bh);
          ctx.closePath();
          ctx.fill();
        }
        // Mineral grain & micro-fractures
        ctx.globalAlpha = grain;
        for (let i = 0; i < 1800; i++) {
          ctx.fillStyle = Math.random() > 0.5 ? '#ffffff' : '#000000';
          ctx.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2.2, 1 + Math.random() * 1.8);
        }
        ctx.globalAlpha = 1;
      });
      t.repeat.set(2, 1);
      texCache[id] = t;
      return t;
    },

    /** Bump map for rocky / soil surface micro-relief */
    bump(key = 'std', intensity = 1) {
      const id = `bump_${key}_${intensity}`;
      if (texCache[id]) return texCache[id];
      const t = createNoiseCanvas(256, 256, (ctx, w, h) => {
        ctx.fillStyle = '#808080';
        ctx.fillRect(0, 0, w, h);
        for (let i = 0; i < 3200; i++) {
          const v = Math.floor(128 + (Math.random() - 0.5) * 180 * intensity);
          ctx.fillStyle = `rgb(${v},${v},${v})`;
          const sz = 1 + Math.random() * 3.2;
          ctx.fillRect(Math.random() * w, Math.random() * h, sz, sz);
        }
        // Subtle bedding grooves
        ctx.strokeStyle = 'rgba(40,40,40,0.35)';
        ctx.lineWidth = 1.5;
        for (let y = 16; y < h; y += 26) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.bezierCurveTo(w * 0.3, y + 4, w * 0.7, y - 4, w, y);
          ctx.stroke();
        }
      });
      texCache[id] = t;
      return t;
    },

    /** Glowing molten magma texture */
    magma() {
      if (texCache.magma) return texCache.magma;
      const t = createNoiseCanvas(256, 256, (ctx, w, h) => {
        const g = ctx.createLinearGradient(0, 0, w, h);
        g.addColorStop(0, '#7f1d1d');
        g.addColorStop(0.5, '#dc2626');
        g.addColorStop(1, '#991b1b');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
        for (let i = 0; i < 42; i++) {
          const x = Math.random() * w;
          const y = Math.random() * h;
          const r = 10 + Math.random() * 28;
          const rg = ctx.createRadialGradient(x, y, 2, x, y, r);
          rg.addColorStop(0, 'rgba(254, 240, 138, 0.92)');
          rg.addColorStop(0.45, 'rgba(249, 115, 22, 0.65)');
          rg.addColorStop(1, 'rgba(185, 28, 28, 0)');
          ctx.fillStyle = rg;
          ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
        }
      });
      texCache.magma = t;
      return t;
    },

    /** Organic soil texture with pores, aggregates & subtle mottling */
    soil(key, baseHex, speck1, speck2, rootHints = false) {
      const id = `soil_${key}_${baseHex}_${speck1}`;
      if (texCache[id]) return texCache[id];
      const t = createNoiseCanvas(256, 256, (ctx, w, h) => {
        ctx.fillStyle = baseHex;
        ctx.fillRect(0, 0, w, h);
        // Crumbs & pores
        for (let i = 0; i < 2400; i++) {
          ctx.fillStyle = Math.random() > 0.48 ? speck1 : speck2;
          ctx.globalAlpha = 0.25 + Math.random() * 0.4;
          const r = 0.8 + Math.random() * 2.8;
          ctx.beginPath(); ctx.arc(Math.random() * w, Math.random() * h, r, 0, Math.PI * 2); ctx.fill();
        }
        if (rootHints) {
          ctx.globalAlpha = 0.42;
          ctx.strokeStyle = '#d6d3d1';
          ctx.lineWidth = 1.2;
          for (let r = 0; r < 14; r++) {
            const sx = Math.random() * w;
            ctx.beginPath();
            ctx.moveTo(sx, 0);
            ctx.quadraticCurveTo(sx + (Math.random() - 0.5) * 40, h * 0.45, sx + (Math.random() - 0.5) * 55, h * (0.5 + Math.random() * 0.5));
            ctx.stroke();
          }
        }
        ctx.globalAlpha = 1;
      });
      texCache[id] = t;
      return t;
    },

    /** Shimmering water flow texture (scrollable UV!) */
    water() {
      if (texCache.water) return texCache.water;
      const t = createNoiseCanvas(256, 256, (ctx, w, h) => {
        ctx.fillStyle = '#0369a1';
        ctx.fillRect(0, 0, w, h);
        for (let i = 0; i < 160; i++) {
          ctx.strokeStyle = i % 3 === 0 ? 'rgba(186,230,253,0.45)' : 'rgba(56,189,248,0.32)';
          ctx.lineWidth = 1.2 + Math.random() * 1.8;
          const y = Math.random() * h;
          const x = Math.random() * w;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.quadraticCurveTo(x + 18, y + (Math.random() - 0.5) * 6, x + 38, y);
          ctx.stroke();
        }
      });
      t.repeat.set(3, 3);
      texCache.water = t;
      return t;
    },

    /** Soft glowing radial particle sprite */
    glowSprite(innerColor = '#ffffff', outerColor = 'rgba(56,189,248,0)') {
      const id = `glow_${innerColor}_${outerColor}`;
      if (texCache[id]) return texCache[id];
      const c = document.createElement('canvas');
      c.width = 64; c.height = 64;
      const ctx = c.getContext('2d');
      const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
      g.addColorStop(0, innerColor);
      g.addColorStop(0.45, innerColor);
      g.addColorStop(1, outerColor);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 64, 64);
      const t = new THREE.CanvasTexture(c);
      texCache[id] = t;
      return t;
    },
  };

  /**
   * High-Craft Three.js Stage Engine:
   * ACESFilmicToneMapping + sRGB + subtle sky gradient dome + studio 3-point lighting + ResizeObserver + clean GPU disposal
   */
  function createThreeStage(container, options = {}) {
    const isBotanical = options.studioPreset === 'botanical';
    const bgHex = options.bgHex !== undefined ? options.bgHex : (isBotanical ? 0xedf3ee : 0x0b1222);
    const width = Math.max(container.clientWidth || 800, 320);
    const height = Math.max(container.clientHeight || 560, 300);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(bgHex);
    if (options.fog) scene.fog = new THREE.FogExp2(bgHex, options.fog);

    // Subtle atmospheric radial backdrop sphere for richer studio depth (unless space mode disables it)
    if (options.studioDome !== false) {
      const domeCanvas = document.createElement('canvas');
      domeCanvas.width = 32; domeCanvas.height = 256;
      const dctx = domeCanvas.getContext('2d');
      const g = dctx.createLinearGradient(0, 0, 0, 256);
      g.addColorStop(0, options.skyTop || (isBotanical ? '#f5f9f6' : '#0b1630'));
      g.addColorStop(0.55, options.skyMid || (isBotanical ? '#e8f0ea' : '#13223d'));
      g.addColorStop(1, options.skyBottom || (isBotanical ? '#dae5dd' : '#090e1a'));
      dctx.fillStyle = g;
      dctx.fillRect(0, 0, 32, 256);
      const domeTex = new THREE.CanvasTexture(domeCanvas);
      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(90, 24, 16),
        new THREE.MeshBasicMaterial({ map: domeTex, side: THREE.BackSide, depthWrite: false })
      );
      scene.add(dome);
    }

    const baseFov = options.fov || 40;
    const fitFov = (asp) => (asp < 1.0 ? Math.min(68, baseFov / Math.max(0.58, asp)) : baseFov);
    const initAspect = width / height;
    const camera = new THREE.PerspectiveCamera(fitFov(initAspect), initAspect, 0.1, 1000);
    const camPos = options.cameraPos || [8.2, 5.5, 9.6];
    camera.position.set(camPos[0], camPos[1], camPos[2]);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = options.exposure || 1.12;
    renderer.outputEncoding = THREE.sRGBEncoding;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.minDistance = options.minDistance || 2.5;
    controls.maxDistance = options.maxDistance || 48;
    controls.maxPolarAngle = options.maxPolarAngle || Math.PI * 0.92;
    if (options.target) controls.target.set(options.target[0], options.target[1], options.target[2]);
    controls.update();

    if (options.defaultLights !== false) {
      if (isBotanical) {
        const hemi = new THREE.HemisphereLight(0xf1f6f2, 0x263329, 0.44);
        scene.add(hemi);
        const keyLight = new THREE.DirectionalLight(0xfff1d6, 0.96);
        keyLight.position.set(12, 11, 7);
        keyLight.castShadow = true;
        keyLight.shadow.mapSize.set(1024, 1024);
        keyLight.shadow.bias = -0.0008;
        scene.add(keyLight);
        const fillLight = new THREE.DirectionalLight(0xaad0ee, 0.24);
        fillLight.position.set(-12, 7, -9);
        scene.add(fillLight);
      } else {
        const hemi = new THREE.HemisphereLight(0xe0f2fe, 0x1e293b, 0.78);
        scene.add(hemi);

        const keyLight = new THREE.DirectionalLight(0xfffbeb, 1.32);
        keyLight.position.set(11, 16, 11);
        keyLight.castShadow = true;
        keyLight.shadow.mapSize.set(1024, 1024);
        keyLight.shadow.bias = -0.0008;
        scene.add(keyLight);

        const fillLight = new THREE.DirectionalLight(0x7dd3fc, 0.45);
        fillLight.position.set(-12, 7, -8);
        scene.add(fillLight);

        const backRim = new THREE.DirectionalLight(0xfde68a, 0.28);
        backRim.position.set(0, 6, -14);
        scene.add(backRim);
      }
    }

    let rafId = null;
    let disposed = false;
    let onTick = null;
    const clock = new THREE.Clock();

    // --- BUILT-IN 3D SURFACE POINT-NOTE SYSTEM (Per-Account Raycaster Pins!) ---
    const boundModuleId = state.activeId || '3d-stage';
    const boundMod = state.modules.find((m) => m.id === boundModuleId);
    const boundModuleName = (boundMod && (boundMod.shortTitle || boundMod.title)) || '3D 实验室';
    let pinParent = scene;
    const userPinsGroup = new THREE.Group();
    userPinsGroup.name = '__geolab_user_pins__';
    pinParent.add(userPinsGroup);

    function clearUserPins() {
      while (userPinsGroup.children.length) {
        const ch = userPinsGroup.children.pop();
        if (ch.geometry) ch.geometry.dispose();
        if (ch.material) {
          if (ch.material.map && !Object.values(texCache).includes(ch.material.map)) ch.material.map.dispose();
          ch.material.dispose();
        }
      }
    }

    function rebuildUser3DPins() {
      clearUserPins();
      if (!window.GeoLabUser) return;
      const notes = window.GeoLabUser.getModuleNotes(boundModuleId).filter((n) => n.anchorType === '3d' && Array.isArray(n.pos3d) && n.pos3d.length === 3);
      notes.forEach((n) => {
        const p = new THREE.Vector3(n.pos3d[0], n.pos3d[1], n.pos3d[2]);
        const dir = p.lengthSq() > 0.01 ? p.clone().normalize() : new THREE.Vector3(0, 1, 0);
        const offset = boundModuleId === 'earth-motion-3d' ? dir.clone().multiplyScalar(0.28) : new THREE.Vector3(0, 0.48, 0);
        const top = p.clone().add(offset);

        const head = new THREE.Mesh(
          new THREE.SphereGeometry(0.068, 14, 14),
          new THREE.MeshBasicMaterial({ color: n.tag === '易错陷阱' ? 0xf43f5e : 0xfacc15 })
        );
        head.position.copy(p);
        userPinsGroup.add(head);

        const stem = new THREE.Line(
          new THREE.BufferGeometry().setFromPoints([p, top]),
          new THREE.LineBasicMaterial({ color: 0xfef08a })
        );
        userPinsGroup.add(stem);

        const lbl = make3DLabel(`📝 ${n.title.slice(0, 14)}${n.title.length > 14 ? '…' : ''}`, {
          bg: 'rgba(15, 23, 42, 0.92)',
          border: n.tag === '易错陷阱' ? '#f43f5e' : '#facc15',
          color: '#fef08a',
          fontSize: 19,
          scale: 0.0052,
        });
        lbl.position.copy(top.clone().add(boundModuleId === 'earth-motion-3d' ? dir.clone().multiplyScalar(0.12) : new THREE.Vector3(0, 0.16, 0)));
        userPinsGroup.add(lbl);
      });
    }

    const unsubUserPins = window.GeoLabUser ? window.GeoLabUser.onChange(() => { if (!disposed) rebuildUser3DPins(); }) : () => {};
    rebuildUser3DPins();

    // Raycaster click handler for interactive 3D surface point-noting
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    let downXY = null;
    const onPointerDown = (e) => { downXY = [e.clientX, e.clientY]; };
    const onPointerUp = (e) => {
      if (!window.GeoLabUser || !window.GeoLabUser.isPickMode() || !downXY) return;
      if (Math.hypot(e.clientX - downXY[0], e.clientY - downXY[1]) > 7) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);

      const targets = [];
      pinParent.traverse((obj) => {
        if (obj.isMesh && obj.visible && obj.parent !== userPinsGroup) {
          // Skip giant studio sky dome & additive glow shells
          if (obj.geometry && obj.geometry.parameters && obj.geometry.parameters.radius > 20) return;
          if (obj.material && (obj.material.side === THREE.BackSide || (obj.material.transparent && obj.material.opacity < 0.6))) return;
          targets.push(obj);
        }
      });
      const hits = raycaster.intersectObjects(targets, false);
      if (!hits.length) {
        toast('未点中 3D 模型表面，请直接点击地球、岩层、土壤或山体实体！');
        return;
      }
      const worldPt = hits[0].point.clone();
      const localPt = pinParent.worldToLocal(worldPt.clone());
      let anchorLabel = `3D 定点 (${localPt.x.toFixed(2)}, ${localPt.y.toFixed(2)}, ${localPt.z.toFixed(2)})`;
      if (boundModuleId === 'earth-motion-3d') {
        const r = Math.max(0.01, localPt.length());
        const lat = (Math.asin(Math.max(-1, Math.min(1, localPt.y / r))) * 180) / Math.PI;
        const lon = (Math.atan2(-localPt.z, localPt.x) * 180) / Math.PI;
        anchorLabel = `地球表面 ${Math.abs(lon).toFixed(1)}°${lon >= 0 ? 'E' : 'W'}, ${Math.abs(lat).toFixed(1)}°${lat >= 0 ? 'N' : 'S'}`;
      }
      window.GeoLabUser.setPickMode(false);
      window.GeoLabUser.openNoteEditorModal({
        moduleId: boundModuleId,
        moduleName: boundModuleName,
        anchorType: '3d',
        anchorLabel,
        pos3d: [localPt.x, localPt.y, localPt.z],
        camPos: [camera.position.x, camera.position.y, camera.position.z],
        camTarget: [controls.target.x, controls.target.y, controls.target.z],
      });
    };
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    // Expose stage controller so Topbar Favorite & Personal Workspace Jump-To work automatically!
    state.activeStageController = {
      type: '3d',
      getSnapshot: () => ({
        camPos: [camera.position.x, camera.position.y, camera.position.z],
        camTarget: [controls.target.x, controls.target.y, controls.target.z],
        summary: `3D 视角快照 (${camera.position.x.toFixed(1)}, ${camera.position.y.toFixed(1)}, ${camera.position.z.toFixed(1)})`,
      }),
      focusAnchor: (item) => {
        if (item && Array.isArray(item.camPos) && item.camPos.length === 3) {
          camera.position.set(item.camPos[0], item.camPos[1], item.camPos[2]);
          if (Array.isArray(item.camTarget) && item.camTarget.length === 3) {
            controls.target.set(item.camTarget[0], item.camTarget[1], item.camTarget[2]);
          }
          controls.update();
        }
      },
    };

    function animate() {
      if (disposed) return;
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;
      controls.update();
      if (onTick) onTick(dt, elapsed);
      renderer.render(scene, camera);
    }

    const ro = new ResizeObserver(() => {
      if (disposed) return;
      const w = Math.max(container.clientWidth, 300);
      const h = Math.max(container.clientHeight, 300);
      camera.aspect = w / h;
      camera.fov = fitFov(camera.aspect);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    ro.observe(container);

    animate();

    return {
      scene,
      camera,
      renderer,
      controls,
      setTick(fn) { onTick = fn; },
      setPinParent(obj3d) {
        if (!obj3d) return;
        pinParent.remove(userPinsGroup);
        pinParent = obj3d;
        pinParent.add(userPinsGroup);
        rebuildUser3DPins();
      },
      resetCamera() {
        camera.position.set(camPos[0], camPos[1], camPos[2]);
        const t = options.target || [0, 0, 0];
        controls.target.set(t[0], t[1], t[2]);
        controls.update();
      },
      dispose() {
        disposed = true;
        unsubUserPins();
        renderer.domElement.removeEventListener('pointerdown', onPointerDown);
        renderer.domElement.removeEventListener('pointerup', onPointerUp);
        if (state.activeStageController && state.activeStageController.type === '3d') state.activeStageController = null;
        if (rafId) cancelAnimationFrame(rafId);
        ro.disconnect();
        controls.dispose();
        scene.traverse((obj) => {
          if (obj.geometry) obj.geometry.dispose();
          if (obj.material) {
            const disposeMat = (m) => {
              // Don't dispose shared cached procedural textures
              if (m.map && !Object.values(texCache).includes(m.map)) m.map.dispose();
              if (m.bumpMap && !Object.values(texCache).includes(m.bumpMap)) m.bumpMap.dispose();
              m.dispose();
            };
            if (Array.isArray(obj.material)) obj.material.forEach(disposeMat);
            else disposeMat(obj.material);
          }
        });
        renderer.dispose();
      },
    };
  }

  /** Crisp, compact 3D floating callout pill (supports dark HUD pill or clean botanical paper pill + color dot!) */
  function make3DLabel(text, opts = {}) {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const fontSize = opts.fontSize || 24;
    const isLight = opts.theme === 'paper';
    const hasDot = !!opts.dotColor;
    ctx.font = `700 ${fontSize}px "PingFang SC","Microsoft YaHei",sans-serif`;
    const padX = 16;
    const dotSpace = hasDot ? fontSize * 0.92 : 0;
    const textW = ctx.measureText(text).width;
    canvas.width = Math.ceil(textW + padX * 2 + dotSpace);
    canvas.height = Math.ceil(fontSize * 1.68);

    ctx.fillStyle = opts.bg || (isLight ? 'rgba(255, 255, 255, 0.96)' : 'rgba(15, 23, 42, 0.88)');
    const r = canvas.height * (isLight ? 0.34 : 0.42);
    ctx.beginPath();
    ctx.roundRect(2, 2, canvas.width - 4, canvas.height - 4, r);
    ctx.fill();
    ctx.strokeStyle = opts.border || (isLight ? 'rgba(31, 94, 59, 0.42)' : 'rgba(56, 189, 248, 0.78)');
    ctx.lineWidth = isLight ? 2.2 : 2.4;
    ctx.stroke();

    if (hasDot) {
      ctx.fillStyle = opts.dotColor;
      ctx.beginPath();
      ctx.arc(padX + fontSize * 0.28, canvas.height / 2, fontSize * 0.26, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(15,23,42,0.22)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }

    ctx.font = `700 ${fontSize}px "PingFang SC","Microsoft YaHei",sans-serif`;
    ctx.fillStyle = opts.color || (isLight ? '#1e293b' : '#f8fafc');
    ctx.textAlign = hasDot ? 'left' : 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, hasDot ? (padX + dotSpace) : (canvas.width / 2), canvas.height / 2 + 1);

    const t = new THREE.CanvasTexture(canvas);
    t.minFilter = THREE.LinearFilter;
    const mat = new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false });
    const sprite = new THREE.Sprite(mat);
    const scale = opts.scale || 0.0072;
    sprite.scale.set(canvas.width * scale, canvas.height * scale, 1);
    sprite.renderOrder = 999;
    return sprite;
  }

  /** Scientific paper callout pill anchored directly to a 3D surface point via a crisp leader line + pin dot */
  function makeCallout3D(text, anchorPos, labelPos, opts = {}) {
    const g = new THREE.Group();
    const a = new THREE.Vector3(anchorPos[0], anchorPos[1], anchorPos[2]);
    const b = new THREE.Vector3(labelPos[0], labelPos[1], labelPos[2]);
    const lineCol = opts.lineColor || 0x475569;
    const line = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([a, b]),
      new THREE.LineBasicMaterial({ color: lineCol, transparent: true, opacity: 0.72 })
    );
    const pin = new THREE.Mesh(
      new THREE.SphereGeometry(opts.pinRadius || 0.055, 10, 10),
      new THREE.MeshBasicMaterial({ color: opts.dotColor || 0x1f5e3b })
    );
    pin.position.copy(a);
    const lbl = make3DLabel(text, Object.assign({ theme: 'paper', fontSize: 18, scale: 0.0046 }, opts));
    lbl.position.copy(b);
    g.add(line, pin, lbl);
    return g;
  }

  function renderNav() {
    const container = document.getElementById('nav-list');
    if (!container) return;

    const groups = [
      { key: 'personal', label: '个人学习档案 × Studio 融合沙盘' },
      { key: 'gis', label: '真实底图与多图层叠图' },
      { key: '3d', label: '3D 动态地理机理实验室' },
      { key: 'platform', label: '知识投喂与平台扩展' },
      { key: 'custom', label: '我的自定义可视化模块' },
    ];

    container.innerHTML = '';
    groups.forEach((g) => {
      const items = state.modules.filter((m) => m.category === g.key);
      if (!items.length) return;
      const lbl = document.createElement('div');
      lbl.className = 'nav-group-label';
      lbl.textContent = g.label;
      container.appendChild(lbl);

      items.forEach((m) => {
        const btn = document.createElement('button');
        btn.className = 'nav-item' + (m.id === state.activeId ? ' active' : '');
        btn.innerHTML = `
          <span class="nav-item-icon">${m.icon}</span>
          <div class="nav-item-body">
            <div class="nav-item-title">
              <span>${m.shortTitle || m.title}</span>
              <span class="nav-badge ${m.badgeClass || ''}">${m.badge || ''}</span>
            </div>
            <div class="nav-item-desc">${m.subtitle || ''}</div>
          </div>`;
        btn.onclick = () => activateModule(m.id);
        container.appendChild(btn);
      });
    });
  }

  function activateModule(id) {
    const mod = state.modules.find((m) => m.id === id);
    if (!mod) return;

    if (typeof state.activeCleanup === 'function') {
      try { state.activeCleanup(); } catch (e) { console.warn('Cleanup warning:', e); }
      state.activeCleanup = null;
    }

    state.activeId = id;
    renderNav();

    const titleEl = document.getElementById('topbar-title');
    const pillEl = document.getElementById('topbar-pill');
    const stageEl = document.getElementById('stage-host');
    const hudEl = document.getElementById('stage-hud');
    const inspectorEl = document.getElementById('inspector-scroll');

    if (titleEl) titleEl.textContent = mod.title;
    if (pillEl) pillEl.textContent = mod.pill || mod.badge || '交互模块';
    stageEl.innerHTML = '';
    hudEl.innerHTML = '';
    inspectorEl.innerHTML = '';

    const cleanup = mod.mount({ stageEl, hudEl, inspectorEl });
    if (typeof cleanup === 'function') state.activeCleanup = cleanup;
    // Show 1-click Offline Single-File Share button on all 3D modules (hidden inside standalone exports!)
    const share3dBtn = document.getElementById('btn-share-3d');
    if (share3dBtn) {
      share3dBtn.style.display = (!window.__GEOLAB_STANDALONE__ && mod.category === '3d') ? '' : 'none';
    }
    // If module didn't bind a specialized Live Customizer, mount the universal fallback one!
    if (state.liveBoundId !== id) {
      bindLiveCustomizer({
        moduleId: id,
        moduleName: mod.shortTitle || mod.title,
        placeholder: '输入课堂临时需求，如：加注 重点笔记 / 重置视角',
        quickChips: [
          { label: '📌 加课堂重点便签', cmd: '加注 高考高频易错点提示' },
          { label: '🤖 复制本模块改造提示词', cmd: '__export_prompt__' },
        ],
      });
    }
  }

  /* ============================================================================
   * UNIVERSAL PER-MODULE LIVE CUSTOMIZER ENGINE (On-Demand Classroom Tweaker)
   * ============================================================================ */
  const LIVE_NOTES_KEY = 'geolab_live_notes_v1';

  function loadLiveNotes(moduleId) {
    try {
      const all = JSON.parse(localStorage.getItem(LIVE_NOTES_KEY) || '{}');
      return Array.isArray(all[moduleId]) ? all[moduleId] : [];
    } catch { return []; }
  }

  function saveLiveNotes(moduleId, arr) {
    try {
      const all = JSON.parse(localStorage.getItem(LIVE_NOTES_KEY) || '{}');
      all[moduleId] = arr;
      localStorage.setItem(LIVE_NOTES_KEY, JSON.stringify(all));
    } catch {}
  }

  function renderStageNotes(moduleId) {
    const stageWrap = document.querySelector('.stage-wrap');
    if (!stageWrap) return;
    let host = stageWrap.querySelector('.live-stage-notes');
    const notes = loadLiveNotes(moduleId);
    if (!notes.length) {
      if (host) host.remove();
      return;
    }
    if (!host) {
      host = document.createElement('div');
      host.className = 'live-stage-notes';
      stageWrap.appendChild(host);
    }
    host.innerHTML = notes.map((n, idx) => `
      <div class="live-stage-note-pill">
        <span>📌 ${n}</span>
        <button data-del-note="${idx}" title="移除标注">✕</button>
      </div>`).join('');
    host.querySelectorAll('[data-del-note]').forEach((b) => {
      b.onclick = () => {
        const cur = loadLiveNotes(moduleId);
        cur.splice(Number(b.dataset.delNote), 1);
        saveLiveNotes(moduleId, cur);
        renderStageNotes(moduleId);
      };
    });
  }

  function bindLiveCustomizer(cfg) {
    state.liveBoundId = cfg.moduleId;
    const dock = document.getElementById('live-customizer-dock');
    if (!dock) return;
    let expanded = cfg.defaultExpanded !== false;
    let lastFeedback = '';

    function buildAiExtensionPrompt(userWish) {
      const summary = cfg.getStateSummary ? cfg.getStateSummary() : '';
      return `【GeoLab 模块现场二次定制指令】\n目标模块：${cfg.moduleName} (${cfg.moduleId})\n当前运行状态：${summary || '默认状态'}\n师生现场提出的细化需求：${userWish || '（请在此补充您希望新增的地理要素、坐标点、动画或交互）'}\n\n要求：请直接修改对应模块源码，保持现有全部功能不退化，并把新要素接入该模块的「✨ 课堂现场定制」实时指令系统中，使师生下次可一键开关与保存。`;
    }

    function executeCmd(raw) {
      const text = (raw || '').trim();
      if (!text) return;
      if (text === '__export_prompt__') {
        const p = buildAiExtensionPrompt(dock.querySelector('#live-cmd-in')?.value || '新增课堂自定义地理要素');
        copyText(p, '已复制本模块 AI 深度定制提示词！');
        lastFeedback = '✅ 已复制当前模块上下文定制提示词，直接发给 AI 即可继续扩充源码！';
        renderDock();
        return;
      }
      if (/^(恢复默认|重置|reset)$/i.test(text)) {
        saveLiveNotes(cfg.moduleId, []);
        renderStageNotes(cfg.moduleId);
        if (cfg.onReset) cfg.onReset();
        lastFeedback = '↺ 已恢复该模块默认状态并清空临时便签';
        toast('已恢复默认设置');
        renderDock();
        return;
      }
      // Generic stage sticky note command: "加注 xxx" / "便签 xxx"
      const noteMatch = text.match(/^(?:加注|便签|笔记|提示)[:：\s]+(.+)$/);
      if (noteMatch) {
        const cur = loadLiveNotes(cfg.moduleId);
        cur.push(noteMatch[1].trim());
        saveLiveNotes(cfg.moduleId, cur);
        renderStageNotes(cfg.moduleId);
        lastFeedback = `📌 已在画面添加永久课堂标注：「${noteMatch[1].trim()}」`;
        toast('已添加画面课堂标注');
        renderDock();
        return;
      }
      // Delegate to module-specific live handler!
      if (cfg.onCommand) {
        const res = cfg.onCommand(text);
        if (res && res.handled) {
          lastFeedback = res.msg || `✅ 已即时执行：「${text}」`;
          toast(res.msg || '已即时生效！');
          renderDock();
          return;
        }
      }
      // Unrecognized custom requirement -> pin it live onto stage AND offer AI prompt copy!
      const cur = loadLiveNotes(cfg.moduleId);
      cur.push(text);
      saveLiveNotes(cfg.moduleId, cur);
      renderStageNotes(cfg.moduleId);
      lastFeedback = `📌 已先作为画面临时需求标签挂载；如需深层新图形，点右侧「🤖 提示词」即可一键生成改造指令。`;
      toast('已即时挂载到画面，可随时移除或导出深度改造指令');
      renderDock();
    }

    let dockTab = 'custom'; // 'custom' | 'notes'

    function renderDock() {
      const myNotes = window.GeoLabUser ? window.GeoLabUser.getModuleNotes(cfg.moduleId) : [];
      dock.innerHTML = `
        <div class="live-dock-head">
          <div style="display:flex;gap:4px;align-items:center;min-width:0">
            <button class="btn btn-sm ${dockTab === 'custom' ? 'btn-primary' : ''}" id="live-tab-custom" style="padding:2px 7px;font-size:10.5px;white-space:nowrap">✨ 现场定制</button>
            <button class="btn btn-sm ${dockTab === 'notes' ? 'btn-primary' : ''}" id="live-tab-notes" style="padding:2px 7px;font-size:10.5px;white-space:nowrap">📝 本页笔记(${myNotes.length})</button>
          </div>
          <div style="display:flex;gap:3px;flex-shrink:0">
            <button class="btn btn-sm" id="live-btn-reset" title="恢复本模块默认状态" style="padding:2px 6px;font-size:10px;white-space:nowrap">↺</button>
            <button class="btn btn-sm" id="live-btn-ai" title="导出带本模块状态的深度定制提示词" style="padding:2px 6px;font-size:10px;white-space:nowrap">🤖</button>
            <button class="btn btn-sm" id="live-btn-fold" style="padding:2px 6px;font-size:10px;white-space:nowrap">${expanded ? '▴' : '▾'}</button>
          </div>
        </div>
        ${dockTab === 'custom' ? `
          <div class="live-dock-row">
            <input id="live-cmd-in" class="live-dock-input" type="text" placeholder="${cfg.placeholder || '直接说你要改什么，回车即时生效...'}" />
            <button id="live-cmd-go" class="btn btn-primary btn-sm" style="padding:4px 10px;white-space:nowrap">即时改</button>
          </div>
          ${expanded && cfg.quickChips && cfg.quickChips.length ? `
            <div class="live-dock-chips">
              ${cfg.quickChips.map((c, i) => `<button class="live-dock-chip" data-chip="${i}">${c.label}</button>`).join('')}
            </div>` : ''}
          ${lastFeedback ? `<div class="live-dock-feedback">${lastFeedback}</div>` : ''}
        ` : `
          <div style="display:flex;gap:5px;margin-bottom:6px">
            <button class="btn btn-primary btn-sm" id="dock-pick-3d" style="flex:1;font-size:11px">📍 点击画面定点打钉</button>
            <button class="btn btn-sm" id="dock-add-note" style="font-size:11px">➕ 文字笔记</button>
          </div>
          <div style="display:flex;flex-direction:column;gap:5px;max-height:175px;overflow-y:auto;">
            ${myNotes.length ? myNotes.map((n) => `
              <div class="dock-note-card" data-focus-note="${n.id}">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:4px">
                  <strong style="color:var(--text-primary)">${n.favorite ? '⭐ ' : ''}${n.title}</strong>
                  <span class="tag-pill ${n.tag === '易错陷阱' ? 'trap' : n.tag === '课堂疑问' ? 'ask' : ''}">${n.tag}</span>
                </div>
                ${n.anchorLabel ? `<div style="font-size:10px;color:var(--accent)">📍 ${n.anchorLabel}</div>` : ''}
                ${n.body ? `<div style="font-size:11px;color:var(--text-secondary);margin-top:2px">${n.body.slice(0, 68)}${n.body.length > 68 ? '…' : ''}</div>` : ''}
                <div style="display:flex;gap:6px;margin-top:4px">
                  <button class="btn btn-sm" data-edit-note="${n.id}" style="padding:1px 6px;font-size:10px">✏️ 编辑</button>
                  <button class="btn btn-sm" data-del-unote="${n.id}" style="padding:1px 6px;font-size:10px">删除</button>
                </div>
              </div>`).join('') : '<div style="font-size:11px;color:var(--text-muted);text-align:center;padding:8px">当前账号在本板块暂无笔记：点上方「📍 点击画面定点打钉」直接在 3D 模型或地图上标记！</div>'}
          </div>
        `}
      `;

      dock.querySelector('#live-tab-custom').onclick = () => { dockTab = 'custom'; renderDock(); };
      dock.querySelector('#live-tab-notes').onclick = () => { dockTab = 'notes'; renderDock(); };
      dock.querySelector('#live-btn-reset').onclick = () => executeCmd('恢复默认');
      dock.querySelector('#live-btn-ai').onclick = () => executeCmd('__export_prompt__');
      dock.querySelector('#live-btn-fold').onclick = () => { expanded = !expanded; renderDock(); };

      if (dockTab === 'custom') {
        const inp = dock.querySelector('#live-cmd-in');
        const go = () => { const v = inp.value; inp.value = ''; executeCmd(v); };
        dock.querySelector('#live-cmd-go').onclick = go;
        inp.onkeydown = (e) => { if (e.key === 'Enter') go(); };
        dock.querySelectorAll('[data-chip]').forEach((b) => {
          b.onclick = () => executeCmd(cfg.quickChips[Number(b.dataset.chip)].cmd);
        });
      } else {
        dock.querySelector('#dock-pick-3d').onclick = () => { if (window.GeoLabUser) window.GeoLabUser.togglePickMode(); };
        dock.querySelector('#dock-add-note').onclick = () => {
          if (!window.GeoLabUser) return;
          const snap = state.activeStageController && state.activeStageController.getSnapshot ? state.activeStageController.getSnapshot() : {};
          window.GeoLabUser.openNoteEditorModal({ moduleId: cfg.moduleId, moduleName: cfg.moduleName, anchorType: 'general', anchorLabel: snap.summary || cfg.moduleName, camPos: snap.camPos, camTarget: snap.camTarget, latLon: snap.latLon });
        };
        dock.querySelectorAll('[data-focus-note]').forEach((card) => {
          card.onclick = (e) => {
            if (e.target.closest('button')) return;
            const n = myNotes.find((x) => x.id === card.dataset.focusNote);
            if (n && state.activeStageController && state.activeStageController.focusAnchor) {
              state.activeStageController.focusAnchor(n);
              toast(`🎯 已定位到笔记：「${n.title}」`);
            }
          };
        });
        dock.querySelectorAll('[data-edit-note]').forEach((b) => {
          b.onclick = (e) => {
            e.stopPropagation();
            const n = myNotes.find((x) => x.id === b.dataset.editNote);
            if (n && window.GeoLabUser) window.GeoLabUser.openNoteEditorModal(n);
          };
        });
        dock.querySelectorAll('[data-del-unote]').forEach((b) => {
          b.onclick = (e) => {
            e.stopPropagation();
            if (window.GeoLabUser) window.GeoLabUser.deleteNote(b.dataset.delUnote);
          };
        });
      }
    }

    if (state.liveDockUnsub) { try { state.liveDockUnsub(); } catch {} }
    if (window.GeoLabUser) {
      state.liveDockUnsub = window.GeoLabUser.onChange(() => { if (state.activeId === cfg.moduleId) renderDock(); });
    }

    renderStageNotes(cfg.moduleId);
    renderDock();
  }

  /** Shared GIS User Point-Notes Binder (China GIS & World GIS!) */
  function bindGisPointNotes(map, moduleId, moduleName) {
    const layer = L.layerGroup().addTo(map);
    function rebuild() {
      layer.clearLayers();
      if (!window.GeoLabUser) return;
      const notes = window.GeoLabUser.getModuleNotes(moduleId).filter((n) => n.anchorType === 'gis' && Array.isArray(n.latLon));
      notes.forEach((n) => {
        L.circleMarker(n.latLon, {
          radius: 7, color: n.tag === '易错陷阱' ? '#e11d48' : '#d97706', fillColor: '#fef08a', fillOpacity: 0.96, weight: 2.4,
        }).bindPopup(`<div style="min-width:200px;font-size:12px;line-height:1.5"><div style="font-weight:700;color:#b45309">📝 [${n.tag}] ${n.title}</div><div style="margin-top:4px">${n.body || ''}</div></div>`).addTo(layer);
        L.marker([n.latLon[0] + 0.35, n.latLon[1]], {
          interactive: false,
          icon: L.divIcon({ className: '', html: `<span class="map-feature-label" style="background:#fefce8;color:#92400e;border-color:#f59e0b">📝 ${n.title.slice(0, 12)}</span>` }),
        }).addTo(layer);
      });
    }
    const onMapClick = (e) => {
      if (!window.GeoLabUser || !window.GeoLabUser.isPickMode()) return;
      const lat = e.latlng.lat, lon = e.latlng.lng;
      window.GeoLabUser.setPickMode(false);
      window.GeoLabUser.openNoteEditorModal({
        moduleId,
        moduleName,
        anchorType: 'gis',
        anchorLabel: `${Math.abs(lon).toFixed(2)}°${lon >= 0 ? 'E' : 'W'}, ${Math.abs(lat).toFixed(2)}°${lat >= 0 ? 'N' : 'S'}`,
        latLon: [lat, lon],
      });
    };
    map.on('click', onMapClick);
    const unsub = window.GeoLabUser ? window.GeoLabUser.onChange(rebuild) : () => {};
    rebuild();

    state.activeStageController = {
      type: 'gis',
      getSnapshot: () => {
        const c = map.getCenter();
        return { latLon: [c.lat, c.lng], summary: `地图中心 ${c.lng.toFixed(1)}°E, ${c.lat.toFixed(1)}°N (Z${map.getZoom()})` };
      },
      focusAnchor: (item) => {
        if (item && Array.isArray(item.latLon)) {
          map.flyTo(item.latLon, Math.max(map.getZoom(), 6), { duration: 0.65 });
          L.popup().setLatLng(item.latLon).setContent(`<b>📝 ${item.title}</b><br/>${item.body || item.summary || ''}`).openOn(map);
        }
      },
    };
    return () => { map.off('click', onMapClick); unsub(); if (state.activeStageController && state.activeStageController.type === 'gis') state.activeStageController = null; };
  }

  /** Jump from Personal Workspace / Mind Map to ANY module & restore exact 3D camera or GIS coordinates! */
  function jumpToAnchor(item) {
    if (!item || !item.moduleId) return;
    if (state.activeId !== item.moduleId) activateModule(item.moduleId);
    setTimeout(() => {
      if (state.activeStageController && state.activeStageController.focusAnchor) {
        state.activeStageController.focusAnchor(item);
      }
      toast(`🚀 已直达：${item.title || item.moduleName}`);
    }, 180);
  }

  function applyTheme(t) {
    state.theme = t;
    document.documentElement.setAttribute('data-theme', t);
    localStorage.setItem('geolab_theme', t);
    const btn = document.getElementById('btn-theme');
    if (btn) btn.textContent = t === 'dark' ? '☀️ 浅色台' : '🌙 暗夜台';
  }

  function initShell() {
    applyTheme(state.theme);

    const themeBtn = document.getElementById('btn-theme');
    if (themeBtn) themeBtn.onclick = () => applyTheme(state.theme === 'dark' ? 'light' : 'dark');

    const toggleInspectorBtn = document.getElementById('btn-inspector');
    if (toggleInspectorBtn) {
      toggleInspectorBtn.onclick = () => {
        const shell = document.getElementById('app-shell');
        shell.classList.toggle('inspector-collapsed');
        const collapsed = shell.classList.contains('inspector-collapsed');
        toggleInspectorBtn.textContent = collapsed ? '🎛️ 展开控制台' : '🎛️ 隐藏控制台';
      };
    }

    const ctaBtn = document.getElementById('nav-open-studio');
    if (ctaBtn) ctaBtn.onclick = () => activateModule('knowledge-studio');

    // Wire Topbar Personal Account, Point-Note Mode & Bookmark Snapshot Buttons
    const acctBtn = document.getElementById('btn-account-pill');
    if (acctBtn && window.GeoLabUser) acctBtn.onclick = () => window.GeoLabUser.openAccountModal();

    const pickBtn = document.getElementById('btn-pin-note-mode');
    if (pickBtn && window.GeoLabUser) {
      pickBtn.onclick = () => {
        if (state.activeStageController && (state.activeStageController.type === '3d' || state.activeStageController.type === 'gis')) {
          window.GeoLabUser.togglePickMode();
        } else {
          const mod = state.modules.find((m) => m.id === state.activeId);
          window.GeoLabUser.openNoteEditorModal({ moduleId: state.activeId, moduleName: (mod && (mod.shortTitle || mod.title)) || '当前模块', anchorType: 'general' });
        }
      };
    }

    const share3dBtn = document.getElementById('btn-share-3d');
    if (share3dBtn) {
      share3dBtn.onclick = () => {
        const mod = state.modules.find((m) => m.id === state.activeId);
        const modName = (mod && (mod.shortTitle || mod.title)) || '当前 3D 模型';
        let modal = document.getElementById('geolab-share3d-modal');
        if (modal) modal.remove();
        modal = document.createElement('div');
        modal.id = 'geolab-share3d-modal';
        modal.className = 'geolab-modal-backdrop';
        modal.innerHTML = `
          <div class="geolab-modal-card" style="max-width:480px;">
            <div class="geolab-modal-head">
              <strong>📤 一键导出离线单文件 3D（免外网 · 双击即看）</strong>
              <button class="btn btn-sm" id="s3d-close">✕</button>
            </div>
            <div style="font-size:12px;color:var(--text-secondary);line-height:1.6;margin-bottom:12px;">
              导出的 <code>.html</code> 文件已内嵌全部 3D 引擎与数据（仅约 0.7–1.1 MB），直接发微信 / QQ / 拷进 U 盘，<strong>对方无需外网、无需安装任何软件，在普通浏览器（Edge / Chrome / Safari）里双击就能 360° 拖拽互动！</strong>
            </div>
            <div style="display:flex;flex-direction:column;gap:8px;margin-bottom:12px;">
              <a class="btn btn-primary" href="/api/export-3d-share?id=${encodeURIComponent(state.activeId)}" download style="text-decoration:none;justify-content:center;padding:10px 14px;font-size:13px">
                🎯 单独导出「${modName}」离线分享文件 (.html)
              </a>
              <a class="btn" href="/api/export-3d-share?id=all" download style="text-decoration:none;justify-content:center;padding:9px 14px;font-size:12.5px">
                📦 打包导出「全部 9 套 3D 实验室」单文件离线全集 (.html)
              </a>
            </div>
            <div style="padding:8px 10px;border-radius:8px;background:var(--bg-subtle);font-size:11px;color:var(--text-muted);line-height:1.5">
              💡 <strong>本地随时取用：</strong>全套现成的离线单文件包也已同步保存在 <code>outputs/GeoLab_3D离线单文件分享包/</code> 文件夹，直接打开文件夹即可批量发送给老师和同学！
            </div>
          </div>`;
        document.body.appendChild(modal);
        modal.querySelector('#s3d-close').onclick = () => modal.remove();
        modal.onclick = (e) => { if (e.target === modal) modal.remove(); };
      };
    }

    const favBtn = document.getElementById('btn-fav-now');
    if (favBtn && window.GeoLabUser) {
      favBtn.onclick = () => {
        const mod = state.modules.find((m) => m.id === state.activeId);
        const modName = (mod && (mod.shortTitle || mod.title)) || '地理模块';
        const snap = state.activeStageController && state.activeStageController.getSnapshot ? state.activeStageController.getSnapshot() : {};
        window.GeoLabUser.addFavorite({
          moduleId: state.activeId,
          moduleName: modName,
          title: `${modName} · ${snap.summary || '精讲收藏快照'}`,
          summary: `保存于 ${new Date().toLocaleTimeString('zh-CN')} · 点击即可一键跳回本模块并还原视角`,
          tag: state.activeStageController && state.activeStageController.type === '3d' ? '3D视角收藏' : '模块收藏',
          camPos: snap.camPos,
          camTarget: snap.camTarget,
          latLon: snap.latLon,
        });
        toast(`⭐ 已收藏至「${window.GeoLabUser.getProfile().name}」的个人收藏夹！`);
      };
    }

    if (window.GeoLabUser) window.GeoLabUser.renderAccountWidgets();

    if (window.GeoLab.registerDynamicSpec) {
      getCustomModuleSpecs().forEach((spec) => window.GeoLab.registerDynamicSpec(spec));
    }
    const defaultStart = state.modules.find((m) => m.id === 'gis-overlay') || state.modules[0];
    if (defaultStart) activateModule(defaultStart.id);
  }

  /**
   * Reusable Museum-Grade Scientific 3D + Linked 2D Split-Stage Shell
   * Matches the flagship 「一座山，多种自然带」 reference aesthetic across all 3D modules!
   */
  function createScientific3DLayout(stageEl, opts = {}) {
    const uid = 'sci_' + Math.random().toString(36).slice(2, 7);
    const tabs = opts.tabs || [
      { id: 't1', label: '图谱剖面' },
      { id: 't2', label: '物理曲线' },
      { id: 't3', label: '对比判读' },
    ];
    const camButtons = opts.cameras || [
      { id: 'iso', label: '斜视' },
      { id: 'front', label: '正视' },
      { id: 'top', label: '俯视' },
    ];
    const toggles = opts.toggles || [];
    const bgColor = opts.stageBg || '#edf3ee';

    stageEl.innerHTML = `
      <div id="${uid}-shell" style="width:100%;height:100%;display:flex;flex-direction:column;background:${bgColor};overflow:hidden;position:relative;">
        <div id="${uid}-3d-wrap" style="flex:1 1 65%;min-height:230px;position:relative;overflow:hidden;">
          <div id="${uid}-host" style="width:100%;height:100%;position:relative;"></div>

          <div style="position:absolute;top:10px;left:10px;right:10px;z-index:20;display:flex;justify-content:space-between;align-items:flex-start;gap:8px;pointer-events:none;flex-wrap:wrap;">
            <div style="pointer-events:auto;background:rgba(255,255,255,0.93);backdrop-filter:blur(6px);border:1px solid #cddbd1;border-radius:10px;padding:5px 10px;box-shadow:0 3px 10px rgba(15,23,42,0.09);max-width:56%;">
              <div id="${uid}-heading" style="font-size:13px;font-weight:800;color:#173d28;line-height:1.25">${opts.heading || 'GeoLab 3D 地理实验'}</div>
              <div id="${uid}-sub" style="font-size:10.5px;color:#526b5c;margin-top:1px">${opts.subtitle || '拖动旋转 · 滚轮缩放 · 拖动下方滑块实时联动'}</div>
            </div>
            <div id="${uid}-top-ctrl" style="pointer-events:auto;display:flex;gap:4px;flex-wrap:wrap;background:rgba(255,255,255,0.93);backdrop-filter:blur(6px);border:1px solid #cddbd1;border-radius:10px;padding:4px 6px;box-shadow:0 3px 10px rgba(15,23,42,0.09);">
              ${camButtons.map((c, i) => `<button class="btn-chip ${i === 0 ? 'active' : ''}" data-scicam="${c.id}" style="font-size:11px;padding:3px 8px">${c.label}</button>`).join('')}
              ${toggles.length ? '<span style="width:1px;background:#cbd5e1;margin:2px 2px"></span>' : ''}
              ${toggles.map((tg) => `<button class="btn-chip ${tg.active ? 'active' : ''}" data-scitog="${tg.id}" style="font-size:11px;padding:3px 8px">${tg.label}</button>`).join('')}
            </div>
          </div>

          <div id="${uid}-probe" style="position:absolute;left:10px;bottom:10px;z-index:20;background:rgba(255,255,255,0.95);backdrop-filter:blur(6px);border:1px solid #c5d7ca;border-radius:11px;padding:8px 11px;max-width:278px;box-shadow:0 6px 18px rgba(15,23,42,0.14);color:#1e293b;"></div>

          <div id="${uid}-compass" style="position:absolute;right:10px;bottom:10px;z-index:20;background:rgba(255,255,255,0.92);border:1px solid #cddbd1;border-radius:999px;padding:4px 9px;font-size:11px;font-weight:800;color:#1f5e3b;box-shadow:0 2px 8px rgba(15,23,42,0.09);">${opts.compass || '🧭 360° 自由旋转'}</div>
        </div>

        <div id="${uid}-legend" style="flex:0 0 auto;display:flex;align-items:center;justify-content:center;gap:10px;flex-wrap:wrap;padding:5px 10px;background:#f4f8f5;border-top:1px solid #d5e2d8;font-size:11px;color:#334155;"></div>

        <div id="${uid}-panel" style="flex:0 0 auto;background:#ffffff;border-top:1px solid #cbd8ce;padding:7px 12px 8px;display:flex;flex-direction:column;gap:5px;">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
            <div style="display:flex;align-items:center;gap:6px;min-width:0;">
              <span id="${uid}-ptitle" style="font-size:12px;font-weight:800;color:#173d28;white-space:nowrap">${opts.profileTitle || '📊 3D 与 2D 图谱联动'}</span>
              <span id="${uid}-pmeta" style="font-size:11px;color:#64748b;overflow:hidden;text-overflow:ellipsis;white-space:nowrap"></span>
            </div>
            <div style="display:flex;gap:4px;flex-shrink:0;" id="${uid}-ptabs">
              ${tabs.map((tb, i) => `<button class="btn-chip ${i === 0 ? 'active' : ''}" data-scitab="${tb.id}" style="font-size:11px;padding:2px 8px">${tb.label}</button>`).join('')}
              <button class="btn-chip" id="${uid}-ptoggle" style="font-size:11px;padding:2px 8px">收起</button>
            </div>
          </div>
          <div id="${uid}-pbody" style="width:100%;height:118px;position:relative;"></div>
          <div id="${uid}-scrub-bar" style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <button class="btn btn-sm" id="${uid}-play" style="background:#1f5e3b;color:#fff;border-color:#1f5e3b;font-weight:700;padding:3px 10px;font-size:11.5px">${opts.playLabel || '▶ 演进'}</button>
            <span id="${uid}-slabel" style="font-size:11.5px;font-weight:700;color:#334155;white-space:nowrap">${opts.scrubLabel || '演化进程'}</span>
            <input type="range" id="${uid}-slider" min="${opts.min ?? 0}" max="${opts.max ?? 100}" step="${opts.step ?? 1}" value="${opts.value ?? 50}" style="flex:1;min-width:120px;accent-color:#1f5e3b" />
            <span id="${uid}-sval" style="font-size:12px;font-weight:800;color:#1f5e3b;min-width:54px;text-align:right">${opts.valText || '50%'}</span>
            <button class="btn btn-sm" id="${uid}-extra" style="display:${opts.extraText ? 'inline-flex' : 'none'};font-size:11px;padding:3px 8px;border-color:#1f5e3b;color:#1f5e3b;font-weight:700">${opts.extraText || ''}</button>
          </div>
        </div>
      </div>
    `;

    const hostEl = stageEl.querySelector(`#${uid}-host`);
    const headingEl = stageEl.querySelector(`#${uid}-heading`);
    const subEl = stageEl.querySelector(`#${uid}-sub`);
    const probeEl = stageEl.querySelector(`#${uid}-probe`);
    const compassEl = stageEl.querySelector(`#${uid}-compass`);
    const legendEl = stageEl.querySelector(`#${uid}-legend`);
    const pTitleEl = stageEl.querySelector(`#${uid}-ptitle`);
    const pMetaEl = stageEl.querySelector(`#${uid}-pmeta`);
    const pBodyEl = stageEl.querySelector(`#${uid}-pbody`);
    const pToggleBtn = stageEl.querySelector(`#${uid}-ptoggle`);
    const playBtn = stageEl.querySelector(`#${uid}-play`);
    const sLabelEl = stageEl.querySelector(`#${uid}-slabel`);
    const sliderEl = stageEl.querySelector(`#${uid}-slider`);
    const sValEl = stageEl.querySelector(`#${uid}-sval`);
    const extraBtn = stageEl.querySelector(`#${uid}-extra`);

    let activeTab = tabs[0] ? tabs[0].id : 't1';
    let collapsed = window.innerWidth <= 900;
    function syncCollapse() {
      pBodyEl.style.display = collapsed ? 'none' : 'block';
      pToggleBtn.textContent = collapsed ? '展开剖面' : '收起';
    }
    syncCollapse();

    pToggleBtn.onclick = () => {
      collapsed = !collapsed;
      syncCollapse();
      if (!collapsed && opts.onTabChange) opts.onTabChange(activeTab);
      setTimeout(() => window.dispatchEvent(new Event('resize')), 60);
    };

    stageEl.querySelectorAll(`#${uid}-ptabs [data-scitab]`).forEach((b) => {
      b.onclick = () => {
        activeTab = b.dataset.scitab;
        collapsed = false;
        syncCollapse();
        stageEl.querySelectorAll(`#${uid}-ptabs [data-scitab]`).forEach((x) => x.classList.toggle('active', x === b));
        if (opts.onTabChange) opts.onTabChange(activeTab);
      };
    });

    stageEl.querySelectorAll(`#${uid}-top-ctrl [data-scicam]`).forEach((b) => {
      b.onclick = () => {
        stageEl.querySelectorAll(`#${uid}-top-ctrl [data-scicam]`).forEach((x) => x.classList.toggle('active', x === b));
        if (opts.onCamera) opts.onCamera(b.dataset.scicam);
      };
    });

    stageEl.querySelectorAll(`#${uid}-top-ctrl [data-scitog]`).forEach((b) => {
      b.onclick = () => {
        const next = !b.classList.contains('active');
        b.classList.toggle('active', next);
        if (opts.onToggle) opts.onToggle(b.dataset.scitog, next, b);
      };
    });

    sliderEl.oninput = (e) => {
      if (opts.onScrub) opts.onScrub(Number(e.target.value));
    };
    playBtn.onclick = () => {
      if (opts.onPlayToggle) opts.onPlayToggle(playBtn);
    };
    extraBtn.onclick = () => {
      if (opts.onExtraClick) opts.onExtraClick(extraBtn);
    };

    const api = {
      hostEl,
      sliderEl,
      playBtn,
      extraBtn,
      pBodyEl,
      setHeading(h, s) {
        if (h !== undefined) headingEl.textContent = h;
        if (s !== undefined) subEl.textContent = s;
      },
      setCompass(t) { compassEl.textContent = t; },
      setProbeHTML(html) {
        probeEl.style.display = html ? 'block' : 'none';
        probeEl.innerHTML = html || '';
      },
      setLegend(items) {
        if (!items || !items.length) { legendEl.style.display = 'none'; return; }
        legendEl.style.display = 'flex';
        legendEl.innerHTML = items.map((it) => `
          <span style="display:inline-flex;align-items:center;gap:4px;white-space:nowrap;font-weight:600">
            <span style="width:9px;height:9px;border-radius:50%;background:${it.dot};border:1px solid rgba(15,23,42,0.22);display:inline-block"></span>
            ${it.label}
          </span>`).join('');
      },
      setProfileTitle(t) { pTitleEl.textContent = t; },
      setProfileMeta(t) { pMetaEl.textContent = t || ''; },
      setProfileHTML(html) { if (!collapsed) pBodyEl.innerHTML = html; },
      setTabs(newTabs) {
        const box = stageEl.querySelector(`#${uid}-ptabs`);
        if (!box) return;
        const btns = newTabs.map((tb, i) => `<button class="btn-chip ${tb.id === activeTab || (i === 0 && !newTabs.some((x) => x.id === activeTab)) ? 'active' : ''}" data-scitab="${tb.id}" style="font-size:11px;padding:2px 8px">${tb.label}</button>`).join('');
        if (!newTabs.some((x) => x.id === activeTab) && newTabs[0]) activeTab = newTabs[0].id;
        box.innerHTML = btns + `<button class="btn-chip" id="${uid}-ptoggle" style="font-size:11px;padding:2px 8px">${collapsed ? '展开剖面' : '收起'}</button>`;
        box.querySelector(`#${uid}-ptoggle`).onclick = () => {
          collapsed = !collapsed;
          syncCollapse();
          if (!collapsed && opts.onTabChange) opts.onTabChange(activeTab);
        };
        box.querySelectorAll('[data-scitab]').forEach((b) => {
          b.onclick = () => {
            activeTab = b.dataset.scitab;
            collapsed = false;
            syncCollapse();
            box.querySelectorAll('[data-scitab]').forEach((x) => x.classList.toggle('active', x === b));
            if (opts.onTabChange) opts.onTabChange(activeTab);
          };
        });
      },
      setScrubber(cfg = {}) {
        if (cfg.min !== undefined) sliderEl.min = String(cfg.min);
        if (cfg.max !== undefined) sliderEl.max = String(cfg.max);
        if (cfg.step !== undefined) sliderEl.step = String(cfg.step);
        if (cfg.value !== undefined) sliderEl.value = String(cfg.value);
        if (cfg.label !== undefined) sLabelEl.textContent = cfg.label;
        if (cfg.valText !== undefined) sValEl.textContent = cfg.valText;
        if (cfg.playText !== undefined) playBtn.textContent = cfg.playText;
        if (cfg.extraText !== undefined) {
          extraBtn.style.display = cfg.extraText ? 'inline-flex' : 'none';
          extraBtn.textContent = cfg.extraText;
        }
      },
      setToggleState(id, active) {
        const b = stageEl.querySelector(`#${uid}-top-ctrl [data-scitog="${id}"]`);
        if (b) b.classList.toggle('active', !!active);
      },
      setActiveCam(id) {
        stageEl.querySelectorAll(`#${uid}-top-ctrl [data-scicam]`).forEach((x) => x.classList.toggle('active', x.dataset.scicam === id));
      },
      getActiveTab: () => activeTab,
      isCollapsed: () => collapsed,
    };
    if (opts.legend) api.setLegend(opts.legend);
    return api;
  }

  window.GeoLab = {
    registerModule,
    activateModule,
    createThreeStage,
    createScientific3DLayout,
    make3DLabel,
    makeCallout3D,
    tex,
    toast,
    copyText,
    getCustomModuleSpecs,
    saveCustomModuleSpec,
    deleteCustomModuleSpec,
    getCustomGisLayers,
    saveCustomGisLayers,
    bindLiveCustomizer,
    bindGisPointNotes,
    jumpToAnchor,
    getActiveId: () => state.activeId,
    initShell,
    getModules: () => state.modules,
  };
})();
