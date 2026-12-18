---
name: migration
description: Use when data, schema, state, service boundaries, or runtime/framework changes need a phased migration — owns docs/migrations plans for expand/contract, dual-read/write, batched backfill, reconciliation, compatibility windows, cutover/abort, deprecation cleanup, and strangler phases.
metadata:
  version: "1.0.0"
  requires: "AGENTS.md, docs/migrations, docs/specs"
---

# Migration

Migrations fail when old and new code, data, and stored state cannot coexist.
This skill owns `docs/migrations/` — phased migration plans and their compatibility
and cutover evidence. It does not execute production changes; `reversibility`
gates the state/admin action and `rollout` owns deployment execution.

Read `AGENTS.md`, the target `docs/specs/` contract, relevant `docs/decisions/`,
`docs/architecture/` if present, and `docs/BACKLOG.md`. Run commands from the
repository root.

## Artifact

Create `docs/migrations/NNN-slug.md` with the next monotonic three-digit number,
never reused or overwritten.

```markdown
# Migration NNN: <Change>

## Status
Planned — YYYY-MM-DD (or In progress / Complete / Aborted)

## Goal and non-goals
<What changes and what stays unchanged; what behaviour must be preserved.>

## Current and target state
- Current: <schema/data/system shape and evidence>
- Target: <shape, owner, compatibility requirement>
- Consumers: <components, jobs, external clients, reports; mark any unknown and owner>
- Cutover blocker: <unresolved reader/writer accepted by owner? If yes, name owner and forward-fix/rollback rationale.>

## Phases
| Phase | Owner | Change | Entry criteria | Exit / reconciliation gate | Deploy order | Reversibility record | Evidence | Abort / rollback |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |

## Data plan
<Expand/contract, dual-read/write, backfill batches, throttling, idempotency, reconciliation counts, PII handling.>

## Compatibility window
<How old and new code/data coexist; minimum supported versions; deprecation date.>

## Cutover and abort
- Cutover criteria and owner:
- Abort trigger and forward-fix path:
- Rollback limits after new writes:

## Cleanup and deprecation
<Old path/field/service removal criteria, owner, and handoff to backlog/spec.>

## Verification
- [ ] <Reconciliation, parity, regression, or restore check with owner.>

## Phase execution log
| Time | Phase | Action | Result / evidence | Status (landed / abandoned) |
| --- | --- | --- | --- | --- |

## Open questions
- [ ] <Question and who can answer it.>
```

Status transitions: `Planned` → `In progress` when the first phase starts;
`Complete` only when cleanup/deprecation is closed and verification evidence
exists; `Aborted` with a reason and owner when a phase is abandoned. Never
overwrite an earlier plan; write a superseding record instead.

## Workflow

1. **Define the invariant.** State what must remain true for users and consumers
   before, during, and after the migration. Link the accepted `spec`/`adr`; if
   the target contract is unclear, hand it to `spec` or `adr` before planning.
2. **Inventory the state and consumers.** Read code, schemas, jobs, clients,
   reports, and tests. List every reader and writer; mark unknowns. An unknown
   consumer blocks cutover unless a named owner explicitly accepts the risk with
   a forward-fix/rollback rationale recorded in the plan.
3. **Choose a pattern.** Pick the smallest pattern that works: expand/contract,
   additive-first schema, dual-read/dual-write, batched backfill, shadow path,
   or strangler phases. Record why a big-bang change is unsafe if considered.
4. **Order phases by deploy safety.** For each phase name the owner, entry
   criteria, exit/reconciliation gate, reversibility record, evidence path,
   deploy order, and abort/rollback. Define what old and new code must tolerate
   and how mixed-version operation stays correct. `rollout` must stop between
   phases until the exit gate passes.
5. **Make data work idempotent and observable.** Specify batch size, throttle,
   retries, checkpoints, reconciliation counts, and stop conditions. Never put
   real personal data in the plan.
6. **Define abort and rollback limits.** Use `reversibility` for the state/admin
   action: record checkpoint, rehearsal, gate status, and whether new writes
   make rollback impossible. Prefer a forward-fix path when rollback is unsafe.
7. **Hand off execution and verification.** Contract values → `spec`; schema or
   contract checks → `test`/`dod`; deployment order and external execution →
   `rollout`; package/runtime upgrades → `deps`; deprecation cleanup → `backlog`
   and `spec`; unexpected outage → `incident`.
8. **Close the plan.** Append to the phase execution log: which phases landed,
   reconciliation/evidence paths, any abandoned phase and reason, and the cleanup
   owner. Move `Planned` → `In progress` → `Complete`/`Aborted` as the plan
   advances.

## Guardrails

- Do not run production migrations, backfills, data exports, or destructive
  commands from this skill; hand the gated action to `reversibility` and execution
  to `rollout`.
- Do not claim a rollback is possible without checking writes that happened
  after the change; snapshot-only plans are not enough for stateful migrations.
- Do not edit `docs/BACKLOG.md`, `docs/specs/`, `docs/decisions/`,
  `docs/verification/`, or `docs/rollouts/` from this skill.
- Do not write real dataset contents, credentials, or personal data into the
  plan; use counts, hashes, or synthetic examples.
- Do not combine unrelated migrations into one plan; split independent risks.
- If a migration changes a public contract or support window, require an
  accepted `adr` and a deprecation/versioning note before cutover.

## Related skills

- `architecture` supplies the current-state map and integration seams.
- `adr` owns the durable choice; `spec` owns current contract values.
- `reversibility` gates state actions; `test`/`dod` verify reconciliation and
  regression; `rollout` sequences deployment and rollback/forward.
- `incident` takes over if cutover causes customer impact; `backlog` owns cleanup
  items.
