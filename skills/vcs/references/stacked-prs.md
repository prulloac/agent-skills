# Stacked PRs with `gh stack`

Harvested from the retired Weave `git-stack-reviewer`. `vcs` owns commits and
`parallel` owns worktrees; this file records only the stacked-PR layer workflow.

## Prerequisite

`gh stack` must be available in the installed GitHub CLI. Check it before
planning a stack; if it is unavailable, use one PR per coherent change instead.

## Layering

| Layer | Content | Example subject |
| --- | --- | --- |
| 1 | Spec | `docs(spec): add specification contract for <feature>` |
| 2 | BDD scenarios | `docs(bdd): add BDD scenarios for <feature>` |
| 3 | Failing behavior tests | `test(e2e): add failing behavior tests for <feature>` |
| 4 | Implementation | `feat(<scope>): implement <feature>` |

Commands:

```sh
gh stack save -m "docs(spec): add spec for <feature>"
gh stack status
gh stack submit
gh stack sync
```

Rules:

- One concern per layer; reviews should be possible in order.
- Do not stack unrelated fixes.
- Work in one worktree per task (`parallel`), not one worktree per layer.
- Do not force-push or rewrite a branch another person may hold.
