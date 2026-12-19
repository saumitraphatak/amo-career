#!/usr/bin/env python3
"""Regenerate the CHAPTERS block in pages/learning-map.html from book/_build/textbook-meta.json.

Run from the repo root after changing chapter titles or prerequisites in the JSON:
    python3 scripts/learning-map-chapters.py
test_roles_and_map in tests/formula_regression.py fails if the two disagree."""
import json, pathlib, re

ROOT = pathlib.Path(__file__).resolve().parents[1]

def block() -> str:
    meta = json.loads((ROOT / "book/_build/textbook-meta.json").read_text(encoding="utf-8"))
    keys = list(meta)
    rows = []
    for k, v in meta.items():
        pre = [keys[int(p.split()[1]) - 1] for p in v.get("prereqs", [])]
        rows.append("    { key: %s, title: %s, pre: %s }" % (json.dumps(k), json.dumps(v["title"], ensure_ascii=False), json.dumps(pre)))
    return "  // @@CHAPTERS-START@@\n  var CHAPTERS = [\n" + ",\n".join(rows) + "\n  ];\n  // @@CHAPTERS-END@@"

if __name__ == "__main__":
    page = ROOT / "pages/learning-map.html"
    html = page.read_text(encoding="utf-8")
    new = re.sub(r"  // @@CHAPTERS-START@@.*?// @@CHAPTERS-END@@", lambda m: block(), html, flags=re.S)
    page.write_text(new, encoding="utf-8")
    print("updated" if new != html else "unchanged")
