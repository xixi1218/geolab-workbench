/* Flagship Module: Unseen Exam Question -> Instant 3D Dynamic Explanation & Time-Evolution Simulator Studio */
(function () {
  const LOCAL_SIMS_KEY = 'geolab_saved_exam_sims_v1';

  function loadLocalSims() {
    try { return JSON.parse(localStorage.getItem(LOCAL_SIMS_KEY) || '[]'); } catch { return []; }
  }
  function saveLocalSims(arr) {
    try { localStorage.setItem(LOCAL_SIMS_KEY, JSON.stringify(arr)); } catch {}
  }

  window.GeoLab.registerModule({
    id: 'exam-sim-studio',
    title: '陌生真题动态演武场 · 丢入任意新题/新概念 → 3D 机理动态演示与精讲',
    shortTitle: '陌生真题动态演武',
    subtitle: '粘贴陌生真题/上传原题图 · 6大参数化3D物理引擎 + 通用GeoSimDSL · 4阶段逐帧精讲',
    category: 'personal',
    icon: '⚡',
    badge: '新题',
    badgeClass: 'custom',
    pill: '陌生真题拆解 × 3D 动态推演 × 沉淀动画库',
    mount({ stageEl, hudEl, inspectorEl }) {
      const E = window.GeoLabExamSimEngine;
      let savedSims = loadLocalSims();

      // Fetch disk-persisted custom exam sims from geolab_server.py
      fetch('/api/exam-sims').then((r) => r.json()).then((d) => {
        if (d && d.ok && Array.isArray(d.sims) && d.sims.length) {
          const map = new Map();
          d.sims.forEach((s) => map.set(s.id, s));
          savedSims.forEach((s) => { if (!map.has(s.id)) map.set(s.id, s); });
          savedSims = Array.from(map.values());
          saveLocalSims(savedSims);
          renderInspector();
        }
      }).catch(() => {});

      const state = {
        activeCase: JSON.parse(JSON.stringify(E.BUILTIN_CASES[1])), // Default showcase: Pearl River Estuary Saltwater Intrusion (Guangdong Gaokao favorite!)
        params: {},
        playing: true,
        progress: 0.25, // 0..1 across 4 stages
        inputText: '',
        refImgDataUrl: '',
        showRefImg: true,
      };

      function initCaseParams(simCase) {
        state.params = {};
        (simCase.controls || []).forEach((c) => { state.params[c.key] = c.default; });
      }
      initCaseParams(state.activeCase);

      stageEl.innerHTML = `
        <div id="exsim-canvas-host" style="width:100%;height:100%;position:relative;"></div>
        <div id="exsim-ref-box" style="display:none;position:absolute;top:12px;right:12px;z-index:25;max-width:240px;background:rgba(15,23,42,0.92);border:1px solid rgba(56,189,248,0.5);border-radius:10px;padding:6px;box-shadow:0 8px 24px rgba(0,0,0,0.4);">
          <div style="display:flex;justify-content:space-between;align-items:center;font-size:10.5px;color:#e2e8f0;margin-bottom:4px">
            <span>🖼️ 原题附图对照</span>
            <button id="exsim-ref-close" style="background:none;border:none;color:#94a3b8;cursor:pointer">✕</button>
          </div>
          <img id="exsim-ref-img" style="width:100%;border-radius:6px;display:block;max-height:175px;object-fit:contain;background:#fff" />
        </div>
      `;

      const host = stageEl.querySelector('#exsim-canvas-host');
      const stage = window.GeoLab.createThreeStage(host, {
        bgHex: 0x0b1222,
        cameraPos: [0, 4.6, 11.2],
        target: [0, 0.2, 0],
        exposure: 1.12,
      });

      let activeRunner = null;

      function rebuildSimulation() {
        if (activeRunner) { activeRunner.dispose(); activeRunner = null; }
        activeRunner = E.mountSimulation3D(stage, state.activeCase, state.params, () => state.progress);
        updateHud();
      }

      function currentStageIdx() {
        const len = (state.activeCase.stages || []).length || 1;
        return Math.min(len - 1, Math.floor(state.progress * len));
      }

      function updateHud() {
        const stages = state.activeCase.stages || [];
        const sIdx = currentStageIdx();
        const curS = stages[sIdx] || { title: '动态演进中', caption: '' };
        hudEl.innerHTML = `
          <div class="hud-card" style="min-width:340px;max-width:660px;width:calc(100% - 28px);padding:10px 14px;">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;flex-wrap:wrap">
              <div style="display:flex;align-items:center;gap:6px;">
                <button class="btn btn-primary btn-sm" id="exsim-play" style="padding:3px 9px">${state.playing ? '⏸ 暂停' : '▶ 播放'}</button>
                <span style="font-size:12px;font-weight:800;color:#38bdf8">${curS.title}</span>
              </div>
              <div style="display:flex;gap:4px;" id="exsim-stage-pills">
                ${stages.map((_, i) => `<button class="btn btn-sm ${i === sIdx ? 'btn-primary' : ''}" data-st="${i}" style="padding:1px 7px;font-size:10.5px">阶段${i + 1}</button>`).join('')}
              </div>
            </div>
            <input type="range" id="exsim-scrub" min="0" max="100" value="${Math.round(state.progress * 100)}" style="width:100%;margin-bottom:5px"/>
            <div style="font-size:11.8px;color:#e2e8f0;line-height:1.45">${curS.caption}</div>
          </div>`;

        hudEl.querySelector('#exsim-play').onclick = () => { state.playing = !state.playing; updateHud(); };
        hudEl.querySelector('#exsim-scrub').oninput = (e) => {
          state.playing = false;
          state.progress = Number(e.target.value) / 100;
          updateHud();
        };
        hudEl.querySelectorAll('#exsim-stage-pills [data-st]').forEach((b) => {
          b.onclick = () => {
            const idx = Number(b.dataset.st);
            state.playing = false;
            state.progress = (idx + 0.15) / Math.max(1, stages.length);
            updateHud();
          };
        });
      }

      let lastStageSeen = -1;
      stage.setTick((dt) => {
        if (state.playing) {
          state.progress = (state.progress + dt * 0.055) % 1;
          const sc = hudEl.querySelector('#exsim-scrub');
          if (sc) sc.value = Math.round(state.progress * 100);
          const sIdx = currentStageIdx();
          if (sIdx !== lastStageSeen) { lastStageSeen = sIdx; updateHud(); }
        }
        if (activeRunner) activeRunner.tick(dt);
      });

      function loadCase(simCase) {
        state.activeCase = JSON.parse(JSON.stringify(simCase));
        initCaseParams(state.activeCase);
        state.progress = 0.05;
        state.playing = true;
        lastStageSeen = -1;
        rebuildSimulation();
        renderInspector();
      }

      function buildDslAiPrompt(qText) {
        return `【GeoLab 陌生地理真题 → 3D 动态演示剧本生成指令】\n请将下面这道我没见过的地理真题/新概念，拆解为一段可直接粘贴进 GeoLab「⚡ 陌生真题动态演武场」运行的 GeoSimDSL JSON（仅输出纯 JSON 代码块）：\n\n题目内容：\n${qText || state.activeCase.examPrompt}\n\nJSON 格式要求：\n{\n  "title": "真题简短标题",\n  "tag": "所属地理机理分类",\n  "engine": "orographic_foehn | estuary_saltwedge | aeolian_dune | fluvial_evolution | cryosphere_permafrost | karst_coastal | universal_dsl",\n  "decode": "把陌生概念翻译为课本底层水/热/风/土/地形原理的一句话破译",\n  "stages": [\n    {"title":"① 阶段标题","caption":"逐帧讲解1"},\n    {"title":"② 阶段标题","caption":"逐帧讲解2"},\n    {"title":"③ 阶段标题","caption":"逐帧讲解3"},\n    {"title":"④ 阶段标题","caption":"逐帧讲解4"}\n  ],\n  "chain": {"el":"主导要素","pr":"时空演化过程","rs":"空间结果","hm":"人地协调对策"},\n  "trap": "高考常见失分陷阱",\n  "dsl": {"terrainColor":"#334155","flowColor":"#38bdf8","accentColor":"#facc15","nodeLabels":["输入源","转换界面","空间结果"]}\n}`;
      }

      async function saveActiveSimToLibrary() {
        const item = JSON.parse(JSON.stringify(state.activeCase));
        if (!item.id || item.id.startsWith('sim_')) item.id = 'saved_' + Date.now();
        item.savedAt = new Date().toLocaleString('zh-CN');
        savedSims = [item, ...savedSims.filter((x) => x.id !== item.id)];
        saveLocalSims(savedSims);
        try {
          const resp = await fetch('/api/exam-sims', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ sim: item }),
          });
          const j = await resp.json();
          if (j && j.ok) {
            renderInspector();
            window.GeoLab.toast(`💾 已将本题 3D 动态演武永久落盘至 data/exam_sims.json（现累计 ${j.count} 道自建真题动画）！`, 3400);
            return;
          }
        } catch {}
        renderInspector();
        window.GeoLab.toast(`💾 已保存至本地真题动画库（共 ${savedSims.length} 道）`);
      }

      stageEl.querySelector('#exsim-ref-close').onclick = () => {
        state.showRefImg = false;
        stageEl.querySelector('#exsim-ref-box').style.display = 'none';
      };

      function renderInspector() {
        const c = state.activeCase;
        const sIdx = currentStageIdx();
        inspectorEl.innerHTML = `
          <div class="panel-card" style="background:linear-gradient(135deg,rgba(14,165,233,0.08),rgba(245,158,11,0.08));">
            <div class="panel-title"><span>⚡ 丢入任意陌生真题 → 启动 3D 动态精讲</span></div>
            <textarea id="exsim-q-in" class="studio-input" rows="3" style="resize:vertical;font-family:inherit;margin-bottom:6px" placeholder="直接粘贴一道没见过的地理真题文字（或粘贴 AI 生成的 GeoSimDSL JSON 剧本），例如：光伏板下养羊如何改变沙漠微气候 / 青藏铁路热棒 / 珠江口咸潮...">${state.inputText}</textarea>
            <div style="display:flex;gap:5px;margin-bottom:6px;">
              <button class="btn btn-primary btn-sm" id="exsim-analyze" style="flex:1">⚡ 拆解考点 + 动态 3D 演示</button>
              <button class="btn btn-sm" id="exsim-save-sim" title="永久保存到本地真题动画库">💾 沉淀入库</button>
            </div>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;font-size:11px;color:var(--text-muted)">
              <label style="cursor:pointer;color:var(--accent);font-weight:600">
                🖼️ 附原题截图对照 <input type="file" id="exsim-img-up" accept="image/*" style="display:none"/>
              </label>
              <button class="btn btn-sm" id="exsim-copy-dsl" style="padding:2px 7px;font-size:10.5px">🤖 复制本题 AI 3D剧本提示词</button>
            </div>
          </div>

          <div class="panel-card">
            <div class="panel-title"><span>🔥 6 大高频陌生真题动态演武 + 已沉淀库(${savedSims.length})</span></div>
            <div class="chip-grid" id="exsim-builtins">
              ${E.BUILTIN_CASES.map((b) => `<button class="btn-chip ${c.engine === b.engine && c.id === b.id ? 'active' : ''}" data-bid="${b.id}" style="font-size:10.8px">${b.icon} ${b.title.split('（')[0].slice(0, 11)}</button>`).join('')}
            </div>
            ${savedSims.length ? `
              <div style="margin-top:8px;padding-top:7px;border-top:1px dashed var(--border)">
                <div style="font-size:10.5px;font-weight:700;color:var(--accent);margin-bottom:4px">⭐ 我沉淀的新题 3D 动画库（点击秒重演）：</div>
                <div class="chip-grid" id="exsim-saved">
                  ${savedSims.slice(0, 8).map((s) => `<button class="btn-chip ${c.id === s.id ? 'active' : ''}" data-sid="${s.id}" style="font-size:10.5px">${s.icon || '🧪'} ${s.title.slice(0, 14)}</button>`).join('')}
                </div>
              </div>` : ''}
          </div>

          <div class="panel-card">
            <div class="panel-title">
              <span>🎛️ 实时地理实验参数（改变量看动态响应）</span>
              <button class="btn btn-sm" id="exsim-reset-cam" style="padding:2px 6px;font-size:10px">🎯 视角</button>
            </div>
            ${(c.controls || []).map((ctrl) => ctrl.type === 'toggle' ? `
              <label style="display:flex;align-items:center;gap:6px;font-size:12px;margin:7px 0;cursor:pointer;padding:6px 8px;border-radius:7px;background:var(--bg-subtle);border:1px solid var(--border);font-weight:600">
                <input type="checkbox" data-ckey="${ctrl.key}" ${state.params[ctrl.key] ? 'checked' : ''}/> ${ctrl.label}
              </label>` : `
              <div class="control-row">
                <div class="control-label"><span>${ctrl.label}</span><span class="control-val" id="val-${ctrl.key}">${state.params[ctrl.key]}${ctrl.unit || ''}</span></div>
                <input type="range" data-rkey="${ctrl.key}" min="${ctrl.min}" max="${ctrl.max}" step="${ctrl.step}" value="${state.params[ctrl.key]}"/>
              </div>`).join('')}
          </div>

          <div class="panel-card">
            <div class="panel-title">
              <span>🧠 陌生概念破译 × 高考四步采分精讲</span>
              <button class="btn btn-sm" id="exsim-add-note" style="padding:2px 7px;font-size:10.5px">📝 记错题笔记</button>
            </div>
            <div style="font-size:11.8px;padding:8px 10px;border-radius:8px;background:var(--accent-light);color:var(--text-primary);line-height:1.55;margin-bottom:8px;">
              <strong>💡 本质破译：</strong>${c.decode}
            </div>
            <div class="causal-chain">
              <div class="causal-step"><span class="causal-tag tag-el">主导要素</span>${c.chain.el}</div>
              <div class="causal-step"><span class="causal-tag tag-pr">动态过程</span>${c.chain.pr}</div>
              <div class="causal-step"><span class="causal-tag tag-rs">空间结果</span>${c.chain.rs}</div>
              <div class="causal-step"><span class="causal-tag tag-hm">人地对策</span>${c.chain.hm}</div>
            </div>
            <div class="trap-box" style="margin-top:8px">${c.trap}</div>
          </div>`;

        const qIn = inspectorEl.querySelector('#exsim-q-in');
        inspectorEl.querySelector('#exsim-analyze').onclick = () => {
          state.inputText = qIn.value;
          const res = E.analyzeExamQuestion(qIn.value);
          loadCase(res);
          window.GeoLab.toast(`⚡ 已拆解并启动 3D 动态演武：${res.title}`);
        };
        inspectorEl.querySelector('#exsim-save-sim').onclick = saveActiveSimToLibrary;
        inspectorEl.querySelector('#exsim-copy-dsl').onclick = () => {
          window.GeoLab.copyText(buildDslAiPrompt(qIn.value), '已复制本题专属 3D 动态剧本提示词！把 AI 输出的 JSON 粘回上方框点拆解即可运行！');
        };
        inspectorEl.querySelector('#exsim-img-up').onchange = (e) => {
          const f = e.target.files[0];
          if (!f) return;
          const r = new FileReader();
          r.onload = () => {
            state.refImgDataUrl = r.result;
            state.showRefImg = true;
            stageEl.querySelector('#exsim-ref-img').src = r.result;
            stageEl.querySelector('#exsim-ref-box').style.display = 'block';
            window.GeoLab.toast('🖼️ 已将原题截图挂载至 3D 舞台右上角对照！');
          };
          r.readAsDataURL(f);
        };
        inspectorEl.querySelectorAll('#exsim-builtins [data-bid]').forEach((b) => {
          b.onclick = () => {
            const target = E.BUILTIN_CASES.find((x) => x.id === b.dataset.bid);
            if (target) loadCase(target);
          };
        });
        inspectorEl.querySelectorAll('#exsim-saved [data-sid]').forEach((b) => {
          b.onclick = () => {
            const target = savedSims.find((x) => x.id === b.dataset.sid);
            if (target) loadCase(target);
          };
        });
        inspectorEl.querySelectorAll('input[data-ckey]').forEach((cb) => {
          cb.onchange = () => { state.params[cb.dataset.ckey] = cb.checked; rebuildSimulation(); };
        });
        inspectorEl.querySelectorAll('input[data-rkey]').forEach((rng) => {
          rng.oninput = () => {
            const k = rng.dataset.rkey;
            state.params[k] = Number(rng.value);
            const ctrl = (c.controls || []).find((x) => x.key === k);
            const vEl = inspectorEl.querySelector('#val-' + k);
            if (vEl) vEl.textContent = `${state.params[k]}${(ctrl && ctrl.unit) || ''}`;
            rebuildSimulation();
          };
        });
        inspectorEl.querySelector('#exsim-reset-cam').onclick = () => stage.resetCamera();
        inspectorEl.querySelector('#exsim-add-note').onclick = () => {
          if (!window.GeoLabUser) return;
          window.GeoLabUser.openNoteEditorModal({
            moduleId: 'exam-sim-studio',
            moduleName: '陌生真题动态演武',
            anchorType: 'node',
            anchorLabel: c.title,
            title: c.title,
            body: `【原理破译】${c.decode}\n【采分链】${c.chain.el} → ${c.chain.pr} → ${c.chain.rs}`,
            tag: '易错陷阱',
            favorite: true,
          });
        };
      }

      window.GeoLab.bindLiveCustomizer({
        moduleId: 'exam-sim-studio',
        moduleName: '陌生真题动态演武',
        placeholder: '直接丢陌生真题或说：演示焚风 / 珠江口咸潮 / 草方格固沙 / 牛轭湖 / 热棒 / 喀斯特',
        quickChips: [
          { label: '🌊 珠江口咸潮压咸', cmd: '珠江口枯水期咸潮上溯与调水压咸' },
          { label: '🌬️ 焚风与山谷逆温', cmd: '横断山干热河谷焚风效应' },
          { label: '🏜️ 新月沙丘+草方格', cmd: '腾格里沙漠新月形沙丘移动与草方格固沙' },
          { label: '🏞️ 裁弯取直牛轭湖', cmd: '河曲裁弯取直成牛轭湖' },
          { label: '❄️ 青藏冻土液氨热棒', cmd: '青藏铁路冻土热棒原理' },
          { label: '🕳️ 喀斯特地下暗河', cmd: '贵州喀斯特地下暗河雨多却缺水' },
        ],
        onReset: () => loadCase(E.BUILTIN_CASES[1]),
        onCommand: (text) => {
          if (/暂停|播放/.test(text)) { state.playing = /播/.test(text); updateHud(); return { handled: true, msg: state.playing ? '▶ 动态推演已播放' : '⏸ 动态推演已暂停' }; }
          if (/加标\s+(.+)/.test(text)) {
            const lb = window.GeoLab.make3DLabel('📍 ' + text.replace(/^加标\s+/, '').trim(), { border: '#fde047', color: '#fef08a', scale: 0.006 });
            lb.position.set(0, 2.5, 0.4); stage.scene.add(lb);
            return { handled: true, msg: '📍 已在真题 3D 演示模型上方挂载标注！' };
          }
          const res = E.analyzeExamQuestion(text);
          state.inputText = text;
          loadCase(res);
          return { handled: true, msg: `⚡ 已即时拆解并启动 3D 动态演示：「${res.title}」` };
        },
      });

      rebuildSimulation();
      renderInspector();
      return () => { if (activeRunner) activeRunner.dispose(); stage.dispose(); };
    },
  });
})();
