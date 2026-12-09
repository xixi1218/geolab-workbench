# GeoLab Workbench · Interactive 3D & GIS Geography Lab (with xAI Grok Studio)

> **30-Second Summary:** An extensible, zero-CDN high-school geography learning platform combining real-boundary Leaflet GIS overlays, **9 interactive Three.js 3D physical mechanism engines**, **26 printable vector exam maps**, and an **xAI Grok (`api.x.ai/v1`) Knowledge-to-3D compiler** that turns any geography prompt into a live 3D module—plus one-click single-file offline HTML packaging for zero-internet classrooms.

[![Live Demo](https://img.shields.io/badge/Live_Demo-GitHub_Pages-0284c7?style=for-the-badge)](https://xixi1218.github.io/geolab-workbench/)
[![xAI Grok API](https://img.shields.io/badge/xAI_Grok-api.x.ai%2Fv1-4f46e5?style=for-the-badge)](./js/modules/knowledge-studio.js)
[![License: MIT](https://img.shields.io/badge/License-MIT-10b981?style=for-the-badge)](./LICENSE)

> **中文简介：** 面向高中地理教研与备考的可扩展可视化工作台，内置真底图 GIS 叠图、9 大 Three.js 3D 机理沙盘、26 套纯白底矢量考图工坊、陌生真题演武场，以及直连 **xAI Grok API** 的「任意知识点 → 即时 3D 模块」生成工坊，并支持打包为零外网依赖的单文件 HTML 在教室大屏与微信端离线运行。

---

## Visual Preview

| 3D Earth Motion & Subsolar Point Simulator | xAI Grok Knowledge-to-3D Studio (`api.x.ai/v1`) |
| :---: | :---: |
| ![GeoLab 3D Earth Motion](./docs/screenshot-3d.png) | ![GeoLab Grok Studio](./docs/screenshot-grok.png) |

---

## Who Uses It & What Problem It Solves

- **Target Users:** High-school geography teachers running classroom interactive whiteboards, Gaokao students struggling with abstract 3D spatial reasoning (obliquity of the ecliptic, anticlinal valley inversion, Walker circulation / El Niño, soil horizons), and offline study groups sharing materials via WeChat without external CDN access.
- **Concrete Problem:** Static 2D textbook diagrams fail to show dynamic causality (e.g., how changing Earth's axial tilt from `23.5°` to `35°` shifts polar circles and noon sun angles, or why karst topography causes "engineering water scarcity" despite `>1100 mm` annual rainfall). Meanwhile, cloud-only AI demos break inside school networks.
- **Zero-Dependency Classroom Delivery:** All libraries (`Three.js`, `OrbitControls`, `Leaflet`, `TopoJSON`) and official vector boundaries (world 1:110m 177 countries, China 34 provinces, Guangdong 21 cities, Chongqing 38 districts) are vendored locally and compile into a single self-contained `.html` via [`scripts/export_full_offline_trial.py`](./scripts/export_full_offline_trial.py).

---

## How It Uses xAI Grok (Live Code & Grok for Builders Plan)

### 1. Live Grok API Integration ([`js/modules/knowledge-studio.js`](./js/modules/knowledge-studio.js))
GeoLab ships a **Bring-Your-Own-Key (BYOK)** `sessionStorage`-only integration calling `https://api.x.ai/v1/chat/completions` (`grok-4`, `grok-3-mini`, `grok-3`):
- **Input:** Any geography concept or exam question (e.g., *"Orographic Rain Shadow & Foehn Wind with 6°C/km wet vs 10°C/km dry lapse rates"*).
- **Schema Compilation:** Grok emits a strict `GeoModuleSpec v1.0` JSON payload (`archetype`: `3d_layers` exploded geological column or `3d_flow` particle circulation network, interactive slider variable, 4-step causal chain, and exam trap notes).
- **Instant Runtime Mount:** The client strips fences, validates geometry constraints (`layers` non-empty or `>= 2` 3D flow nodes), saves to `localStorage`, and immediately mounts the new Three.js scene onto the left navigation rail.

### 2. Concrete Problems We Plan to Solve with Grok API & Grok Build
- **Problem A — Schema & Geometry Drift in Generated 3D Specs:** LLMs occasionally generate overlapping node coordinates `[-3, 3]` or mismatched `archetype` fields that produce flat Three.js scenes.
  - *Plan:* Use **Grok Build** to implement an automated `GeoModuleSpec` fuzz & geometry-bound regression suite (checking bounding-box separation, color contrast, and Three.js disposal) and pair it with **Grok API (`grok-4`)** structured-output repair prompts.
- **Problem B — Unseen Exam Question → Dynamic Physics Mapping:** Extending [`js/modules/exam-sim-studio.js`](./js/modules/exam-sim-studio.js) so students can paste unfamiliar regional exam questions and have **Grok API** extract quantitative parameters (latitude, slope aspect, monsoon phase, sea-surface temperature anomaly) into parameterized 3D simulations without breaking existing built-in scenes.

---

## Module Architecture

```mermaid
flowchart LR
    U["Teacher / Student Prompt"] --> KS["Knowledge Studio<br/>(knowledge-studio.js)"]
    KS -->|"POST api.x.ai/v1/chat/completions"| GROK["xAI Grok<br/>(grok-4 / grok-3-mini)"]
    GROK -->|"GeoModuleSpec v1.0 JSON"| VAL["Client Schema & Geometry Guard"]
    VAL -->|"window.GeoLab.registerDynamicSpec"| THREE["Three.js 3D Stage<br/>(3d_layers / 3d_flow)"]
    DATA["Vendored GIS & Vector Data<br/>(Leaflet + TopoJSON)"] --> GIS["GIS Overlay & 26 Printable Exam Maps"]
    THREE --> OFFLINE["Offline Single-File HTML Compiler<br/>(export_full_offline_trial.py)"]
    GIS --> OFFLINE
```

| Layer | Key Files | Highlights |
| :--- | :--- | :--- |
| **Grok 3D Compiler** | [`js/modules/knowledge-studio.js`](./js/modules/knowledge-studio.js) | Direct `api.x.ai/v1` call, `sessionStorage` BYOK, live Three.js module registration |
| **9 Core 3D Engines** | [`js/modules/earth-motion-3d.js`](./js/modules/earth-motion-3d.js), [`tectonics-3d.js`](./js/modules/tectonics-3d.js), [`soil-profile-3d.js`](./js/modules/soil-profile-3d.js), [`atmosphere-ocean-3d.js`](./js/modules/atmosphere-ocean-3d.js), [`biomes-river-3d.js`](./js/modules/biomes-river-3d.js), [`tide-water-3d.js`](./js/modules/tide-water-3d.js), [`earth-sphere-atmo-3d.js`](./js/modules/earth-sphere-atmo-3d.js), [`landforms-pack-3d.js`](./js/modules/landforms-pack-3d.js), [`natural-disasters-3d.js`](./js/modules/natural-disasters-3d.js) | Interactive sliders, X-ray strata, particle circulation, El Niño/La Niña thermocline |
| **GIS & Printable Maps** | [`js/modules/gis-overlay-map.js`](./js/modules/gis-overlay-map.js), [`world-geography-studio.js`](./js/modules/world-geography-studio.js), [`blank-atlas-studio.js`](./js/modules/blank-atlas-studio.js) | 177-country & China/province vectors, 26 Albers/Lambert white exam sheets |
| **Exam & Packaging Scripts** | [`scripts/validate_geolab.py`](./scripts/validate_geolab.py), [`scripts/export_full_offline_trial.py`](./scripts/export_full_offline_trial.py) | Asset/JSON integrity checks & zero-CDN single-HTML classroom bundler |

---

## Quick Start

1. **Try Live Demo:** Open **[https://xixi1218.github.io/geolab-workbench/](https://xixi1218.github.io/geolab-workbench/)** (no install needed).
2. **Run Locally (Python stdlib, zero npm/node required):**
   ```powershell
   python -m http.server 8768 --bind 127.0.0.1
   ```
   Open `http://127.0.0.1:8768/` in your browser.
3. **Test xAI Grok 3D Generation:**
   - Click **`🧩 投喂新知识点` (Knowledge Studio)** on the left sidebar.
   - Enter your `xai-...` API key (kept in browser `sessionStorage` only), choose `grok-4` or `grok-3-mini`, pick a preset or enter any geography topic, and click **`⚡ Generate & Mount 3D Module with Grok`**.
4. **Run Automated Asset & Dataset Validation:**
   ```powershell
   python scripts/validate_geolab.py
   ```
