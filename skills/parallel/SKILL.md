---
name: parallel
description: Run independent file-changing tasks in parallel by giving each subagent its own git worktree and branch, with a controller that owns plans, questions to the user, rebasing onto main and conflict resolution; use when two or more tasks edit separate areas at once, when work spans independent specs or backlog items, or when integrating finished subagent branches.
metadata:
  version: "1.0.0"
---

# Parallel work

Parallel editing only pays off when writers cannot trip over each other. The
controller plans and integrates; each worker owns exactly one worktree, one
branch, and one slice of the change. The controller is the only voice the user
hears, and documented, agreed behaviour decides every merge conflict.

## Split the work

Parallelise when:

- the tasks touch disjoint files or areas;
- each task can be verified on its own;
- the controller can name the spec, backlog row, and ADRs that define "done".

Do not parallelise when:

- two tasks edit the same file, the shared contract, a task manifest, a
  lockfile, or a generated artifact;
- a task depends on another task's unmerged output;
- the work is too small to repay a worktree and a merge.

Shared artifacts are serialised through the controller and their owning skills
(`backlog`, `spec`, `adr`, `release`), never edited by two workers.

## Roles

**Controller** owns the plan, the worktrees, dispatch, the user conversation,
integration order, verification, commits on `main`, and cleanup. It never hands
the user a worker session.

**Worker** owns its worktree and branch only: edits, focused checks, the report,
and escalations. It must not touch another worktree, switch the branch of the
main checkout, edit `docs/BACKLOG.md` or specs and ADRs directly, push, or ask
the user anything.

## Before dispatching

1. Read the relevant backlog row, spec, linked ADRs, and `AGENTS.md` invariants.
   Write down the acceptance criteria you will merge against.
2. Record the base commit: `git rev-parse main` and `git status --short`. The
   main checkout must not contain half-finished work that would leak into the
   branches; if it does, ask the user before going further.
3. Put the tasks in an explicit order. Isolated, low-risk slices land first;
   anything that changes shared contracts, dependencies, or tooling lands last.
4. Create one worktree per task, preferring the harness worktree tool (for
   example `worktree_create`). Fallback:

   ```text
   git worktree add -b task/<slug> <absolute-worktree-path> main
   git -C <absolute-worktree-path> rev-parse --show-toplevel
   ```

   Keep worktrees outside the repository root. One branch, one writer, one
   concern. Never reuse a worktree for a second task.

## Dispatch brief

Every worker gets the same fields, in absolute paths:

```text
Branch:      task/<slug> (base <sha> of main)
Worktree:    <absolute-path>
Goal:        one imperative sentence
Read first:  <spec>, <ADR>, <backlog row> and the files it must not change
Allowed:     <paths it may edit>
Forbidden:   docs/BACKLOG.md, docs/specs/**, docs/decisions/**, main checkout,
             pushing, force operations, running the desktop UI unless approved
Checks:      the narrowest DoD suites or targeted commands for this slice
Report:      branch and commits, files changed, checks with results, open
             questions, risks to integration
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
- **Done** — the report in the brief, plus `git -C <path> status --short`
  showing a clean tree.
- **Abort** — the reason, the commits left behind, and what the controller must
  untangle.

The controller acknowledges each report, keeps a short ledger of
branch → status → checks, and re-reads a worker's diff before accepting it.

## Questions

Only the controller asks the user. Batch related questions, state the decision
each one unblocks, and offer concrete options with a recommendation so the
answer is one word. Run them through the session question tool when available.

Record the answer where it belongs before merging: a spec through `spec`, a
decision through `adr`, a queue change through `backlog`, or the merge commit
when it only clarifies an existing contract. A worker's guess is never a
decision.

## Integrating finished branches

Rebase each finished branch onto the current `main`, then fast-forward `main`.
Repeat per branch, because each merge moves the base:

```text
git -C <worktree> status --short          # must be clean; commit in the worktree
git -C <worktree> fetch . main            # or fetch the remote only when approved
git -C <worktree> rebase main
git switch main
git merge --ff-only task/<slug>
git worktree remove <worktree>
git branch -d task/<slug>
```

When the rebase conflicts, the documented and agreed behaviour is the rule:
resolve the file so the result matches the spec, ADR, `AGENTS.md` invariant, and
the acceptance criteria already agreed with the user — not "ours" or "theirs"
wholesale, and not whichever branch is newer.

Resolution order of authority:

1. an ADR that settled the contract;
2. the accepted spec's behaviour and Definition of Done;
3. an `AGENTS.md` invariant (contract shapes, auth, event order, secret handling);
4. the backlog item's acceptance line and the user's recorded answers;
5. existing tests that encode that behaviour.

If the sources disagree, or none of them covers the conflict, stop the rebase
(`git rebase --abort`), report the exact conflicting hunks and both behaviours,
and ask the user. Do not invent a behaviour to make the conflict disappear.

After each conflict resolution:

1. Re-read the merged hunk against the cited document; keep both sides' intent
   where they do not contradict it.
2. Re-run the union of both branches' narrow checks, then the repo's
   typecheck gate.
3. Land the branch only when those pass. Record a resolution that clarifies
   behaviour in the commit message and, when it changes documented behaviour,
   update the spec first through `spec`.
4. If the conflict is structural (both sides rewrote the same function or
   contract), abort, split the change, and re-dispatch rather than forcing it.

## Close out

1. Run the verification suites the combined change names, then the docs audit
   and the other audits the change touches.
2. Confirm `git status --short` is clean apart from the user's own work,
   `git worktree list` shows only the main checkout, and every branch is merged
   or explicitly abandoned.
3. Commit on `main` in logical units with the `vcs` message format.
4. Report to the user: merged branches, conflicts and how each was resolved,
   checks with results, anything deferred, and the worktrees that were removed.
5. Successfully merged branches should be deleted from the remote and local worktrees. If a branch is abandoned, the controller should delete it from the remote and local worktrees, and report the reason for abandonment to the user.

## Guardrails

- One writer per file. Never dispatch two workers into overlapping paths.
- Workers never edit the main checkout or `docs/BACKLOG.md`, `docs/specs/`,
  `docs/decisions/`, or `docs/verification/`; those changes go through the
  controller and the owning skills.
- Never force-push, `git reset --hard`, `git clean -fd`, or rewrite a branch a
  worker or the user may still hold.
- Keep `.env` and build output out of every commit and every report.
- Ask before network, UI, build, or release runs; a rebase fetch is no
  exception when it reaches a remote.
- Do not weaken checks to land a merge. If it cannot pass, leave the branch
  unmerged and report `blocked` with the failing evidence.

## Additional references

- [references/pre-dispatch.md](references/pre-dispatch.md) — gitignore verification, project setup and clean-baseline checks before dispatch.
