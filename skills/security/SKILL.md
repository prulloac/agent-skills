---
name: security
description: Use when reviewing Navi's security surface before release or when adding an endpoint, permission, env var or OS action; covers bearer auth, CORS, CSP, Tauri ACL, secret exposure and HITL bounds. Use for threat review, not general code review.
metadata:
  source: navi
  version: "1.0.0"
  pack: navi
  applies_to: navi
  requires: "scripts/audit-security.mjs"
---

# Security

Navi will eventually capture the screen and drive the mouse and keyboard. The
security review is therefore about blast radius, not only credentials. This
skill reports exposure and proposes fixes; it does not rotate secrets or loosen
controls.

Run `npm run audit:security` from the repository root.

## Surfaces

| Surface | What to check |
| --- | --- |
| Sidecar HTTP | `/health` open; every `/api/*` route behind the bearer guard; constant-time compare; no token in URLs or logs |
| CORS | `origin: "*"` is development-only; production should name the Tauri origin |
| Webview | No `VITE_` secret in the bundle; production config arrives over Tauri IPC |
| Tauri ACL | `capabilities/default.json` grants the least privilege the UI needs; no wildcard or broad shell/fs scope |
| OS bridge | Normalized `0–1000` bounds checked; screenshot and input only after HITL approval; no auto-execute path |
| Secrets | `.env` ignored; `.env` values absent from docs, reports, and logs; redaction covers `Bearer` strings |
| Supply chain | `npm audit`, `cargo audit` where available; no unexplained new dependency |

## Workflow

1. Run `npm run audit:security` and read every finding.
2. Run `npm audit --omit=dev` and `cargo audit` in `src-tauri/` if the tools are
   installed. Network access is required; ask first.
3. For each finding, record severity, evidence, blast radius, and fix:
   - **critical** — unauthenticated code execution or a persisted secret
   - **high** — token or screen data exposed, or an unbounded OS action
   - **medium** — broad CORS/CSP/ACL that needs a second precondition
   - **low** — hardening or consistency
4. Separate known, tracked risk from new risk. NAV-008 (CSP), NAV-016 (VITE
   token) and NAV-020 (token rotation) are closed; the wildcard CORS policy and
   the shared development token are the remaining tracked warnings.
5. Hand fixes to the right skill: code → `implement`, a package → `deps`,
   an env surface → `env-audit`, docs → `docs-audit`.
6. Re-run the audit after a fix and report what changed.

## Guardrails

- Never print `.env` values, bearer tokens, or captured screen content. The
  audit redacts known secrets; do not undo that.
- Do not loosen a Tauri capability, CORS origin, CSP, or auth check to make a
  test pass.
- Do not rotate the bearer token, change a port, or add a permission without an
  explicit request; those are contract changes.
- Do not treat a green `audit:security` as proof of safety. It covers static
  surfaces, not runtime behavior or the OS bridge once Specs 03–04 land.
- Ask before network scans or installing audit tooling.
- Report a real secret exposure immediately; do not wait for the end of the
  review.
