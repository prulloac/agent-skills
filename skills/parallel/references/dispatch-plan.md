# Dispatch plan

`parallel` owns the dispatch plan. It is a computed, read-only view of the
backlog and specs at dispatch time, not a committed plan file and not a second
dependency list. `backlog` owns `Deps` and queue state; `spec` owns the
`## Ownership` table; the controller records assignments only in dispatch briefs
and its short ledger.

## Inputs

- Backlog rows from the selected open sections (`Now` and `Next` by default):
  status, priority, Size, `Deps`, `Spec`, and `Blocked by`.
- Spec `## Ownership` table:

  | Slice | Paths | Symbols | Notes |
  | --- | --- | --- | --- |
  | api | `api/src/`, `api/test/` | `createGreeting` | — |
  | shared | `docs/BACKLOG.md` | — | serialized: controller edits |

  `Paths` are repository-relative literals, `dir/` prefixes, `dir/**`, or
  conservative globs; root-wide and escaping patterns are rejected. `Symbols`
  are exported names or contract keys a slice may change. A shared artifact is
  listed only with `serialized:` in Notes and is dispatched alone or last by the
  controller.
- Fallback when a spec has no Ownership table: the Contract `Paths` row, or an
  optional JSON path map passed with `--plan`. Inferred paths are labelled; keep
  them out of strict dispatch until the spec makes them explicit.
- Shared artifacts always include the backlog, specs, decisions and verification
  records, design and feature docs, the changelog, and env files. Add
  repository-specific manifests, lockfiles, task manifests and generated output
  with `--shared-file` or the repository's `AGENTS.md`.

## Slice definition

A slice is one backlog item or spec slice with one goal, one owning worker, one
worktree, one branch, one allowed path set, and narrow checks that prove it on
its own. It must name the spec, backlog row, ADRs and acceptance criteria that
define done. If two slices need the same file, symbol, interface, manifest,
lockfile or generated artifact, they are not independent: serialise them or
split the contract out first.

`Size` L is never dispatched as one slice: split or promote it. Missing paths,
a missing spec, a blocked row, or a task with no independent check is not
parallel-ready.

## Conflict matrix

Build a small matrix before creating worktrees. Mark each shared file or symbol
as `shared` and route it through the controller; mark path or symbol overlap as
`serialise` with the chosen order.

| Task | allowed paths | shared / interface | conflicts with | serial order |
| --- | --- | --- | --- | --- |
| ITEM-004 | `api/src/` | none | ITEM-007 on `api/src/http/` | ITEM-004 before ITEM-007 |
| ITEM-005 | `docs/` | serialized: controller | — | last |

Semantic conflicts (same symbol, changed signature, changed contract) matter
even when files differ. Use `Symbols` and the contract table, not only path
overlap. When in doubt, serialise or split.

## Parallel-ready gate

All of these must hold before dispatch:

- [ ] Every `Deps` entry is `Done` or scheduled earlier in a valid wave; no cycle.
- [ ] The slice is not Blocked, In review, or Size L.
- [ ] Spec, backlog row, ADRs and acceptance criteria are cited.
- [ ] Paths and owned symbols are explicit and do not overlap another active slice.
- [ ] Shared artifacts are controller-only and absent from worker paths.
- [ ] The slice has narrow independent checks; the controller plans the union of
      checks once after integration rather than repeating it per worker.
- [ ] The planner does not recommend running serially.
- [ ] Worktrees, gitignore and clean baseline checks in
      [pre-dispatch.md](pre-dispatch.md) pass.

## Planner

Run the bundled planner from the repository root before creating worktrees:

```text
node <skill-dir>/scripts/plan-workers.cjs --backlog docs/BACKLOG.md --workers 2
```

Options: `--specs <dir>` (default `docs/specs`), `--sections <csv>` (default
`Now,Next`), `--plan <file>`, `--shared-file <file>`, `--json`, `--strict`.
Exit codes: `0` plan produced, `1` fatal input (missing backlog, unknown
dependency target, cycle), `2` warnings under `--strict`.

The planner:

1. parses open backlog rows and spec ownership; unknown `Deps` targets and
   dependency cycles are fatal;
2. computes dependency waves from `Deps` only;
3. groups ready work by path and symbol overlap, adding serialization order
   without editing `Deps`;
4. balances ready slices across workers (Size S=1, M=2; highest priority first;
   one active slice per worker; fresh worktree per slice);
5. reports workers, conflicts, critical path, excluded or blocked rows, shared
   checks and a recommendation.

It refuses parallelism when fewer than two slices are schedulable or when
dependencies/conflicts leave no safe overlap. It is advisory by default, is not
part of the repository validation gate, and never writes the backlog or plan.

Optional path map for tasks without a spec:

```json
{
  "tasks": {
    "ITEM-004": {
      "paths": ["api/src/", "api/test/"],
      "symbols": ["createGreeting"],
      "checks": ["api capability suite"]
    }
  }
}
```

Do not put `Deps` in this file; dependency truth stays in the backlog.

## Ownership checker

The bundled ownership checker validates an `## Ownership` table and, in diff
mode, a branch against its slice:

```text
node <skill-dir>/scripts/check-ownership.cjs --spec docs/specs/NN-slug.md --expect 2
node <skill-dir>/scripts/check-ownership.cjs --spec docs/specs/NN-slug.md --slice api --diff api/src/a.js
node <skill-dir>/scripts/check-ownership.cjs --spec docs/specs/NN-slug.md --slice api --git main..HEAD
```

Parse mode blocks unsafe or overlapping paths, empty Paths, and shared artifacts
not marked `serialized:`. Diff mode blocks files outside the slice and any
shared artifact. Exit codes: `0` ok, `1` usage/input error, `2` violation. Run
it before dispatch, as the worker's pre-report check, and before landing.

## Handoff and refresh

`backlog` Groom may report candidate batches from satisfied `Deps` and shared
`Area`; those are candidates only. The controller reruns the planner after every
landing because integration changes the base, readiness and conflicts. Copy each
assignment into the dispatch brief's `Allowed:`, `Forbidden:` and `Touches
(shared):` fields. Never dispatch two writers into overlapping paths.
