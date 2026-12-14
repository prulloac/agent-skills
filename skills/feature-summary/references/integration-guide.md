# Integration quick guide

- **Upstream:** `backlog` (priority), `spec` (contract and DoD).
- **Parallel:** `implement` and `test`/`quality` while the capability is built.
- **Downstream:** `dod` (evidence), `release` (user-visible change note),
  `readme-updater` (project-level docs, run the repo docs audit afterwards).
- **Do not replace:** `spec`, `adr`, `docs-audit`, or `docs/verification/`.

When the host repo has its own feature-doc convention, follow it and use this
skill only for the user-facing summary content.
