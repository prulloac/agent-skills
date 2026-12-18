---
name: security
description: Use when reviewing a product's security surface before release or when adding an endpoint, permission, env var or OS action; covers authentication, CORS, CSP, permission scopes, secret exposure and approval bounds. Use for threat review, not general code review.
metadata:
  version: "1.0.0"
  requires: "AGENTS.md"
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
| Auth depth | roles/tenants, object-level access, session/token issuance-expiry-revocation, MFA, password hashing, OAuth flows, CSRF, rate limits/lockout, privilege escalation/IDOR cases |
| Secrets | `.env` ignored; values absent from docs, reports, and logs; redaction covers auth headers; storage/owner/rotation/revocation/leak-response record |
| API / MCP tools | auth schemes/scopes, input/output validation, rate limits, mass assignment, excessive data exposure, SSRF/replay, untrusted tool output, tool poisoning, least-privilege tool scopes, approval for destructive tools |
| Secure diff review | on request or `review` handoff: injection/command/SQL, XSS/output encoding, SSRF, path traversal, deserialization, crypto misuse, error/log leakage |
| Supply chain | dependency audit, lockfile/integrity, typosquatting/install scripts, SBOM/signing/provenance evidence, no unexplained new dependency |
| Notebooks / generated outputs | cell outputs stripped of secrets/PII, notebook execution order/kernel pinned, durable logic promoted to tested modules; treat notebooks as untrusted executable inputs |
| Disclosure / incident | private vuln-report intake path, severity/SLA, embargo/advisory, breach containment, evidence preservation, rotation, notification owner/deadline |

## Workflow

1. Run the audit and read every finding.
2. Run the ecosystem's dependency audit if the tools are installed. Network
   access is required; ask first.
3. For each finding, record threat severity, gate (`FAIL`/`warn`/`info`),
   evidence (`file:line`), blast radius, owner/next skill, proposed fix, and
   skipped risk:
   - **critical** — unauthenticated code execution or a persisted secret →
     `FAIL`
   - **high** — credential or screen data exposed, including a secret inlined
     into the UI bundle, or an unbounded OS action → `FAIL`
   - **medium** — a broad CORS/CSP/permission policy that needs a second
     precondition → `warn`
   - **low** — hardening or consistency → `info`
4. Separate known, tracked risk from new risk. Cite the backlog IDs the repo
   records rather than restating closed items.
5. This skill owns the secret-exposure gate policy that `env-audit` consumes.
   For authz depth, secure diff review, API/MCP tool threats, secret lifecycle,
   supply-chain evidence, vulnerability disclosure, or active breach response,
   expand the surface table findings into concrete control/test obligations and
   hand them to the owning skill: code → `implement`, tests → `test`, package/
   license/SBOM → `deps`, env surface → `env-audit`, threat model → `threat-model`,
   privacy obligations → `privacy`, docs → `docs-audit`, active incident →
   `incident`.
6. For a secret exposure, record the key name, scope, containment/revocation
   step, rotation owner, and verification; never print the value. For a
   disclosed vulnerability, keep intake private and coordinate disclosure/patch
   through `release`/`incident`.
7. Re-run the audit after a fix and report what changed.

## Report

Use the shared audit fields: finding, gate (`FAIL`/`warn`/`info`),
threat severity (`critical`/`high`/`medium`/`low`), evidence (`file:line`),
blast radius, owner/next skill, proposed fix, skipped risk. A missing gate is
`blocked`, not `pass`. Do not report a skipped surface as clean.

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
  review. If exposure or an exploited vulnerability is causing active customer
  impact, start an `incident` record and hand containment/notification evidence
  there while continuing this review.

## Related Phase 3 handoffs

- MCP integration trust review → `mcp-trust-review` (product exposure remains here); tool/sandbox capability policy → `tool-policy`; human approval matrix/record → `approval-policy`; memory/agent-run telemetry → `context-memory`/`agent-observability`.
