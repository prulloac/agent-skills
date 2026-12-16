---
name: env-audit
description: Audit environment variables and secrets across the example env file, every process that reads them, and the UI bundle; use when config drifts, before a release, or when adding or renaming an env var.
metadata:
  version: "1.0.0"
  requires: ".env.example"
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
  shared default, `.env.example` is missing, or `.gitignore` does not cover
  `.env`. Fix before continuing.
- **warn** — a secret is bundled into the UI, a legacy alias is in use, or a
  documented variable is no longer read.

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
6. Report a table: variable, documented, set in example, read by, exposure.
   Redact values for anything ending in `TOKEN`, `SECRET`, `PASSWORD`, or `KEY`.
7. Re-run the audit after edits.

## Guardrails

- Never print or copy the contents of `.env`; it is gitignored for a reason.
- Do not rotate a token or change a port without an explicit request.
- Do not expose a secret to the UI bundle. Anything the client build inlines is
  public.
- Do not edit `.env` itself; it is local state. Change `.env.example` and the
  readers.
- Coordinate with the `release` skill: run this audit during preflight when env
  or ports changed.
- Coordinate with the `security` skill for CSP, CORS, permission scopes and
  non-env exposure; this skill covers env readers only.
- If a variable is used only by a test script, leave it internal and do not add
  it to `.env.example`.
