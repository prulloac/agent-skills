---
name: vcs
description: Use when the checkout has no git repository, before a large refactor or handoff, or when preparing a commit — initializes and uses git safely by checking status, ignoring secrets/build output, committing in small logical units, and recovering without rewriting history.
metadata:
  version: "1.1.0"
  requires: "AGENTS.md"
---

# Version control

Several skills assume history and diffs, but this checkout may not be a git
repository. This skill establishes version control safely and keeps commits
small enough to review.

Run commands from the repository root.

## Check the state first

```powershell
git rev-parse --is-inside-work-tree
git status --short
git log -5 --oneline
```

If the first command fails, the checkout has no history. Say so; do not assume
a previous commit exists.

## Initialize a repository

Only with the user's approval:

1. Confirm `.gitignore` covers local env files, dependency directories, build
   output, and `*.log`.
2. Run `git init`.
3. Run `git status --short` and review every path before staging.
4. Make one initial commit that excludes local secrets and build output.

If a remote is expected, ask for its URL before adding it. Do not push.

## Workflow

1. `git status --short` and `git diff` before editing, so user changes are not
   mistaken for yours.
2. Stage named paths, never `git add -A` when unfamiliar files are present.
3. Commit one logical change:

   ```text
   <type>(<scope>): <imperative summary>
   ```

   Types: `feat`, `fix`, `docs`, `test`, `refactor`, `chore`, `perf`.
   Scopes come from the repo's documented areas.
4. Run the narrow check before committing; run the repo's quick check before a
   handoff.
5. For parallel work, use a branch (`git switch -c <name>`) or an isolated
   worktree; keep one concern per branch. `parallel` owns the multi-worktree
   dispatch, rebase and conflict workflow.

## Recovery

- Discard a file's local edit: `git restore <path>`.
- Unstage without losing changes: `git restore --staged <path>`.
- Shelve work: `git stash push -m "<reason>"`.
- Undo a published or landed commit: `git revert <sha>`. After integration do
  not rewrite the shared branch to remove a change; `parallel` records the
  revert in its ledger.
- Rebasing an unpushed task branch is normal; `parallel` owns that branch
  workflow, its landing checks and the worktree topology.
- Do not use `git reset --hard`, `git clean -fd`, or force-push without an
  explicit confirmation naming the affected paths or branch. Classify the
  action with the `reversibility` skill first.

## Guardrails

- Never commit `.env`, `.env.local`, tokens, dependency directories, build
  output, logs, or verification output containing secrets.
- Never rewrite history on a branch someone else may have pulled.
- Do not initialize, commit, tag, or push without the user's approval.
- An in-session commit authorization recorded in the repo's `AGENTS.md` does not
  override the ask-before-network/UI/build/install gates or the release/tag
  prohibitions.
- Do not use git to bypass the artifact skills: backlog, spec, ADR, and
  verification changes still go through their owners.
- If a commit contains a secret, say so immediately and rotate it; deleting the
  line is not enough once it is in history.
- `release` owns version bumps; `rollout` owns external tag/publish/deploy
  execution and withdrawal, gated by `reversibility`. This skill only records
  local git results and never pushes without explicit approval.

## Additional references

- [references/commit-grouping.md](references/commit-grouping.md) — CONTRIBUTING-first grouping and commit-message guidance.
- [references/stacked-prs.md](references/stacked-prs.md) — layered `gh stack` PR workflow and prerequisites.
