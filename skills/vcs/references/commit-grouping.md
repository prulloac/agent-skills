# Commit grouping guidance

Harvested from the retired `git-commit-workflow` skill. The `vcs` skill owns the
commit protocol and safety rules; this reference only covers change grouping.

## Read the repository first

1. Look for `CONTRIBUTING.md` or equivalent and follow its message/grouping
   rules. Conventional Commits is the fallback, not an override.
2. Run `git status` and `git diff` (and `git diff --staged`) before staging.
3. Stage named paths; never `git add -A` when unfamiliar files are present.

## Group by logical intent

- Feature code + its direct unit tests → one commit.
- Pure refactor + test updates → one commit.
- Documentation-only changes → one commit.
- Build/config/tooling → one commit.
- Unrelated fixes never share a commit with a feature.

Commit message shape:

```text
<type>(<scope>): <imperative summary>

- why the change exists
- notable behavior or migration notes
```

Types: `feat`, `fix`, `refactor`, `docs`, `test`, `perf`, `ci`, `chore`.
Scopes should come from the repository's existing vocabulary, not a new taxonomy.

Verify after committing that the working tree is clean, each commit has one
purpose, and no secret, token or `.env` value is included.
