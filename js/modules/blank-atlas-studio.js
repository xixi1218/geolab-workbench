/* Module 8: Dynamic White-Map Studio — On-Demand Vector Generator + Multi-Panel Contrast Composer + Worksheet/Asset Dual Mode + Growing Library + Original 26 Atlas */
(function () {
  let manifestCache = null;
  const svgCache = {};

  async function loadManifest(forceFresh = false) {
    if (manifestCache && !forceFresh) return manifestCache;
    const res = await fetch(`./assets/blank_maps/manifest.json?t=${Date.now()}`);
    manifestCache = await res.json();
    return manifestCache;
  }

  async function loadSvg(filename) {
    if (svgCache[filename]) return svgCache[filename];
    const res = await fetch(`./assets/blank_maps/${encodeURIComponent(filename)}`);
    const txt = await res.text();
    svgCache[filename] = txt;
    return txt;
  }

  window.GeoLab.registerModule({
    id: 'blank-atlas-studio',
    title: '动态白底制图 × 自由对比排版 × 沉淀素材库工坊',
    shortTitle: '白底制图与素材库',
    subtitle: '自然语言即时截块生图 · 答题纸/纯净素材双模式 · 六大洲山脉/海峡自由拼版沉淀',
    category: 'gis',
    icon: '🖨️',
    badge: '活库',
    badgeClass: 'studio',
    pill: '即时生图 × 多图对比排版 × 资料库沉淀',
    mount({ stageEl, hudEl, inspectorEl }) {
      hudEl.innerHTML = '';
      const E = window.GeoLabBlankEngine;

      const state = {
        tab: 'composer', // 'composer' | 'builtin' | 'library'
        sheets: [],
        category: 'ALL',
        activeBuiltin: null,
        activeSpec: JSON.parse(JSON.stringify(E.THEMATIC_COMPOSITIONS[0])), // Default showcase: 6-Continent Mountains!
        library: E.loadLibrary(),
        genPrompt: '',
        mode: 'worksheet', // 'worksheet' | 'asset'
        showGrat: true,
        showRivers: true,
        showMountains: true,
        showHeader: true,
        showFooter: true,
        showAnswers: false,
        zoom: 1.0,
      };

      stageEl.innerHTML = `
        <div style="width:100%;height:100%;display:flex;flex-direction:column;background:#cbd5e1;overflow:hidden;">
          <div style="padding:9px 14px;background:var(--bg-surface);border-bottom:1px solid var(--border);display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;z-index:5;">
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
              <button class="btn btn-primary" id="ba-save-lib">💾 沉淀入我的素材库</button>
              <button class="btn" id="ba-print">🖨️ 打印 A4</button>
              <button class="btn" id="ba-dl-svg">⬇️ 矢量 SVG</button>
              <button class="btn" id="ba-dl-png">🖼️ 2400px PNG</button>
              <button class="btn" id="ba-mode-switch" style="border-color:var(--accent);color:var(--accent)">📝 答题纸模式</button>
            </div>
            <div style="display:flex;align-items:center;gap:5px;">
              <button class="btn btn-sm" id="ba-z-out">➖</button>
              <span id="ba-z-val" style="font-size:12px;font-weight:700;min-width:42px;text-align:center">100%</span>
              <button class="btn btn-sm" id="ba-z-in">➕</button>
              <button class="btn btn-sm" id="ba-z-fit">适配</button>
            </div>
          </div>
          <div id="ba-preview-scroll" style="flex:1;overflow:auto;padding:16px;display:flex;justify-content:center;align-items:flex-start;">
            <div id="ba-paper" style="background:#ffffff;box-shadow:0 10px 30px rgba(15,23,42,0.22);border-radius:4px;transform-origin:top center;transition:transform 0.15s ease;max-width:100%;"></div>
          </div>
        </div>
      `;

      const paperEl = stageEl.querySelector('#ba-paper');
      const modeBtn = stageEl.querySelector('#ba-mode-switch');

      function applySvgToggles() {
        const svg = paperEl.querySelector('svg');
        if (!svg) return;
        svg.style.width = '100%';
        svg.style.height = 'auto';
        svg.style.display = 'block';
        svg.querySelectorAll('.layer-graticule, .layer-ticks').forEach((el) => { el.style.display = state.showGrat ? '' : 'none'; });
        svg.querySelectorAll('.layer-rivers').forEach((el) => { el.style.display = state.showRivers ? '' : 'none'; });
        svg.querySelectorAll('.layer-mountains').forEach((el) => { el.style.display = state.showMountains ? '' : 'none'; });
        const hideChrome = state.mode === 'asset';
        svg.querySelectorAll('.print-header').forEach((el) => { el.style.display = (!hideChrome && state.showHeader) ? '' : 'none'; });
        svg.querySelectorAll('.print-footer').forEach((el) => { el.style.display = (!hideChrome && state.showFooter) ? '' : 'none'; });
        svg.querySelectorAll('.layer-answer-labels').forEach((el) => { el.style.display = state.showAnswers ? 'inline' : 'none'; });
      }

      function getCustomizedSvgString() {
        const svg = paperEl.querySelector('svg');
        if (!svg) return '';
        const clone = svg.cloneNode(true);
        if (!state.showGrat) clone.querySelectorAll('.layer-graticule, .layer-ticks').forEach((e) => e.remove());
        if (!state.showRivers) clone.querySelectorAll('.layer-rivers').forEach((e) => e.remove());
        if (!state.showMountains) clone.querySelectorAll('.layer-mountains').forEach((e) => e.remove());
        const hideChrome = state.mode === 'asset';
        if (hideChrome || !state.showHeader) clone.querySelectorAll('.print-header').forEach((e) => e.remove());
        if (hideChrome || !state.showFooter) clone.querySelectorAll('.print-footer').forEach((e) => e.remove());
        clone.querySelectorAll('.layer-answer-labels').forEach((e) => {
          if (state.showAnswers) e.setAttribute('style', 'display:inline');
          else e.remove();
        });
        return new XMLSerializer().serializeToString(clone);
      }

      async function renderActiveDynamic() {
        paperEl.innerHTML = '<div style="padding:70px;color:#475569;font-size:13px">⚡ 正在实时矢量投影与生成纯白线稿...</div>';
        try {
          const svgStr = await E.renderCompositionSVG(state.activeSpec, {
            mode: state.mode,
            showRivers: state.showRivers,
            showMountains: state.showMountains,
            showAnswers: state.showAnswers,
          });
          paperEl.innerHTML = svgStr;
          applySvgToggles();
        } catch (err) {
          paperEl.innerHTML = `<div style="padding:40px;color:#dc2626">矢量生成失败：${err.message}</div>`;
        }
      }

      async function selectBuiltinSheet(sheet) {
        state.tab = 'builtin';
        state.activeBuiltin = sheet;
        paperEl.innerHTML = '<div style="padding:70px;color:#475569;font-size:13px">正在加载原资料库高清矢量线稿...</div>';
        const svgTxt = await loadSvg(sheet.filename);
        paperEl.innerHTML = svgTxt;
        applySvgToggles();
        renderInspector();
      }

      function currentExportTitle() {
        return state.tab === 'builtin' && state.activeBuiltin ? state.activeBuiltin.title : (state.activeSpec.title || '自定义白底地图');
      }

      function syncModeBtn() {
        modeBtn.textContent = state.mode === 'asset' ? '🧩 纯净素材模式(无框)' : '📝 答题纸模式(A4)';
      }

      modeBtn.onclick = () => {
        state.mode = state.mode === 'worksheet' ? 'asset' : 'worksheet';
        syncModeBtn();
        if (state.tab !== 'builtin') renderActiveDynamic();
        else applySvgToggles();
        renderInspector();
        window.GeoLab.toast(state.mode === 'asset' ? '已切为🧩纯净素材模式（去抬头/页脚/外框，适合直接拼贴进PPT/试卷）' : '已切为📝A4标准答题纸模式');
      };

      stageEl.querySelector('#ba-save-lib').onclick = async () => {
        const svgNow = getCustomizedSvgString();
        const title = currentExportTitle();
        const item = {
          id: 'lib_' + Date.now(),
          title,
          mode: state.mode,
          layout: state.tab === 'builtin' ? 'builtin' : state.activeSpec.layout,
          spec: state.tab === 'builtin' ? null : JSON.parse(JSON.stringify(state.activeSpec)),
          svgCache: svgNow,
        };
        state.library = E.saveToLibrary(item);
        renderInspector();
        // Also persist directly to local disk library (07_实时沉淀自建资料包/ + manifest.json + ZIP) when served via geolab_server.py!
        try {
          const resp = await fetch('/api/save-blank-sheet', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              title,
              subtitle: (state.activeSpec && state.activeSpec.subtitle) || '实时生成并沉淀的纯白矢量图',
              mode: state.mode,
              layout: item.layout,
              svg: svgNow,
            }),
          });
          const data = await resp.json();
          if (data && data.ok) {
            state.sheets = await loadManifest(true);
            renderInspector();
            window.GeoLab.toast(`💾 已真实写入本地硬盘「07_实时沉淀自建资料包/${data.filename}」并同步扩充原资料库至 ${data.totalCount} 套 + 自动更新 ZIP！`, 3800);
            return;
          }
        } catch {}
        window.GeoLab.toast(`💾 已沉淀入「我的素材库」：${title}（现累计 ${state.library.length} 套）`);
      };

      stageEl.querySelector('#ba-z-in').onclick = () => {
        state.zoom = Math.min(2.2, +(state.zoom + 0.15).toFixed(2));
        paperEl.style.transform = `scale(${state.zoom})`;
        stageEl.querySelector('#ba-z-val').textContent = `${Math.round(state.zoom * 100)}%`;
      };
      stageEl.querySelector('#ba-z-out').onclick = () => {
        state.zoom = Math.max(0.55, +(state.zoom - 0.15).toFixed(2));
        paperEl.style.transform = `scale(${state.zoom})`;
        stageEl.querySelector('#ba-z-val').textContent = `${Math.round(state.zoom * 100)}%`;
      };
      stageEl.querySelector('#ba-z-fit').onclick = () => {
        state.zoom = 1.0;
        paperEl.style.transform = 'scale(1)';
        stageEl.querySelector('#ba-z-val').textContent = '100%';
      };

      stageEl.querySelector('#ba-print').onclick = () => {
        const svgStr = getCustomizedSvgString();
        if (!svgStr) return;
        const w = window.open('', '_blank', 'width=1100,height=780');
        if (!w) { window.GeoLab.toast('请允许浏览器弹窗以打开打印预览'); return; }
        w.document.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>${currentExportTitle()}</title>
          <style>@page{size:A4 landscape;margin:6mm;}body{margin:0;background:#fff;display:flex;justify-content:center;align-items:center;}svg{width:100%;height:auto;}</style>
          </head><body>${svgStr}<script>window.onload=function(){window.print();};</script></body></html>`);
        w.document.close();
      };

      stageEl.querySelector('#ba-dl-svg').onclick = () => {
        const svgStr = getCustomizedSvgString();
        if (!svgStr) return;
        const blob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `${currentExportTitle().replace(/[\\/:*?"<>|]/g, '_')}.svg`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 1500);
        window.GeoLab.toast('已导出纯白高清矢量 SVG！');
      };

      stageEl.querySelector('#ba-dl-png').onclick = () => {
        const svgStr = getCustomizedSvgString();
        if (!svgStr) return;
        const blob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const img = new Image();
        img.onload = () => {
          const c = document.createElement('canvas');
          c.width = 2400; c.height = state.mode === 'asset' ? 1520 : 1700;
          const ctx = c.getContext('2d');
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, c.width, c.height);
          ctx.drawImage(img, 0, 0, c.width, c.height);
          URL.revokeObjectURL(url);
          const a = document.createElement('a');
          a.href = c.toDataURL('image/png');
          a.download = `${currentExportTitle().replace(/[\\/:*?"<>|]/g, '_')}.png`;
          a.click();
          window.GeoLab.toast('已导出 2400px 超清白底 PNG！');
        };
        img.src = url;
      };

      function ensureSlotCount(layout) {
        const countMap = { '1x1': 1, '1x2': 2, '2x2': 4, '2x3': 6 };
        const n = countMap[layout] || 1;
        state.activeSpec.layout = layout;
        if (!state.activeSpec.slots) state.activeSpec.slots = [];
        const defaults = ['asia', 'europe', 'africa', 'namerica', 'samerica', 'oceania'];
        while (state.activeSpec.slots.length < n) {
          const rid = defaults[state.activeSpec.slots.length % defaults.length];
          const p = E.REGION_PRESETS.find((r) => r.id === rid);
          state.activeSpec.slots.push({ regionId: rid, title: p.name, showMtn: p.showMtn, showRiv: p.showRiv });
        }
      }

      function runDynamicGenerate(promptText) {
        const spec = E.parseBlankMapRequest(promptText);
        if (!spec) {
          window.GeoLab.toast('未识别到内置区域关键词，可尝试输入大洲/海峡/国家/省名，或直接输入经纬度如：10,40,30,50 东地中海');
          return false;
        }
        state.tab = 'composer';
        state.activeSpec = spec;
        if (spec.mode) { state.mode = spec.mode; syncModeBtn(); }
        renderActiveDynamic();
        renderInspector();
        window.GeoLab.toast(`⚡ 已实时生成：${spec.title}`);
        return true;
      }

      function buildRegionOptionsHtml(selectedId) {
        const groups = ['大洲专题', '海峡运河', '世界热点国', '中国专题', '原理图与答题格'];
        return groups.map((g) => {
          const items = E.REGION_PRESETS.filter((r) => r.group === g);
          return `<optgroup label="${g}">${items.map((r) => `<option value="${r.id}" ${r.id === selectedId ? 'selected' : ''}>${r.name}</option>`).join('')}</optgroup>`;
        }).join('');
      }

      function renderInspector() {
        const countMap = { '1x1': 1, '1x2': 2, '2x2': 4, '2x3': 6 };
        const slotN = countMap[state.activeSpec.layout] || 1;
        const cats = ['ALL', '实时沉淀自建', '跨洲专题对比', '世界与半球', '世界海峡与热点', '中国地理全图', '中国地理分区', '省市专版', '原理与模板'];
        const filteredBuiltin = state.category === 'ALL' ? state.sheets : state.sheets.filter((s) => s.category === state.category);

        inspectorEl.innerHTML = `
          <!-- Top 3-Tab Switcher -->
          <div class="seg-control" id="ba-tabs" style="margin-bottom:10px">
            <button class="seg-btn ${state.tab === 'composer' ? 'active' : ''}" data-tab="composer" style="white-space:nowrap">⚡ 动态拼版</button>
            <button class="seg-btn ${state.tab === 'builtin' ? 'active' : ''}" data-tab="builtin" style="white-space:nowrap">📚 原库(${state.sheets.length})</button>
            <button class="seg-btn ${state.tab === 'library' ? 'active' : ''}" data-tab="library" style="white-space:nowrap">⭐ 沉淀(${state.library.length})</button>
          </div>

          <!-- Global Layer & Output Switches -->
          <div class="panel-card">
            <div class="panel-title"><span>🎛️ 版面元素与输出形式</span></div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:7px;font-size:12px;">
              <label style="display:flex;align-items:center;gap:5px;cursor:pointer"><input type="checkbox" id="ba-t-grat" ${state.showGrat ? 'checked' : ''}/> 经纬网刻度</label>
              <label style="display:flex;align-items:center;gap:5px;cursor:pointer"><input type="checkbox" id="ba-t-riv" ${state.showRivers ? 'checked' : ''}/> 精细河网线</label>
              <label style="display:flex;align-items:center;gap:5px;cursor:pointer"><input type="checkbox" id="ba-t-mtn" ${state.showMountains ? 'checked' : ''}/> 山脉走向符号</label>
              <label style="display:flex;align-items:center;gap:5px;cursor:pointer"><input type="checkbox" id="ba-t-asset" ${state.mode === 'asset' ? 'checked' : ''}/> 纯净无框素材</label>
              <label style="grid-column:1 / -1;display:flex;align-items:center;gap:6px;cursor:pointer;padding:6px 8px;border-radius:7px;background:${state.showAnswers ? 'rgba(190,18,60,0.09)' : 'var(--bg-subtle)'};border:1px solid ${state.showAnswers ? '#be123c' : 'var(--border)'};color:${state.showAnswers ? '#be123c' : 'var(--text-primary)'};font-weight:700;">
                <input type="checkbox" id="ba-t-ans" ${state.showAnswers ? 'checked' : ''}/> 🔖 显示北斗参考地名（教师答案卷）
              </label>
            </div>
          </div>

          ${state.tab === 'composer' ? `
            <div class="panel-card">
              <div class="panel-title"><span>⚡ 描述你要的白底图 → 立刻矢量生成</span></div>
              <div style="display:flex;gap:5px;margin-bottom:7px;">
                <input id="ba-gen-in" class="studio-input" value="${state.genPrompt}" placeholder="如：广东 对比 意大利 / 日本和朝鲜半岛 / 六大洲山脉 / 10,40,30,50 地中海" />
                <button class="btn btn-primary btn-sm" id="ba-gen-go" style="white-space:nowrap">生成</button>
              </div>
              <div style="font-size:10.5px;color:var(--text-muted);margin-bottom:6px">💡 跨洲专题 & 对比一键调用（可再自由微调每格）：</div>
              <div class="chip-grid" id="ba-topics">
                ${E.THEMATIC_COMPOSITIONS.map((tp, i) => `<button class="btn-chip ${state.activeSpec.title === tp.title ? 'active' : ''}" data-tpi="${i}" style="font-size:10.5px">${tp.title.split('（')[0].replace(/世界|中国/, '')}</button>`).join('')}
              </div>
            </div>

            <div class="panel-card">
              <div class="panel-title"><span>🧩 一页多图自由对比排版器</span></div>
              <div class="control-row">
                <div class="control-label"><span>本页标题（可直接改）</span></div>
                <input id="ba-spec-title" class="studio-input" value="${state.activeSpec.title || ''}" />
              </div>
              <div class="control-row">
                <div class="control-label"><span>同页拼版格局</span><span class="control-val">${state.activeSpec.layout}</span></div>
                <div class="seg-control" id="ba-layout-seg">
                  ${[['1x1', '1图单幅'], ['1x2', '左右对比'], ['2x2', '四宫格'], ['2x3', '六宫格']].map(([k, lb]) => `<button class="seg-btn ${state.activeSpec.layout === k ? 'active' : ''}" data-lay="${k}">${lb}</button>`).join('')}
                </div>
              </div>
              <div style="display:flex;flex-direction:column;gap:6px;margin-top:8px;" id="ba-slots-editor">
                ${Array.from({ length: slotN }).map((_, i) => {
                  const sl = state.activeSpec.slots[i] || { regionId: 'asia', title: '' };
                  return `
                    <div style="padding:7px;border:1px solid var(--border);border-radius:8px;background:var(--bg-subtle)">
                      <div style="font-size:11px;font-weight:700;margin-bottom:4px;color:var(--accent)">图格 ${i + 1}：选择任意洲/海峡/国家/中国分区</div>
                      <select class="studio-input" data-slot-reg="${i}" style="padding:4px 6px;font-size:11.5px;margin-bottom:4px">
                        ${buildRegionOptionsHtml(sl.regionId)}
                      </select>
                      <div style="display:flex;gap:8px;align-items:center;font-size:11px;flex-wrap:wrap">
                        <label style="cursor:pointer"><input type="checkbox" data-slot-mtn="${i}" ${sl.showMtn !== false ? 'checked' : ''}/> 山脉</label>
                        <label style="cursor:pointer"><input type="checkbox" data-slot-riv="${i}" ${sl.showRiv !== false ? 'checked' : ''}/> 河流</label>
                        <input type="text" class="studio-input" data-slot-crop="${i}" value="${sl.bounds ? sl.bounds.join(',') : ''}" placeholder="精裁:西,东,南,北" style="flex:1;min-width:110px;padding:2px 6px;font-size:10.5px"/>
                      </div>
                    </div>`;
                }).join('')}
              </div>
              <div style="margin-top:8px;padding-top:8px;border-top:1px dashed var(--border);">
                <div style="font-size:11px;font-weight:700;margin-bottom:5px">🌐 导入外部 GeoJSON 或搜索新底图：</div>
                <input type="file" id="ba-import-geo" accept=".json,.geojson" style="font-size:11px;width:100%;margin-bottom:6px" />
                <button class="btn btn-sm" id="ba-web-search" style="width:100%">🔍 复制精准开源矢量地图检索词（Natural Earth / DataV）</button>
              </div>
            </div>
          ` : state.tab === 'builtin' ? `
            <div class="panel-card">
              <div class="panel-title"><span>📂 原资料库分类筛选（含新增跨洲专题）</span></div>
              <div class="chip-grid" id="ba-cats">
                ${cats.map((c) => `<button class="btn-chip ${state.category === c ? 'active' : ''}" data-c="${c}">${c === 'ALL' ? `全部(${state.sheets.length})` : c}</button>`).join('')}
              </div>
            </div>
            <div class="panel-card">
              <div class="panel-title"><span>🗺️ 选择现成白底图（共 ${filteredBuiltin.length} 张）</span></div>
              <div style="display:flex;flex-direction:column;gap:5px;" id="ba-list">
                ${filteredBuiltin.map((s) => `
                  <button class="layer-row ${state.activeBuiltin && state.activeBuiltin.id === s.id ? 'active' : ''}" data-sid="${s.id}"
                    style="cursor:pointer;text-align:left;width:100%;padding:7px 9px;background:${state.activeBuiltin && state.activeBuiltin.id === s.id ? 'var(--accent-light)' : 'var(--bg-surface)'}">
                    <div style="font-size:12px;font-weight:700;color:var(--text-primary);display:flex;gap:6px;align-items:center;">
                      <span style="background:#0f172a;color:#fff;font-size:10px;padding:1px 5px;border-radius:4px">${s.no}</span>
                      <span>${s.title}</span>
                    </div>
                    <div style="font-size:10.5px;color:var(--text-muted);margin-top:2px">${s.category} · ${s.subtitle}</div>
                  </button>`).join('')}
              </div>
            </div>
          ` : `
            <div class="panel-card">
              <div class="panel-title">
                <span>⭐ 我的沉淀地理白底资料库</span>
                <span style="font-size:11px;color:var(--accent)">${state.library.length} 套</span>
              </div>
              <p style="font-size:11.5px;color:var(--text-secondary);line-height:1.5;margin-bottom:8px">
                您在教学/刷题过程中临时生成、拼版的所有自定义对比图，点上方「💾 沉淀入我的素材库」都会永久积累在这里，并可随时一键打包成全新的 A4 印刷资料包！
              </p>
              <div style="display:flex;gap:6px;margin-bottom:10px;">
                <button class="btn btn-primary btn-sm" id="ba-pack-html" style="flex:1">📦 打包导出全新 A4 资料包 (.html)</button>
                <button class="btn btn-sm" id="ba-pack-json">💾 备份 JSON</button>
              </div>
              ${state.library.length ? `
                <div style="display:flex;flex-direction:column;gap:6px;" id="ba-lib-list">
                  ${state.library.map((it) => `
                    <div class="layer-row" style="padding:8px">
                      <div style="display:flex;justify-content:space-between;align-items:center;gap:6px">
                        <strong style="font-size:12px;cursor:pointer;color:var(--accent)" data-open-lib="${it.id}">📄 ${it.title}</strong>
                        <button class="btn btn-sm" data-del-lib="${it.id}" style="padding:2px 6px;font-size:10px">删除</button>
                      </div>
                      <div style="font-size:10.5px;color:var(--text-muted);margin-top:3px">${it.mode === 'asset' ? '纯净素材' : 'A4答题纸'} · ${it.layout || ''} · 沉淀于 ${it.savedAt || ''}</div>
                    </div>`).join('')}
                </div>
              ` : '<div style="padding:18px;text-align:center;color:var(--text-muted);font-size:12px">还没有沉淀作品：切到「⚡ 动态生图与拼版」生成任意对比图后点顶部「💾 沉淀入我的素材库」即可积累！</div>'}
            </div>
          `}
        `;

        // Tab switching
        inspectorEl.querySelectorAll('#ba-tabs .seg-btn').forEach((b) => {
          b.onclick = () => {
            state.tab = b.dataset.tab;
            if (state.tab === 'composer') renderActiveDynamic();
            else if (state.tab === 'builtin' && state.sheets.length) selectBuiltinSheet(state.activeBuiltin || state.sheets[0]);
            renderInspector();
          };
        });

        // Global switches
        inspectorEl.querySelector('#ba-t-grat').onchange = (e) => { state.showGrat = e.target.checked; applySvgToggles(); };
        inspectorEl.querySelector('#ba-t-riv').onchange = (e) => { state.showRivers = e.target.checked; if (state.tab === 'composer') renderActiveDynamic(); else applySvgToggles(); };
        inspectorEl.querySelector('#ba-t-mtn').onchange = (e) => { state.showMountains = e.target.checked; if (state.tab === 'composer') renderActiveDynamic(); else applySvgToggles(); };
        inspectorEl.querySelector('#ba-t-asset').onchange = (e) => {
          state.mode = e.target.checked ? 'asset' : 'worksheet';
          syncModeBtn();
          if (state.tab === 'composer') renderActiveDynamic(); else applySvgToggles();
        };
        inspectorEl.querySelector('#ba-t-ans').onchange = (e) => { state.showAnswers = e.target.checked; applySvgToggles(); renderInspector(); };

        // Composer tab events
        if (state.tab === 'composer') {
          const genIn = inspectorEl.querySelector('#ba-gen-in');
          inspectorEl.querySelector('#ba-gen-go').onclick = () => { state.genPrompt = genIn.value; runDynamicGenerate(genIn.value); };
          genIn.onkeydown = (e) => { if (e.key === 'Enter') { state.genPrompt = genIn.value; runDynamicGenerate(genIn.value); } };

          inspectorEl.querySelectorAll('#ba-topics [data-tpi]').forEach((b) => {
            b.onclick = () => {
              state.activeSpec = JSON.parse(JSON.stringify(E.THEMATIC_COMPOSITIONS[Number(b.dataset.tpi)]));
              renderActiveDynamic();
              renderInspector();
            };
          });

          inspectorEl.querySelector('#ba-spec-title').onchange = (e) => {
            state.activeSpec.title = e.target.value;
            renderActiveDynamic();
          };

          inspectorEl.querySelectorAll('#ba-layout-seg [data-lay]').forEach((b) => {
            b.onclick = () => {
              ensureSlotCount(b.dataset.lay);
              renderActiveDynamic();
              renderInspector();
            };
          });

          inspectorEl.querySelectorAll('[data-slot-reg]').forEach((sel) => {
            sel.onchange = () => {
              const i = Number(sel.dataset.slotReg);
              const p = E.REGION_PRESETS.find((r) => r.id === sel.value);
              if (p) {
                state.activeSpec.slots[i] = { regionId: p.id, title: `(${i + 1}) ${p.name}`, showMtn: p.showMtn, showRiv: p.showRiv };
                renderActiveDynamic();
                renderInspector();
              }
            };
          });

          inspectorEl.querySelectorAll('[data-slot-mtn]').forEach((cb) => {
            cb.onchange = () => { state.activeSpec.slots[Number(cb.dataset.slotMtn)].showMtn = cb.checked; renderActiveDynamic(); };
          });
          inspectorEl.querySelectorAll('[data-slot-riv]').forEach((cb) => {
            cb.onchange = () => { state.activeSpec.slots[Number(cb.dataset.slotRiv)].showRiv = cb.checked; renderActiveDynamic(); };
          });
          inspectorEl.querySelectorAll('[data-slot-crop]').forEach((inp) => {
            inp.onchange = () => {
              const i = Number(inp.dataset.slotCrop);
              const nums = inp.value.split(/[,，\s]+/).map(Number).filter((n) => !Number.isNaN(n));
              if (nums.length === 4 && nums[1] > nums[0] && nums[3] > nums[2]) {
                state.activeSpec.slots[i].bounds = nums;
                renderActiveDynamic();
                window.GeoLab.toast(`✂️ 图格 ${i + 1} 已按 [${nums.join(', ')}] 实时裁剪！`);
              } else if (!inp.value.trim()) {
                delete state.activeSpec.slots[i].bounds;
                renderActiveDynamic();
              }
            };
          });

          inspectorEl.querySelector('#ba-import-geo').onchange = (e) => {
            const f = e.target.files[0];
            if (!f) return;
            const r = new FileReader();
            r.onload = () => {
              try {
                const gj = JSON.parse(r.result);
                const feats = gj.features || (gj.type === 'Feature' ? [gj] : []);
                let lo0 = 180, lo1 = -180, la0 = 90, la1 = -90;
                const scan = (arr) => {
                  if (typeof arr[0] === 'number') {
                    lo0 = Math.min(lo0, arr[0]); lo1 = Math.max(lo1, arr[0]);
                    la0 = Math.min(la0, arr[1]); la1 = Math.max(la1, arr[1]);
                  } else arr.forEach(scan);
                };
                feats.forEach((ft) => ft.geometry && scan(ft.geometry.coordinates));
                const padLo = Math.max(0.5, (lo1 - lo0) * 0.08);
                const padLa = Math.max(0.5, (la1 - la0) * 0.08);
                state.activeSpec = {
                  id: 'geo_' + Date.now(),
                  title: `外部导入白底图：${f.name.replace(/\.(geo)?json$/i, '')}`,
                  subtitle: '由本地/网络下载的 GeoJSON 实时转纯白省墨矢量线稿',
                  badge: '导入',
                  layout: '1x1',
                  mode: state.mode,
                  slots: [{ regionId: 'custom', source: 'custom', customGeo: feats, bounds: [lo0 - padLo, lo1 + padLo, la0 - padLa, la1 + padLa], title: f.name, showMtn: false, showRiv: false }],
                };
                renderActiveDynamic(); renderInspector();
                window.GeoLab.toast(`已成功将 ${f.name} 转换为纯白底矢量地图！`);
              } catch (err) { window.GeoLab.toast('GeoJSON 读取失败：' + err.message); }
            };
            r.readAsText(f);
          };

          inspectorEl.querySelector('#ba-web-search').onclick = () => {
            const kw = (genIn.value || state.activeSpec.title || '世界地形').trim();
            window.GeoLab.copyText(`"${kw}" geojson OR topojson OR "Natural Earth" OR "DataV GeoAtlas" site:github.com OR site:datav.aliyun.com`, '已复制外部矢量底图精准搜索词（下载 GeoJSON 后直接拖入上方导入框即可秒变白底图！）');
          };
        }

        // Builtin tab events
        if (state.tab === 'builtin') {
          inspectorEl.querySelectorAll('#ba-cats .btn-chip').forEach((b) => {
            b.onclick = () => { state.category = b.dataset.c; renderInspector(); };
          });
          inspectorEl.querySelectorAll('#ba-list [data-sid]').forEach((b) => {
            b.onclick = () => {
              const target = state.sheets.find((x) => x.id === b.dataset.sid);
              if (target) selectBuiltinSheet(target);
            };
          });
        }

        // Personal Library tab events
        if (state.tab === 'library') {
          inspectorEl.querySelector('#ba-pack-html').onclick = async () => {
            if (!state.library.length) { window.GeoLab.toast('沉淀库为空，请先保存至少 1 套自定义白底图'); return; }
            const html = await E.exportLibraryPackHTML(state.library);
            const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
            const a = document.createElement('a');
            a.href = URL.createObjectURL(blob);
            a.download = `我的沉淀地理白底资料包_${state.library.length}套.html`;
            a.click();
            setTimeout(() => URL.revokeObjectURL(a.href), 1500);
            window.GeoLab.toast(`📦 已打包导出全新 A4 资料包（共 ${state.library.length} 套）！`);
          };
          inspectorEl.querySelector('#ba-pack-json').onclick = () => {
            const blob = new Blob([JSON.stringify(state.library, null, 2)], { type: 'application/json;charset=utf-8' });
            const a = document.createElement('a');
            a.href = URL.createObjectURL(blob);
            a.download = `geolab_blank_library_${state.library.length}.json`;
            a.click();
            window.GeoLab.toast('已导出沉淀资料库 JSON 备份！');
          };
          inspectorEl.querySelectorAll('[data-open-lib]').forEach((el) => {
            el.onclick = () => {
              const it = state.library.find((x) => x.id === el.dataset.openLib);
              if (!it) return;
              if (it.spec) {
                state.tab = 'composer';
                state.activeSpec = JSON.parse(JSON.stringify(it.spec));
                state.mode = it.mode || 'worksheet';
                syncModeBtn();
                renderActiveDynamic();
                renderInspector();
              } else if (it.svgCache) {
                paperEl.innerHTML = it.svgCache;
                applySvgToggles();
              }
              window.GeoLab.toast(`已载入沉淀素材：${it.title}`);
            };
          });
          inspectorEl.querySelectorAll('[data-del-lib]').forEach((b) => {
            b.onclick = () => {
              state.library = E.removeFromLibrary(b.dataset.delLib);
              renderInspector();
              window.GeoLab.toast('已从沉淀库移除');
            };
          });
        }
      }

      // Bind Live Customizer Dock directly to Dynamic Blank Map Generator!
      window.GeoLab.bindLiveCustomizer({
        moduleId: 'blank-atlas-studio',
        moduleName: '白底制图与对比排版',
        placeholder: '直接说你要什么白底图：如 六大洲山脉 / 广东对比意大利 / 日本 / 切纯净素材',
        quickChips: [
          { label: '⛰️ 六大洲山脉对比', cmd: '生成世界六大洲山脉对比图' },
          { label: '⚓ 六大海峡六宫格', cmd: '生成世界六大海峡对比图' },
          { label: '⚖️ 广东 vs 意大利', cmd: '广东 对比 意大利' },
          { label: '🧩 切纯净素材模式', cmd: '切换纯净素材模式' },
          { label: '🔖 显示教师答案', cmd: '显示参考地名答案' },
          { label: '💾 沉淀入库', cmd: '沉淀保存到素材库' },
        ],
        getStateSummary: () => `当前标签:${state.tab}, 输出模式:${state.mode}, 格局:${state.activeSpec.layout}, 标题:${currentExportTitle()}, 沉淀库:${state.library.length}套`,
        onReset: () => {
          state.tab = 'composer'; state.mode = 'worksheet'; state.showAnswers = false;
          state.activeSpec = JSON.parse(JSON.stringify(E.THEMATIC_COMPOSITIONS[0]));
          syncModeBtn(); renderActiveDynamic(); renderInspector();
        },
        onCommand: (text) => {
          if (/沉淀|入库|保存/.test(text)) { stageEl.querySelector('#ba-save-lib').click(); return { handled: true, msg: '💾 已沉淀保存到我的个人素材库！' }; }
          if (/纯净|素材模式|无框|答题纸/.test(text)) {
            state.mode = /答题纸/.test(text) ? 'worksheet' : 'asset';
            syncModeBtn();
            if (state.tab === 'composer') renderActiveDynamic(); else applySvgToggles();
            renderInspector();
            return { handled: true, msg: state.mode === 'asset' ? '🧩 已切为纯净无框素材模式' : '📝 已切为 A4 答题纸模式' };
          }
          if (/答案|参考地名|教师卷/.test(text)) {
            state.showAnswers = !/关|隐/.test(text);
            applySvgToggles(); renderInspector();
            return { handled: true, msg: state.showAnswers ? '🔖 已显示北斗参考地名（教师答案卷）' : '已恢复空白学生卷' };
          }
          if (/山脉/.test(text) && !/大洲|世界|对比|亚洲|欧洲|非洲|美洲|中国/.test(text)) {
            state.showMountains = !/关|隐/.test(text);
            if (state.tab === 'composer') renderActiveDynamic(); else applySvgToggles();
            renderInspector();
            return { handled: true, msg: state.showMountains ? '⛰️ 已显示山脉走向符号' : '已隐藏山脉符号' };
          }
          if (runDynamicGenerate(text)) {
            return { handled: true, msg: `⚡ 已实时生成「${state.activeSpec.title}」！（可点上方「💾 沉淀入我的素材库」长期保留）` };
          }
          return { handled: false };
        },
      });

      // Boot: load builtin manifest + render flagship 6-Continent Mountains dynamic comparison immediately!
      loadManifest().then((list) => { state.sheets = list; renderInspector(); }).catch(() => {});
      syncModeBtn();
      renderActiveDynamic();
      renderInspector();

      return () => {};
    },
  });
})();
