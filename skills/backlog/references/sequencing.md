# Sequencing, dependencies and batching

`backlog` owns the queue, dependency truth and advisory candidate batches;
`parallel` owns dispatch planning, path-conflict validation and integration.
This is a lightweight planning aid, not a second backlog.

## Dependency model

- **Hard dependency** — a task cannot start until its prerequisite is 100% done.
- **Soft dependency** — work may start early but needs a milestone from the
  prerequisite.
- **No dependency** — independent; parallel is allowed.

Record hard dependencies in the backlog row's `Deps` cell; do not keep a second
list in a plan file. `Area` is a coordination hint, not a path boundary.

## Physical conflicts

Logical dependency and physical conflict are different. Two tasks can have no
`Deps` edge and still edit the same file, symbol, shared contract, lockfile or
generated artifact. `parallel` computes that conflict from explicit spec paths
and serialises the tasks ("serial after ITEM-NNN") without rewriting `Deps`.
Only a changed behaviour or prerequisite belongs in `Deps`, through `backlog`.

## Critical path

The critical path is the longest chain of hard dependencies. If a critical-path
item slips, the completion date slips. When a feature has a spec, note the
critical-path items in the spec's Design or Open questions section.

## Batches for agents

- Batch 1: foundation, setup and any shared-contract or interface change. Land
  this serialized batch before consumer slices branch or finish.
- Batch 2..N: component work that can run independently, with disjoint paths
  and independent checks.
- Final batch: integration, verification and documentation.

A batch should be executable in one session, have clear checks, and not depend on
unmerged work from another batch. `backlog` reports candidate batches from
satisfied `Deps` and shared `Area` only; `parallel` decides dispatchability and
the schedule after checking spec ownership, shared artifacts and conflicts.
Dispatch through `parallel` with one worktree and one writer per task.
