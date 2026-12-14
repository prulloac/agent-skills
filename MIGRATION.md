# Migration record — Agent Plugins consolidation

Date: 2026-12-14
Branch: `migration/agent-plugins-v1`
Base commit: `bbe708a2b426b8cc1f9945d54b7019b59a5a44bd`

## Goal

Make `agent-skills` the single canonical library for three repositories, packaged as
an Agent Plugins 1.0.0 plugin. Import Navi and weave-project skills; resolve every
overlap in Navi's favour.

## Source commits

| Source | Commit |
| --- | --- |
| agent-skills | `bbe708a2b426b8cc1f9945d54b7019b59a5a44bd` |
| navi | `b03a476fb6cdda275ac5e31748a1cc839a64d143` |
| weave-skills | `4708eb958492562c1397df2f9a5b15c4754b185e` |
| weave | `2a95ea991c778b96e1208f0b0f5173e811041af7` |

## Decisions

1. **Single plugin, all 35 skills**; Navi-bound descriptions state applicability.
2. **Identity:** `agent-skills` · MIT · Pablo Ulloa; root LICENSE added.
3. **Spec:** pin Agent Plugins 1.0.0; add a non-blocking 1.1.0 readiness check.
4. **Consumption:** load the repo as a plugin where supported; manifest sync as fallback.
5. **MCP:** convert the GitHub remote to `streamable-http`; verify in a real client;
   fall back to a valid empty `mcpServers` only if verification fails.
6. **Client assets:** Copilot components under `com.github.copilot/`; OpenCode
   commands/`opencode.json` remain repository-development files until OpenCode
   documents its namespace.
7. **weave-skills:** folded in; leave a pointer/archive or retire it.
8. **Complementary skills:** keep `feature-summary`, `readme-updater` and
   `markdown-crossref-validator`, narrowed with docs-audit boundaries.
9. **create-skill flow:** rewritten to use `skill-validator` +
   `markdown-crossref-validator` + CONTRIBUTING; no `skill-creator`.
10. **Navi hygiene fixes:** applied in the canonical copies (Phase 2b equivalent).
11. **Release:** tag `1.0.0` after verification; `plugin.json` version, CHANGELOG and
    per-skill `metadata.version`.

## Imported and retired

All 19 Navi skills are canonical. `weave-cli` and `okf-generator` are retained from
Weave. Ten overlapping skills were retired:

| Retired | Source | Redirect |
| --- | --- | --- |
| `feature-breakdown` | agent-skills | `spec` |
| `feature-planning` | agent-skills | `spec` / `backlog` |
| `git-commit-workflow` | agent-skills | `vcs` |
| `git-worktrees-usage` | agent-skills | `parallel` |
| `semver-changelog` | agent-skills | `release` |
| `spec-writer` | weave | `spec` |
| `bdd-tester` | weave | `test` |
| `tdd-coder` | weave | `implement` |
| `git-stack-reviewer` | weave | `vcs` / `parallel` |
| `systematic-debugging` | weave | `debug` |

Unique value was harvested into winner references:

- `spec`: `authoring-examples.md`, `weave-profile.md`
- `backlog`: `sequencing.md`, `sizing.md`
- `implement`: `weave-profile.md`
- `test`: `bdd-profile.md`
- `vcs`: `commit-grouping.md`, `stacked-prs.md`
- `parallel`: `pre-dispatch.md`
- `release`: `semver-changelog.md`
- `debug`: `weave-profile.md`

## Verification status

- `node scripts/validate-plugin.mjs` — passed: plugin, MCP, skills layout,
  Agent Skills frontmatter (`metadata` is a flat string map), local links and path
  containment.
- `node scripts/validate-skills.mjs` — passed: 35 active, 10 retired, manifest,
  redirects, archive and generated README table.
- `node scripts/render-skills-table.mjs --check` — passed.
- Official Agent Plugins 1.0.0 JSON Schemas — `plugin.json` and `mcp.json` validated
  with `ajv-cli` against the published schemas.
- Repository Markdown lint (README, CONTRIBUTING, AGENTS, MIGRATION, CHANGELOG,
  Copilot commands) — passed.
- `bash -n` on the Weave shell scripts — passed; `sync-skills.mjs --dry-run` —
  passed (19 navi skills selected).
- Weave `scripts/weave/check.sh` and `conformance.sh` are wired into CI; local run
  requires a Weave binary (`WEAVE_BIN` or `WEAVE_REPO`). Not run in this environment.
- MCP client OAuth/connection verification is **pending**: the schema conversion is
  validated, but no client connection was made in this environment.
- Agent Plugins 1.1.0 readiness is an advisory CI job; 1.1.0 is not claimed.
- Changes are on `migration/agent-plugins-v1` and are **not committed**; review and
  commit when ready.

## Downstream follow-up

1. Navi: sync the `navi` pack + selected `core` skills; apply the generated `dod`
   suite table; remove remaining stale OpenCode references; run `audit:docs`,
   `test:backlog` and narrow suites.
2. Weave: point `weave-skills` at this package (or retire it to a pointer); replace
   `weave/.agents/skills/` with references to canonical skills; update
   `weave/AGENTS.md` repo skills table; run weave check + conformance.
3. Add a CI drift check in each consumer after the sync tool is adopted.
