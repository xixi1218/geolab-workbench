#!/usr/bin/env python3
"""Validate GeoLab static assets, JSON datasets, and module script references."""

import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def main() -> int:
    errors: list[str] = []
    index_path = ROOT / "index.html"
    if not index_path.exists():
        print("[FAIL] index.html missing")
        return 1

    html = index_path.read_text(encoding="utf-8")
    refs = re.findall(r'(?:src|href)=["\'](\.?/?[^"\'#?]+)["\']', html)
    checked_refs = 0
    for ref in refs:
        if ref.startswith(("http://", "https://", "data:")):
            continue
        target = (ROOT / ref.lstrip("./")).resolve()
        checked_refs += 1
        if not target.exists():
            errors.append(f"Missing asset referenced in index.html: {ref}")

    # Validate JSON files under data/
    json_files = list((ROOT / "data").rglob("*.json"))
    for jf in json_files:
        try:
            json.loads(jf.read_text(encoding="utf-8"))
        except Exception as exc:
            errors.append(f"Invalid JSON in {jf.relative_to(ROOT)}: {exc}")

    # Verify xAI Grok endpoint integration exists in knowledge-studio.js
    ks_path = ROOT / "js" / "modules" / "knowledge-studio.js"
    if not ks_path.exists() or "https://api.x.ai/v1/chat/completions" not in ks_path.read_text(encoding="utf-8"):
        errors.append("xAI Grok API integration missing in js/modules/knowledge-studio.js")

    if errors:
        for e in errors:
            print(f"[FAIL] {e}")
        return 1

    print(
        f"[OK] GeoLab validated: {checked_refs} HTML asset refs, "
        f"{len(json_files)} JSON datasets, Grok API integration present."
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
