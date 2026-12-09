/* Decoupled Lightweight Bridge: GeoLab <-> User's NotebookLM Notebook & Studio (Zero tight coupling; reserves future API / nlm-hub adapter slot!) */
(function () {
  const DEFAULT_NOTEBOOK_URL = 'https://notebook.google.com/notebook/e5148eac-af4d-468d-b99f-9fc0bd2be70d';
  const URL_KEY = 'geolab_nlm_notebook_url_v1';

  function getNotebookUrl() {
    return localStorage.getItem(URL_KEY) || DEFAULT_NOTEBOOK_URL;
  }
  function setNotebookUrl(u) {
    localStorage.setItem(URL_KEY, (u || '').trim() || DEFAULT_NOTEBOOK_URL);
  }

  function buildIncrementalMarkdown(onlyDoubtsAndTraps = false) {
    const U = window.GeoLabUser;
    const data = U ? U.getData() : { profile: { id: 'guest', name: '地理学习者' }, notes: [], favorites: [] };
    const prof = data.profile;
    const allNotes = data.notes || [];
    const notes = onlyDoubtsAndTraps
      ? allNotes.filter((n) => ['易错陷阱', '课堂疑问', '待复习'].includes(n.tag))
      : allNotes;

    const lines = [
      `# 📓 ${prof.name} · GeoLab 动态学习增量疑惑与错题源（同步至 NotebookLM）`,
      `> 生成时间：${new Date().toLocaleString('zh-CN')} · 来源平台：GeoLab 高中地理可视化工作台`,
      `> 用途：直接上传或粘贴进你的 NotebookLM 地理笔记本，与原 4 本人教版/北斗地图教材联合追问、查漏补缺与生成专题复习！`,
      '',
      '---',
      '',
      `## 一、3D 模型与 GIS 地图定点疑惑 / 错题记录（共 ${notes.length} 条）`,
      '',
    ];
    if (!notes.length) {
      lines.push('（当前筛选条件下暂无笔记，可先在 GeoLab 任意 3D/GIS 画面点击「📍 定点打笔记」记录疑惑点！）', '');
    } else {
      notes.forEach((n, i) => {
        lines.push(`### ${i + 1}. 【${n.tag}】${n.title}`);
        lines.push(`- **所属模块**：${n.moduleName}${n.anchorLabel ? `（精准位置：${n.anchorLabel}）` : ''}`);
        if (n.latLon) lines.push(`- **经纬度锚点**：${n.latLon[1].toFixed(2)}°E, ${n.latLon[0].toFixed(2)}°N`);
        lines.push(`- **我的记录与疑惑**：${n.body || '（待结合教材深化）'}`);
        lines.push('');
      });
    }

    // Include saved unseen exam questions if any
    let savedSims = [];
    try { savedSims = JSON.parse(localStorage.getItem('geolab_saved_exam_sims_v1') || '[]'); } catch {}
    if (savedSims.length) {
      lines.push(`## 二、我在 GeoLab 演武过的陌生真题清单（共 ${savedSims.length} 道）`, '');
      savedSims.slice(0, 12).forEach((s, i) => {
        lines.push(`${i + 1}. **${s.title}**（${s.tag || '新题'}）`);
        lines.push(`   - 题干情境：${(s.examPrompt || '').slice(0, 180)}`);
        lines.push(`   - 本质破译：${s.decode || ''}`);
      });
      lines.push('');
    }
    return lines.join('\n');
  }

  const NLM_PROMPTS = [
    {
      label: '🔍 结合教材答我的 3D 疑问',
      text: '请严格结合我刚同步进来的《GeoLab 疑惑与错题增量包》以及原 4 本高中地理教材/北斗地图册，逐条解答我标注的「课堂疑问」与「易错陷阱」，每条给出：① 教材原话/原理溯源 ② 易混淆反常辨析 ③ 广东新高考综合题标准采分句式。',
    },
    {
      label: '⚡ 让 NotebookLM 输出 3D 演示剧本 JSON',
      text: '请针对我提问的这道陌生高考地理题，结合当前笔记本来源，输出一段可直接粘贴进 GeoLab「⚡ 陌生真题动态演武场」运行的纯 JSON（字段：title, tag, engine[orographic_foehn|estuary_saltwedge|aeolian_dune|fluvial_evolution|cryosphere_permafrost|karst_coastal|universal_dsl], decode, stages[4条含title和caption], chain{el,pr,rs,hm}, trap, dsl{terrainColor,flowColor,accentColor,nodeLabels[3条]}）。',
    },
    {
      label: '🗺️ 让 NotebookLM 生成增量 GIS/白底考题',
      text: '请基于我近期在 GeoLab 标记的薄弱知识点，为我设计 3 道广东新高考风格的区域叠图综合追问题，并指明应该在北斗白底图上重点勾画哪几条经纬线、山脉、河流与洋流进行对比记忆。',
    },
  ];

  function openBridgeModal() {
    let modal = document.getElementById('geolab-nlm-modal');
    if (modal) modal.remove();
    const curUrl = getNotebookUrl();
    const prof = window.GeoLabUser ? window.GeoLabUser.getProfile() : { id: 'user', name: '当前账户' };

    modal = document.createElement('div');
    modal.id = 'geolab-nlm-modal';
    modal.className = 'geolab-modal-backdrop';
    modal.innerHTML = `
      <div class="geolab-modal-card" style="max-width:560px;">
        <div class="geolab-modal-head">
          <strong>🔗 NotebookLM & Studio 双向联动桥（独立轻插件）</strong>
          <button class="btn btn-sm" id="nlm-close">✕</button>
        </div>

        <!-- Bound Notebook URL -->
        <div style="padding:10px 12px;border-radius:10px;background:var(--bg-subtle);border:1px solid var(--border);margin-bottom:12px;">
          <div style="font-size:11.5px;font-weight:700;margin-bottom:5px;display:flex;justify-content:space-between;align-items:center">
            <span>📘 已绑定的 NotebookLM 地理笔记本</span>
            <a id="nlm-open-link" href="${curUrl}" target="_blank" rel="noopener" class="btn btn-primary btn-sm" style="text-decoration:none;padding:3px 9px;font-size:11px">🚀 打开 NotebookLM & Studio ↗</a>
          </div>
          <div style="display:flex;gap:5px;">
            <input id="nlm-url-in" class="studio-input" value="${curUrl}" placeholder="粘贴你的 NotebookLM 笔记本网址..." style="font-size:11.5px"/>
            <button class="btn btn-sm" id="nlm-url-save" style="white-space:nowrap">保存绑定</button>
          </div>
        </div>

        <!-- Direction 1: GeoLab -> NotebookLM -->
        <div style="padding:10px 12px;border-radius:10px;border:1px solid var(--border);margin-bottom:12px;">
          <div style="font-size:12.5px;font-weight:800;color:var(--accent);margin-bottom:5px">📤 方向一：把我的 3D 疑惑/错题/新题喂给 NotebookLM 叠加</div>
          <div style="font-size:11.5px;color:var(--text-secondary);line-height:1.5;margin-bottom:8px">
            一键把 <strong>${prof.name}</strong> 的定点笔记与陌生真题打包成标准 <code>.md</code> 增量源，自动落盘至 <code>outputs/同步至NotebookLM_增量笔记箱/</code> 并同步复制到剪贴板，直接拖进 NotebookLM 即可与原教材联合追问！
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button class="btn btn-primary btn-sm" id="nlm-push-all">📤 同步全部笔记+真题 (.md 落盘+复制)</button>
            <button class="btn btn-sm" id="nlm-push-err">⚠️ 仅导出「疑问与易错陷阱」</button>
            <button class="btn btn-sm" id="nlm-copy-pep1">📘 复制人教版必修一全六章教材源</button>
          </div>
          <div id="nlm-push-status" style="font-size:11px;color:#059669;margin-top:6px"></div>
        </div>

        <!-- Direction 2: NotebookLM -> GeoLab -->
        <div style="padding:10px 12px;border-radius:10px;border:1px solid var(--border);margin-bottom:12px;">
          <div style="font-size:12.5px;font-weight:800;color:#7c3aed;margin-bottom:5px">📥 方向二：把 NotebookLM / Studio 解答拉回 GeoLab 变成动态演示</div>
          <div style="font-size:11px;color:var(--text-muted);margin-bottom:6px">先点下方复制专属联动提示词去问 NotebookLM，再把回答粘进下方框：</div>
          <div class="chip-grid" style="margin-bottom:7px" id="nlm-prompt-chips">
            ${NLM_PROMPTS.map((p, i) => `<button class="btn-chip" data-npi="${i}" style="font-size:10.5px">${p.label}</button>`).join('')}
          </div>
          <textarea id="nlm-import-box" class="studio-input" rows="3" style="resize:vertical;font-family:inherit;margin-bottom:7px" placeholder="粘贴 NotebookLM 的深度回答文本，或粘贴它生成的 GeoSimDSL 3D 剧本 JSON..."></textarea>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button class="btn btn-primary btn-sm" id="nlm-to-3d">⚡ 立刻转成 3D 动态演武</button>
            <button class="btn btn-sm" id="nlm-to-note">📝 存入我的个人复盘笔记</button>
          </div>
        </div>

        <!-- Reserved Future Adapter Slot (Cleanly Decoupled!) -->
        <div style="padding:8px 11px;border-radius:8px;background:rgba(148,163,184,0.1);font-size:11px;color:var(--text-muted);line-height:1.5">
          <strong>🔌 未来扩展预留槽（完全解耦不影响当前迭代）：</strong>当前运行 <code>模式A · 轻量直连桥</code>。后续您随时可在此插件内一键挂载 <code>本机 nlm-hub 全自动队列同步</code> 或 <code>外部大模型 / 官方 Enterprise API Key</code>，无需改动任何现有 3D/GIS/白底图模块。
        </div>
      </div>`;
    document.body.appendChild(modal);

    const close = () => modal.remove();
    modal.querySelector('#nlm-close').onclick = close;
    modal.onclick = (e) => { if (e.target === modal) close(); };

    modal.querySelector('#nlm-url-save').onclick = () => {
      const u = modal.querySelector('#nlm-url-in').value.trim();
      setNotebookUrl(u);
      modal.querySelector('#nlm-open-link').href = getNotebookUrl();
      window.GeoLab.toast('✅ 已更新绑定的 NotebookLM 笔记本链接');
    };

    async function exportBundle(onlyErr) {
      const md = buildIncrementalMarkdown(onlyErr);
      window.GeoLab.copyText(md, '已复制 NotebookLM 增量来源 Markdown！');
      const statusEl = modal.querySelector('#nlm-push-status');
      try {
        const res = await fetch('/api/export-nlm-bundle', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ accountId: prof.id, markdown: md }),
        });
        const j = await res.json();
        if (j && j.ok) {
          statusEl.textContent = `✅ 已同步写入硬盘：outputs/同步至NotebookLM_增量笔记箱/${j.filename}（同时已复制到剪贴板，可直接拖入或粘入 NotebookLM！）`;
          return;
        }
      } catch {}
      statusEl.textContent = '✅ 已复制到剪贴板！点击右上角「🚀 打开 NotebookLM」粘贴为新 Source / Note 即可叠加。';
    }

    modal.querySelector('#nlm-push-all').onclick = () => exportBundle(false);
    modal.querySelector('#nlm-push-err').onclick = () => exportBundle(true);
    modal.querySelector('#nlm-copy-pep1').onclick = async () => {
      try {
        const r = await fetch('./data/sources/' + encodeURIComponent('人教版高中地理_必修第一册_全六章完整知识与图示源.md'));
        const txt = await r.text();
        window.GeoLab.copyText(txt, '📘 已复制《人教版高中地理·必修第一册》全六章资料源，可直接粘进 NotebookLM Sources！');
        modal.querySelector('#nlm-push-status').textContent = '✅ 已复制人教版必修一全六章知识源（同步存档于 data/sources/ 与 outputs/同步至NotebookLM_增量笔记箱/）';
      } catch {
        window.GeoLab.toast('读取本地教材源失败，请从 outputs/同步至NotebookLM_增量笔记箱/ 拖入');
      }
    };

    modal.querySelectorAll('#nlm-prompt-chips [data-npi]').forEach((b) => {
      b.onclick = () => window.GeoLab.copyText(NLM_PROMPTS[Number(b.dataset.npi)].text, '已复制 NotebookLM 联动提问提示词！');
    });

    modal.querySelector('#nlm-to-3d').onclick = () => {
      const raw = modal.querySelector('#nlm-import-box').value.trim();
      if (!raw) { window.GeoLab.toast('请先粘贴 NotebookLM 的回答或 JSON 剧本'); return; }
      // Extract JSON block if wrapped in ```json ... ```
      const m = raw.match(/```(?:json)?\s*([\s\S]*?)```/);
      const payload = m ? m[1].trim() : raw;
      close();
      window.GeoLab.activateModule('exam-sim-studio');
      setTimeout(() => {
        const qBox = document.getElementById('exsim-q-in');
        const goBtn = document.getElementById('exsim-analyze');
        if (qBox && goBtn) { qBox.value = payload; goBtn.click(); }
      }, 180);
    };

    modal.querySelector('#nlm-to-note').onclick = () => {
      const raw = modal.querySelector('#nlm-import-box').value.trim();
      if (!raw) { window.GeoLab.toast('请先粘贴 NotebookLM 复盘解答内容'); return; }
      if (window.GeoLabUser) {
        window.GeoLabUser.addNote({
          moduleId: 'exam-sandbox-hub',
          moduleName: 'NotebookLM 联动复盘',
          anchorType: 'node',
          anchorLabel: '来自 NotebookLM 跨书深度解答',
          title: `NotebookLM 复盘：${raw.replace(/[#*`>\r\n]+/g, ' ').trim().slice(0, 22)}`,
          body: raw,
          tag: '核心考点',
          favorite: true,
        });
        window.GeoLab.toast('📝 已将 NotebookLM 解答沉淀入「我的学习档案」！');
        close();
      }
    };
  }

  window.addEventListener('DOMContentLoaded', () => {
    const btn = document.getElementById('nav-open-nlm-bridge');
    if (btn) btn.onclick = openBridgeModal;
  });

  window.GeoLabNlmBridge = {
    open: openBridgeModal,
    buildIncrementalMarkdown,
    getNotebookUrl,
  };
})();
