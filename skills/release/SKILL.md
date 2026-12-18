---
name: release
description: Use when preparing, versioning, or documenting a release — chooses a semver bump, syncs version fields, updates CHANGELOG.md, runs and aggregates preflight evidence, and hands approved artifacts to rollout for external execution.
metadata:
  version: "1.0.0"
  requires: "AGENTS.md, CHANGELOG.md, docs/BACKLOG.md"
---

# Release

A release means one version number agrees everywhere, the changelog matches what
is ready, and preflight evidence exists before any external action. `release`
owns version fields, `CHANGELOG.md`, and release readiness. It does not own
dependency declarations or lockfile resolution (`deps` does), and it does not
tag, publish, or deploy (`rollout` owns approval-gated external execution and
withdrawal after a `reversibility` gate).
Run commands from the repository root.

## Version sources

Every place the repo records a version must agree. `AGENTS.md` names them; a
typical repository has:

| Source | Field |
| --- | --- |
| the root manifest | `version` |
| the root lockfile | the root package version metadata written by the package tool |
| each workspace or package manifest | `version` |
| a native or packaging manifest | `version` |
| a generated lockfile | the local package version, refreshed by its tool |

`release` owns the version fields and changelog. `deps` owns dependency
declarations and lockfile resolution; if a version bump tool touches a lockfile,
accept only its local-version metadata and hand any dependency/lockfile conflict
to `deps`. When the repository declares independently versioned artifacts
(service, API, SDK, plugin), follow that policy and record each artifact's
version instead of forcing one repository-wide number. Start with the repository's release check, documented in `AGENTS.md`.
It fails on a mismatch and reports whether `CHANGELOG.md` has an entry.

## Workflow

1. Read `docs/BACKLOG.md` (`Done` rows whose `Release` is `—`) and the
   `Unreleased` section of `CHANGELOG.md`.
2. Propose a bump and ask before changing anything:
   - **major** — a contract break: ports, event names/order, auth, shared types.
   - **minor** — a new capability or a completed spec.
   - **patch** — fixes and tooling only.
3. Bump version fields with tooling, not by hand where a tool exists. Use each
   ecosystem's version command for the manifest it owns, edit any hand-maintained
   manifest, and let the tools refresh their own version metadata. Do not change
   dependency declarations or edit lockfile resolution directly.
4. Update `CHANGELOG.md`: move `Unreleased` entries under
   `## [<version>] - YYYY-MM-DD`, then leave a fresh empty `Unreleased`.
   Group under Added, Changed, Deprecated, Removed, Fixed, Security. Link specs
   and backlog IDs. For deprecated/removed surfaces or breaking changes, link a
   user-facing migration/upgrade note and the compatibility/support-window
   record (owned by `api-lifecycle`/`migration`/`user-docs`). Do not invent
   entries; derive them from `Done` rows and merged work.
5. Run preflight through the repository's verification runner for the
   `RELEASE-<version>` target so `dod` owns the report shape and the suite
   registry stays in one place. Invoke the runner; do not hand-write or
   duplicate the verification record (if the runner cannot target a release,
   use the nearest covering spec suite and record the release target in the
   report). Preflight is surface-conditioned: obtain or require the relevant
   evidence, and record any skipped gate with a waiver:
   - `dod` — every included `Done` row has evidence and a matching
     `Implemented` spec or `Fixed` bug where applicable;
   - `review` — non-trivial changes have a review record with `Approve` and no
     unresolved `FAIL` findings;
   - `quality` — the quality report/gate has no new hard finding and its skipped
     risk is recorded;
   - `deps` — dependency declarations or lockfiles changed;
   - `security` — endpoint, auth, permission, secret, or OS-action surface
     changed;
   - `env-audit` — env vars or ports changed;
   - `observability` — new or changed runtime behaviour has a `Verified`
     observability record (or an explicit waiver);
   - `docs-audit` — docs, README, changelog, spec, ADR, or skill docs changed;
   - `hygiene` — working tree was cleaned or handed off;
   - `migration` — stateful changes have a compatibility/deprecation note and a
     completed/aborted phase plan for the release scope;
   - compatibility/support windows — changed/removed API/event/config surfaces
     have a support-window/deprecation and migration-note link (or waiver);
   - supply chain — changed build/package surfaces have SBOM/provenance/license
     evidence from `deps`/`security` when available;
   - specialist domain gates — when the change touches their surface, consume
     evidence or an explicit waiver from `threat-model`, `privacy`, `performance`,
     `accessibility-audit`, `i18n`, `compatibility`, `api-contract`/
     `api-lifecycle`, `event-contract`, `contract-test`, `data-contract`/`experiment-eval`/
     `ai-safety`, `cost-review`, `data-operations`, `supply-chain`, `public-sdk`,
     `model-ops`, `reliability`, `skill-authoring`, `agent-evals`,
     `mcp-trust-review`, `tool-policy`, `approval-policy`, `context-memory`,
     `agent-observability`, `cost-limits`, `portability`, and `iac-change`/
     `container-workload`/`ci-cd-pipeline`.
   Run the quick/offline group first, then the UI suite with consent when UI
   behavior changed, then the build suite with consent. Stop before gated suites
   if the quick group fails. Combine authorized suites into one invocation;
   never keep a second copy of the suite list. Missing mandatory evidence is
   `blocked`, not `pass`; a waiver records the gate, reason, approver/owner,
   and date.
6. Only with explicit approval, run the repository's packaging or production
   build (slow) and inspect the output.
7. Report the version, artifacts built, preflight evidence paths, checks run,
   every skipped gate with its waiver record (gate, reason, approver/owner,
   date), and any blocked gate. Hand the approved version, changelog, and
   preflight report to `rollout` for approval-gated tag/publish/deploy and
   withdrawal; `rollout` requires an explicit user request and an approved
   `reversibility` gate.
8. If preflight fails after version or changelog edits, revert them or record a
   rollback through `reversibility`; do not leave a bumped version that looks
   released. Hand the approved version and included item IDs to `rollout`;
   `rollout` notifies `backlog` to record the `Release` cell on healthy
   completion and owns withdrawal when it fails.

## Guardrails

- Never publish, tag, deploy, or commit from this skill without an explicit
  request. External execution is `external` class and is gated by
  `reversibility`; `rollout` owns the execution/withdrawal workflow.
- Never bump a version without approval.
- Do not edit dependency declarations or hand-edit lockfile versions/resolution;
  let package managers write version metadata and let `deps` own resolution.
- A failed check stops the release. Missing mandatory preflight evidence is
  `blocked`, not `pass`; a waiver must name its gate, reason, approver/owner,
  and date. Do not fix forward under a release branch without saying so; revert
  or record the rollback. If a release causes active customer impact, `incident`
  owns the live response and `release` prepares the hotfix artifact.
- Do not move backlog rows to `Done` or mark specs `Implemented` from this skill;
  `backlog`, `spec`, and `bug` own those status changes, and `dod` reports
  verification evidence.
- Keep versions numeric semver. No dates, build numbers, or `v` prefixes in the
  version fields. Do not force independent artifacts into one version when the
  repo declares per-artifact versioning.
- Do not remove or break an API/event/config surface without a migration note,
  support-window/deprecation record, and versioning decision.
- If `CHANGELOG.md` is missing, create it from the Keep a Changelog shape rather
  than inventing a format.

## Related Phase 3 handoffs

- Skill/package authoring/version/sync lifecycle → `skill-authoring`; cross-client portability evidence → `portability`; editorial stakeholder updates → `stakeholder-comms` (release owns notes/changelog); approval matrix/record contract → `approval-policy`.

## Additional references

- [references/semver-changelog.md](references/semver-changelog.md) — SemVer bump and Keep a Changelog classification reference.
