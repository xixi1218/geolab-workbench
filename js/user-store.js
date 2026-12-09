/* GeoLab Personal Account, Per-User Study Notes (3D/GIS Surface-Anchored), Favorites & Disk Sync Store */
(function () {
  const ACTIVE_USER_KEY = 'geolab_active_account_id_v1';
  const ACCOUNTS_INDEX_KEY = 'geolab_accounts_index_v1';
  const USER_DATA_PREFIX = 'geolab_user_data_v1_';

  const DEFAULT_ACCOUNTS = [
    { id: 'student_demo', name: '高三学生 · 备考空间', role: 'student', avatar: '🎓', bio: '新高考地理冲刺 · 个人错题与 3D 笔记空间' },
    { id: 'teacher_demo', name: '地理教研 · 课堂演示', role: 'teacher', avatar: '🧑‍🏫', bio: '课堂演示备课 · 专题教案与定点标注库' },
  ];

  function createStarterData(profile) {
    const isStudent = profile.role === 'student';
    return {
      profile,
      updatedAt: new Date().toLocaleString('zh-CN'),
      notes: isStudent ? [
        {
          id: 'seed_n1',
          moduleId: 'earth-motion-3d',
          moduleName: '地球运动 3D',
          anchorType: '3d',
          anchorLabel: '北回归线 · 广东汕头/广州附近',
          pos3d: [-0.73, 0.80, -1.72],
          camPos: [0, 4.4, 10.8],
          camTarget: [0, 0, 0],
          title: '夏至日北回归线正午直射 (H=90°)',
          body: '6月22日太阳直射 23°26′N，广东汕头、广州从化正午太阳高度达 90°（立竿无影）；此日之后直射点南移，北半球昼仍长于夜但昼渐短！',
          tag: '核心考点',
          favorite: true,
          createdAt: '示例预置',
        },
        {
          id: 'seed_n2',
          moduleId: 'soil-profile-3d',
          moduleName: '土壤剖面 3D',
          anchorType: '3d',
          anchorLabel: 'B 层 · 淀积层',
          pos3d: [1.15, -0.35, 1.15],
          camPos: [7.2, 4.2, 8.2],
          camTarget: [0, 0.2, 0],
          title: '易错：广东红壤为什么比东北黑土贫瘠？',
          body: '高温多雨导致微生物分解极快 + 强淋溶把盐基离子冲走，铁铝氧化物在 B 层富集呈酸性粘重红壤。改良办法：增施有机肥 + 撒熟石灰中和酸性 + 掺沙改良透气性。',
          tag: '易错陷阱',
          favorite: true,
          createdAt: '示例预置',
        },
      ] : [
        {
          id: 'seed_t1',
          moduleId: 'gis-overlay',
          moduleName: '真底图 GIS 叠图',
          anchorType: 'gis',
          anchorLabel: '22.84°N, 113.29°E 顺德家具五镇',
          latLon: [22.84, 113.29],
          title: '课堂提问：顺德本地无林为何成全国最大家具基地？',
          body: '引导学生观察珠三角水网与五镇分工（龙江造/乐从销/伦教机械/勒流五金/容桂涂料），核心是“极低交易成本 + 专业化协作网络 + 港口原料输入”。',
          tag: '核心考点',
          favorite: true,
          createdAt: '示例预置',
        },
      ],
      favorites: isStudent ? [
        {
          id: 'seed_f1',
          moduleId: 'earth-motion-3d',
          moduleName: '地球运动 3D',
          title: '夏至日 3D 高对比经纬网与七大洲视角',
          summary: '含 120°E 北京时间、0°/180° 经线与北回归线直射点标注',
          tag: '3D视角收藏',
          camPos: [0, 4.4, 10.8],
          camTarget: [0, 0, 0],
          createdAt: '示例预置',
        },
      ] : [],
      quizSolved: {},
    };
  }

  let accountsList = [];
  let currentUserId = localStorage.getItem(ACTIVE_USER_KEY) || DEFAULT_ACCOUNTS[0].id;
  let currentData = null;
  let pickMode = false;
  const listeners = new Set();

  function emitChange(reason = 'update') {
    listeners.forEach((fn) => { try { fn(currentData, reason); } catch (e) { console.warn(e); } });
    renderAccountWidgets();
  }

  function loadAccountsIndex() {
    try {
      const saved = JSON.parse(localStorage.getItem(ACCOUNTS_INDEX_KEY) || '[]');
      const map = new Map();
      DEFAULT_ACCOUNTS.forEach((a) => map.set(a.id, a));
      (Array.isArray(saved) ? saved : []).forEach((a) => { if (a && a.id) map.set(a.id, a); });
      accountsList = Array.from(map.values());
    } catch {
      accountsList = [...DEFAULT_ACCOUNTS];
    }
    localStorage.setItem(ACCOUNTS_INDEX_KEY, JSON.stringify(accountsList));
  }

  function loadLocalUserData(uid) {
    const prof = accountsList.find((a) => a.id === uid) || DEFAULT_ACCOUNTS[0];
    try {
      const raw = localStorage.getItem(USER_DATA_PREFIX + uid);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.profile) return parsed;
      }
    } catch {}
    const fresh = createStarterData(prof);
    localStorage.setItem(USER_DATA_PREFIX + uid, JSON.stringify(fresh));
    return fresh;
  }

  async function syncToDisk(uid, data) {
    if (window.location.protocol === 'file:' || window.__GEOLAB_STANDALONE__) return;
    try {
      await fetch(`/api/user-data/${encodeURIComponent(uid)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
    } catch {}
  }

  async function pullFromDisk(uid) {
    if (window.location.protocol === 'file:' || window.__GEOLAB_STANDALONE__) return;
    try {
      const res = await fetch(`/api/user-data/${encodeURIComponent(uid)}`);
      const j = await res.json();
      if (j && j.ok && j.found && j.data && j.data.profile) {
        currentData = j.data;
        localStorage.setItem(USER_DATA_PREFIX + uid, JSON.stringify(currentData));
        emitChange('sync');
      } else if (currentData) {
        syncToDisk(uid, currentData);
      }
    } catch {}
  }

  function saveCurrent(reason = 'update') {
    if (!currentData) return;
    currentData.updatedAt = new Date().toLocaleString('zh-CN');
    localStorage.setItem(USER_DATA_PREFIX + currentUserId, JSON.stringify(currentData));
    syncToDisk(currentUserId, currentData);
    emitChange(reason);
  }

  async function switchAccount(uid) {
    currentUserId = uid;
    localStorage.setItem(ACTIVE_USER_KEY, uid);
    currentData = loadLocalUserData(uid);
    pickMode = false;
    emitChange('account-switch');
    await pullFromDisk(uid);
    if (window.GeoLab && window.GeoLab.toast) {
      window.GeoLab.toast(`👤 已登录个人空间：${currentData.profile.name}`);
    }
  }

  async function registerAccount({ name, role, avatar, bio }) {
    const cleanName = (name || '').trim();
    if (!cleanName) return null;
    const id = 'user_' + cleanName.replace(/[^a-zA-Z0-9\u4e00-\u9fa5]/g, '') + '_' + String(Date.now()).slice(-4);
    const profile = {
      id,
      name: cleanName,
      role: role || 'student',
      avatar: avatar || (role === 'teacher' ? '🧑‍🏫' : '🎓'),
      bio: (bio || (role === 'teacher' ? '教师个人地理教学与备课工作台' : '个人地理学习笔记与错题冲刺空间')).trim(),
    };
    accountsList.push(profile);
    localStorage.setItem(ACCOUNTS_INDEX_KEY, JSON.stringify(accountsList));
    const fresh = createStarterData(profile);
    localStorage.setItem(USER_DATA_PREFIX + id, JSON.stringify(fresh));
    await syncToDisk(id, fresh);
    await switchAccount(id);
    return profile;
  }

  // Notes & Favorites CRUD
  function addNote(noteObj) {
    const item = {
      id: 'note_' + Date.now() + '_' + Math.floor(Math.random() * 999),
      moduleId: noteObj.moduleId || (window.GeoLab && window.GeoLab.getActiveId ? window.GeoLab.getActiveId() : 'general'),
      moduleName: noteObj.moduleName || '地理工作台',
      anchorType: noteObj.anchorType || 'general',
      anchorLabel: noteObj.anchorLabel || '',
      pos3d: noteObj.pos3d || null,
      camPos: noteObj.camPos || null,
      camTarget: noteObj.camTarget || null,
      latLon: noteObj.latLon || null,
      title: (noteObj.title || '课堂精细笔记').trim(),
      body: (noteObj.body || '').trim(),
      tag: noteObj.tag || '核心考点',
      favorite: !!noteObj.favorite,
      createdAt: new Date().toLocaleString('zh-CN'),
    };
    currentData.notes.unshift(item);
    if (item.favorite) {
      addFavorite({
        moduleId: item.moduleId,
        moduleName: item.moduleName,
        title: `📝 ${item.title}`,
        summary: item.body.slice(0, 80) || item.anchorLabel,
        tag: item.tag,
        camPos: item.camPos,
        camTarget: item.camTarget,
        latLon: item.latLon,
        noteId: item.id,
      }, true);
    }
    saveCurrent('note-add');
    return item;
  }

  function updateNote(id, patch) {
    const n = currentData.notes.find((x) => x.id === id);
    if (!n) return null;
    Object.assign(n, patch, { updatedAt: new Date().toLocaleString('zh-CN') });
    saveCurrent('note-edit');
    return n;
  }

  function deleteNote(id) {
    currentData.notes = currentData.notes.filter((x) => x.id !== id);
    saveCurrent('note-del');
  }

  function addFavorite(favObj, silent = false) {
    const item = {
      id: 'fav_' + Date.now() + '_' + Math.floor(Math.random() * 999),
      moduleId: favObj.moduleId || 'general',
      moduleName: favObj.moduleName || '地理工作台',
      title: (favObj.title || '收藏视角').trim(),
      summary: (favObj.summary || '').trim(),
      tag: favObj.tag || '精选收藏',
      camPos: favObj.camPos || null,
      camTarget: favObj.camTarget || null,
      latLon: favObj.latLon || null,
      noteId: favObj.noteId || null,
      createdAt: new Date().toLocaleString('zh-CN'),
    };
    currentData.favorites.unshift(item);
    if (!silent) saveCurrent('fav-add');
    return item;
  }

  function deleteFavorite(id) {
    currentData.favorites = currentData.favorites.filter((x) => x.id !== id);
    saveCurrent('fav-del');
  }

  function recordQuizResult(caseId, correct) {
    if (!currentData.quizSolved) currentData.quizSolved = {};
    const prev = currentData.quizSolved[caseId] || { correct: false, attempts: 0 };
    currentData.quizSolved[caseId] = { correct: prev.correct || correct, attempts: prev.attempts + 1 };
    saveCurrent('quiz-update');
  }

  function exportNotesMarkdown() {
    const prof = currentData.profile;
    const lines = [
      `# 📓 ${prof.name} · 个人高中地理精细化学习笔记`,
      `> 角色：${prof.role === 'teacher' ? '教师备课端' : '学生冲刺端'} · 导出时间：${new Date().toLocaleString('zh-CN')}`,
      `> 共沉淀 **${currentData.notes.length}** 条精细笔记 · **${currentData.favorites.length}** 条精选收藏`,
      '',
      '---',
      '',
      '## 一、我的 3D / GIS 定点与专题笔记',
      '',
    ];
    currentData.notes.forEach((n, i) => {
      lines.push(`### ${i + 1}. [${n.tag}] ${n.title} ${n.favorite ? '⭐' : ''}`);
      lines.push(`- **所属模块**：${n.moduleName}${n.anchorLabel ? ` · 锚点：\`${n.anchorLabel}\`` : ''}`);
      if (n.latLon) lines.push(`- **地图经纬度**：\`${n.latLon[1].toFixed(2)}°E, ${n.latLon[0].toFixed(2)}°N\``);
      if (n.pos3d) lines.push(`- **3D 空间坐标**：\`(${n.pos3d.map((v) => v.toFixed(2)).join(', ')})\``);
      lines.push(`- **笔记内容**：${n.body || '（无补充正文）'}`);
      lines.push(`- **记录时间**：${n.createdAt}`);
      lines.push('');
    });
    if (currentData.favorites.length) {
      lines.push('## 二、我的收藏夹（视角 / 考点 / 错题）', '');
      currentData.favorites.forEach((f, i) => {
        lines.push(`${i + 1}. **【${f.moduleName} · ${f.tag}】${f.title}** — ${f.summary}`);
      });
    }
    return lines.join('\n');
  }

  // --- UI Modals: Account Login/Switch Modal + Point-Note Editor Modal ---
  function openAccountModal() {
    let modal = document.getElementById('geolab-account-modal');
    if (modal) modal.remove();
    modal = document.createElement('div');
    modal.id = 'geolab-account-modal';
    modal.className = 'geolab-modal-backdrop';
    modal.innerHTML = `
      <div class="geolab-modal-card">
        <div class="geolab-modal-head">
          <strong>👤 个人学习/工作账户登录与切换（数据按账户独立落盘）</strong>
          <button class="btn btn-sm" id="acct-close">✕</button>
        </div>
        <div style="font-size:12px;color:var(--text-secondary);margin-bottom:10px;line-height:1.5">
          切换不同个人账户后，您的 <strong>3D 定点笔记、GIS 坐标笔记、视角收藏夹、沙盘闯关进度</strong> 都会完全独立隔离并同步保存至本地 <code>data/users/&lt;账户&gt;.json</code>。
        </div>
        <div style="display:flex;flex-direction:column;gap:6px;margin-bottom:14px;" id="acct-list">
          ${accountsList.map((a) => `
            <div class="acct-row ${a.id === currentUserId ? 'active' : ''}" data-uid="${a.id}">
              <div style="display:flex;align-items:center;gap:10px;">
                <span style="font-size:22px">${a.avatar || '🎓'}</span>
                <div>
                  <div style="font-weight:700;font-size:13px">${a.name} <span class="nav-badge ${a.role === 'teacher' ? 'studio' : 'gis'}">${a.role === 'teacher' ? '教师端' : '学生端'}</span></div>
                  <div style="font-size:11px;color:var(--text-muted)">${a.bio || ''}</div>
                </div>
              </div>
              <button class="btn btn-sm ${a.id === currentUserId ? 'btn-primary' : ''}">${a.id === currentUserId ? '✓ 当前已登录' : '登录切换'}</button>
            </div>`).join('')}
        </div>
        <div style="border-top:1px solid var(--border);padding-top:12px;">
          <div style="font-weight:700;font-size:12.5px;margin-bottom:8px">➕ 注册新的个人学习/教研账号</div>
          <div style="display:grid;grid-template-columns:1fr 110px;gap:6px;margin-bottom:6px;">
            <input id="new-acct-name" class="studio-input" placeholder="输入姓名或昵称，如：高三1班-林同学 / 张老师" />
            <select id="new-acct-role" class="studio-input">
              <option value="student">🎓 学生端</option>
              <option value="teacher">🧑‍🏫 教师端</option>
            </select>
          </div>
          <input id="new-acct-bio" class="studio-input" placeholder="个人目标签名（可选，如：冲刺广东地理 90+）" style="margin-bottom:8px" />
          <button id="new-acct-create" class="btn btn-primary" style="width:100%">✨ 创建并立即进入我的专属工作台</button>
        </div>
      </div>`;
    document.body.appendChild(modal);

    modal.querySelector('#acct-close').onclick = () => modal.remove();
    modal.onclick = (e) => { if (e.target === modal) modal.remove(); };
    modal.querySelectorAll('[data-uid]').forEach((row) => {
      row.onclick = async () => {
        await switchAccount(row.dataset.uid);
        modal.remove();
      };
    });
    modal.querySelector('#new-acct-create').onclick = async () => {
      const name = modal.querySelector('#new-acct-name').value.trim();
      const role = modal.querySelector('#new-acct-role').value;
      const bio = modal.querySelector('#new-acct-bio').value.trim();
      if (!name) { window.GeoLab.toast('请先填写账户昵称或姓名'); return; }
      await registerAccount({ name, role, bio });
      modal.remove();
    };
  }

  function openNoteEditorModal(defaults = {}, onSaved) {
    let modal = document.getElementById('geolab-note-modal');
    if (modal) modal.remove();
    const isEdit = !!defaults.id;
    const tags = ['核心考点', '易错陷阱', '课堂疑问', '待复习'];
    modal = document.createElement('div');
    modal.id = 'geolab-note-modal';
    modal.className = 'geolab-modal-backdrop';
    modal.innerHTML = `
      <div class="geolab-modal-card">
        <div class="geolab-modal-head">
          <strong>📝 ${isEdit ? '编辑精细笔记' : '新增 3D / GIS 定点精细笔记'} · ${currentData.profile.name}</strong>
          <button class="btn btn-sm" id="nm-close">✕</button>
        </div>
        <div style="font-size:11.5px;color:var(--accent);margin-bottom:8px;padding:6px 8px;background:var(--accent-light);border-radius:7px">
          📍 锚定位置：<strong>${defaults.moduleName || '当前板块'}</strong>${defaults.anchorLabel ? ` · ${defaults.anchorLabel}` : ''}
        </div>
        <div class="control-row">
          <div class="control-label"><span>笔记标题（将直接显示在 3D/地图金色钉标上）</span></div>
          <input id="nm-title" class="studio-input" value="${(defaults.title || '').replace(/"/g, '&quot;')}" placeholder="如：北回归线夏至直射 / 断层泉水出露点 / 广东红壤强淋溶" />
        </div>
        <div class="control-row">
          <div class="control-label"><span>精细笔记正文（支持记录因果链、错因、课堂提问）</span></div>
          <textarea id="nm-body" class="studio-input" rows="4" style="resize:vertical;font-family:inherit" placeholder="写下你想在这个点上记住的细节、数值、反常规律或老师补充...">${defaults.body || ''}</textarea>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin:10px 0;">
          <div style="display:flex;gap:5px;flex-wrap:wrap;" id="nm-tags">
            ${tags.map((t) => `<button type="button" class="btn-chip ${(defaults.tag || '核心考点') === t ? 'active' : ''}" data-tg="${t}">${t}</button>`).join('')}
          </div>
          <label style="font-size:12px;display:flex;align-items:center;gap:5px;cursor:pointer;font-weight:700;color:#d97706">
            <input type="checkbox" id="nm-fav" ${defaults.favorite !== false ? 'checked' : ''}/> ⭐ 同步加入收藏夹
          </label>
        </div>
        <div style="display:flex;gap:8px;justify-content:flex-end;">
          <button class="btn" id="nm-cancel">取消</button>
          <button class="btn btn-primary" id="nm-save">💾 保存到我的个人笔记</button>
        </div>
      </div>`;
    document.body.appendChild(modal);

    let chosenTag = defaults.tag || '核心考点';
    modal.querySelectorAll('#nm-tags [data-tg]').forEach((b) => {
      b.onclick = () => {
        chosenTag = b.dataset.tg;
        modal.querySelectorAll('#nm-tags [data-tg]').forEach((x) => x.classList.toggle('active', x === b));
      };
    });
    const close = () => modal.remove();
    modal.querySelector('#nm-close').onclick = close;
    modal.querySelector('#nm-cancel').onclick = close;
    modal.onclick = (e) => { if (e.target === modal) close(); };
    modal.querySelector('#nm-save').onclick = () => {
      const title = modal.querySelector('#nm-title').value.trim();
      const body = modal.querySelector('#nm-body').value.trim();
      const favorite = modal.querySelector('#nm-fav').checked;
      if (!title) { window.GeoLab.toast('请先填写笔记标题'); return; }
      let saved;
      if (isEdit) saved = updateNote(defaults.id, { title, body, tag: chosenTag, favorite });
      else saved = addNote({ ...defaults, title, body, tag: chosenTag, favorite });
      window.GeoLab.toast(isEdit ? '✅ 已更新个人笔记' : `📝 已在 ${defaults.moduleName || '当前板块'} 锚定新笔记！`);
      close();
      if (onSaved) onSaved(saved);
    };
    setTimeout(() => modal.querySelector('#nm-title').focus(), 30);
  }

  function renderAccountWidgets() {
    const prof = currentData && currentData.profile;
    if (!prof) return;
    const railSlot = document.getElementById('nav-user-card');
    if (railSlot) {
      railSlot.innerHTML = `
        <div class="user-rail-box">
          <div style="display:flex;align-items:center;gap:8px;min-width:0">
            <span style="font-size:20px">${prof.avatar || '🎓'}</span>
            <div style="min-width:0">
              <div style="font-size:12px;font-weight:700;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${prof.name}</div>
              <div style="font-size:10px;color:#94a3b8">📝 ${currentData.notes.length} 笔记 · ⭐ ${currentData.favorites.length} 收藏</div>
            </div>
          </div>
          <button class="btn btn-sm" id="rail-switch-acct" style="padding:2px 7px;font-size:10px;background:rgba(255,255,255,0.1);color:#e2e8f0;border-color:rgba(255,255,255,0.2)">切换</button>
        </div>`;
      railSlot.querySelector('#rail-switch-acct').onclick = openAccountModal;
    }
    const topUserBtn = document.getElementById('btn-account-pill');
    if (topUserBtn) {
      topUserBtn.textContent = `${prof.avatar || '🎓'} ${prof.name.split(' · ')[0]}`;
    }
    const pickBtn = document.getElementById('btn-pin-note-mode');
    if (pickBtn) {
      pickBtn.classList.toggle('btn-primary', pickMode);
      pickBtn.textContent = pickMode ? '🎯 点击画面打钉(取消)' : '📍 定点打笔记';
    }
  }

  function setPickMode(on) {
    pickMode = !!on;
    document.body.classList.toggle('geolab-pick-mode', pickMode);
    renderAccountWidgets();
    if (pickMode && window.GeoLab) {
      window.GeoLab.toast('🎯 定点打笔记已开启：直接点击 3D 模型表面或地图任意位置即可打下专属笔记钉！（按 Esc 退出）', 3200);
    }
  }

  // Boot accounts immediately
  loadAccountsIndex();
  currentData = loadLocalUserData(currentUserId);
  // Async pull latest from local disk server if available
  setTimeout(() => { pullFromDisk(currentUserId); renderAccountWidgets(); }, 60);
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && pickMode) setPickMode(false); });

  window.GeoLabUser = {
    getProfile: () => currentData.profile,
    getData: () => currentData,
    getAccounts: () => accountsList,
    getModuleNotes: (moduleId) => (currentData.notes || []).filter((n) => n.moduleId === moduleId),
    switchAccount,
    registerAccount,
    addNote,
    updateNote,
    deleteNote,
    addFavorite,
    deleteFavorite,
    recordQuizResult,
    exportNotesMarkdown,
    openAccountModal,
    openNoteEditorModal,
    isPickMode: () => pickMode,
    setPickMode,
    togglePickMode: () => setPickMode(!pickMode),
    onChange: (fn) => { listeners.add(fn); return () => listeners.delete(fn); },
    renderAccountWidgets,
  };
})();
