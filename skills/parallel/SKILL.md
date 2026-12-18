---
name: parallel
description: Use when two or more tasks edit separate areas at once, when work spans independent specs or backlog items, or when integrating finished subagent branches — runs independent file-changing tasks in parallel with one git worktree and branch per subagent and a controller that owns plans, questions, rebasing, and conflict resolution.
metadata:
  version: "1.1.0"
  requires: "AGENTS.md"
---

# Parallel work

Parallel editing only pays off when writers cannot trip over each other. The
controller plans and integrates; each worker owns exactly one worktree, one
branch, and one slice of the change. The controller is the only voice the user
hears, and documented, agreed behaviour decides every merge conflict.

## Split the work

Parallelise when:

- the tasks touch disjoint files, symbols and interfaces;
- each task can be verified on its own;
- the controller can name the spec, backlog row, and ADRs that define "done".

Do not parallelise when:

- two tasks edit the same file, symbol, signature, shared contract, a task
  manifest, a lockfile, or a generated artifact;
- a task depends on another task's unmerged output;
- the work is too small to repay a worktree and a merge.

Logical dependency comes from the backlog `Deps` cell; physical overlap is a
different fact and serialises work without changing `Deps`. Shared artifacts
are serialised through the controller and their owning skills (`backlog`,
`spec`, `adr`, `release`), never edited by two workers.

## Prepare the plan

The controller computes a read-only dispatch plan from the backlog and specs
before creating worktrees. It is never a new backlog, persisted schedule or
second dependency source. Full model, conflict matrix and CLI details are in
[references/dispatch-plan.md](references/dispatch-plan.md).

1. Run the bundled planner from the repository root:

   ```text
   node <skill-dir>/scripts/plan-workers.cjs --backlog docs/BACKLOG.md --workers 2
   ```

   It builds waves from `Deps`, detects path and symbol conflicts, balances
   slices across workers, reports excluded or blocked rows, and recommends
   `serial` when no safe overlap exists. Exit `1` is fatal input; `--strict`
   makes warnings exit `2`. Rerun it after every landing.
2. Establish ownership. `spec` owns the optional `## Ownership` table; the
   controller validates it and the branch diff:

   ```text
   node <skill-dir>/scripts/check-ownership.cjs --spec docs/specs/NN-slug.md --expect 2
   node <skill-dir>/scripts/check-ownership.cjs --spec docs/specs/NN-slug.md --slice api --git main..HEAD
   ```

   Use Ownership paths first, then the Contract `Paths` row or an optional path
   map as labelled inference. Area alone is not a path boundary.
3. Confirm the slice is parallel-ready: dependencies Done or scheduled earlier,
   explicit non-overlapping paths, clear owned symbols, narrow independent
   checks, spec/ADR citations, not Blocked/In review/Size L, and no shared
   artifact. If the planner recommends serial, run it serially; do not fan out.
4. Separate dispatch order from landing order. Shared-contract, interface,
   dependency or tooling changes land first as their own serialized batch;
   isolated low-risk slices land first otherwise.

## Roles

**Controller** owns the plan, the worktrees, dispatch, the user conversation,
integration order, verification, commits on `main`, the ledger, and cleanup. It
never hands the user a worker session.

**Worker** owns its worktree and branch only: edits, focused checks, the report,
and escalations. It must not touch another worktree, switch the branch of the
main checkout, edit shared artifacts or specs and ADRs directly, push, or ask
the user anything.

## Before dispatching

1. Read the relevant backlog row, spec, linked ADRs, and `AGENTS.md` invariants.
   Write down the acceptance criteria you will merge against.
2. Complete the plan and ownership checks above. Resolve each conflict by
   splitting the slice, narrowing patterns, moving shared edits to the
   controller, or accepting the serial order noted in the plan.
3. Record the base commit: `git rev-parse main` and `git status --short`. The
   main checkout must not contain half-finished work that would leak into the
   branches; if it does, ask the user before going further.
4. Put the tasks in explicit dispatch and integration order. Land any shared
   contract or interface change before consumers branch or finish; isolated,
   low-risk slices land first; anything that changes shared contracts,
   dependencies, or tooling lands last when it cannot lead.
5. Create one worktree per task, preferring the harness worktree tool (for
   example `worktree_create`). Fallback:

   ```text
   git worktree add -b task/<slug> <absolute-worktree-path> main
   git -C <absolute-worktree-path> rev-parse --show-toplevel
   ```

   Keep worktrees outside the repository root. One branch, one writer, one
   concern. Never reuse a worktree for a second task.
6. Start the controller ledger (task, landing order, base SHA, status, overlaps,
   checks, last rebase SHA) and keep it current. Run the pre-dispatch checks in
   [references/pre-dispatch.md](references/pre-dispatch.md).

## Dispatch brief

Every worker gets the same fields, in absolute paths:

```text
Branch:      task/<slug> (base <sha> of main)
Worktree:    <absolute-path>
Goal:        one imperative sentence
Read first:  <spec>, <ADR>, <backlog row> and the files it must not change
Allowed:     <paths it may edit, copied from Ownership or the dispatch plan>
Touches (shared): <shared artifacts or interfaces, or none>
Forbidden:   docs/BACKLOG.md, docs/specs/**, docs/decisions/**, docs/verification/**,
             other shared artifacts, main checkout, pushing, force operations,
             running UI/build/release checks unless approved
Checks:      the narrowest DoD suites or targeted commands for this slice
Report:      branch and commits, files changed, checks with results, open
             questions, overlap findings, risks to integration
Resume:      what a successor needs to continue without re-discovery —
             decisions and why, dead ends, commands that worked, next action
Ask first:   anything the documents do not settle — stop and raise it, do not
             guess and do not ask the user directly
```

The resume block is not a status report. It is the state that survives a session
end, so a successor can restart from it instead of re-discovering it.

If the harness cannot pin a child session to the worktree, require the absolute
path in the brief and that every command uses it as `workdir` and every edit
uses an absolute path. Make the worker confirm with
`git -C <path> rev-parse --abbrev-ref HEAD` before its first edit.

## Communication

Workers report to the controller, not to the user, and a report is never
implied by silence:

- **Progress** — one line when the slice compiles and its narrow checks pass.
- **Question** — the blocking fact, the options, and the recommendation.
- **Overlap** — a file, symbol or shared artifact outside `Allowed` or owned by
  another slice; stop before editing and name the path, the owner and the need.
- **Done** — the report in the brief, plus `git -C <path> status --short`
  showing a clean tree.
- **Abort** — the reason, the commits left behind, and what the controller must
  untangle.

The controller acknowledges each report, keeps the ledger of
branch → status → checks → overlaps, and re-reads a worker's diff before
accepting it.

## Questions

Only the controller asks the user. Batch related questions, state the decision
each one unblocks, and offer concrete options with a recommendation so the
answer is one word. Run them through the session question tool when available.

Record the answer where it belongs before merging: a spec through `spec`, a
decision through `adr`, a queue change through `backlog`, or the merge commit
when it only clarifies an existing contract. A worker's guess is never a
decision.

## Integrating finished branches

Follow [references/landing.md](references/landing.md) for the full protocol:
dispatch versus landing order, the contract-first batch, early rebase
checkpoints, per-branch landing, wave landing, the ledger, rollback and close
out. Core rules:

- Workers rebase their own unpushed branch at checkpoints; the controller
  rebases each finished branch onto current `main` immediately before landing.
- After rebase, run the union of the branch's narrow checks and everything
  already landed since its base, fast-forward `main`, delete the branch and
  worktree, then run a post-merge smoke check. Do not land the next branch on a
  red `main`.
- Rebase conflict resolution follows documented authority: ADR that settled the
  contract, accepted spec and Definition of Done, `AGENTS.md` invariant,
  backlog acceptance line and user answers, then existing tests. If sources
  disagree or none covers it, abort the rebase and ask the user.
- If a conflict is structural (both sides rewrote the same function or
  contract), abort, split the change and re-dispatch rather than forcing it.
- Never rewrite landed `main`; rollback is `git revert <sha>` through `vcs`,
  with `reversibility` when the effect is costly or stateful.

## Close out

1. Run the verification suites the combined change names, then the docs audit
   and the other audits the change touches.
2. Confirm `git status --short` is clean apart from the user's own work,
   `git worktree list` shows only the main checkout, every branch is merged or
   explicitly abandoned, and the ledger has no active rows.
3. Commit on `main` in logical units with the `vcs` message format.
4. Report to the user: merged branches, conflicts and how each was resolved,
   checks with results, anything deferred, abandoned/reverted reasons, and the
   worktrees that were removed.
5. Successfully merged branches should be deleted from the remote and local
   worktrees. If a branch is abandoned, the controller should delete it from the
   remote and local worktrees, and report the reason for abandonment to the
   user.

## Guardrails

- One writer per file, symbol and interface. Never dispatch two workers into
  overlapping paths or shared contracts.
- Workers never edit the main checkout or `docs/BACKLOG.md`, `docs/specs/`,
  `docs/decisions/`, or `docs/verification/`; those changes go through the
  controller and the owning skills.
- Never persist the computed schedule or copy dependencies into a plan file;
  rerun the planner when the queue or base changes.
- Never edit `Deps` to record a physical conflict; logical dependency changes go
  through `backlog`.
- Never force-push, `git reset --hard`, `git clean -fd`, or rewrite a branch a
  worker or the user may still hold.
- Keep `.env` and build output out of every commit and every report.
- Ask before network, UI, build, or release runs; a rebase fetch is no
  exception when it reaches a remote.
- Do not weaken checks to land a merge. If it cannot pass, leave the branch
  unmerged and report `blocked` with the failing evidence.

## Related Phase 3 handoffs

- Worker resume/memory schema → `context-memory`; per-wave/subagent budgets → `cost-limits`; tool/sandbox capability bounds → `tool-policy`; run trace/ledger correlation → `agent-observability`; iteration planning stays with `iteration-planning` and `backlog`.

## Additional references

- [references/dispatch-plan.md](references/dispatch-plan.md) — read-only planner, ownership model, conflict matrix and parallel-ready gate.
- [references/pre-dispatch.md](references/pre-dispatch.md) — ownership and planner checks, gitignore verification, project setup and clean-baseline checks before dispatch.
- [references/landing.md](references/landing.md) — contract-first landing order, rebase/verification loop, ledger, rollback and close out.
