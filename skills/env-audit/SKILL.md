---
name: env-audit
description: Use when auditing environment variables and secrets across .env.example, every process that reads them, and the UI bundle — before a release, when config drifts, or when adding or renaming an env var.
metadata:
  version: "1.0.0"
  requires: ".env.example, .gitignore"
---

# Environment audit

Configuration crosses several surfaces, so drift is easy:

| Surface | Where |
| --- | --- |
| Template | `.env.example` |
| Each service | the module that parses env in that process |
| UI bundle | the client code and its build config |

The project's `AGENTS.md` names the concrete files for the repo you are in.

Run the repository's env audit, documented in `AGENTS.md`, first. It reports
undocumented references, unused entries, default mismatches, alias usage, and
secrets exposed to the UI.

## What the audit means

- **FAIL** — an env var is read but not documented, two surfaces disagree on a
  shared default, `.env.example` is missing, `.gitignore` does not cover
  `.env`, or a secret is bundled into the UI. Fix before continuing or
  releasing.
- **warn** — a legacy alias is in use or a documented variable is no longer
  read; needs a tracked decision or owner.
- **info** — naming or comment cleanup with no exposure risk.

A UI-bundled secret is blocking, matching the `security` skill's exposure
policy: anything the client build inlines is public.

`.env.example` documents a variable even when its assignment is commented out.
Use that for optional values and aliases.

## Workflow

1. Run the audit and read every finding.
2. For each undocumented variable, decide: document it in `.env.example`, or
   remove the read. Do not leave it implicit.
3. For each alias, prefer the canonical name in new code and keep the alias
   only while a caller still needs it. Record the intent in a comment.
4. Check that default values agree across every surface: the service that reads
   the variable, the shared contract that declares it, and the UI.
5. Check the production path: secrets must reach the UI through the trusted
   bridge the app exposes, never through the public bundle. Development-only
   fallbacks are allowed but must be labelled.
6. Report one row per finding with the shared audit fields: variable, finding,
   gate (`FAIL`/`warn`/`info`), evidence (`file:line`), owner/next skill,
   proposed fix, skipped risk. Include documented, set in example, read by, and
   exposure columns. Redact values for anything ending in `TOKEN`, `SECRET`,
   `PASSWORD`, or `KEY`.
7. Re-run the audit after edits and report remaining findings.

## Guardrails

- Never print or copy the contents of `.env`; it is gitignored for a reason.
- Do not rotate a token or change a port without an explicit request.
- Do not expose a secret to the UI bundle. Anything the client build inlines is
  public.
- Do not edit `.env` itself; it is local state. Change `.env.example` and the
  readers.
- Coordinate with the `release` skill: run this audit during preflight when env
  or ports changed.
- Coordinate with the `security` skill for CSP, CORS, permission scopes, secret
  exposure policy and non-env exposure; this skill covers env readers only.
- If a variable is used only by a test script, leave it internal and do not add
  it to `.env.example`.

## Surface validation

Validate `.env.example` and `.gitignore`, and optionally the report shape, with
`node <skill-dir>/scripts/check_env_surfaces.cjs --template .env.example --gitignore .gitignore --report <report.md>`.
The checker rejects duplicate/invalid names, literal secret-like values in the
template, and a `.gitignore` that does not cover `.env`. See
[references/example.md](references/example.md) for a filled audit report.

## Related Phase 3 handoffs

- Contributor onboarding/setup verification → `contributor-onboarding`; agent memory/run storage env surfaces → `context-memory`/`agent-observability`; tool/sandbox egress policy → `tool-policy`.
