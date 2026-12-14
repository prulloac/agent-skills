# Sequencing, dependencies and batching

Harvested from the retired `feature-planning` skill. Navi's `backlog` owns the
queue and dependency truth; `parallel` owns dispatch. This is a lightweight
planning aid, not a second backlog.

## Dependency model

- **Hard dependency** — a task cannot start until its prerequisite is 100% done.
- **Soft dependency** — work may start early but needs a milestone from the
  prerequisite.
- **No dependency** — independent; parallel is allowed.

Record hard dependencies in the backlog row's `Deps` cell; do not keep a second
list in a plan file.

## Critical path

The critical path is the longest chain of hard dependencies. If a critical-path
item slips, the completion date slips. When a feature has a spec, note the
critical-path items in the spec's Design or Open questions section.

## Batches for agents

- Batch 1: foundation/setup.
- Batch 2..N: component work that can run independently.
- Final batch: integration, verification and documentation.

A batch should be executable in one session, have clear checks, and not depend on
unmerged work from another batch. Dispatch batches through `parallel` with one
worktree and one writer per task.
