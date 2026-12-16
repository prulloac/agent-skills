---
name: security
description: Use when reviewing a product's security surface before release or when adding an endpoint, permission, env var or OS action; covers authentication, CORS, CSP, permission scopes, secret exposure and approval bounds. Use for threat review, not general code review.
metadata:
  version: "1.0.0"
---

# Security

A product that captures the screen or drives input has a large blast radius, so
the review is about exposure, not only credentials. This skill reports exposure
and proposes fixes; it does not rotate secrets or loosen controls.

Run the repository's security audit, documented in `AGENTS.md`, from the
repository root.

## Surfaces

| Surface | What to check |
| --- | --- |
| Service HTTP | health route open; every data route behind the auth guard; constant-time compare; no token in URLs or logs |
| CORS | a wildcard origin is development-only; production names the app origin |
| UI bundle | no secret inlined into the client build; production config arrives over the trusted bridge |
| Permission scopes | the UI grants the least privilege it needs; no wildcard or broad shell/fs scope |
| OS actions | input bounds checked; screen capture and input only after explicit approval; no auto-execute path |
| Secrets | `.env` ignored; values absent from docs, reports, and logs; redaction covers auth headers |
| Supply chain | the ecosystem's audit tooling where available; no unexplained new dependency |

## Workflow

1. Run the audit and read every finding.
2. Run the ecosystem's dependency audit if the tools are installed. Network
   access is required; ask first.
3. For each finding, record severity, evidence, blast radius, and fix:
   - **critical** — unauthenticated code execution or a persisted secret
   - **high** — credential or screen data exposed, or an unbounded OS action
   - **medium** — a broad CORS/CSP/permission policy that needs a second
     precondition
   - **low** — hardening or consistency
4. Separate known, tracked risk from new risk. Cite the backlog IDs the repo
   records rather than restating closed items.
5. Hand fixes to the right skill: code → `implement`, a package → `deps`,
   an env surface → `env-audit`, docs → `docs-audit`.
6. Re-run the audit after a fix and report what changed.

## Guardrails

- Never print `.env` values, tokens, or captured screen content. The audit
  redacts known secrets; do not undo that.
- Do not loosen a permission capability, CORS origin, CSP, or auth check to make
  a test pass.
- Do not rotate a token, change a port, or add a permission without an explicit
  request; those are contract changes.
- Do not treat a green audit as proof of safety. It covers static surfaces, not
  runtime behavior or the OS-facing features once they ship.
- Ask before network scans or installing audit tooling.
- Report a real secret exposure immediately; do not wait for the end of the
  review.
