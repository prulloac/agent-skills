---
name: hygiene
description: Use when auditing the working tree for stray files, backups, logs, session exports, large artifacts and ignored build output; run before a handoff or release, or when the repo feels cluttered.
metadata:
  version: "1.0.0"
  requires: "AGENTS.md"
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
- Notebooks: committed cell outputs, secrets/PII in outputs, non-reproducible
  execution order/unpinned kernels, and durable logic left only in a notebook
  instead of a tested module (route code promotion to `implement`/`test`)
- Whether the checkout is a git repository at all

The root allowlist is the set of tracked root files the repo already declares
(manifest and lockfile, configuration, docs, `AGENTS.md`), plus hidden
directories.

## Report and gate

Report one row per finding: **path, finding, gate (`FAIL`/`warn`/`info`),
evidence (path/size or `file:line`), owner/next skill, proposed action, skipped
risk**. Gate meanings use the shared audit vocabulary:

- **FAIL** — a stray secret-bearing/local file (including `.env` tracked or not
  ignored), unexpected executable or temporary artifact, `.gitignore` gap for
  env/dependency/build/log output, or an unclassified file that may be lost.
  Fix or confirm before handoff or release.
- **warn** — recoverable clutter: build output present but ignored, unexpected
  root file, large non-source file, or duplicate JSON key needing a decision.
- **info** — cosmetic or already-ignored residue with no action.

## Workflow

1. Run the audit and group findings by the gate above.
2. For every `FAIL`, list the exact path and size, then ask before deleting.
   Move evidence worth keeping to a temp directory outside the tree instead of
   leaving it in the repository. If the path is not recoverable from git or a
   named copy, classify the delete with `reversibility` before acting.
3. For `warn` findings, decide with the user:
   - build output present but ignored is normal; leave it
   - unexpected root files are either promoted into `docs/` or removed
   - large files move out of the repo
4. Hand dependency depth to the `deps` skill, env/secret exposure findings to
   `env-audit`/`security`, and docs/README residue to `docs-audit`/`readme-updater`;
   this audit only flags tree artifacts.
5. Check duplicate keys in JSON configs, which most parsers hide. A duplicate
   `"script"` key is a real defect; route the fix to the config owner.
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
