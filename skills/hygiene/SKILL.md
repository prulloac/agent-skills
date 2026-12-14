---
name: hygiene
description: Use when auditing the Navi working tree for stray files, backups, logs, session exports, large artifacts and ignored build output; run before a handoff or release, or when the repo feels cluttered.
metadata:
  source: navi
  version: "1.0.0"
  pack: navi
  applies_to: navi
  requires: "scripts/audit-hygiene.mjs"
---

# Hygiene

This repository may not be under version control, so stray files cannot be
distinguished from source by `git status`. This skill audits the tree and
proposes cleanup; it does not delete by default. If `.git` is present, use
`git status --short` first; if it is absent, report that and use the `vcs` skill
before a large refactor.

Run `npm run audit:hygiene` from the repository root.

## What it checks

- Backups and temp files: `*.bak`, `*.orig`, `*.rej`, `*.tmp`, `*~`
- OS metadata: `.DS_Store`, `Thumbs.db`
- Logs and session exports: `*.log`, `session-*.md`, debug logs
- Archives: `.zip`, `.7z`, `.rar`, `.tar.gz`
- Files larger than 1 MB outside build directories
- Root clutter: files not in the allowlist below
- Build output present: `dist/`, `src-tauri/target/`, `.vite/`,
  `src-tauri/gen/`
- `.gitignore` coverage for `.env`, `node_modules`, `dist`, `target`, logs
- Stray directories: `tmp/`, `out/`, `coverage/`, `.cache/`, `logs/`
- Whether the checkout is a git repository at all

Root allowlist: `.env.example`, `.gitignore`, `CHANGELOG.md`, `README.md`,
`index.html`, `package.json`, `package-lock.json`, `tsconfig.json`,
`vite.config.ts`, `AGENTS.md`, `opencode.json(c)`, plus hidden directories.

## Workflow

1. Run the audit and group findings by severity.
2. For every `FAIL`, list the exact path and size, then ask before deleting.
   Move evidence worth keeping to `%LOCALAPPDATA%\Temp\opencode` instead of
   leaving it in the tree.
3. For `warn` findings, decide with the user:
   - build output present but ignored is normal; leave it
   - unexpected root files are either promoted into `docs/` or removed
   - large files move out of the repo
4. Hand dependency depth to the `deps` skill; this audit only flags tree
   artifacts. If you must spot-check, `npm ls --depth=0` and compare with
   imports in `src/`, `runtime/`, `packages/`, `scripts/`, and run
   `cargo tree --depth 1` in `src-tauri/` (for example, `xcap` and `enigo` are
   staged for Spec 03 and are not unused).
5. Check duplicate keys in JSON configs, which `JSON.parse` hides. A duplicate
   `"script"` key is a real defect.
6. Re-run the audit after cleanup and report what changed.

## Guardrails

- Read-only by default. Never delete without an explicit confirmation listing
  the paths.
- Never delete `.env`, source, docs, or anything under `node_modules/` while a
  dev server or build is running.
- Do not run recursive deletes or wildcard removals; name each path.
- Do not "clean" an unfamiliar file because it looks generated. Ask first.
- `dist/`, `target/`, and `.vite/` are ignored build output; report them, do not
  remove them during normal use.
- This skill is not a substitute for version control. If the user has no git
  repository, say so and use the `vcs` skill to propose `git init` before large
  refactors.
