---
name: iteration-planning
description: Use when a team needs time-boxed iteration/cycle planning with capacity, selected backlog items, range estimates, risks, carry-over, and a closing retrospective — owns docs/iterations/NNN-slug.md and routes item selection/status through backlog, parallel dispatch through parallel, and roadmap priorities through backlog/rfc.
metadata:
  version: "1.0.0"
  requires: "AGENTS.md"
---

# Iteration planning

This skill owns `docs/iterations/NNN-slug.md` — an iteration/cycle plan and its
retrospective. `backlog` owns item rows, priority, size, dependencies and status;
this skill creates a bounded planning record that references them. It does not
edit backlog rows, assign work silently, or replace `parallel` dispatch.

Create the owned docs directory if absent. Link evidence for terminal status or
keep `Draft`/`Blocked`. Read `AGENTS.md`, `docs/BACKLOG.md`,
roadmap/prioritization notes if present, and prior iteration records.

## Artifact

Create `docs/iterations/NNN-slug.md` with the next monotonic three-digit number,
never reused or overwritten.

```markdown
# Iteration NNN: <Goal>

## Status
Draft — YYYY-MM-DD (or Planned — YYYY-MM-DD / Active / Blocked — reason / Complete / Cancelled / Superseded)

## Goal and timebox
<Outcome-focused iteration goal, start/end dates, owner/facilitator.>

## Capacity and constraints
<Available people/roles, planned absence, support/on-call load, WIP limit, external dependencies.>

## Selected items
| ITEM-NNN | Outcome / spec link | Estimate / range + confidence | Dependencies / risks | Owner | Notes |
| --- | --- | --- | --- | --- | --- |

## Not selected / carry-over
<Backlog items deferred and reason; owner/link (no silent priority changes).>

## Risks and checkpoints
<Blockers, decision points, milestones, escalation path, review cadence.>

## Closing retrospective
- What worked:
- What to change (action / owner / link):
- Carry-over / cancelled items and reason:
- Outcomes / evidence links:
```

## Workflow

1. **Set the goal and timebox.** Define one outcome-focused goal, start/end
   dates, facilitator/owner, and review cadence. Confirm with the team/user; do
   not invent capacity or commitments.
2. **Establish capacity and constraints.** Record available roles, absence,
   on-call/support load, WIP limit, and external dependencies. Use `backlog`
   sizing/priority and existing milestone/roadmap views; do not re-estimate
   everything from scratch if reliable estimates exist.
3. **Select bounded items.** Pull eligible `Now`/`Next` items with
   dependencies satisfied; record range/confidence, risks, owner, and outcome/
   spec links. Any priority/status/row change goes through `backlog`; dispatch
   planning/worktrees stay with `parallel`.
4. **Record carry-over/deferred items.** State what is not selected and why;
   hand priority/roadmap questions to `backlog`/`rfc`, dependency/blocker
   conflicts to `parallel`, and capacity/milestone risks to the owner.
5. **Track checkpoints.** Define decision points, milestone links, escalation
   path, and risk triggers; keep status updates referencing owners rather than
   editing their artifacts.
6. **Close with retrospective.** At end, record what worked, actions with owner/
   links (route to `tech-debt-portfolio`/`backlog`/`skill-authoring` etc.),
   carry-over/cancelled items with reasons, and outcome/evidence links. Do not
   rewrite historical iteration records; supersede if re-planned.

## Guardrails

- Do not invent capacity, velocity, estimates, dates, commitments, or team
  availability; ask and record assumptions/confidence.
- Do not edit `docs/BACKLOG.md`, specs, ADRs, or milestone rows from this skill;
  route to `backlog`/`spec`/`adr`.
- Do not treat a planned item as assigned work or dispatch; `parallel` owns
  worktree/task dispatch and shared-artifact serialization.
- Do not silently drop/carry over work; record reason and owner.
- Do not turn a retrospective into blame; record actionable improvements with
  owners and links.

## Related skills

- `backlog` owns rows/priority/size/dependencies/status/milestones; its
  `backlog` planning-views reference covers roadmap/prioritization/iteration view semantics.
- `parallel` owns dispatch/worktrees; `spec`/`dod` own contracts/evidence;
  `rfc`/`metrics-experiments` own design/outcome decisions.
- `tech-debt-portfolio`/`backlog` receive retrospective actions; `rfc`/`backlog`
  own roadmap/prioritization changes.

## Report and gate

Report a status/verdict plus every finding with the shared audit fields:
**finding, gate (`FAIL`/`warn`/`info`/`blocked`), severity (`critical`/`high`/
`medium`/`low` when applicable), evidence (`file:line`), owner/next skill,
proposed fix, skipped risk**. Never upgrade a warning to a pass, hide a skipped
gate, or mark a terminal status without linked evidence/approval; missing
evidence or approval is `Blocked`.

## Worked example

See [references/example.md](references/example.md) for a filled example record.
