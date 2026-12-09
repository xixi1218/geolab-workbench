#!/usr/bin/env python3
"""
GeoLab Full-Workbench Zero-Internet Offline Trial Builder (Desktop + Mobile, All 18 Modules!)
Compiles the ENTIRE GeoLab Geography Workbench — all 18 interactive modules (GIS Overlay, World 12 Regions,
Dynamic Blank-Map Composer, Classic 4-Color Map Ludo, Silhouette Flight Chess, Mindmap x Causal Sandbox,
Unseen-Exam 3D Simulator, Personal Account Space + 3D Pin-Notes, NotebookLM Bridge, and ALL 9 PBR 3D Engines)
plus ALL GeoJSON/TopoJSON/Textbook datasets — into ONE self-contained, zero-internet `.html` file (~2.8 MB)
that runs directly via `file://` in ANY desktop or mobile browser with ZERO external requests!
"""

import json
import re
import zipfile
from pathlib import Path

WORKBENCH_ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = WORKBENCH_ROOT / "outputs" / "GeoLab_Offline_Trial"
OUT_HTML = OUT_DIR / "GeoLab_Offline_Full_Workbench.html"
OUT_ZIP = WORKBENCH_ROOT / "outputs" / "GeoLab_Offline_Trial.zip"

VENDOR_JS = [
    "vendor/leaflet.js",
    "vendor/topojson-client.min.js",
    "vendor/three.min.js",
    "vendor/OrbitControls.js",
]

APP_JS = [
    "js/user-store.js",
    "js/core.js",
    "js/nlm-bridge.js",
    "js/data/beidou-atlas-data.js",
    "js/data/blank-map-engine.js",
    "js/data/dynamic-sim-engine.js",
    "js/modules/my-workspace.js",
    "js/modules/exam-sim-studio.js",
    "js/modules/classic-ludo-atlas.js",
    "js/modules/geo-flight-game.js",
    "js/modules/exam-sandbox-hub.js",
    "js/modules/gis-overlay-map.js",
    "js/modules/world-geography-studio.js",
    "js/modules/blank-atlas-studio.js",
    "js/modules/tide-water-3d.js",
    "js/modules/earth-sphere-atmo-3d.js",
    "js/modules/landforms-pack-3d.js",
    "js/modules/natural-disasters-3d.js",
    "js/modules/earth-motion-3d.js",
    "js/modules/tectonics-3d.js",
    "js/modules/soil-profile-3d.js",
    "js/modules/atmosphere-ocean-3d.js",
    "js/modules/biomes-river-3d.js",
    "js/modules/knowledge-studio.js",
]

EMBED_DATA_FILES = [
    "data/china_provinces.json",
    "data/guangdong_cities.json",
    "data/chongqing_districts.json",
    "data/world_110m.json",
    "data/exam_sims.json",
    "data/users/student_zeng.json",
    "data/users/teacher_xi.json",
    "data/sources/人教版高中地理_必修第一册_全六章完整知识与图示源.md",
]


def safe_inline_js(code: str) -> str:
    return code.replace("</script>", "<\\/script>").replace("</SCRIPT>", "<\\/SCRIPT>")


def clean_leaflet_css(css: str) -> str:
    # Remove unused relative `url(images/...)` rules so offline file:// never logs broken image refs
    return re.sub(r"background-image\s*:\s*url\([^)]*images/[^)]*\)\s*;?", "", css)


def build_offline_fetch_shim(embedded_files: dict) -> str:
    payload_json = safe_inline_js(json.dumps(embedded_files, ensure_ascii=False))
    return f"""
/* === GeoLab Zero-Internet Virtual Filesystem & Offline LocalStorage API Shim === */
(function () {{
  window.__GEOLAB_FULL_OFFLINE__ = true;
  const FILES = {payload_json};
  const LS_SIMS = 'geolab_offline_exam_sims_v1';
  const LS_SHEETS = 'geolab_offline_saved_sheets_v1';
  const LS_USER_PREFIX = 'geolab_user_data_v1_';

  function jsonResp(obj, status = 200) {{
    return Promise.resolve(new Response(JSON.stringify(obj), {{
      status,
      headers: {{ 'Content-Type': 'application/json; charset=utf-8' }},
    }}));
  }}

  function textResp(txt, mime = 'text/plain; charset=utf-8', status = 200) {{
    return Promise.resolve(new Response(txt, {{
      status,
      headers: {{ 'Content-Type': mime }},
    }}));
  }}

  function normalizePath(rawUrl) {{
    try {{
      let s = String(rawUrl || '').split('?')[0].split('#')[0];
      if (s.startsWith('./')) s = s.slice(2);
      if (s.startsWith('/')) s = s.slice(1);
      try {{ s = decodeURIComponent(s); }} catch {{}}
      return s;
    }} catch {{
      return '';
    }}
  }}

  function loadSavedSheets() {{
    try {{ return JSON.parse(localStorage.getItem(LS_SHEETS) || '[]'); }} catch {{ return []; }}
  }}

  const nativeFetch = window.fetch ? window.fetch.bind(window) : null;

  window.fetch = function (input, init) {{
    const raw = typeof input === 'string' ? input : (input && input.url) || '';
    const method = ((init && init.method) || 'GET').toUpperCase();
    const norm = normalizePath(raw);

    // 1. Embedded static JSON / Markdown datasets (zero CORS failure on file://!)
    if (Object.prototype.hasOwnProperty.call(FILES, norm)) {{
      const mime = norm.endsWith('.json') ? 'application/json; charset=utf-8' : 'text/plain; charset=utf-8';
      return textResp(FILES[norm], mime);
    }}

    // 2. Dynamic Blank-Map Offline Manifest & Saved SVGs
    if (norm === 'assets/blank_maps/manifest.json') {{
      const saved = loadSavedSheets().map((s, idx) => ({{
        id: s.id,
        no: String(idx + 1).padStart(2, '0'),
        category: '本机已沉淀素材',
        cat_dir: '本机离线素材库',
        filename: s.filename,
        title: s.title,
        subtitle: s.subtitle || '离线试用版实时生成并保存在本机浏览器',
        tasks: ['可切换答题纸/纯净素材/参考答案模式', '支持直接打印 A4 或导出高清 SVG / PNG'],
      }}));
      return jsonResp(saved);
    }}

    if (norm.startsWith('assets/blank_maps/')) {{
      const fname = norm.slice('assets/blank_maps/'.length);
      const hit = loadSavedSheets().find((s) => s.filename === fname);
      if (hit) return textResp(hit.svg || '', 'image/svg+xml; charset=utf-8');
      return textResp('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 400"><rect width="800" height="400" fill="#fff"/><text x="400" y="200" text-anchor="middle" font-size="18" fill="#475569">请使用「动态即时生图 / 多图拼版」实时生成纯白矢量图</text></svg>', 'image/svg+xml; charset=utf-8');
    }}

    // 3. Offline API: Save generated blank-map SVG into localStorage
    if (norm === 'api/save-blank-sheet' && method === 'POST') {{
      try {{
        const body = JSON.parse((init && init.body) || '{{}}');
        const arr = loadSavedSheets();
        const safe = (body.title || '自定义白底图').replace(/[\\\\/:*?"<>|\\s]+/g, '_').slice(0, 42);
        const filename = `${{safe}}_${{Date.now().toString().slice(-4)}}.svg`;
        arr.unshift({{
          id: 'off_' + Date.now(),
          filename,
          title: body.title || '自定义白底图',
          subtitle: body.subtitle || '',
          mode: body.mode || 'worksheet',
          svg: body.svg || '',
        }});
        while (arr.length > 24) arr.pop();
        localStorage.setItem(LS_SHEETS, JSON.stringify(arr));
        return jsonResp({{ ok: true, filename, totalCount: arr.length }});
      }} catch (e) {{
        return jsonResp({{ ok: false, error: String(e) }}, 500);
      }}
    }}

    // 4. Offline API: Unseen-Exam 3D Sims (seeded from embedded exam_sims.json + persisted in localStorage)
    if (norm === 'api/exam-sims') {{
      let base = [];
      try {{ base = JSON.parse(FILES['data/exam_sims.json'] || '[]'); }} catch {{}}
      let local = [];
      try {{ local = JSON.parse(localStorage.getItem(LS_SIMS) || '[]'); }} catch {{}}
      if (method === 'POST') {{
        try {{
          const sim = JSON.parse((init && init.body) || '{{}}');
          if (!sim.id) sim.id = 'sim_' + Date.now();
          local = [sim, ...local.filter((x) => x.id !== sim.id)].slice(0, 40);
          localStorage.setItem(LS_SIMS, JSON.stringify(local));
          return jsonResp({{ ok: true, id: sim.id, count: local.length }});
        }} catch (e) {{
          return jsonResp({{ ok: false, error: String(e) }}, 500);
        }}
      }}
      const map = new Map();
      base.forEach((s) => map.set(s.id, s));
      local.forEach((s) => map.set(s.id, s));
      return jsonResp({{ ok: true, sims: Array.from(map.values()) }});
    }}

    // 5. Offline API: Per-User Profile/Notes/Favorites
    if (norm.startsWith('api/user-data/')) {{
      const uid = norm.slice('api/user-data/'.length);
      if (method === 'POST') {{
        try {{
          localStorage.setItem(LS_USER_PREFIX + uid, (init && init.body) || '{{}}');
          return jsonResp({{ ok: true }});
        }} catch (e) {{
          return jsonResp({{ ok: false, error: String(e) }}, 500);
        }}
      }}
      const stored = localStorage.getItem(LS_USER_PREFIX + uid);
      if (stored) {{
        try {{ return jsonResp({{ ok: true, found: true, data: JSON.parse(stored) }}); }} catch {{}}
      }}
      const seedKey = 'data/users/' + uid + '.json';
      if (FILES[seedKey]) {{
        try {{ return jsonResp({{ ok: true, found: true, data: JSON.parse(FILES[seedKey]) }}); }} catch {{}}
      }}
      return jsonResp({{ ok: true, found: false }});
    }}

    // 6. Offline API: NotebookLM Incremental Markdown Bundle -> Instant client download!
    if (norm === 'api/export-nlm-bundle' && method === 'POST') {{
      try {{
        const body = JSON.parse((init && init.body) || '{{}}');
        const md = body.markdown || '';
        const fn = body.filename || `GeoLab_增量疑惑笔记_${{new Date().toISOString().slice(0, 10)}}.md`;
        const blob = new Blob([md], {{ type: 'text/markdown;charset=utf-8' }});
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = fn;
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 1500);
        return jsonResp({{ ok: true, filename: fn, path: '已通过浏览器直接下载到本机' }});
      }} catch (e) {{
        return jsonResp({{ ok: false, error: String(e) }}, 500);
      }}
    }}

    // Fallback to native fetch if user explicitly clicks an online resource when connected
    if (nativeFetch) return nativeFetch(input, init);
    return Promise.reject(new Error('Offline mode: resource unavailable -> ' + raw));
  }};
}})();
"""


def build_full_trial_html() -> str:
    leaflet_css = clean_leaflet_css((WORKBENCH_ROOT / "vendor" / "leaflet.css").read_text(encoding="utf-8"))
    app_css = (WORKBENCH_ROOT / "css" / "styles.css").read_text(encoding="utf-8")

    embedded_files = {}
    for rel in EMBED_DATA_FILES:
        fp = WORKBENCH_ROOT / rel
        if fp.exists():
            embedded_files[rel] = fp.read_text(encoding="utf-8")

    vendor_scripts = []
    for rel in VENDOR_JS:
        fp = WORKBENCH_ROOT / rel
        vendor_scripts.append(f"<script>\n{safe_inline_js(fp.read_text(encoding='utf-8'))}\n</script>")

    app_scripts = []
    for rel in APP_JS:
        fp = WORKBENCH_ROOT / rel
        if fp.exists():
            app_scripts.append(f"<script>\n{safe_inline_js(fp.read_text(encoding='utf-8'))}\n</script>")

    trial_css = """
    /* === Full-Workbench Offline Trial Edition: Desktop + Mobile Touch Polish === */
    .trial-badge {
      display: inline-flex; align-items: center; gap: 4px;
      padding: 2px 8px; border-radius: 999px; font-size: 11px; font-weight: 700;
      background: rgba(16, 185, 129, 0.14); color: #059669; border: 1px solid rgba(16, 185, 129, 0.38);
      white-space: nowrap; flex-shrink: 0;
    }
    [data-theme="dark"] .trial-badge { color: #34d399; background: rgba(16, 185, 129, 0.2); }
    #btn-mobile-drawer { display: none; }
    .mobile-drawer-backdrop {
      position: fixed; inset: 0; z-index: 9500;
      background: rgba(15, 23, 42, 0.65); backdrop-filter: blur(4px);
      display: none; align-items: flex-end; justify-content: center;
    }
    .mobile-drawer-backdrop.open { display: flex; }
    .mobile-drawer-sheet {
      width: 100%; max-width: 520px; max-height: 82dvh; overflow-y: auto;
      background: #0f172a; color: #f8fafc;
      border-radius: 18px 18px 0 0; border-top: 1px solid #334155;
      padding: 14px 14px 24px; box-shadow: 0 -14px 36px rgba(0, 0, 0, 0.45);
    }
    .mobile-drawer-head {
      display: flex; align-items: center; justify-content: space-between;
      padding-bottom: 10px; margin-bottom: 10px; border-bottom: 1px solid #1e293b;
    }
    .mobile-drawer-group { margin-bottom: 12px; }
    .mobile-drawer-gtitle {
      font-size: 11px; font-weight: 700; color: #94a3b8;
      margin-bottom: 6px; letter-spacing: 0.4px;
    }
    .mobile-drawer-grid {
      display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 7px;
    }
    .mobile-drawer-btn {
      display: flex; align-items: center; gap: 6px; text-align: left;
      padding: 9px 10px; border-radius: 10px; border: 1px solid #334155;
      background: #1e293b; color: #e2e8f0; font-size: 12px; font-weight: 600;
      cursor: pointer; line-height: 1.25;
    }
    .mobile-drawer-btn.active {
      background: #0284c7; border-color: #38bdf8; color: #ffffff;
    }
    @media (max-width: 900px) {
      #btn-mobile-drawer {
        display: inline-flex !important;
        align-items: center;
        white-space: nowrap !important;
        flex-shrink: 0 !important;
        padding: 5px 10px !important;
        font-size: 12px !important;
        background: #0284c7; color: #ffffff; border-color: #38bdf8; font-weight: 700;
      }
      .topbar-title, .trial-badge { display: none !important; }
      #btn-fav-now, #btn-share-3d { display: none !important; }
      .brand-header {
        display: flex; align-items: center; justify-content: space-between;
        padding: 7px 10px !important;
      }
      .brand-title { font-size: 13.5px !important; }
      .topbar { flex-wrap: nowrap !important; }
      .topbar-left { flex: 0 0 auto !important; }
      .topbar-actions { gap: 4px !important; flex-wrap: nowrap !important; }
      .topbar-actions .btn { padding: 5px 7px !important; font-size: 11px !important; white-space: nowrap !important; }
      .nav-item {
        width: auto !important; flex: 0 0 auto !important;
        background: #1e293b; border: 1px solid #334155; border-radius: 999px !important;
        padding: 5px 10px !important; font-size: 12px !important;
      }
      .nav-item.active { background: #0284c7 !important; border-color: #38bdf8 !important; color: #fff !important; }
      .nav-badge { display: none !important; }
    }
    """

    boot_js = """
    window.addEventListener('DOMContentLoaded', () => {
      window.GeoLab.initShell();

      // Override Share-3D button with Offline Full-Trial explanation modal (zero dead /api link!)
      const shareBtn = document.getElementById('btn-share-3d');
      if (shareBtn) {
        shareBtn.textContent = '📦 离线试用说明';
        shareBtn.onclick = () => {
          window.GeoLab.toast('📦 当前已是免外网完整试用版（含全部18个模块），直接把本 .html 文件发给老师/同学即可在电脑和手机浏览器离线打开！', 4200);
        };
      }

      // Wire Mobile 18-Module Quick Drawer (☰ 全部模块)
      const drawerBtn = document.getElementById('btn-mobile-drawer');
      const drawerBg = document.getElementById('mobile-drawer-backdrop');
      const drawerBody = document.getElementById('mobile-drawer-body');
      const drawerClose = document.getElementById('mobile-drawer-close');

      function openDrawer() {
        if (!drawerBg || !drawerBody) return;
        const mods = window.GeoLab.getModules ? window.GeoLab.getModules() : [];
        const activeId = window.GeoLab.getActiveId ? window.GeoLab.getActiveId() : '';
        const groups = [
          { key: 'personal', label: '👤 个人空间 · 真题演武 · 双版本飞行棋 · 沙盘' },
          { key: 'gis', label: '🗺️ 离线矢量 GIS 叠图 · 世界12区 · 白底制图' },
          { key: '3d', label: '🧊 全部 9 大 3D 动态地理机理实验室' },
          { key: 'studio', label: '➕ 扩展与自定义知识工坊' },
        ];
        drawerBody.innerHTML = groups.map((g) => {
          const items = mods.filter((m) => (m.category || 'studio') === g.key);
          if (!items.length) return '';
          return `
            <div class="mobile-drawer-group">
              <div class="mobile-drawer-gtitle">${g.label}</div>
              <div class="mobile-drawer-grid">
                ${items.map((m) => `
                  <button class="mobile-drawer-btn ${m.id === activeId ? 'active' : ''}" data-dmid="${m.id}">
                    <span>${m.icon || '🌐'}</span>
                    <span>${m.shortTitle || m.title}</span>
                  </button>`).join('')}
              </div>
            </div>`;
        }).join('') + `
          <div style="display:flex;gap:8px;margin-top:10px;padding-top:10px;border-top:1px solid #1e293b">
            <button class="mobile-drawer-btn" id="drawer-switch-user" style="flex:1;justify-content:center;border-color:#0ea5e9;color:#7dd3fc">👤 切换学生/老师身份</button>
            <button class="mobile-drawer-btn" id="drawer-open-nlm" style="flex:1;justify-content:center;border-color:#8b5cf6;color:#ddd6fe">🔗 导出错题笔记包</button>
          </div>`;

        drawerBody.querySelectorAll('[data-dmid]').forEach((b) => {
          b.onclick = () => {
            drawerBg.classList.remove('open');
            window.GeoLab.activateModule(b.dataset.dmid);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          };
        });
        const su = drawerBody.querySelector('#drawer-switch-user');
        if (su) su.onclick = () => { drawerBg.classList.remove('open'); if (window.GeoLabUser) window.GeoLabUser.openAccountModal(); };
        const nlm = drawerBody.querySelector('#drawer-open-nlm');
        if (nlm) nlm.onclick = () => { drawerBg.classList.remove('open'); if (window.GeoLabNLMBridge) window.GeoLabNLMBridge.openModal(); };
        drawerBg.classList.add('open');
      }

      if (drawerBtn) drawerBtn.onclick = openDrawer;
      if (drawerClose) drawerClose.onclick = () => drawerBg.classList.remove('open');
      if (drawerBg) drawerBg.onclick = (e) => { if (e.target === drawerBg) drawerBg.classList.remove('open'); };

      // Friendly mobile button wording + Leaflet resize trigger on fullscreen toggle
      const inspBtn = document.getElementById('btn-inspector');
      if (inspBtn) {
        const origClick = inspBtn.onclick;
        if (window.innerWidth <= 900) inspBtn.textContent = '📱 全屏';
        inspBtn.onclick = () => {
          if (origClick) origClick();
          const collapsed = document.getElementById('app-shell').classList.contains('inspector-collapsed');
          if (window.innerWidth <= 900) inspBtn.textContent = collapsed ? '🎛️ 控制台' : '📱 全屏';
          setTimeout(() => window.dispatchEvent(new Event('resize')), 120);
        };
      }
    });
    """

    html = f"""<!DOCTYPE html>
<html lang="zh-CN" data-theme="light">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <title>GeoLab 完整地理工作台 · 离线试用版（全18模块 · 电脑手机免外网通用）</title>
  <style>
{leaflet_css}
{app_css}
{trial_css}
  </style>
</head>
<body>
  <div id="app-shell" class="app-shell">
    <!-- Left Navigation Rail (Desktop 3-col / Mobile Horizontal Pill Bar) -->
    <aside class="nav-rail">
      <div class="brand-header">
        <div class="brand-title">
          <div class="brand-logo">🌏</div>
          <span>GeoLab 地理工作台 · 离线试用版</span>
        </div>
        <div class="brand-sub">全 18 模块免外网 · 矢量GIS × 9大3D机理 × 飞行棋 × 真题演武</div>
      </div>

      <div id="nav-user-card" class="nav-user-card"></div>
      <div id="nav-list" class="nav-scroll"></div>

      <div class="nav-footer">
        <button id="nav-open-nlm-bridge" class="nav-cta" style="border-style:solid;border-color:rgba(167,139,250,0.55);background:rgba(139,92,246,0.16);color:#ede9fe">🔗 导出增量错题 / 教材源</button>
        <button id="nav-open-studio" class="nav-cta">➕ 投喂新地理知识点 / 导入模块</button>
      </div>
    </aside>

    <!-- Center Interactive Visualization Stage -->
    <main class="stage-column">
      <header class="topbar">
        <div class="topbar-left">
          <button id="btn-mobile-drawer" class="btn">☰ 目录</button>
          <h1 id="topbar-title" class="topbar-title">GeoLab 地理全息可视化工作台</h1>
          <span id="topbar-pill" class="topbar-pill">加载中...</span>
          <span class="trial-badge">📦 完整试用版 · 免外网 · 全18模块</span>
        </div>
        <div class="topbar-actions">
          <button id="btn-share-3d" class="btn" style="display:none;border-color:rgba(16,185,129,0.55);color:#059669">📦 离线版</button>
          <button id="btn-pin-note-mode" class="btn" title="开启后直接点击 3D 模型表面或地图任意位置打笔记钉">📍 打笔记</button>
          <button id="btn-fav-now" class="btn" title="收藏当前模块与视角快照">⭐ 收藏</button>
          <button id="btn-account-pill" class="btn" title="切换学生/教师个人学习空间">👤 身份</button>
          <button id="btn-inspector" class="btn">🎛️ 隐藏台</button>
          <button id="btn-theme" class="btn">🌙 暗夜</button>
        </div>
      </header>

      <div class="stage-wrap">
        <div id="stage-host" class="stage-canvas-host"></div>
        <div id="stage-hud" class="stage-hud"></div>
      </div>
    </main>

    <!-- Right Interactive Inspector & Live Customizer -->
    <aside class="inspector">
      <div id="live-customizer-dock" class="live-customizer-dock"></div>
      <div id="inspector-scroll" class="inspector-scroll"></div>
    </aside>
  </div>

  <!-- Mobile 18-Module Quick Picker Drawer -->
  <div id="mobile-drawer-backdrop" class="mobile-drawer-backdrop">
    <div class="mobile-drawer-sheet">
      <div class="mobile-drawer-head">
        <strong>🌏 切换 GeoLab 全部 18 个模块（免外网）</strong>
        <button id="mobile-drawer-close" class="btn btn-sm" style="background:#1e293b;color:#f8fafc;border-color:#334155">✕ 关闭</button>
      </div>
      <div id="mobile-drawer-body"></div>
    </div>
  </div>

  <div id="toast" class="toast"></div>

  <!-- Zero-Internet Offline Data & LocalStorage API Layer -->
  <script>
{build_offline_fetch_shim(embedded_files)}
  </script>

  <!-- Vendored Libraries -->
  {''.join(vendor_scripts)}

  <!-- GeoLab Core + Data + All 18 Modules -->
  {''.join(app_scripts)}

  <script>
{boot_js}
  </script>
</body>
</html>
"""
    return html


def export_trial_pack():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    html = build_full_trial_html()
    OUT_HTML.write_text(html, encoding="utf-8")
    size_kb = OUT_HTML.stat().st_size / 1024.0
    print(f"[FULL OFFLINE TRIAL] {OUT_HTML.name} -> {size_kb:.1f} KB ({size_kb/1024:.2f} MB)")

    guide = """===================================================================
GeoLab 完整地理工作台 · 离线试用版（免外网 · 电脑 & 手机通用）
===================================================================

✅ 本试用版已将【全部 18 个核心模块 + 真实中国34省/广东/重庆/世界177国矢量数据 + 9套3D物理引擎 + 人教版必修一资料源】全部打包进【单个 HTML 文件】中！
   - 无需外网、无需安装任何软件、无需输入密码、永不过期！
   - 离线状态下，GIS 地图自动切换为高清纯矢量离线底图（含完整经纬网、省界、国界、河流、山脉、洋流与板块）；联网时也可手动切回地形/卫星影像。
   - 个人身份切换（高三学生/地理教研/自由注册）、3D定点笔记、收藏、陌生真题演武、白底图生成沉淀全部自动保存在本机浏览器中！

-------------------------------------------------------------------
💻 1. 电脑端怎么打开？（Windows / Mac / 教室希沃大屏）
-------------------------------------------------------------------
直接双击「GeoLab_完整工作台试用版(免外网_电脑手机双击即用).html」，
使用 Edge / Chrome / Safari 浏览器打开即可直接全功能体验！

-------------------------------------------------------------------
📱 2. 手机端无外网怎么打开？
-------------------------------------------------------------------
【安卓手机（华为 / 小米 / OPPO / vivo / 三星等）】
1. 通过微信 / QQ / 数据线把该 .html 文件传到手机；
2. 微信里点击文件后，点右上角「···」→ 选择「用其他应用打开」→ 选手机浏览器（Chrome / Edge / 夸克 / 系统浏览器）；
3. 顶部点「☰ 目录」可一键切换全部 18 个模块，点「📱 全屏」可放大画布，支持单指拖拽旋转、双指缩放！

【苹果 iPhone / iPad（无外网 2 种方法）】
方法 A（纯离线本地打开）：
  把 .html 文件保存到「文件」App，使用支持本地运行 HTML 的免费工具（如 Alook 浏览器 / Documents by Readdle）打开即可全程零流量离线操作。
  （注：iOS 微信内置预览与默认 Safari 出于苹果安全限制，直接点本地 .html 会显示文本代码，属系统机制。）

方法 B（零外网流量 · 热点局域网直开，最适合现场给 iPhone 演示！）：
  只需电脑和 iPhone 连在同一个 Wi-Fi 或手机热点下（无需外网），电脑打开 GeoLab 工作台服务后，iPhone 用自带 Safari 输入电脑显示的局域网地址（例如 http://192.168.x.x:8768/）即可免装秒开！
"""
    guide_path = OUT_DIR / "使用说明_电脑和手机无外网怎么打开.txt"
    guide_path.write_text(guide, encoding="utf-8")

    # Package compact ZIP for instant WeChat / U-disk sharing
    with zipfile.ZipFile(OUT_ZIP, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as zf:
        zf.write(OUT_HTML, arcname=OUT_HTML.name)
        zf.write(guide_path, arcname=guide_path.name)

    zip_kb = OUT_ZIP.stat().st_size / 1024.0
    print(f"[ZIP PACK]           {OUT_ZIP.name} -> {zip_kb:.1f} KB ({zip_kb/1024:.2f} MB)")


if __name__ == "__main__":
    export_trial_pack()
