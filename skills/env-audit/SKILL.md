---
name: env-audit
description: Audit Navi environment variables and secrets across .env.example, the Node sidecar, Rust shell, and Vite frontend; use when config drifts, before a release, or when adding or renaming an env var.
metadata:
  source: navi
  version: "1.0.0"
  pack: navi
  applies_to: navi
  requires: ".env.example, scripts/audit-env.mjs"
---

# Environment audit

Configuration crosses four surfaces, so drift is easy:

| Surface | File |
| --- | --- |
| Template | `.env.example` |
| Node sidecar | `runtime/src/env.ts` |
| Rust shell | `src-tauri/src/lib.rs` |
| Frontend | `src/lib/sidecar.ts`, `src/vite-env.d.ts`, `vite.config.ts` |

Run `npm run audit:env` first. It reports undocumented references, unused
entries, port mismatches, alias usage, and secrets exposed to the webview.

## What the audit means

- **FAIL** — an env var is read but not documented, `VITE_SIDECAR_PORT` and
  `SIDECAR_PORT` disagree, `.env.example` is missing, or `.gitignore` does not
  cover `.env`. Fix before continuing.
- **warn** — a `VITE_`-prefixed secret is bundled into the webview, a legacy
  alias is in use, or a documented variable is no longer read.

`.env.example` documents a variable even when its assignment is commented out.
Use that for optional values and aliases.

## Workflow

1. Run `npm run audit:env` and read every finding.
2. For each undocumented variable, decide: document it in `.env.example`, or
   remove the read. Do not leave it implicit.
3. For each alias, prefer the canonical name in new code and keep the alias
   only while a caller still needs it. Record the intent in a comment.
4. Check default values across surfaces:
   - sidecar `43210`, Rust bridge `43211`, Vite `1420`
   - `DEFAULT_SIDECAR_PORT`, `DEFAULT_RUST_BRIDGE_PORT`, `DEFAULT_AUTH_TOKEN` in
     `packages/shared/src/index.ts`
   - the same defaults in `runtime/src/env.ts` and `src-tauri/src/lib.rs`
5. Check the production path: `AGENT_AUTH_TOKEN` and `SIDECAR_PORT` must reach
   the UI through the Tauri `get_app_config` IPC command, not through Vite.
   `VITE_*` fallbacks are development-only.
6. Report a table: variable, documented, set in example, read by, exposure.
   Redact values for anything ending in `TOKEN`, `SECRET`, `PASSWORD`, or `KEY`.
7. Re-run the audit after edits.

## Guardrails

- Never print or copy the contents of `.env`; it is gitignored for a reason.
- Do not rotate the bearer token or change ports without an explicit request.
- Do not add a secret with a `VITE_` prefix. Anything Vite exposes is public to
  the webview bundle.
- Do not edit `.env` itself; it is local state. Change `.env.example` and the
  readers.
- Coordinate with the `release` skill: run this audit during preflight when env
  or ports changed.
- Coordinate with the `security` skill for CSP, CORS, Tauri ACL, and non-env
  exposure; this skill covers env readers only.
- If a variable is used only by a test script (`VERIFY_*`), leave it internal
  and do not add it to `.env.example`.
