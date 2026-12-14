#!/usr/bin/env python3
"""
Sinkronkan folder proyek ini ke GitHub dalam SATU commit, tanpa git CLI.
Membutuhkan: gh CLI sudah login (gh auth status).

Pemakaian:
    python3 tools/gh-sync.py "pesan commit"
"""
import base64
import json
import os
import subprocess
import sys
import time

REPO = "nailatsabitapraharta-alt/Kelompok-5-AI"
BRANCH = "main"
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
EXCLUDE_DIRS = {".git", "node_modules", "__pycache__",
                "skripsiflow", "peerfair", "anakkos", "gradpath", "campusmind", "assets"}
EXCLUDE_FILES = {".DS_Store", "index.html"}


def gh(method, path, payload=None):
    cmd = ["gh", "api", "--method", method, f"repos/{REPO}/{path}"]
    if payload is not None:
        cmd += ["--input", "-"]
    res = subprocess.run(cmd, input=json.dumps(payload) if payload is not None else None,
                         capture_output=True, text=True)
    if res.returncode != 0:
        raise RuntimeError(f"gh api gagal ({method} {path}):\n{res.stderr.strip()}")
    out = res.stdout.strip()
    return json.loads(out) if out else None


def iter_files():
    for dirpath, dirnames, filenames in os.walk(ROOT):
        dirnames[:] = [d for d in dirnames if d not in EXCLUDE_DIRS]
        for name in filenames:
            if name in EXCLUDE_FILES:
                continue
            full = os.path.join(dirpath, name)
            rel = os.path.relpath(full, ROOT).replace(os.sep, "/")
            yield rel, full


def main():
    message = sys.argv[1] if len(sys.argv) > 1 else f"sync: {time.strftime('%Y-%m-%d %H:%M')}"

    ref = gh("GET", f"git/ref/heads/{BRANCH}")
    head_sha = ref["object"]["sha"]
    head = gh("GET", f"git/commits/{head_sha}")
    base_tree = head["tree"]["sha"]
    print(f"HEAD {head_sha[:7]} · base tree {base_tree[:7]}")

    entries = []
    for rel, full in iter_files():
        with open(full, "rb") as f:
            b64 = base64.b64encode(f.read()).decode()
        blob = gh("POST", "git/blobs", {"content": b64, "encoding": "base64"})
        entries.append({"path": rel, "mode": "100644", "type": "blob", "sha": blob["sha"]})
        print(f"  blob ✓ {rel}")

    tree = gh("POST", "git/trees", {"base_tree": base_tree, "tree": entries})
    commit = gh("POST", "git/commits", {"message": message, "tree": tree["sha"], "parents": [head_sha]})
    gh("PATCH", f"git/refs/heads/{BRANCH}", {"sha": commit["sha"], "force": False})

    print(f"\n✅ Commit {commit['sha'][:7]} ter-push ke {BRANCH}")
    print(f"   https://github.com/{REPO}/commit/{commit['sha']}")


if __name__ == "__main__":
    try:
        main()
    except Exception as e:
        print(f"\n❌ {e}", file=sys.stderr)
        sys.exit(1)
