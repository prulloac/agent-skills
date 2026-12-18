# Landing parallel branches

This is the controller's integration protocol. It keeps `main` green, keeps
conflict resolutions small, and records what happened without turning the
ledger into a second backlog.

## Order and contract first

Keep **dispatch order** and **landing order** separate. Dispatch order is when
workers may start; landing order is the only order `main` sees. Record both in
the ledger with the base commit for each slice.

Land any shared-contract, interface, signature, manifest, dependency or tooling
change first as its own serialized batch. Consumers either branch after that
batch lands or are rebased onto it before they finish. Otherwise an independent
slice may look conflict-free by path yet silently depend on an unlanded
contract. If a shared change cannot be isolated, serialize the slices or split
the change through `spec`, `adr` or `backlog`; never let two workers edit it.

## Early rebase checkpoints

Workers rebase their own unpushed task branch onto current `main` at logical
checkpoints — after a contract batch lands, when a focused check fails only
because the base moved, and before reporting Done. They report the result to the
controller. The controller still rebases a finished branch onto current `main`
immediately before landing; never leave a finished branch waiting on an old
base. Rewriting a branch that was pushed or is held by the user needs explicit
approval.

## Per-branch landing loop

One branch at a time, unless the repository documents a merge queue or batch
tool; if it does, defer to it and record the queue in the ledger.

```text
git -C <worktree> status --short          # clean tree; commits are in the worktree
git -C <worktree> fetch . main            # fetch remote only when approved
git -C <worktree> rebase main
git -C <worktree> <branch narrow checks>
```

After the rebase, run the union of the branch's narrow checks and the checks of
everything already landed since the branch's base. On failure, do not land:
report the failure and either fix through the owning slice or return it to the
worker.

Land only when the checks pass:

```text
git switch main
git merge --ff-only task/<slug>
git worktree remove <worktree>
git branch -d task/<slug>
```

Immediately run a post-merge smoke check on `main` (the narrow check of the
landed slice, or the repository's quick typecheck gate). If it fails, stop the
queue and report; do not land the next branch on a broken base.

When the rebase conflicts, resolve by documented and agreed behaviour, not by
"ours"/"theirs" wholesale and not by whichever branch is newer. Authority order:

1. an ADR that settled the contract;
2. the accepted spec's behaviour and Definition of Done;
3. an `AGENTS.md` invariant (contract shapes, auth, event order, secret handling);
4. the backlog item's acceptance line and the user's recorded answers;
5. existing tests that encode that behaviour.

If the sources disagree, or none covers the conflict, stop the rebase
(`git rebase --abort`), report the exact conflicting hunks and both behaviours,
and ask the user. Do not invent behaviour to make the conflict disappear.

After each conflict resolution:

1. Re-read the merged hunk against the cited document; keep both sides' intent
   where they do not contradict it.
2. Re-run the union of both branches' narrow checks, then the repository's
   typecheck gate.
3. Land only when those pass. Record a resolution that clarifies behaviour in
   the commit message and, when it changes documented behaviour, update the spec
   first through `spec`.
4. If the conflict is structural (both sides rewrote the same function or
   contract), abort, split the change, and re-dispatch rather than forcing it.

## Wave landing

Independent branches that passed their checks together may land as one verified
wave only when the repository documents that workflow or the user approves it.
Verify the combined state once after the last branch in the wave, then delete
the branches and worktrees. Final close-out still runs the combined suites the
whole change names through `dod`.

## Ledger

Keep one short controller-owned table in a scratch location the user can see; it
is not an artifact skill and never replaces the backlog. Update it at dispatch
and after every landing.

| Task | Landing order | Base SHA | Status | Overlaps | Checks | Last rebase SHA |
| --- | --- | --- | --- | --- | --- | --- |
| ITEM-004 | 2 | abc1234 | landed | none | targeted: pass | def5678 |

Status values: `dispatched`, `ready`, `landed`, `abandoned`, `reverted`. When a
worker reports `Overlap` or a check fails, record the reason and who owns the
fix. The controller re-reads every diff before accepting it.

## Rollback and abandonment

- Before landing: remove the worktree and delete the branch; record `abandoned`
  with the reason and what commits were left behind.
- After landing: do not rewrite `main`. Record `reverted`, use `git revert <sha>`
  through `vcs`, and consult `reversibility` when the effect is costly or
  stateful. Report the revert to the user.

## Close out

1. Run the combined verification suites named by the change, then the docs audit
   and any other audits the change touches.
2. Confirm `git status --short` is clean apart from the user's own work,
   `git worktree list` shows only the main checkout, and every branch is merged
   or explicitly abandoned.
3. Confirm the ledger has no `dispatched` or `ready` rows left.
4. Commit on `main` in logical units with the `vcs` message format.
5. Delete merged and abandoned branches locally (and from the remote only when
   approved), and report to the user the merged branches, conflicts and
   resolutions, checks with results, deferred items, reverted/abandoned reasons
   and removed worktrees.
