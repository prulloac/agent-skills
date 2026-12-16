# Migration record — Agent Plugins consolidation

Date: 2026-12-14
Branch: `migration/agent-plugins-v1`
Base commit: `bbe708a2b426b8cc1f9945d54b7019b59a5a44bd`

## Goal

Make `agent-skills` the single canonical, product-agnostic skill library, packaged
as an Agent Plugins 1.0.0 plugin. Commit-level provenance for every imported skill
is recorded in `skills-manifest.json` under `sources` and `sourceCommit`.

## Decisions

1. **Single plugin, one catalogue**; every skill is discoverable at `skills/<id>/`.
2. **Identity:** `agent-skills` · MIT · Pablo Ulloa; root LICENSE added.
3. **Spec:** pin Agent Plugins 1.0.0; add a non-blocking 1.1.0 readiness check.
4. **Consumption:** load the repo as a plugin where supported; manifest sync as fallback.
5. **MCP:** convert the GitHub remote to `streamable-http`; verify in a real client;
   fall back to a valid empty `mcpServers` only if verification fails.
6. **Client assets:** Copilot components under `com.github.copilot/`; OpenCode
   commands/`opencode.json` remain repository-development files until OpenCode
   documents its namespace.
7. **Product-name neutrality:** skills do not name the upstream products they were
   harvested from; the validator enforces this and the former product-specific CLI
   skill is retired to `archive/`.
8. **Complementary skills:** keep `feature-summary`, `readme-updater` and
   `markdown-crossref-validator`, narrowed with docs-audit boundaries.
9. **create-skill flow:** rewritten to use `skill-validator` +
   `markdown-crossref-validator` + CONTRIBUTING; no `skill-creator`.
10. **Release:** tag `1.0.0` after verification; `plugin.json` version, CHANGELOG and
    per-skill `metadata.version`.

## Imported and retired

Every active skill is canonical. Eleven overlapping skills were retired with a
redirect:

| Retired | Redirect |
| --- | --- |
| `feature-breakdown` | `spec` |
| `feature-planning` | `spec` / `backlog` |
| `git-commit-workflow` | `vcs` |
| `git-worktrees-usage` | `parallel` |
| `semver-changelog` | `release` |
| `spec-writer` | `spec` |
| `bdd-tester` | `test` |
| `tdd-coder` | `implement` |
| `git-stack-reviewer` | `vcs` / `parallel` |
| `systematic-debugging` | `debug` |
| `knowledge-cli` | `okf-generator` |

Unique value was harvested into winner references:

- `spec`: `authoring-examples.md`, `okf-profile.md`
- `backlog`: `sequencing.md`, `sizing.md`
- `implement`: folded into the body (Go profile removed)
- `test`: `bdd-profile.md`
- `vcs`: `commit-grouping.md`, `stacked-prs.md`
- `parallel`: `pre-dispatch.md`
- `release`: `semver-changelog.md`
- `debug`: folded into the body (Go profile removed)

## Verification status

- `node scripts/validate-plugin.mjs` — passed: plugin, MCP, skills layout,
  Agent Skills frontmatter (`metadata` is a flat string map), local links, path
  containment and product-name neutrality.
- `node scripts/validate-skills.mjs` — passed: active/retired counts, manifest,
  redirects, archive and generated README table.
- `node scripts/render-skills-table.mjs --check` — passed.
- Official Agent Plugins 1.0.0 JSON Schemas — `plugin.json` and `mcp.json` validated
  with `ajv-cli` against the published schemas.
- Repository Markdown lint (README, CONTRIBUTING, AGENTS, MIGRATION, CHANGELOG,
  Copilot commands) — passed.
- `node scripts/sync-skills.mjs --dry-run` — passed.
- MCP client OAuth/connection verification is **pending**: the schema conversion is
  validated, but no client connection was made in this environment.
- Agent Plugins 1.1.0 readiness is an advisory CI job; 1.1.0 is not claimed.

## Downstream follow-up

1. Sync the catalogue to each consuming repository with `scripts/sync-skills.mjs`.
2. Replace any consumer-local skill copies with references to this package and
   remove their stale skill documentation.
3. Add a CI drift check in each consumer after the sync tool is adopted.
