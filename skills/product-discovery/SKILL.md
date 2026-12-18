---
name: product-discovery
description: Use when an idea or opportunity needs validation before it enters docs/BACKLOG.md — frames the problem, target user, evidence, assumptions, value hypothesis, alternatives, success metrics, and kill/exit criteria; hands validated opportunities to backlog, durable choices to adr, and product requirements to spec.
metadata:
  version: "1.0.0"
  requires: "AGENTS.md, docs/BACKLOG.md, docs/discovery"
---

# Product discovery

Product discovery decides whether a problem is worth solving before a queue row
becomes a commitment. This skill owns `docs/discovery/` — numbered discovery
briefs, their evidence status, assumptions, and proceed/pivot/stop decision. It
does not turn discovery into a feature contract; `spec` does that for an
accepted item.

Read `AGENTS.md`, `docs/BACKLOG.md`, and any existing `docs/research/`,
`docs/specs/`, `docs/decisions/`, and design artifacts before writing. Run
commands from the repository root.

## Artifact

Create `docs/discovery/NNN-slug.md` with the next monotonic three-digit number,
never reused or overwritten. Use at most five kebab-case words in the slug.
Keep the brief to one screen per section:

```markdown
# Discovery NNN: <Opportunity>

## Status
Draft — YYYY-MM-DD

## Problem
<Who has the problem, when it hurts, and the current alternative.>

## Evidence
- observed: <end-user behaviour or data; link or note>
- stated: <end-user quote or source; requester opinion is stakeholder opinion, not user evidence>
- inferred: <assumption to test>

## Target user
<Segment and context; non-target users explicitly out of scope.>

## Value hypothesis
We believe <user> will <behaviour> so that <outcome>. We will know when <signal>.

## Assumptions and riskiest tests
| Assumption | Risk if wrong | Cheapest test | Owner |
| --- | --- | --- | --- |

## Alternatives
- <Build nothing / do a smaller thing / existing option> — why it loses or wins.

## Success and kill criteria
- Success: <observable metric or outcome and time window>
- Kill / pivot if: <observable signal>

## Decision log
| Date | Decision | Rationale | Evidence | Owner |
| --- | --- | --- | --- | --- |
| YYYY-MM-DD | Draft / Proceed / Pivot / Stop | <why> | <evidence link> | <owner> |

## Open questions
- [ ] <Question and who can answer it.>
```

A `Proceed` decision requires at least one piece of end-user evidence, or an
explicit named product-owner sign-off that accepts the assumption risk. If only
the requester's opinion exists, keep the brief `Draft` or choose `Pivot` to get
evidence; do not present the opportunity as validated.

## Workflow

1. **Frame the problem.** Write the user-visible problem in one paragraph, not a
   solution. State who is not being served.
2. **Separate evidence from assumption.** Label each claim `observed`, `stated`,
   or `inferred`; record whether a `stated` item is end-user evidence or merely
   requester/stakeholder opinion. Link `docs/research/` notes or other sources
   instead of restating them. If evidence is missing, say which assumption is
   riskiest and hand the research question to `user-research`.
3. **Name the alternative.** Include doing nothing and the smallest useful
   change; explain why they lose or win.
4. **Set outcome criteria.** Define one success metric and one kill/pivot
   signal before building. If the user cannot supply a metric, ask through
   `interview`; do not invent one.
5. **Choose the next owner.** Record `Proceed`, `Pivot`, or `Stop` in the
   decision log with the named product-owner sign-off and hand off:
   - validated opportunity → `backlog` for capture/triage (do not edit
     `docs/BACKLOG.md` from this skill);
   - research needed → `user-research` with the question and decision it
     informs;
   - durable architecture or technical choice → `adr`;
   - accepted product requirement → `spec` (with `backlog` owning the row);
   - UI decision needed to test the idea → `ui-mockup`;
   - security/privacy-sensitive data or exposure → `security` and `privacy`.
6. **Revisit the decision.** If new evidence invalidates the brief, append a new
   dated row to the `Decision log` rather than rewriting history.

## Guardrails

- Do not invent evidence, quotes, metrics, baselines, or target dates. Mark
  unknowns as assumptions or open questions.
- Do not treat an opinion from the requester as user evidence; ask for a source
  or commission `user-research`.
- Keep briefs free of secrets, personal data, raw interview recordings, and
  customer identifiers.
- Do not write code, specs, ADRs, backlog rows, or verification records from
  this skill; hand them to their owners.
- Discovery is not mandatory for a one-line fix or docs chore; use it when the
  problem, target user, or success signal is genuinely uncertain.

## Related skills

- `user-research` turns riskiest assumptions into a research plan and evidence
  synthesis.
- `backlog` owns the queue and priority/size; this skill only supplies the
  validated opportunity and recommended outcome.
- `architecture` consumes the brief for target designs; `security` reviews
  threats/exposure; `spec` turns an accepted item into a testable contract.
- `backlog` should hand an unvalidated opportunity here before queueing it as a
  committed build item.

## Related Phase 3 handoffs

- Multi-stakeholder decision facilitation → `decision-facilitation`; outcome metrics/experiments → `metrics-experiments`; stakeholder updates/decisions → `stakeholder-comms`.
