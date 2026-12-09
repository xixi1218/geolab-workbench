#!/usr/bin/env python3
"""
GeoLab 3D Offline Single-File Share Exporter
Packages ANY individual 3D module — or ALL 9 built-in 3D modules together — into a 100% self-contained,
zero-internet, zero-server single `.html` file that opens directly via `file://` in ANY desktop/mobile browser!
"""

import json
from pathlib import Path

WORKBENCH_ROOT = Path(__file__).resolve().parent.parent
OUT_SHARE_DIR = WORKBENCH_ROOT / "outputs" / "GeoLab_3D_Offline_Shares"
SINGLE_SUBDIR = OUT_SHARE_DIR / "single_topic"

# Ordered catalog of all built-in 3D modules (auto-extensible whenever new 3D modules are added!)
MODULES_3D = [
    ("tide-water-3d", "tide-water-3d.js", "01_潮汐运动与水循环3D_必修一第3章", "🌊 潮汐运动与水循环 3D（必修一第3章）"),
    ("earth-sphere-atmo-3d", "earth-sphere-atmo-3d.js", "02_地球圈层地震波与大气受热3D_必修一第1-2章", "🔥 地球圈层与大气受热 3D（必修一第1–2章）"),
    ("landforms-pack-3d", "landforms-pack-3d.js", "03_喀斯特河流风沙海岸四大地貌3D_必修一第4章", "🏔️ 四大地貌演化 3D（必修一第4章）"),
    ("natural-disasters-3d", "natural-disasters-3d.js", "04_台风滑坡泥石流与3S防灾3D_必修一第6章", "🌪️ 自然灾害与3S防灾 3D（必修一第6章）"),
    ("earth-motion-3d", "earth-motion-3d.js", "05_地球运动与黄赤交角3D", "🌐 地球运动与黄赤交角 3D"),
    ("tectonics-3d", "tectonics-3d.js", "06_地壳运动与板块构造3D", "🌋 地壳运动与板块构造 3D"),
    ("soil-profile-3d", "soil-profile-3d.js", "07_土壤剖面与成土五因子3D_必修一第5章", "🌱 土壤剖面与成土演化 3D（必修一第5章）"),
    ("atmosphere-ocean-3d", "atmosphere-ocean-3d.js", "08_大气热力环流与厄尔尼诺3D", "🌀 大气环流与海气 3D"),
    ("biomes-river-3d", "biomes-river-3d.js", "09_山地垂直带谱与河流地貌3D", "🏞️ 山地垂直带谱与河流 3D"),
]


def safe_inline_js(code: str) -> str:
    # Escape closing script tags inside JS strings/templates so HTML parser never prematurely closes <script>
    return code.replace("</script>", "<\\/script>").replace("</SCRIPT>", "<\\/SCRIPT>")


def build_standalone_3d_html(module_ids=None, custom_title=None) -> str:
    """
    Build a 100% self-contained single-file HTML containing Three.js + OrbitControls + GeoLab 3D Engine + target 3D module(s).
    - If module_ids is None or 'all', includes ALL built-in 3D modules with a clean left sidebar switcher.
    - If module_ids is a single id (e.g. ['tide-water-3d']), hides the left sidebar completely for an ultra-clean focused single-topic share page!
    """
    if not module_ids or module_ids == "all":
        selected = list(MODULES_3D)
    else:
        wanted = set(module_ids if isinstance(module_ids, (list, tuple)) else [module_ids])
        selected = [m for m in MODULES_3D if m[0] in wanted]
        if not selected:
            # Fallback: try matching filename directly if a future 3D module isn't listed yet
            for mid in wanted:
                candidate = WORKBENCH_ROOT / "js" / "modules" / f"{mid}.js"
                if candidate.exists():
                    selected.append((mid, f"{mid}.js", mid, f"🧊 {mid}"))
        if not selected:
            selected = [MODULES_3D[0]]

    is_single = len(selected) == 1
    page_title = custom_title or (
        f"GeoLab 3D 离线分享 · {selected[0][3]}" if is_single else "GeoLab 3D 地理全息实验室 · 全9套单文件离线分享版"
    )
    need_world = any(m[0] == "earth-motion-3d" for m in selected)

    css_text = (WORKBENCH_ROOT / "css" / "styles.css").read_text(encoding="utf-8")
    three_js = safe_inline_js((WORKBENCH_ROOT / "vendor" / "three.min.js").read_text(encoding="utf-8"))
    orbit_js = safe_inline_js((WORKBENCH_ROOT / "vendor" / "OrbitControls.js").read_text(encoding="utf-8"))
    user_store_js = safe_inline_js((WORKBENCH_ROOT / "js" / "user-store.js").read_text(encoding="utf-8"))
    core_js = safe_inline_js((WORKBENCH_ROOT / "js" / "core.js").read_text(encoding="utf-8"))

    extra_blocks = []
    if need_world:
        topo_js = safe_inline_js((WORKBENCH_ROOT / "vendor" / "topojson-client.min.js").read_text(encoding="utf-8"))
        world_json = (WORKBENCH_ROOT / "data" / "world_110m.json").read_text(encoding="utf-8")
        extra_blocks.append(f"<script>{topo_js}</script>")
        extra_blocks.append(f"<script>window.__GEOLAB_WORLD_110M__ = {world_json};</script>")

    mod_blocks = []
    for mid, fname, _, _ in selected:
        fpath = WORKBENCH_ROOT / "js" / "modules" / fname
        if fpath.exists():
            mod_blocks.append(f"<script>\n{safe_inline_js(fpath.read_text(encoding='utf-8'))}\n</script>")

    # Responsive standalone overrides (single-module hides left nav rail; full Mobile-First touch & thumb switcher!)
    standalone_css = """
    /* Standalone Offline 3D Share Polish (Desktop + Mobile Touch Ready!) */
    .standalone-single .nav-rail { display: none !important; }
    .standalone-single .app-shell { grid-template-columns: minmax(0, 1fr) var(--inspector-width) !important; }
    .standalone-single .app-shell.inspector-collapsed { grid-template-columns: minmax(0, 1fr) 0px !important; }
    #stage-host canvas { touch-action: none !important; }
    .offline-badge {
      display: inline-flex; align-items: center; gap: 4px;
      padding: 2px 8px; border-radius: 999px; font-size: 11px; font-weight: 700;
      background: rgba(16, 185, 129, 0.14); color: #059669; border: 1px solid rgba(16, 185, 129, 0.35);
      white-space: nowrap; flex-shrink: 0;
    }
    [data-theme="dark"] .offline-badge { color: #34d399; background: rgba(16, 185, 129, 0.18); }
    .mobile-mod-bar { display: none; }
    @media (max-width: 900px) {
      html, body { overflow: auto !important; height: auto !important; }
      .app-shell {
        display: flex !important; flex-direction: column !important;
        height: auto !important; min-height: 100dvh; width: 100vw !important;
      }
      .nav-rail { display: none !important; }
      .topbar { padding: 8px 10px !important; gap: 6px !important; flex-wrap: nowrap !important; }
      .topbar-title { font-size: 13.5px !important; }
      .offline-badge { display: none !important; }
      .topbar-actions .btn { padding: 4px 8px !important; font-size: 11.5px !important; }
      .mobile-mod-bar {
        display: flex; gap: 6px; overflow-x: auto; padding: 6px 10px;
        background: #0f172a; border-bottom: 1px solid #1e293b;
        -webkit-overflow-scrolling: touch; flex-shrink: 0;
      }
      .standalone-single .mobile-mod-bar { display: none !important; }
      .mobile-mod-pill {
        flex-shrink: 0; padding: 5px 10px; border-radius: 999px; font-size: 12px; font-weight: 700;
        background: #1e293b; color: #cbd5e1; border: 1px solid #334155; cursor: pointer; white-space: nowrap;
      }
      .mobile-mod-pill.active { background: #0284c7; color: #ffffff; border-color: #38bdf8; }
      .stage-column { width: 100% !important; flex: none !important; }
      .stage-wrap { height: 56vh !important; min-height: 320px !important; position: relative; }
      .app-shell.inspector-collapsed .stage-wrap { height: 86vh !important; }
      .app-shell.inspector-collapsed .inspector { display: none !important; }
      .inspector {
        width: 100% !important; max-height: none !important; height: auto !important;
        border-left: none !important; border-top: 1px solid var(--border); overflow: visible !important;
      }
      .inspector-scroll { overflow: visible !important; max-height: none !important; padding-bottom: 24px !important; }
      .hud-card { max-width: calc(100vw - 20px) !important; font-size: 11px !important; padding: 6px 10px !important; }
      input[type="range"] { height: 26px !important; }
      .btn-chip { padding: 7px 10px !important; font-size: 12px !important; }
    }
    """

    first_id = selected[0][0]
    mobile_pills_html = "".join(
        f'<button class="mobile-mod-pill{" active" if i == 0 else ""}" data-mmid="{m[0]}">{m[3].split("（")[0]}</button>'
        for i, m in enumerate(selected)
    )
    boot_js = f"""
    window.__GEOLAB_STANDALONE__ = true;
    window.addEventListener('DOMContentLoaded', () => {{
      window.GeoLab.initShell();
      window.GeoLab.activateModule({json.dumps(first_id)});
      const f = document.querySelector('.nav-footer');
      if (f) f.innerHTML = '<div style="font-size:11px;color:#94a3b8;line-height:1.5;padding:6px 4px">📦 GeoLab 离线单文件分享版<br/>免外网 · 支持手机触屏360°旋转</div>';
      const accBtn = document.getElementById('btn-account-pill');
      if (accBtn) accBtn.style.display = 'none';
      const userCard = document.getElementById('nav-user-card');
      if (userCard) userCard.style.display = 'none';
      // Wire mobile thumb-switcher bar
      const mbar = document.getElementById('mobile-mod-bar');
      if (mbar) {{
        mbar.querySelectorAll('[data-mmid]').forEach((btn) => {{
          btn.onclick = () => {{
            mbar.querySelectorAll('[data-mmid]').forEach((b) => b.classList.remove('active'));
            btn.classList.add('active');
            window.GeoLab.activateModule(btn.dataset.mmid);
          }};
        }});
      }}
      // Friendly mobile button label for fullscreen 3D toggle
      const inspBtn = document.getElementById('btn-inspector');
      if (inspBtn && window.innerWidth <= 900) inspBtn.textContent = '📱 全屏3D';
    }});
    """

    html = f"""<!DOCTYPE html>
<html lang="zh-CN" data-theme="light">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>{page_title}</title>
  <style>
{css_text}
{standalone_css}
  </style>
</head>
<body class="{'standalone-single' if is_single else 'standalone-multi'}">
  <div id="app-shell" class="app-shell">
    <aside class="nav-rail">
      <div class="brand-header">
        <div class="brand-title">
          <div class="brand-logo">🌏</div>
          <span>GeoLab 3D 离线分享版</span>
        </div>
        <div class="brand-sub">零外网 · 免安装 · 普通浏览器双击即看 3D 动态机理</div>
      </div>
      <div id="nav-user-card" class="nav-user-card"></div>
      <div id="nav-list" class="nav-scroll"></div>
      <div class="nav-footer"></div>
    </aside>

    <main class="stage-column">
      <header class="topbar">
        <div class="topbar-left">
          <h1 id="topbar-title" class="topbar-title">{page_title}</h1>
          <span id="topbar-pill" class="topbar-pill" style="display:none"></span>
          <span class="offline-badge">📦 离线直开 · 免联网</span>
        </div>
        <div class="topbar-actions">
          <button id="btn-pin-note-mode" class="btn" title="点击 3D 模型表面添加临时批注钉（保存在本机浏览器）">📍 3D批注</button>
          <button id="btn-fav-now" class="btn" style="display:none">⭐ 收藏</button>
          <button id="btn-account-pill" class="btn" style="display:none">👤</button>
          <button id="btn-inspector" class="btn">🎛️ 隐藏台</button>
          <button id="btn-theme" class="btn">🌙 暗夜</button>
        </div>
      </header>
      <div id="mobile-mod-bar" class="mobile-mod-bar">{mobile_pills_html}</div>
      <div class="stage-wrap">
        <div id="stage-host" class="stage-canvas-host"></div>
        <div id="stage-hud" class="stage-hud"></div>
      </div>
    </main>

    <aside class="inspector">
      <div id="live-customizer-dock" class="live-customizer-dock"></div>
      <div id="inspector-scroll" class="inspector-scroll"></div>
    </aside>
  </div>
  <div id="toast" class="toast"></div>

  <script>{three_js}</script>
  <script>{orbit_js}</script>
  {''.join(extra_blocks)}
  <script>{user_store_js}</script>
  <script>{core_js}</script>
  {''.join(mod_blocks)}
  <script>{boot_js}</script>
</body>
</html>
"""
    return html


def export_all_packs():
    OUT_SHARE_DIR.mkdir(parents=True, exist_ok=True)
    SINGLE_SUBDIR.mkdir(parents=True, exist_ok=True)

    # 1. All-in-one 9-module 3D offline single-file HTML!
    all_html = build_standalone_3d_html("all")
    all_path = OUT_SHARE_DIR / "00_GeoLab全部9套3D地理实验室_单文件离线全集(双击直接用).html"
    all_path.write_text(all_html, encoding="utf-8")
    print(f"[ALL-IN-ONE] {all_path.name} -> {len(all_html.encode('utf-8'))/1024:.1f} KB")

    # 2. Individual single-topic shareable HTML files!
    for mid, _, fname, label in MODULES_3D:
        single_html = build_standalone_3d_html([mid], custom_title=f"GeoLab 3D · {label}")
        sp = SINGLE_SUBDIR / f"{fname}.html"
        sp.write_text(single_html, encoding="utf-8")
        print(f"[SINGLE]     {sp.name} -> {len(single_html.encode('utf-8'))/1024:.1f} KB")

    # 3. Foolproof 3-line guide for teachers & students
    readme = """=========================================================
GeoLab 3D 地理实验室 · 零外网单文件离线分享包使用说明
=========================================================

✅ 特点：无需外网、无需安装任何软件、无需启动服务器！

1. 想一次性把 9 套全部 3D 模型发给老师/同学：
   直接通过微信、QQ、邮件或 U 盘发送：
   → 「00_GeoLab全部9套3D地理实验室_单文件离线全集(双击直接用).html」（不到 1MB！）

2. 只想单独发某一个知识点（例如「潮汐运动 3D」或「地球圈层地震波 3D」）：
   打开「按专题单独分享/」文件夹，把对应单个 .html 文件发给对方即可！

3. 对方怎么打开？
   - 电脑端（Windows / Mac / 教室一体机）：直接双击 .html 文件，使用 Edge / Chrome / Safari 浏览器打开即可 360° 鼠标拖拽旋转、滚轮缩放、拖动右侧滑块交互！
   - 手机 / 平板端：保存文件后，用系统自带浏览器（Safari / Chrome / Edge）打开即可触屏旋转操作！
"""
    (OUT_SHARE_DIR / "使用说明_发给老师和同学怎么打开.txt").write_text(readme, encoding="utf-8")
    print(f"Done! Output folder: {OUT_SHARE_DIR}")


if __name__ == "__main__":
    export_all_packs()
