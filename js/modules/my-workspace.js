/* Personal Workspace Hub: Per-Account Dashboard, Fine-Grained 3D/GIS Point-Notes Manager, Saved Viewpoint Favorites & Markdown Export */
(function () {
  window.GeoLab.registerModule({
    id: 'my-workspace',
    title: '我的个人地理学习档案 · 3D/GIS 精细笔记 × 收藏夹 × 复习导出',
    shortTitle: '我的学习档案',
    subtitle: '个人账户隔离落盘 · 3D定点笔记直达复原 · 收藏夹 · 一键导Markdown',
    category: 'personal',
    icon: '👤',
    badge: '个人',
    badgeClass: 'gis',
    pill: '个人专属空间 × 3D定点笔记 × 收藏夹',
    mount({ stageEl, hudEl, inspectorEl }) {
      hudEl.innerHTML = '';
      const state = {
        viewTab: 'notes', // 'notes' | 'favorites'
        tagFilter: 'ALL',
        modFilter: 'ALL',
        search: '',
      };

      function renderAll() {
        const U = window.GeoLabUser;
        const data = U.getData();
        const prof = data.profile;
        const notes = data.notes || [];
        const favs = data.favorites || [];
        const quizSolved = Object.values(data.quizSolved || {}).filter((x) => x && x.correct).length;
        const blankCount = (window.GeoLabBlankEngine && window.GeoLabBlankEngine.loadLibrary().length) || 0;

        const filteredNotes = notes.filter((n) => {
          if (state.tagFilter !== 'ALL' && n.tag !== state.tagFilter) return false;
          if (state.modFilter !== 'ALL' && n.moduleId !== state.modFilter) return false;
          if (state.search.trim()) {
            const q = state.search.trim().toLowerCase();
            return (n.title + ' ' + n.body + ' ' + n.anchorLabel + ' ' + n.moduleName).toLowerCase().includes(q);
          }
          return true;
        });

        stageEl.innerHTML = `
          <div style="height:100%;overflow:auto;padding:20px 24px;background:var(--bg-app);">
            <div style="max-width:920px;margin:0 auto;display:flex;flex-direction:column;gap:14px;">
              <!-- Account Banner -->
              <div class="panel-card" style="padding:16px 18px;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;background:linear-gradient(135deg,rgba(14,165,233,0.1),rgba(139,92,246,0.08));">
                <div style="display:flex;align-items:center;gap:12px;">
                  <div style="width:46px;height:46px;border-radius:12px;background:var(--bg-surface);border:1px solid var(--border);display:flex;align-items:center;justify-content:center;font-size:24px">${prof.avatar || '🎓'}</div>
                  <div>
                    <div style="font-size:16px;font-weight:800;display:flex;align-items:center;gap:8px;">
                      <span>${prof.name}</span>
                      <span class="nav-badge ${prof.role === 'teacher' ? 'studio' : 'gis'}">${prof.role === 'teacher' ? '教师教研工作台' : '学生专属学习台'}</span>
                    </div>
                    <div style="font-size:12px;color:var(--text-secondary);margin-top:2px">${prof.bio || ''} · 档案落盘：<code>data/users/${prof.id}.json</code></div>
                  </div>
                </div>
                <div style="display:flex;gap:6px;flex-wrap:wrap;">
                  <button class="btn btn-primary btn-sm" id="mw-new-note">➕ 新建精细笔记</button>
                  <button class="btn btn-sm" id="mw-switch-acct">🔄 切换/注册账户</button>
                  <button class="btn btn-sm" id="mw-exp-md">⬇️ 导出笔记 Markdown</button>
                </div>
              </div>

              <!-- 4 KPI Stats -->
              <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px;">
                <div class="panel-card" style="padding:12px 14px;text-align:center">
                  <div style="font-size:22px;font-weight:800;color:#0284c7">${notes.length}</div>
                  <div style="font-size:11.5px;color:var(--text-muted)">📝 3D/GIS 精细笔记</div>
                </div>
                <div class="panel-card" style="padding:12px 14px;text-align:center">
                  <div style="font-size:22px;font-weight:800;color:#d97706">${favs.length}</div>
                  <div style="font-size:11.5px;color:var(--text-muted)">⭐ 视角与考点收藏</div>
                </div>
                <div class="panel-card" style="padding:12px 14px;text-align:center">
                  <div style="font-size:22px;font-weight:800;color:#059669">${quizSolved}/6</div>
                  <div style="font-size:11.5px;color:var(--text-muted)">🧅 因果沙盘闯关</div>
                </div>
                <div class="panel-card" style="padding:12px 14px;text-align:center">
                  <div style="font-size:22px;font-weight:800;color:#7c3aed">${blankCount}</div>
                  <div style="font-size:11.5px;color:var(--text-muted)">🖨️ 沉淀白底图</div>
                </div>
              </div>

              <!-- Tabs: Notes vs Favorites -->
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
                <div class="seg-control" style="max-width:340px" id="mw-tabs">
                  <button class="seg-btn ${state.viewTab === 'notes' ? 'active' : ''}" data-vt="notes">📝 我的精细定点笔记 (${notes.length})</button>
                  <button class="seg-btn ${state.viewTab === 'favorites' ? 'active' : ''}" data-vt="favorites">⭐ 我的收藏夹 (${favs.length})</button>
                </div>
                ${state.viewTab === 'notes' ? `
                  <div style="display:flex;gap:6px;flex-wrap:wrap;">
                    ${['ALL', '核心考点', '易错陷阱', '课堂疑问', '待复习'].map((t) => `<button class="btn-chip ${state.tagFilter === t ? 'active' : ''}" data-tf="${t}">${t === 'ALL' ? '全部标签' : t}</button>`).join('')}
                  </div>` : ''}
              </div>

              ${state.viewTab === 'notes' ? `
                <div style="display:flex;flex-direction:column;gap:9px;">
                  ${filteredNotes.length ? filteredNotes.map((n) => `
                    <div class="panel-card" style="padding:13px 15px;">
                      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;flex-wrap:wrap;">
                        <div>
                          <div style="font-size:14px;font-weight:800;display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                            <span>${n.favorite ? '⭐' : '📝'} ${n.title}</span>
                            <span class="tag-pill ${n.tag === '易错陷阱' ? 'trap' : n.tag === '课堂疑问' ? 'ask' : n.tag === '待复习' ? 'rev' : ''}">${n.tag}</span>
                            <span class="nav-badge ${n.anchorType === '3d' ? '' : 'gis'}">${n.moduleName}</span>
                          </div>
                          ${n.anchorLabel ? `<div style="font-size:11.5px;color:var(--accent);margin-top:3px">📍 精准锚点：${n.anchorLabel}</div>` : ''}
                        </div>
                        <div style="display:flex;gap:5px;flex-shrink:0;">
                          <button class="btn btn-primary btn-sm" data-go-note="${n.id}">🚀 飞回原 3D/地图点</button>
                          <button class="btn btn-sm" data-ed-note="${n.id}">✏️ 编辑</button>
                          <button class="btn btn-sm" data-dl-note="${n.id}">删除</button>
                        </div>
                      </div>
                      <div style="font-size:12.5px;color:var(--text-secondary);line-height:1.65;margin-top:8px;white-space:pre-wrap">${n.body || '（暂无详细正文，点击编辑补充）'}</div>
                      <div style="font-size:10.5px;color:var(--text-muted);margin-top:6px">记录时间：${n.createdAt}</div>
                    </div>`).join('') : '<div class="panel-card" style="padding:36px;text-align:center;color:var(--text-muted)">暂无匹配笔记。进入任意 3D 模型或 GIS 地图，点顶部「📍 定点打笔记」直接点击模型表面即可打下你的第一枚专属笔记钉！</div>'}
                </div>
              ` : `
                <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(270px,1fr));gap:10px;">
                  ${favs.length ? favs.map((f) => `
                    <div class="panel-card" style="padding:13px 14px;display:flex;flex-direction:column;justify-content:space-between;gap:8px;">
                      <div>
                        <div style="font-size:13px;font-weight:800;margin-bottom:4px">⭐ ${f.title}</div>
                        <div style="display:flex;gap:5px;margin-bottom:6px"><span class="nav-badge gis">${f.moduleName}</span><span class="tag-pill">${f.tag}</span></div>
                        <div style="font-size:11.8px;color:var(--text-secondary);line-height:1.5">${f.summary || ''}</div>
                      </div>
                      <div style="display:flex;gap:6px;padding-top:6px;border-top:1px dashed var(--border)">
                        <button class="btn btn-primary btn-sm" data-go-fav="${f.id}" style="flex:1">🚀 还原此视角/板块</button>
                        <button class="btn btn-sm" data-dl-fav="${f.id}">移除</button>
                      </div>
                    </div>`).join('') : '<div class="panel-card" style="padding:36px;text-align:center;color:var(--text-muted);grid-column:1/-1">收藏夹为空：在任意 3D/GIS 页面点击顶部「⭐ 收藏」即可保存当前 3D 视角与重点考点！</div>'}
                </div>
              `}
            </div>
          </div>`;

        stageEl.querySelector('#mw-new-note').onclick = () => U.openNoteEditorModal({ moduleId: 'my-workspace', moduleName: '全局地理笔记', anchorType: 'general' });
        stageEl.querySelector('#mw-switch-acct').onclick = () => U.openAccountModal();
        stageEl.querySelector('#mw-exp-md').onclick = () => {
          const md = U.exportNotesMarkdown();
          const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
          const a = document.createElement('a');
          a.href = URL.createObjectURL(blob);
          a.download = `${prof.name.replace(/\s+/g, '_')}_个人地理精细笔记.md`;
          a.click();
          setTimeout(() => URL.revokeObjectURL(a.href), 1500);
          window.GeoLab.toast('⬇️ 已导出个人 Markdown 复习笔记！');
        };
        stageEl.querySelectorAll('#mw-tabs [data-vt]').forEach((b) => { b.onclick = () => { state.viewTab = b.dataset.vt; renderAll(); }; });
        stageEl.querySelectorAll('[data-tf]').forEach((b) => { b.onclick = () => { state.tagFilter = b.dataset.tf; renderAll(); }; });

        stageEl.querySelectorAll('[data-go-note]').forEach((b) => {
          b.onclick = () => {
            const n = notes.find((x) => x.id === b.dataset.goNote);
            if (n) window.GeoLab.jumpToAnchor(n);
          };
        });
        stageEl.querySelectorAll('[data-ed-note]').forEach((b) => {
          b.onclick = () => {
            const n = notes.find((x) => x.id === b.dataset.edNote);
            if (n) U.openNoteEditorModal(n);
          };
        });
        stageEl.querySelectorAll('[data-dl-note]').forEach((b) => {
          b.onclick = () => U.deleteNote(b.dataset.dlNote);
        });
        stageEl.querySelectorAll('[data-go-fav]').forEach((b) => {
          b.onclick = () => {
            const f = favs.find((x) => x.id === b.dataset.goFav);
            if (f) window.GeoLab.jumpToAnchor(f);
          };
        });
        stageEl.querySelectorAll('[data-dl-fav]').forEach((b) => {
          b.onclick = () => U.deleteFavorite(b.dataset.dlFav);
        });

        // Right Inspector: Quick Search + Module Filter + Backup
        inspectorEl.innerHTML = `
          <div class="panel-card">
            <div class="panel-title"><span>🔍 检索我的个人笔记</span></div>
            <input id="mw-search" class="studio-input" value="${state.search}" placeholder="搜关键词，如：红壤 / 夏至 / 顺德 / 易错..." style="margin-bottom:8px"/>
            <div class="control-label"><span>按板块筛选</span></div>
            <select id="mw-mod-sel" class="studio-input" style="font-size:12px">
              <option value="ALL">全部板块</option>
              <option value="earth-motion-3d" ${state.modFilter === 'earth-motion-3d' ? 'selected' : ''}>🌍 地球运动 3D</option>
              <option value="tectonics-3d" ${state.modFilter === 'tectonics-3d' ? 'selected' : ''}>🌋 地壳运动 3D</option>
              <option value="soil-profile-3d" ${state.modFilter === 'soil-profile-3d' ? 'selected' : ''}>🌱 土壤剖面 3D</option>
              <option value="atmosphere-ocean-3d" ${state.modFilter === 'atmosphere-ocean-3d' ? 'selected' : ''}>🌪️ 大气与海气 3D</option>
              <option value="biomes-river-3d" ${state.modFilter === 'biomes-river-3d' ? 'selected' : ''}>🏔️ 垂直带谱与河流 3D</option>
              <option value="gis-overlay" ${state.modFilter === 'gis-overlay' ? 'selected' : ''}>🗺️ 中国北斗 GIS 叠图</option>
              <option value="world-geography" ${state.modFilter === 'world-geography' ? 'selected' : ''}>🌐 世界地理 12分区</option>
              <option value="exam-sim-studio" ${state.modFilter === 'exam-sim-studio' ? 'selected' : ''}>⚡ 陌生真题动态演武</option>
              <option value="exam-sandbox-hub" ${state.modFilter === 'exam-sandbox-hub' ? 'selected' : ''}>🧠 导图 × 因果沙盘</option>
            </select>
          </div>

          <div class="panel-card">
            <div class="panel-title"><span>💡 3D 模型精细笔记怎么玩？</span></div>
            <ol style="font-size:11.8px;color:var(--text-secondary);line-height:1.65;padding-left:16px">
              <li>打开任意 <strong>3D 板块</strong>（如地球运动 / 土壤剖面 / 地壳运动）或 <strong>GIS 地图</strong>；</li>
              <li>点击页面右上角 <strong>「📍 定点打笔记」</strong>（鼠标变成十字准星）；</li>
              <li>直接点击 3D 模型表面或地图的<strong>任意精确位置</strong>，写下你的笔记并打标签；</li>
              <li>系统立刻在该点打下<strong>立体金色笔记钉</strong>（地球自转也会跟着转），并记住当时的视角；下次在这里点 <strong>「🚀 飞回原 3D/地图点」</strong> 一键复原！</li>
            </ol>
          </div>

          <div class="panel-card">
            <div class="panel-title"><span>💾 个人账户数据备份</span></div>
            <button class="btn btn-sm" id="mw-dl-json" style="width:100%">📦 导出当前账户完整档案 (.json)</button>
          </div>`;

        const sIn = inspectorEl.querySelector('#mw-search');
        sIn.oninput = (e) => {
          state.search = e.target.value;
          const p = e.target.selectionStart;
          renderAll();
          const nx = inspectorEl.querySelector('#mw-search');
          if (nx) { nx.focus(); nx.setSelectionRange(p, p); }
        };
        inspectorEl.querySelector('#mw-mod-sel').onchange = (e) => { state.modFilter = e.target.value; renderAll(); };
        inspectorEl.querySelector('#mw-dl-json').onclick = () => {
          const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json;charset=utf-8' });
          const a = document.createElement('a');
          a.href = URL.createObjectURL(blob);
          a.download = `geolab_account_${prof.id}.json`;
          a.click();
          window.GeoLab.toast('已导出个人完整学习档案 JSON！');
        };
      }

      const unsub = window.GeoLabUser.onChange(renderAll);
      window.GeoLab.bindLiveCustomizer({
        moduleId: 'my-workspace',
        moduleName: '我的学习档案',
        placeholder: '如：导出Markdown / 切换账户 / 查看收藏夹 / 筛选易错陷阱',
        quickChips: [
          { label: '🔄 切换/注册账号', cmd: '切换账户' },
          { label: '⚠️ 只看易错陷阱', cmd: '筛选易错陷阱' },
          { label: '⭐ 看我的收藏夹', cmd: '打开收藏夹' },
          { label: '⬇️ 导出笔记 MD', cmd: '导出笔记' },
        ],
        onCommand: (text) => {
          if (/切换|登录|注册|账户/.test(text)) { window.GeoLabUser.openAccountModal(); return { handled: true, msg: '👤 已打开个人账户登录与切换窗' }; }
          if (/收藏/.test(text)) { state.viewTab = 'favorites'; renderAll(); return { handled: true, msg: '⭐ 已切换至我的收藏夹' }; }
          if (/易错/.test(text)) { state.viewTab = 'notes'; state.tagFilter = '易错陷阱'; renderAll(); return { handled: true, msg: '⚠️ 已筛选「易错陷阱」笔记' }; }
          if (/导出/.test(text)) { stageEl.querySelector('#mw-exp-md').click(); return { handled: true, msg: '⬇️ 已触发 Markdown 复习笔记导出' }; }
          return { handled: false };
        },
      });

      renderAll();
      return () => unsub();
    },
  });
})();
