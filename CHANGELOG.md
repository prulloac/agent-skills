# Changelog

All notable changes to this project are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and this project uses
[Semantic Versioning](https://semver.org/).

## [Unreleased]

### Added

- `reversibility` skill: classifies an action by its undo cost, requires a
  checkpoint and a written rollback, and rehearses the rollback for stateful and
  external changes. It owns `docs/rollbacks/` and is consulted by `vcs`,
  `hygiene` and `release`.
- `ui-mockup` and `ui-verify` skills: reviewable UI flows, screen mockups and
  motion contracts in the repository's own medium (web HTML, iOS SwiftUI
  preview, Android Compose preview, Windows XAML), plus the UI check matrix and
  accessibility/motion verification that extends the existing test harness.
- `SDLC.md`: maps how the skills collaborate across the agentic SDLC, including
  artifact ownership, handoffs, cross-cutting gates and task recipes.
- `ui-reverse-mockup` skill: reconstructs an as-is mockup from an already built
  UI, records observed versus inferred states, discrepancies and candidate
  changes under the design directory, and hands chosen updates to `ui-mockup`.
- `validation/` isolated validation harness: a Docker image that installs the
  skills into a mock consumer repository, a static conformance audit that
  checks instructions against that layout and against each other, and
  behavioural scenarios with observable pass/fail assertions. The default
  agent model is free and needs no credential. Repository tooling only; it is
  not part of the plugin package.

### Changed

- `parallel` now prepares work with a read-only planner (dependency waves,
  path/symbol conflict serialization, worker balance and serial refusal), a
  conflict matrix, a parallel-ready gate and an ownership checker; landing
  uses contract-first order, rebase/union-check/smoke loop and a controller
  ledger with `git revert` rollback. `spec` owns an optional `## Ownership`
  table, `backlog` Groom reports advisory candidate batches without changing
  the backlog schema, and `vcs` documents task rebases and landed rollback.
- Removed the historical `MIGRATION.md` record; change history lives in this
  changelog and source commits live in `skills-manifest.json`.
- `adr` records the boring option and a kill criterion; `parallel` carries a
  resume block in every dispatch brief; `implement` reports the assumptions it
  proceeded under and the observation that would falsify each.
- Skills no longer name the upstream products they were harvested from; the
  validator now fails on any direct reference inside `skills/`.
- Frontmatter no longer carries `source`, `pack` or `applies_to`, and the manifest
  no longer partitions the catalogue into packs. `sync-skills.mjs` copies the whole
  catalogue (`--pack` removed); the README table lists skill and purpose only.
- The delivery and support skills are now stack-neutral: descriptions, gates,
  ports, event names, workspace layout and command examples no longer assume a
  particular framework, language or package manager. Stack-specific profiles
  (`go-profile.md` in debug and implement) were folded into generic guidance and
  removed; `okf-profile.md` keeps only the knowledge-repo convention.
- `feature-summary` drops the product-specific sample summaries; the template and
  references define the shape instead. `readme-updater` keeps a single generic
  worked example and relies on its multi-ecosystem discovery reference.

### Removed

- Retired skill folders and `archive/` were purged. The manifest no longer
  carries `retired` entries or `redirects`, and the retired-ID mapping table was
  removed from `MIGRATION.md`.
- Product-specific installers and checks under `scripts/`, and the related CI
  conformance job.

## [1.0.0] - 2026-12-14

### Added

- Agent Plugins 1.0.0 packaging: root `plugin.json`, `skills/` fixed discovery,
  conformant `mcp.json`, and `com.github.copilot/` extension namespace.
- Canonical SDLC delivery skills: backlog, spec, ADR, implement, quality, mutation,
  debug, bug, test, dod, release, env-audit, hygiene, docs-audit, security, deps,
  vcs, parallel and interview.
- Product and knowledge skills: `knowledge-cli` with references and distribution
  tooling, plus `okf-generator`.
- Harvested reference material for the delivery winners (spec, backlog, implement,
  test, vcs, parallel, release, debug).
- Deterministic validation: `scripts/validate-plugin.mjs`,
  `scripts/validate-skills.mjs`, generated README table checks, catalogue sync
  script, Agent Plugins 1.1.0 advisory readiness job and conformance CI.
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
