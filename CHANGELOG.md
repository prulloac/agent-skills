# Changelog

All notable changes to this project are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and this project uses
[Semantic Versioning](https://semver.org/).

## [Unreleased]

### Added

- `review-closure` skill: closes a review-state backlog item only after at
  least five distinct end-to-end cases run against real services and
  connections with no mocked services or connections (test data may be mocked),
  cases differ and try to catch bugs, no bugs are found, and the feature
  expectation and use case are met. Pull requests are optional for review and
  closure; `backlog` and `review` hand off to the new gate and SDLC.

- Phase 2 domain skills: security/privacy (`threat-model`, `privacy`); NFR/docs
  (`performance`, `accessibility-audit`, `i18n`, `compatibility`, `user-docs`);
  API/contracts (`api-contract`, `api-lifecycle`, `event-contract`,
  `contract-test`); infrastructure (`project-bootstrap`, `ci-cd-pipeline`,
  `iac-change`, `container-workload`, `cost-review`, `data-operations`);
  data/AI (`data-contract`, `dataset-governance`, `experiment-eval`,
  `ai-safety`); and product/team (`rfc`, `metrics-experiments`,
  `tech-debt-portfolio`). Each owns a distinct artifact under `docs/` and is
  wired into `SDLC.md`, the manifest, the mock consumer, and stack-neutral
  validation.
- Phase 3 agent and collaboration skills: `skill-authoring`, `agent-evals`,
  `mcp-trust-review`, `tool-policy`, `approval-policy`, `context-memory`,
  `agent-observability`, `cost-limits`, `portability`, `iteration-planning`,
  `contributor-onboarding`, `stakeholder-comms`, and `decision-facilitation`.
  Each owns a distinct artifact under `docs/` and is wired into `SDLC.md`,
  `docs-audit`, the manifest, the mock consumer, and stack-neutral validation.
- Phase 3 residual closure: a linked worked example per Phase 3 skill; 10 added
  behavioral scenarios (23 total); an OKF-aware bundle-root link checker;
  `scripts/lint-skill-triggers.mjs` enforcing trigger-first, length and overlap;
  a shared review rubric for `skill-validator`/`system-prompt-validator`; split
  docs-audit Phase 2/3 status expectations and routing; compact trigger-first
  README summary rows; and normalized authoring reference examples. Authoring
  skills stay separate with distinct triggers after cleanup.
- Depth closure for Phase 3 and supporting owners: skill-local fixtures and
  checkers for agent eval task packs, MCP trust negative cases, tool permission
  policies, portability smoke matrices, lifecycle records, quality/UI/env
  reports, reliability reviews, and feature-flag cleanup; shared report-and-gate
  fields across all Phase 3 skills; usability/UAT session guidance; expanded
  behavioral scenarios to 34 covering every Phase 3 skill plus reliability and
  usability planning; and `npm run validation:tools` self-tests in `npm run check`.
- Phase 2 follow-ons: `supply-chain` (SBOM/signing/provenance/disclosure/audit
  evidence), `public-sdk` (SDK surface/generation/versioning/examples),
  `model-ops` (model/prompt/config versioning, rollout/monitoring/rollback), and
  `reliability` (failure modes/resilience/fault-injection plans); usability/UAT
  and notebook-hygiene extensions; feature-flag cleanup ownership in `rollout`;
  backlog planning-view reference; P3.0 cleanup (authoring contradictions,
  devcontainer validator warnings, OKF profile delegation, mutation wiring).
- Phase 2 contracts/prerequisites: `spec` NFR/data/API/event/security contract
  rows; `test` characterization/benchmark/load/soak/locale/device/multi-service
  suite kinds plus bounded soak exception; `dod` statistical/threshold and
  long-running evidence; `security` authz/diff/secret/API/MCP/disclosure/incident
  modes; `deps` vulnerability/license/supply-chain triage and consent rules;
  `release` compatibility/migration/SBOM/multi-artifact evidence; shared UI
  design index and implement/quality mockup checks; `feature-summary`
  post-`dod` sequencing/input cleanup; `devcontainer-config` lifecycle routing
  and least-privilege defaults; shared GitHub access reference; docs link-check
  delegation; and `mutation` wiring.
- Phase 1 lifecycle binders: `rollout`, `review`, `architecture`, `migration`,
  `product-discovery`, `user-research`, `observability`, and `incident`. Each
  owns a distinct artifact under `docs/` and is wired into `SDLC.md` recipes,
  the manifest, the mock consumer layout, and stack-neutral validation.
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

- Phase 0 cohesion contracts: `spec` and `adr` are the only writers of their
  artifacts, `spec` gained an explicit `Accept` operation, and `backlog` hands
  promotion to `spec` before recording the returned filename.
- `SDLC.md` now publishes the backlog/spec/ADR/bug/release state machine,
  `Done`/`Release`/`Evidence` semantics, defect-loop ownership (`debug`
  diagnoses, `test` owns the red check, `implement` fixes, `dod` verifies), a
  shared audit gate vocabulary, and the `release` → `rollout` external
  execution boundary.
- `release` acts as the preflight/readiness owner and aggregates `dod`, `deps`,
  `security`, `env-audit`, `docs-audit`, and `hygiene` evidence; version fields
  stay with `release`, dependency declarations/lockfiles stay with `deps`, and
  external execution is handed to `rollout`.
- `docs-audit` is explicitly read-only and routes README/feature/knowledge
  edits to their owners; `env-audit` and `security` agree that a UI-bundled
  secret is blocking; `hygiene`, `docs-audit`, `security`, `deps`, and
  `quality` report through shared finding fields (while `dod`/`reversibility`
  keep their domain verdicts).
- `reversibility` separates gate status (`open`/`blocked`/`approved`) from
  verdicts, defines the `access`/`checkpointed` path, and clarifies skip and
  record rules.
- `metadata.requires` in `SKILL.md` is authoritative and mirrored in
  `skills-manifest.json`; `scripts/validate-skills.mjs` now fails on drift.
- Trigger-first descriptions and approval/source-of-truth guardrails were added
  to the release, defect, docs, validator, env, GitHub, and UI clusters;
  `skill-validator` documents what its scripts actually check and treats
  `metadata.requires` as host-repo dependencies.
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
