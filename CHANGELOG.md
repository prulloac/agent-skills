# Changelog

All notable changes to this project are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and this project uses
[Semantic Versioning](https://semver.org/).

## [Unreleased]

## [1.0.0] - 2026-12-14

### Added

- Agent Plugins 1.0.0 packaging: root `plugin.json`, `skills/` fixed discovery,
  conformant `mcp.json`, and `com.github.copilot/` extension namespace.
- Canonical Navi SDLC skills: backlog, spec, ADR, implement, quality, mutation,
  debug, bug, test, dod, release, env-audit, hygiene, docs-audit, security, deps,
  vcs, parallel and interview.
- Weave product and knowledge skills: `weave-cli` with references and distribution
  tooling, plus `okf-generator`.
- Harvested reference material for the navi winners (spec, backlog, implement, test,
  vcs, parallel, release, debug).
- Deterministic validation: `scripts/validate-plugin.mjs`,
  `scripts/validate-skills.mjs`, generated README table checks, pack sync script,
  Agent Plugins 1.1.0 advisory readiness job and Weave conformance CI.
- MIT LICENSE and `MIGRATION.md` provenance record.

### Changed

- The canonical catalogue moved from `.agents/skills/` to `skills/`.
- Frontmatter `name` normalized to directory IDs; `metadata` records source, pack,
  version and host requirements.
- `mcp.json` converted from a client-specific `servers` shape to Agent Plugins
  `$schema` + `mcpServers` (`streamable-http` GitHub remote).
- `create-skill` and `sync` commands now use the canonical validators and `vcs`.
- Complemented `feature-summary`, `readme-updater` and
  `markdown-crossref-validator` with docs-audit boundaries.

### Removed

- Retired and archived: `feature-breakdown`, `feature-planning`,
  `git-commit-workflow`, `git-worktrees-usage`, `semver-changelog`,
  `spec-writer`, `bdd-tester`, `tdd-coder`, `git-stack-reviewer`,
  `systematic-debugging`.
- Removed the phantom `.skills/`/`.agents/skills/` tier and the broken
  `skill-creator` references.
