---
name: docs-audit
description: Use when auditing a repository's docs and skills for drift across README tables, CHANGELOG, spec shape and status, ADR index, backlog links, generated feature/knowledge docs and skill commands; runs before a release or handoff as a read-only consistency gate.
metadata:
  version: "1.0.0"
  requires: "AGENTS.md, README.md, CHANGELOG.md"
---

# Docs audit

Docs drift silently: a script is renamed, a skill is added, a spec keeps a
status the code no longer supports. This skill is a read-only consistency gate:
it finds drift, reports evidence, and routes fixes to the artifact owner. It
never edits another owner's artifact.

Run the repository's docs-audit command, documented in `AGENTS.md`, from the
repository root. Pass its strict flag, when it has one, to treat spec drift as a
failure. If the repo declares no docs-audit command, run the checks below
manually against the files the repo has and report which commands could not be
checked; do not treat a missing command as a pass.

## What the audit checks

- **Skills** — every `skills/*/SKILL.md` has `name` and `description`
  frontmatter, and appears in the README skill table. Link/anchor checks delegate
  to `markdown-crossref-validator` where installed; it is a link checker only,
  while this skill owns repository-wide consistency.
- **Commands** — every host-owned command named in repository docs or skills
  exists in the repo's task manifest or on disk. Do not flag illustrative
  commands in generic packaged skills.
- **Specs** — `NN-slug.md` has a matching H1, a `## Status` in the allowed set,
  Goal, Non-goals, Definition of Done, and Open questions. An `Implemented`
  spec links to a `docs/verification/` record.
- **ADRs** — every `NNNN-*.md` has a row in `docs/decisions/README.md`, and every
  index row points at a real file.
- **Backlog links** — delegated to the backlog validator; run both.
- **Bug, rollback, and design records** — when present, `docs/bugs/`,
  `docs/rollbacks/`, and the design directory have valid indexes/links and no
  orphaned or stale records; content fixes route to `bug`, `reversibility`, or
  `ui-mockup`/`ui-reverse-mockup`.
- **Discovery, research, architecture, and migration records** — `docs/discovery/`,
  `docs/research/`, `docs/architecture/`, and `docs/migrations/` have valid
  numbered files, statuses, and links; content fixes route to
  `product-discovery`, `user-research`, `architecture`, or `migration`.
- **Review, rollout, observability, incident, and runbook records** —
  `docs/reviews/`, `docs/rollouts/`, `docs/observability/`, `docs/incidents/`,
  and `docs/runbooks/` have valid numbered files, required sections, and links;
  content fixes route to `review`, `rollout`, `observability`, or `incident`.
- **Phase 2 domain records** — `docs/threat-models/`, `docs/privacy/`,
  `docs/performance/`, `docs/accessibility/`, `docs/i18n/`,
  `docs/compatibility/`, `docs/guides/`, `docs/api/`, `docs/api-lifecycle/`,
  `docs/events/`, `docs/contract-tests/`, `docs/bootstrap/`, `docs/ci/`,
  `docs/iac/`, `docs/workloads/`, `docs/cost/`, `docs/data-ops/`,
  `docs/data-contracts/`, `docs/datasets/`, `docs/experiments/`,
  `docs/ai-safety/`, `docs/model-ops/`, `docs/supply-chain/`, `docs/sdks/`,
  `docs/reliability/`, `docs/rfcs/`, `docs/metrics/`, `docs/debt/` have valid
  numbered/maintained files, expected status/links, and no obvious stale claims.
  Expected status families are `Draft` → `Verified`/`Reviewed`/`Approved`/
  `Blocked`/`Superseded` for risk/privacy/NFR records; `Draft` → `Accepted`/
  `Superseded` for contracts; `Planned` → `Deprecated`/`Sunset`/`Superseded`
  for lifecycle; RFC `Draft`/`In review`/`Accepted`/`Rejected`/`Superseded`;
  experiment `Draft`/`Accepted`/`Running`/`Blocked`/`Stopped`/`Complete`/
  `Superseded`; infrastructure `Planned`/`Approved`/`Applied`/`Rolled back`/
  `Active`/`Complete`/`Superseded`. Content fixes route to the owning Phase 2
  skill.
- **Phase 3 agent/collaboration records** — `docs/skill-authoring/`,
  `docs/agent-evals/`, `docs/mcp-trust/`, `docs/tool-policy/`,
  `docs/approval-policy/`, `docs/context-memory/`, `docs/agent-observability/`,
  `docs/cost-limits/`, `docs/portability/`, `docs/iterations/`,
  `docs/onboarding/`, `docs/updates/`, `docs/decision-log/` have valid
  numbered/dated or maintained files, expected statuses/links, and terminal
  status backed by a linked evidence/approval record. Expected vocabularies are
  `Draft`/`Reviewed`/`Complete`/`Published`/`Deprecated`/`Retired`/`Blocked`/
  `Superseded` for authoring; `Draft`/`Verified`/`Blocked`/`Superseded` for
  evals, portability, and onboarding; `Draft`/`Approved`/`Blocked`/`Superseded`
  for MCP trust, tool/approval policy, and memory; `Draft`/`Approved`/
  `Verified`/`Blocked`/`Superseded` for agent observability and execution
  budgets; `Draft`/`Planned`/`Active`/`Blocked`/`Complete`/`Cancelled`/
  `Superseded` for iterations; `Draft`/`Sent`/`Blocked`/`Superseded` for
  updates; `Draft`/`In facilitation`/`Blocked`/`Decided`/`Deferred`/`Superseded`
  for decisions. Content fixes route to the owning Phase 3 skill.
- **Generated docs** — when present, `docs/features/**` and `docs/knowledge/**`
  have their expected index/summary files, working links, and no obviously
  stale status/version claims; content fixes route to `feature-summary` or
  `okf-generator`.
- **Release docs** — `CHANGELOG.md` exists and has an `Unreleased` section.
- **Repo map** — `AGENTS.md` exists and names the current commands.

## Report and gate

Report one row per finding: **artifact, finding, gate (`FAIL`/`warn`/`info`),
evidence (`file:line`), owner/next skill, proposed fix, skipped risk**. Gate
meanings use the shared audit vocabulary:

- **FAIL** — a broken link, a missing skill file, a command that no longer
  exists, a duplicate/missing ADR number, or an `Implemented` status without
  evidence. Fix before continuing or releasing.
- **warn** — a spec that predates the current template, a README list that omits
  a skill, or stale generated-doc metadata; needs a tracked decision.
- **info** — cosmetic or optional improvement.

The strict flag promotes spec-shape warnings to failures. Use it before a release
once the existing specs have been aligned.

## Workflow

1. Run the docs audit and the backlog validator. If a host audit command is
   absent, run the manual checklist above and say which commands were skipped.
2. Group findings by artifact and gate.
3. Propose a patch per artifact; do not edit the artifact and do not rewrite
   accepted decisions or the body of a spec.
4. Hand each fix to its owner:
   - specs → `spec`
   - decisions → `adr`
   - backlog rows and links → `backlog`
   - README content and generated-table refresh → `readme-updater`
   - feature docs → `feature-summary`
   - knowledge docs → `okf-generator`
   - discovery briefs → `product-discovery`
   - research records → `user-research`
   - architecture maps/baselines → `architecture`
   - migration plans → `migration`
   - review records → `review`
   - rollout records → `rollout`
   - observability definitions → `observability`
   - incident/runbook records → `incident`
   - Phase 2 domain records → the owning skill (`threat-model`, `privacy`,
     `performance`, `accessibility-audit`, `i18n`, `compatibility`,
     `user-docs`, `api-contract`, `api-lifecycle`, `event-contract`,
     `contract-test`, `project-bootstrap`, `ci-cd-pipeline`, `iac-change`,
     `container-workload`, `cost-review`, `data-operations`, `data-contract`,
     `dataset-governance`, `experiment-eval`, `ai-safety`, `model-ops`,
     `supply-chain`, `public-sdk`, `reliability`, `rfc`, `metrics-experiments`,
     `tech-debt-portfolio`)
   - Phase 3 agent/collaboration records → the owning skill (`skill-authoring`,
     `agent-evals`, `mcp-trust-review`, `tool-policy`, `approval-policy`,
     `context-memory`, `agent-observability`, `cost-limits`, `portability`,
     `iteration-planning`, `contributor-onboarding`, `stakeholder-comms`,
     `decision-facilitation`)
   - bug/rollback/design records → `bug` / `reversibility` / `ui-mockup`
   - verification links/records → `dod`
   - release notes and versions → `release`
   - repo map, commands, code, and scripts → `implement`
5. Re-run the audit after owners apply fixes and report the remaining findings.
   The artifact owners report the edits they made.

## Guardrails

- Read-only always: this skill never edits docs, specs, ADRs, backlog rows,
  README, generated docs, or verification records. It reports and routes.
- Do not restate a spec or ADR in the README; link it.
- Do not hand-edit generated README blocks; hand the refresh to the host
  generator through `readme-updater`.
- Do not invent missing sections, verification links, or changelog entries.
- Do not "fix" a spec to match stale code; the `spec` skill decides which side
  is the source of truth.
- Do not duplicate the backlog validator; it owns table and ID integrity.
- Keep the skill list in one place (README) and let the audit compare reality
  against it.
