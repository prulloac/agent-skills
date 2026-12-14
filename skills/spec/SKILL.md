---
name: spec
description: Author and audit Navi specs in docs/specs; use when drafting a new spec, promoting a backlog item, checking a spec against runtime code, ports, or SSE contracts, or updating a spec's status.
metadata:
  source: navi
  version: "1.0.0"
  pack: navi
  applies_to: navi
  requires: "docs/specs, scripts/audit-docs.mjs"
---

# Spec

Specs in `docs/specs/` are the contract between processes and the plan of
record. This skill owns their shape and their accuracy. The `backlog` skill
decides *when* work is promoted; this skill writes and audits the result.

Read `references/template.md` before writing a spec and
`references/audit.md` before auditing one. Run commands from the repository
root.

## Repo contract

These values are the ones specs most often get wrong:

| Surface | Value |
| --- | --- |
| Sidecar port | `43210` (`SIDECAR_PORT`, `DEFAULT_SIDECAR_PORT`) |
| Rust bridge port | `43211` (`RUST_BRIDGE_PORT`) |
| Vite dev port | `1420` |
| Ollama / LM Studio | `11434` |
| Node workspace | `runtime/` — not `sidecar/` |
| Shared types | `packages/shared/src/index.ts` |
| Auth | `GET /health` open; every `/api/*` requires `Bearer <AGENT_AUTH_TOKEN>` |
| SSE order | `reasoning` → `token` → (`tool_request` / `tool_result`) → `done`; `error` may appear |
| Checks | `npm run typecheck`, `test:sidecar`, `test:router`, `test:backlog`; the full suite registry is `node scripts/run-dod.mjs --list` |

## Status

Exactly one of:

- `Draft` — still changing; open questions remain.
- `Accepted` — agreed and ready to implement.
- `Implemented` — DoD verified with evidence; link the verification.
- `Superseded by Spec NN` — kept for history.

Never mark `Implemented` from the presence of code. It needs a
`docs/verification/` record produced by the `dod` skill. When a spec is
replaced, add the supersession note and leave the body intact.

## Close

Flip a spec to `Implemented` only when `docs/verification/` holds a passing
report for it. Add `- Verification: \`docs/verification/NN-....md\`` under the
Status line and leave the rest of the body intact. A blocked or failing DoD
keeps the spec `Accepted` or `Draft`; do not rewrite the DoD to match the
result. The `backlog` row moves to `Done` only after the report exists, so
`Done` and `Implemented` move together.

## Authoring

1. Read `references/template.md` and the specs it replaces or extends.
2. Assign the next number: highest `NN` in `docs/specs/` plus one, two digits.
   If the backlog promoted the item, use the number it already allocated.
3. Write the goal in user or system terms, then the non-goals. A spec without
   non-goals invites scope creep.
4. Fill the contract table with only cross-process facts: paths, ports, env
   vars, HTTP shapes, SSE names, shared types.
5. Make every DoD line a command or an observable result. "Works correctly" is
   not a check.
6. List open questions instead of guessing. Do not invent design decisions.
7. Update the backlog row's `Spec` cell only through the `backlog` skill; never
   renumber an existing spec.

## Auditing

Read `references/audit.md` and run the checklist. Report findings in a table:

| Severity | Finding | Evidence | Fix |
| --- | --- | --- | --- |

Severities are `blocker`, `drift`, `gap`, and `style`. Cite file and line.
Do not rewrite a spec during an audit unless the user asks for fixes; propose
the patch first.

## Guardrails

- One spec per numbered file. Do not merge or split specs without being asked.
- Preserve accepted decisions and history; supersede, do not erase.
- Prefer linking an ADR (`docs/decisions/`) over restating the reasoning.
- Do not add implementation code to a spec unless it is a contract example.
- Do not mark `Implemented` from a backlog `Done` row alone; the verification
  report must exist.
- Do not change ports, env names, or event names to match a spec; the code is
  the source of truth until an accepted decision changes it.
- If code and spec disagree, report the drift and ask which one is correct.


## Additional references

- [references/authoring-examples.md](references/authoring-examples.md) — decomposition, acceptance-criteria and traceability examples.
- [references/weave-profile.md](references/weave-profile.md) — Weave OKF frontmatter and cross-repo registration profile.
