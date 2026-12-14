# Pre-dispatch safety checks

Harvested from the retired `git-worktrees-usage`. `parallel` owns the worktree
and controller protocol; these checks run before dispatch.

## Project-local worktree directory

If worktrees live inside the repository (for example `.worktrees/`):

```sh
git check-ignore -q .worktrees || git check-ignore -q worktrees
```

If the directory is not ignored, add it to `.gitignore` and commit that change
before creating a worktree. Never create tracked worktree contents.

## Project setup and clean baseline

Detect and run the host project's setup before the worker edits:

```sh
[ -f package.json ] && npm install
[ -f Cargo.toml ] && cargo build
[ -f go.mod ] && go mod download
[ -f requirements.txt ] && pip install -r requirements.txt
```

Then run the narrow baseline test. If it fails, report the failures and ask
whether to investigate before dispatch; do not let a worker start on a broken
baseline.

## Location and conventions

Prefer a worktree outside the repository root, one branch and one writer per
task, with a brief that names the base commit, allowed paths, forbidden
artifacts, checks and report shape. The controller owns integration; workers
never edit the main checkout or shared artifacts.
