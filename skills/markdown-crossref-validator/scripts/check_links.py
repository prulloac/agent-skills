#!/usr/bin/env python3
"""Check markdown local links and anchors, including OKF bundle-root links.

Usage:
  python check_links.py <file-or-dir>... [--bundle-root DIR] [--allow-forward]

Leading `/` links are resolved against --bundle-root (important for OKF bundles);
relative links resolve against the containing markdown file. With
--allow-forward, missing targets are reported as warnings instead of errors.
"""
import argparse
import re
import sys
from pathlib import Path

LINK_RE = re.compile(r"\[[^\]]*\]\(([^)]+)\)")
HEADING_RE = re.compile(r"^#+\s+(.*)$")
SLUG_RE = re.compile(r"[^a-z0-9 -]")


def heading_anchors(text):
    anchors = set()
    for line in text.splitlines():
        m = HEADING_RE.match(line)
        if not m:
            continue
        raw = m.group(1).strip().lower()
        slug = SLUG_RE.sub("", raw).replace(" ", "-")
        anchors.add(slug)
        anchors.add(raw.replace(" ", "-"))
    return anchors


def strip_code(text):
    return re.sub(r"```.*?```", "", text, flags=re.S)


def iter_files(targets):
    for target in targets:
        p = Path(target)
        if p.is_dir():
            for f in sorted(p.rglob("*.md")):
                yield f
        else:
            yield p


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("targets", nargs="+")
    parser.add_argument("--bundle-root")
    parser.add_argument("--allow-forward", action="store_true")
    args = parser.parse_args()
    files = [f for f in iter_files(args.targets) if f.exists()]
    if not files:
        print("No markdown files found")
        return 2
    broken = []
    for file in files:
        text = strip_code(file.read_text(encoding="utf-8"))
        own_anchors = heading_anchors(file.read_text(encoding="utf-8"))
        for m in LINK_RE.finditer(text):
            raw = m.group(1).strip()
            if not raw or raw.startswith(("#", "http://", "https://", "mailto:", "data:")):
                target, anchor = "", ""
                if raw.startswith("#"):
                    anchor = raw[1:].lower()
                    if anchor and anchor not in own_anchors:
                        broken.append((file, raw, "missing heading anchor"))
                continue
            target, _, anchor = raw.partition("#")
            if target.startswith("/"):
                root = Path(args.bundle_root) if args.bundle_root else file.parent
                dest = root / target.lstrip("/")
            else:
                dest = (file.parent / target).resolve()
            if not dest.exists():
                broken.append((file, raw, "missing file/target"))
                continue
            if anchor and dest.is_file() and dest.suffix.lower() == ".md":
                if anchor.lower() not in heading_anchors(dest.read_text(encoding="utf-8")):
                    broken.append((file, raw, "missing anchor in target"))
    for file, raw, reason in broken:
        print(f"BROKEN {file}: {raw} ({reason})")
    if broken:
        note = "warning (--allow-forward)" if args.allow_forward else "error"
        print(f"{len(broken)} broken link(s): {note}")
        return 0 if args.allow_forward else 1
    print(f"ok: {len(files)} markdown file(s) checked")
    return 0


if __name__ == "__main__":
    sys.exit(main())
