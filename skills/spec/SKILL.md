---
name: spec
description: Use when authoring or auditing specs in docs/specs — drafting a new spec, promoting a backlog item, checking a spec against runtime code and contracts, accepting a draft, or updating a spec's status.
metadata:
  version: "1.1.0"
  requires: "AGENTS.md, docs/specs, docs/decisions/README.md, docs/BACKLOG.md"
---

# Spec

Specs in `docs/specs/` are the contract between processes and the plan of
record. This skill owns their shape and their accuracy. The `backlog` skill
decides *when* work is promoted; this skill writes and audits the result.

Read `references/template.md` before writing a spec and
`references/audit.md` before auditing one. Run commands from the repository
root.

## Contract facts

Specs drift most often on the facts that cross a process boundary. The repo's
`AGENTS.md` holds the current values; a spec must restate only the ones the
change touches:

| Surface | What the spec states |
| --- | --- |
| Ports | the documented service, bridge and dev ports |
| Env | the canonical variable names and their defaults |
| Auth | which routes are open and which require a credential |
| Events / stream | the event names and their order |
| Shared types | the symbols in the shared contract module |
| Checks | the commands the Definition of Done will run |
| Data / metrics | dataset/metric contract path, freshness/quality assertions, retention/classification if present |
| NFRs | accessibility target, locales/fallback, performance budget ref, compatibility matrix ref, reliability/SLO ref |
| API / event schemas | schema path, compatibility mode, supported version window if present |
| Security / privacy | threat-model/privacy-review path, authn/authz/data-handling obligations if present |

Do not invent a value the repository does not declare. If two sources disagree,
report the drift instead of choosing one.

## Status

Exactly one of:

- `Draft` — still changing; open questions remain.
- `Accepted` — agreed and ready to implement.
- `Implemented` — DoD verified with evidence; link the verification.
- `Superseded by Spec NN` — kept for history.

Never mark `Implemented` from the presence of code. It needs a
`docs/verification/` record produced by the `dod` skill. When a spec is
replaced, add the supersession note and leave the body intact.

## Accept

Flip `Draft` to `Accepted` only when:

- every open question is resolved or explicitly deferred with an owner,
- every Definition of Done line is a command or observable result,
- every ADR the spec depends on is `Accepted`, and
- the user agrees the contract is ready to implement.

If a linked ADR is still `Proposed`, use `interview` to resolve it through
`adr` before accepting the spec. Record the acceptance date on the status line.
`backlog` reads that status before moving a spec-backed row into `Now`.

## Close

Flip a spec to `Implemented` only when `docs/verification/` holds a passing
report for it. Add `- Verification: \`docs/verification/NN-....md\`` under the
Status line and leave the rest of the body intact. A blocked or failing DoD
keeps the spec `Accepted` or `Draft`; do not rewrite the DoD to match the
result. The `backlog` row moves to `Done` only after the report exists, so
`Done` and `Implemented` move together.

## Authoring

1. Read `references/template.md` and the specs it replaces or extends. When
   `backlog` hands over a promotion, read the backlog row and its captured
   context; `backlog` does not allocate spec numbers.
2. Assign the next number: highest `NN` in `docs/specs/` plus one, two digits.
   Return the created filename to `backlog` so it can fill the row's `Spec`
   cell.
3. Write the goal in user or system terms, then the non-goals. A spec without
   non-goals invites scope creep.
4. Fill the contract table with only cross-process facts: paths, ports, env
   vars, request/response shapes, event names, shared types, plus any applicable
   NFR, data/metric, API/event schema, or security/privacy reference owned by
   another skill. Link those records instead of restating their content.
5. When two or more slices may run in parallel, add the optional `## Ownership`
   table from the template: repository-relative `Paths` per slice, exported
   `Symbols` a slice may change, and `serialized:` in Notes for a slice that
   needs a shared artifact. Derive it from the Contract and Design, not from
   implementation guesses. Omit it for single-writer specs.
6. Make every DoD line a command or an observable result. "Works correctly" is
   not a check.
7. List open questions instead of guessing. Do not invent design decisions.
8. Update the backlog row's `Spec` cell only through the `backlog` skill; never
   renumber an existing spec.

## Auditing

Read `references/audit.md` and run the checklist. Flag an `## Ownership` table
with unsafe paths, empty Paths, overlapping slices, or a shared artifact not
marked `serialized:`; the `parallel` checker validates the same table before
dispatch. Report findings in a table:

| Severity | Finding | Evidence | Fix |
| --- | --- | --- | --- |

Severities are `blocker`, `drift`, `gap`, and `style`. Cite file and line.
Do not rewrite a spec during an audit unless the user asks for fixes; propose
the patch first.

## Guardrails

- One spec per numbered file. Do not merge or split specs without being asked.
- Preserve accepted decisions and history; supersede, do not erase.
- Prefer linking an accepted ADR (`docs/decisions/`) over restating the
  reasoning. ADRs own the durable decision and rationale; specs own the current
  concrete contract values. When an ADR changes, `adr` hands the link to this
  skill instead of editing the spec.
- Do not add implementation code to a spec unless it is a contract example.
- Do not mark `Implemented` from a backlog `Done` row alone; the verification
  report must exist.
- Do not change ports, env names, or event names to match a spec; the code is
  the source of truth until an accepted decision changes it.
- If code and spec disagree, report the drift and ask which one is correct.
- Ownership paths describe physical scope, not dependencies; dependency order
  stays in the backlog `Deps` cell.
- For cross-cutting boundaries read `architecture`; for phased state/system
  changes hand the plan to `migration`; for runtime health/SLO requirements
  hand instrumentation expectations to `observability`.
- For non-trivial UI work, read the reviewed mockup/states/a11y annotations when
  present; `implement`/`quality` consume the design artifact rather than the
  spec alone.


## Additional references

- [references/authoring-examples.md](references/authoring-examples.md) — decomposition, acceptance-criteria and traceability examples.
- [references/okf-profile.md](references/okf-profile.md) — OKF frontmatter and cross-repo registration profile.
