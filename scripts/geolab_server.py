#!/usr/bin/env python3
"""
GeoLab Local Workbench Server (Stdlib Python, 127.0.0.1:8768)
- Serves static workbench files from sites/geo-viz-workbench/
- POST /api/save-blank-sheet: Permanently persists user-generated white SVG maps directly into
  outputs/高中地理白底填图与高考打印素材包/07_实时沉淀自建资料包/, updates assets/blank_maps/manifest.json,
  and refreshes the offline ZIP pack so every generated map accumulates into the original library!
"""

import json
import re
import sys
import urllib.parse
import zipfile
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import export_3d_offline_shares as share3d

WORKBENCH_ROOT = Path(__file__).resolve().parent.parent
WEB_ASSETS_DIR = WORKBENCH_ROOT / "assets" / "blank_maps"
USERS_DIR = WORKBENCH_ROOT / "data" / "users"
EXAM_SIMS_PATH = WORKBENCH_ROOT / "data" / "exam_sims.json"
NLM_SYNC_DIR = WORKBENCH_ROOT / "outputs" / "nlm_incremental_notes"
OUT_PACK_DIR = WORKBENCH_ROOT / "outputs" / "blank_atlas_pack"
CUSTOM_CAT_DIR = "07_实时沉淀自建资料包"
ZIP_PATH = WORKBENCH_ROOT / "outputs" / "blank_atlas_pack.zip"


def safe_user_id(uid: str) -> str:
    s = re.sub(r'[^a-zA-Z0-9_\-\u4e00-\u9fa5]+', '_', (uid or 'guest').strip())
    return s[:40] or 'guest'


def safe_filename(title: str) -> str:
    s = re.sub(r'[\\/:*?"<>|\s]+', '_', (title or '自定义白底图').strip())
    return s[:48].strip('_') or '自定义白底图'


def rebuild_zip():
    if not OUT_PACK_DIR.exists():
        return
    tmp_zip = ZIP_PATH.with_suffix(".zip.tmp")
    with zipfile.ZipFile(tmp_zip, "w", zipfile.ZIP_DEFLATED) as zf:
        for file_path in sorted(OUT_PACK_DIR.rglob("*")):
            if file_path.is_file():
                zf.write(file_path, arcname=file_path.relative_to(OUT_PACK_DIR.parent))
    tmp_zip.replace(ZIP_PATH)


class GeoLabHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(WORKBENCH_ROOT), **kwargs)

    def end_headers(self):
        p = self.path.split("?")[0]
        if p.startswith("/assets/blank_maps/manifest.json") or p.startswith("/api/") or p.endswith((".html", ".js", ".css", "/")):
            self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def do_GET(self):
        if self.path.startswith("/api/export-3d-share"):
            try:
                qs = urllib.parse.parse_qs(urllib.parse.urlparse(self.path).query)
                mod_id = (qs.get("id") or ["all"])[0].strip() or "all"
                preview = (qs.get("preview") or ["0"])[0] == "1"
                html = share3d.build_standalone_3d_html("all" if mod_id == "all" else [mod_id])
                if mod_id == "all":
                    fname = "GeoLab全部9套3D地理实验室_单文件离线全集.html"
                else:
                    match = next((m for m in share3d.MODULES_3D if m[0] == mod_id), None)
                    fname = f"{match[2]}.html" if match else f"GeoLab_3D_{safe_filename(mod_id)}.html"
                raw = html.encode("utf-8")
                self.send_response(200)
                self.send_header("Content-Type", "text/html; charset=utf-8")
                if not preview:
                    self.send_header("Content-Disposition", f"attachment; filename*=UTF-8''{urllib.parse.quote(fname)}")
                self.send_header("Content-Length", str(len(raw)))
                self.end_headers()
                self.wfile.write(raw)
            except Exception as e:
                self._send_json(500, {"ok": False, "error": str(e)})
            return

        if self.path == "/api/exam-sims":
            sims = []
            if EXAM_SIMS_PATH.exists():
                try:
                    sims = json.loads(EXAM_SIMS_PATH.read_text(encoding="utf-8"))
                except Exception:
                    sims = []
            self._send_json(200, {"ok": True, "sims": sims})
            return

        if self.path == "/api/accounts":
            USERS_DIR.mkdir(parents=True, exist_ok=True)
            accounts = []
            for p in sorted(USERS_DIR.glob("*.json")):
                try:
                    d = json.loads(p.read_text(encoding="utf-8"))
                    prof = d.get("profile") or {}
                    accounts.append({
                        "id": prof.get("id", p.stem),
                        "name": prof.get("name", p.stem),
                        "role": prof.get("role", "student"),
                        "avatar": prof.get("avatar", "🎓"),
                        "noteCount": len(d.get("notes") or []),
                        "favCount": len(d.get("favorites") or []),
                        "updatedAt": d.get("updatedAt", ""),
                    })
                except Exception:
                    pass
            self._send_json(200, {"ok": True, "accounts": accounts})
            return

        if self.path.startswith("/api/user-data/"):
            uid = safe_user_id(self.path.split("/api/user-data/", 1)[1].split("?")[0])
            upath = USERS_DIR / f"{uid}.json"
            if upath.exists():
                try:
                    data = json.loads(upath.read_text(encoding="utf-8"))
                    self._send_json(200, {"ok": True, "found": True, "data": data})
                except Exception as e:
                    self._send_json(500, {"ok": False, "error": str(e)})
            else:
                self._send_json(200, {"ok": True, "found": False})
            return

        super().do_GET()

    def _send_json(self, code: int, payload: dict):
        raw = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(raw)))
        self.end_headers()
        self.wfile.write(raw)

    def do_POST(self):
        if self.path == "/api/export-nlm-bundle":
            try:
                length = int(self.headers.get("Content-Length", "0"))
                body = json.loads(self.rfile.read(length).decode("utf-8"))
                uid = safe_user_id(body.get("accountId") or "user")
                md = body.get("markdown") or ""
                NLM_SYNC_DIR.mkdir(parents=True, exist_ok=True)
                fname = f"{uid}_GeoLab疑惑与错题增量包.md"
                fpath = NLM_SYNC_DIR / fname
                fpath.write_text(md, encoding="utf-8")
                self._send_json(200, {"ok": True, "filename": fname, "path": str(fpath)})
            except Exception as e:
                self._send_json(500, {"ok": False, "error": str(e)})
            return

        if self.path == "/api/exam-sims":
            try:
                length = int(self.headers.get("Content-Length", "0"))
                body = json.loads(self.rfile.read(length).decode("utf-8"))
                sims = []
                if EXAM_SIMS_PATH.exists():
                    try:
                        sims = json.loads(EXAM_SIMS_PATH.read_text(encoding="utf-8"))
                    except Exception:
                        sims = []
                item = body.get("sim")
                if not item or not item.get("id"):
                    self._send_json(400, {"ok": False, "error": "Missing sim id"})
                    return
                sims = [x for x in sims if x.get("id") != item["id"]]
                sims.insert(0, item)
                EXAM_SIMS_PATH.parent.mkdir(parents=True, exist_ok=True)
                EXAM_SIMS_PATH.write_text(json.dumps(sims, ensure_ascii=False, indent=2), encoding="utf-8")
                self._send_json(200, {"ok": True, "count": len(sims), "path": str(EXAM_SIMS_PATH)})
            except Exception as e:
                self._send_json(500, {"ok": False, "error": str(e)})
            return

        if self.path.startswith("/api/user-data/"):
            try:
                uid = safe_user_id(self.path.split("/api/user-data/", 1)[1].split("?")[0])
                length = int(self.headers.get("Content-Length", "0"))
                body = json.loads(self.rfile.read(length).decode("utf-8"))
                USERS_DIR.mkdir(parents=True, exist_ok=True)
                upath = USERS_DIR / f"{uid}.json"
                upath.write_text(json.dumps(body, ensure_ascii=False, indent=2), encoding="utf-8")
                self._send_json(200, {"ok": True, "id": uid, "path": str(upath)})
            except Exception as e:
                self._send_json(500, {"ok": False, "error": str(e)})
            return

        if self.path == "/api/save-blank-sheet":
            try:
                length = int(self.headers.get("Content-Length", "0"))
                body = json.loads(self.rfile.read(length).decode("utf-8"))
                svg_str = body.get("svg", "")
                title = (body.get("title") or "自定义白底专题图").strip()
                subtitle = (body.get("subtitle") or "实时生成并沉淀入库的纯白矢量图").strip()
                if not svg_str.strip().startswith("<"):
                    self._send_json(400, {"ok": False, "error": "Invalid SVG payload"})
                    return

                manifest_path = WEB_ASSETS_DIR / "manifest.json"
                manifest = json.loads(manifest_path.read_text(encoding="utf-8")) if manifest_path.exists() else []
                next_no = f"{len(manifest) + 1:02d}"
                fname = f"{next_no}_{safe_filename(title)}.svg"

                out_dir = OUT_PACK_DIR / CUSTOM_CAT_DIR
                out_dir.mkdir(parents=True, exist_ok=True)
                (out_dir / fname).write_text(svg_str, encoding="utf-8")
                WEB_ASSETS_DIR.mkdir(parents=True, exist_ok=True)
                (WEB_ASSETS_DIR / fname).write_text(svg_str, encoding="utf-8")

                entry = {
                    "id": fname.replace(".svg", ""),
                    "no": next_no,
                    "category": "实时沉淀自建",
                    "cat_dir": CUSTOM_CAT_DIR,
                    "filename": fname,
                    "title": title,
                    "subtitle": subtitle,
                    "tasks": body.get("tasks") or ["自定义生成白底对比填图"],
                }
                manifest.append(entry)
                manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
                rebuild_zip()

                self._send_json(200, {
                    "ok": True,
                    "no": next_no,
                    "filename": fname,
                    "diskPath": str(out_dir / fname),
                    "totalCount": len(manifest),
                    "entry": entry,
                })
            except Exception as e:
                self._send_json(500, {"ok": False, "error": str(e)})
            return
        self._send_json(404, {"ok": False, "error": "Not found"})


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8768
    server = ThreadingHTTPServer(("0.0.0.0", port), GeoLabHandler)
    print(f"GeoLab Studio Server running at http://localhost:{port}/ (LAN enabled + Disk persistence!)")
    server.serve_forever()
