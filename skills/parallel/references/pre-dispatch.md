# Pre-dispatch safety checks

`parallel` owns the worktree and controller protocol; these checks run before
dispatch.

## Dispatch plan and ownership

Build the read-only dispatch plan and validate explicit ownership before
creating a worktree; see [dispatch-plan.md](dispatch-plan.md).

```text
node <skill-dir>/scripts/plan-workers.cjs --backlog docs/BACKLOG.md --workers 2
node <skill-dir>/scripts/check-ownership.cjs --spec docs/specs/NN-slug.md --expect 2
```

Stop on fatal input (exit `1`) or an ownership violation (exit `2`). Run with
`--strict` when the plan must be free of warnings such as undeclared paths,
inferred paths, shared-artifact slices or serialised conflicts. Fix the causes:
add the spec Ownership table, split Size L work, move shared edits to the
controller, or accept the serial order; never edit `Deps` to hide a physical
conflict.

## Project-local worktree directory

If worktrees live inside the repository (for example `.worktrees/`):

```sh
git check-ignore -q .worktrees || git check-ignore -q worktrees
```

If the directory is not ignored, add it to `.gitignore` and commit that change
before creating a worktree. Never create tracked worktree contents.

## Project setup and clean baseline

Detect and run the host project's setup before the worker edits:

Use the host project's documented setup command (dependency install plus any
build the tests need), then run the narrow baseline test.

Then run the narrow baseline test. If it fails, report the failures and ask
whether to investigate before dispatch; do not let a worker start on a broken
baseline.

## Location and conventions

Prefer a worktree outside the repository root, one branch and one writer per
task, with a brief that names the base commit, allowed paths, forbidden
artifacts, checks and report shape. The controller owns integration; workers
never edit the main checkout or shared artifacts. Confirm the main checkout is
clean and record `git rev-parse main` as the base SHA before creating branches.
