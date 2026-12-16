---
name: hygiene
description: Use when auditing the working tree for stray files, backups, logs, session exports, large artifacts and ignored build output; run before a handoff or release, or when the repo feels cluttered.
metadata:
  version: "1.0.0"
---

# Hygiene

This repository may not be under version control, so stray files cannot be
distinguished from source by `git status`. This skill audits the tree and
proposes cleanup; it does not delete by default. If `.git` is present, use
`git status --short` first; if it is absent, report that and use the `vcs` skill
before a large refactor.

Run the repository's hygiene-audit command, documented in `AGENTS.md`, from the
repository root.

## What it checks

- Backups and temp files: `*.bak`, `*.orig`, `*.rej`, `*.tmp`, `*~`
- OS metadata: `.DS_Store`, `Thumbs.db`
- Logs and session exports: `*.log`, `session-*.md`, debug logs
- Archives: `.zip`, `.7z`, `.rar`, `.tar.gz`
- Files larger than 1 MB outside build directories
- Root clutter: files not in the repo's declared allowlist
- Build output present: the directories the repo's toolchain generates
- `.gitignore` coverage for local env files, dependency directories, build
  output, and logs
- Stray directories: `tmp/`, `out/`, `coverage/`, `.cache/`, `logs/`
- Whether the checkout is a git repository at all

The root allowlist is the set of tracked root files the repo already declares
(manifest and lockfile, configuration, docs, `AGENTS.md`), plus hidden
directories.

## Workflow

1. Run the audit and group findings by severity.
2. For every `FAIL`, list the exact path and size, then ask before deleting.
   Move evidence worth keeping to a temp directory outside the tree instead of
   leaving it in the repository.
3. For `warn` findings, decide with the user:
   - build output present but ignored is normal; leave it
   - unexpected root files are either promoted into `docs/` or removed
   - large files move out of the repo
4. Hand dependency depth to the `deps` skill; this audit only flags tree
   artifacts.
5. Check duplicate keys in JSON configs, which most parsers hide. A duplicate
   `"script"` key is a real defect.
6. Re-run the audit after cleanup and report what changed.

## Guardrails

- Read-only by default. Never delete without an explicit confirmation listing
  the paths.
- Never delete `.env`, source, docs, or anything under a dependency directory
  while a dev server or build is running.
- Do not run recursive deletes or wildcard removals; name each path. When the
  paths are not recoverable from git, classify the delete with the
  `reversibility` skill first.
- Do not "clean" an unfamiliar file because it looks generated. Ask first.
- Ignored build output is reported, not removed during normal use.
- This skill is not a substitute for version control. If the user has no git
  repository, say so and use the `vcs` skill to propose `git init` before large
  refactors.
