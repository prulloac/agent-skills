# Agentic SDLC skill map

This catalogue is a set of cooperating skills, not a checklist to run end to
end. Each skill owns one artifact or gate and hands work to that owner instead
of editing it directly. An agent loads the skill for the step it is on, uses the
artifacts named in `metadata.requires` and `AGENTS.md`, and returns evidence to
the next owner.

Read this diagram as ownership flow. A skill may be used alone when its trigger
matches; `backlog` and `spec` are not mandatory for a one-line docs fix.

## Lifecycle at a glance

```mermaid
flowchart LR
  A[Idea or defect] --> B[product-discovery / user-research / backlog / bug]
  B --> C[architecture / adr / spec / ui mockup]
  C --> D[implement + test + review + quality + review-closure]
  D --> E[dod verification]
  E --> F[backlog / spec close]
  F --> G[release preflight]
  G --> H[rollout]
  H --> I[shipped]
  I --> J[observability / incident]
  J --> B
```

Supporting skills cross the chain rather than sit in one stage: `interview`
resolves decisions, `parallel` fans out independent work, `vcs` records changes,
`migration` plans phased state/system change, `reversibility` gates
hard-to-undo actions, `deps` owns dependencies, and `security`, `env-audit`,
`hygiene` and `docs-audit` review before release.

## Core chain: owners and handoffs

| Stage | Owner | Reads | Produces | Hands to |
| --- | --- | --- | --- | --- |
| Discovery | `product-discovery` | idea, research, existing specs/ADRs | `docs/discovery/NNN-slug.md` with evidence, assumptions, success/kill criteria | `user-research` for missing evidence; `backlog` for validated opportunities; `adr`/`spec` for accepted choices |
| Research | `user-research` | decision/assumption, discovery brief, backlog | `docs/research/NNN-slug.md` plan, redacted observations, synthesis, opportunities | `product-discovery`, `backlog`, `bug`, `spec`, `ui-mockup` |
| Queue | `backlog` | request, `docs/BACKLOG.md` | one-line `ITEM-NNN` rows, milestones | `spec` when an item is ready for detail; `implement` when a row is actionable |
| Defect intake | `bug` | user report, product behaviour | `docs/bugs/NNN-slug.md` plus one backlog row | `debug` to diagnose; `backlog` owns the row |
| Architecture | `architecture` | code as-is, requirements, specs, ADRs | `docs/architecture/NNN-slug.md` current-state map or target baseline, risks, discrepancies | `adr` for durable choices; `spec` for contracts; `migration` for phased change; `implement` for build |
| Migration | `migration` | architecture, spec/ADR, data and consumers | `docs/migrations/NNN-slug.md` phases, compatibility, backfill, cutover/abort, cleanup | `reversibility`, `test`/`dod`, `rollout`; decisions to `adr`/`spec` |
| Decisions | `adr` | forces, alternatives | `docs/decisions/NNNN-slug.md` and index | `spec` links it from Design through a handoff; `implement` reads it |
| Contract | `spec` | backlog row, ADRs, contract facts | numbered `docs/specs/NN-slug.md` with testable DoD | `implement`; `test` maps DoD lines; `dod` verifies |
| Blocking choice | `interview` | the disagreement or missing fact | decisions and answers, written through the owning skill | the skill that owns the artifact being decided |
| Design, as-is | `ui-reverse-mockup` | built UI at a recorded state | as-is artifact, discrepancy log, candidate changes in design directory | `ui-mockup` for chosen options; `ui-verify` later verifies |
| Design, to-be | `ui-mockup` | spec, backlog item or design request | flow, screen or motion mockup in the design directory | `implement`; `ui-verify` for checks |
| Build | `implement` | accepted spec, ADRs, code, tests | source change, focused results, self-review, red-check handoff | `review` for correctness/contract gate, then `quality` pass and `dod`; status edits go to `backlog` and `spec` |
| Review | `review` | diff/PR, spec, ADRs, invariants | `docs/reviews/NNN-slug.md` findings, skipped risk, approve/request-changes/blocked verdict | `implement` for fixes; `quality`/`dod` when cleared; findings route to `security`/`test` |
| Closure gate | `review-closure` | review-state backlog row, feature expectation, real product/service/connection inventory | verdict and case matrix (at least five distinct real-service end-to-end cases, no mocked services/connections, no bugs, expectation met) | `backlog` records the row closure; `bug`/`debug`/`test`/`implement` on failures; `dod`/`review` when persisted records are required |
| Harness | `test` | DoD lines, runner suite registry | deterministic or gated checks wired into the runner, including red checks | `implement` fixes after red; `debug` hands regression checks here; `dod` runs them for evidence |
| Quality gate | `quality` | finished diff, spec scope | smallest complete change, review findings, skipped-item risk | `dod`; out-of-scope findings go to `backlog` |
| Verification | `dod` | spec DoD or non-spec target, runner reports, manual observations, persisted red evidence | `docs/verification/<target>-<timestamp>.md` with pass/fail/blocked per item | `backlog` closes to Done; `spec` flips to Implemented; `bug` moves Fixed |
| Release | `release` | Done rows not yet released, `CHANGELOG.md`, version sources, preflight evidence | version bump, changelog release section, `RELEASE-<version>` verification report | `rollout` for external tag/publish/deploy; `backlog` records the release version |
| Rollout | `rollout` | approved release artifacts, preflight evidence, rollback record, migration plan | `docs/rollouts/NNN-slug.md` strategy, health gates, approval, external execution log, post-publish verification, withdrawal | `observability`, `incident` on failure, `backlog` for release membership; `reversibility` gates external actions |
| Operate | `observability` / `incident` | rollout/observability contracts, alerts, user reports, postmortem actions | `docs/observability/NNN-slug.md` SLIs/alerts/telemetry; `docs/incidents/NNN-slug.md` and `docs/runbooks/NNN-symptom.md` | `incident`→`debug`/`rollout`/`security`/`implement`; postmortem actions→`backlog`/`spec`/`observability` |

Status is owned, not copied: only `backlog` moves rows, only `spec` flips a spec,
only `adr` flips an ADR, and only `bug` moves a report. `dod` reports eligibility;
it never closes rows or edits specs. `review-closure` reports closure eligibility
under its real-service end-to-end gate; it never closes rows or edits records.
PRs are optional for `review` and closure.

### State machine and `Done` semantics

| Artifact | Allowed states | Owner and valid transitions |
| --- | --- | --- |
| Backlog row | `Now`, `Next`, `Later`, `Blocked`, `In review`, `Done`, `Dropped` | `backlog` owns every transition. `Start` moves to `Now` only when WIP, dependencies, and linked specs allow it (Size `L` requires a linked `Accepted` spec). `Review` moves to `In review`; a spec link is required only when a spec exists. `Done` means verified and accepted for release, not necessarily shipped. `Done` rows carry an `Evidence` link and `Release` marker (`—` until released); `release` reports the version and `backlog` records it. |
| Spec | `Draft`, `Accepted`, `Implemented`, `Superseded by Spec NN` | `spec` owns the file and status. `Accept` requires resolved or explicitly deferred open questions, falsifiable DoD lines, and accepted linked ADRs. `Implemented` requires a passing `docs/verification/` record. `In review` is a backlog row state, never a spec status. |
| ADR | `Proposed`, `Accepted`, `Superseded by NNNN`, `Deprecated` | `adr` owns the record and status. The user confirms a `Proposed` decision before it becomes `Accepted`; supersede rather than rewrite accepted records. |
| Bug report | `Open`, `Reproduced`, `Fix in review`, `Fixed`, `Cannot reproduce`, `Duplicate of NNN` | `bug` owns the report. `debug` diagnoses, `test` adds the red regression check, `implement` fixes, `dod` verifies, and the owners notify `bug` so it can move `Fix in review` → `Fixed`. |
| Release evidence | `RELEASE-<version>` target | `release` runs the verification runner for the release target; `dod` owns the report shape. `release` hands approved artifacts to `rollout`, which owns external execution. |
| Discovery / research | brief `Status` `Draft`/`Accepted`, decision log `Proceed`/`Pivot`/`Stop`; research `Planned`/`Complete` | `product-discovery` owns the brief and proceed/pivot/stop decision; `user-research` owns the research plan/synthesis and does not make product decisions for the requester. |
| Architecture / migration | `Draft`, `Accepted`, `Superseded`; migration `Planned`/`In progress`/`Complete`/`Aborted` | `architecture` owns maps/baselines; durable choices land in `adr`, contracts in `spec`. `migration` owns the phased plan; actual state execution is gated by `reversibility` and run by `rollout`. |
| Review | `Open`, `Complete`, `Superseded`; verdict `Approve`/`Request changes`/`Blocked` | `review` owns findings and verdict under `docs/reviews/`; it routes fixes to owners and never edits code. |
| Rollout / operate | rollout `Planned`/`In progress`/`Complete`/`Withdrawn`; observability `Draft`/`Verified`/`Blocked`/`Superseded`; incident `Active`/`Mitigated`/`Resolved`/`Postmortem complete` | `rollout` owns deployment strategy and approval-gated external execution. `observability` owns health/telemetry/alert definitions; `incident` owns incident records, runbooks, and postmortems. |
| Phase 2 domain records | Each skill owns its status vocabulary: risk/privacy/performance/i18n/safety records move `Draft` → `Verified`/`Reviewed`/`Approved`/`Blocked`/`Superseded`; API/event/data contracts move `Draft` → `Accepted`/`Superseded`; lifecycle moves `Planned` → `Deprecated`/`Sunset`/`Superseded`; RFC `Draft`/`In review`/`Accepted`/`Rejected`/`Superseded`; experiments `Draft`/`Accepted`/`Running`/`Blocked`/`Stopped`/`Complete`/`Superseded`; infra `Planned`/`Approved`/`Applied`/`Rolled back`/`Active`/`Complete`/`Superseded`; guides/registers carry dated owner/status fields | The owning Phase 2 skill controls transitions; terminal status requires a linked evidence/verification record, otherwise `Draft`/`Blocked`. `docs-audit` checks expected files/status/links and routes fixes to the owning skill. |
| Phase 3 agent/collaboration records | Each skill owns its vocabulary: `skill-authoring` `Draft`/`Reviewed`/`Complete`/`Published`/`Deprecated`/`Retired`/`Blocked`/`Superseded`; `agent-evals` `Draft`/`Verified`/`Blocked`/`Superseded`; `mcp-trust-review` `Draft`/`Approved`/`Blocked`/`Revoked`/`Superseded`; `tool-policy`/`approval-policy`/`context-memory` `Draft`/`Approved`/`Blocked`/`Superseded`; `agent-observability`/`cost-limits` `Draft`/`Approved`/`Verified`/`Blocked`/`Superseded`; `portability` `Draft`/`Verified`/`Blocked`/`Superseded`; `iteration-planning` `Draft`/`Planned`/`Active`/`Blocked`/`Complete`/`Cancelled`/`Superseded`; `contributor-onboarding` `Draft`/`Verified`/`Blocked`/`Superseded`; `stakeholder-comms` `Draft`/`Sent`/`Blocked`/`Superseded`; `decision-facilitation` `Draft`/`In facilitation`/`Blocked`/`Decided`/`Deferred`/`Superseded` | The owning Phase 3 skill controls transitions; terminal status (`Verified`/`Approved`/`Complete`/`Published`/`Sent`/`Decided`/`Revoked`/`Retired`) requires a linked evidence/approval record, otherwise `Draft`/`Blocked`. `docs-audit` checks expected files/status/links and routes fixes to the owning skill. |

### Handoff and audit vocabulary

Every skill handoff names the next owner and the artifact or evidence path. A
skill writes only artifacts it owns; when another skill owns the change, it hands
over the proposed patch or decision instead.

Audit skills use one report shape: **finding, gate (`FAIL` / `warn` / `info`),
threat severity when applicable, evidence (`file:line`), owner/next skill,
proposed fix, skipped risk**. Common gate meanings:

- `FAIL` — must be fixed before continuing, closing, or releasing.
- `warn` — tracked decision or explicit acceptance needed; record the owner.
- `info` — no action required.
- `blocked` — a precondition or consent gate is missing; never pass.
- Threat severity (`critical` / `high` / `medium` / `low`) maps to gate as
  `critical`/`high` → `FAIL`, `medium` → `warn`, `low` → `info`.
- `dod` uses pass/fail/blocked/manual verdicts; `manual` records a person's
  observation and is not a pass until the DoD accepts it.
- `reversibility` is a separate class + verdict, not an audit severity; a
  `blocked` reversibility gate stops the action until the missing checkpoint,
  rehearsal, or sign-off exists.

## Audit contract and gate mapping

Finding-reporting skills (`docs-audit`, `env-audit`, `hygiene`, `security`,
`deps`, `quality`, `review`, and `skill-validator`, plus Phase 2 domain skills
that report gate findings: `threat-model`, `privacy`, `performance`,
`accessibility-audit`, `compatibility`, `api-contract`, `api-lifecycle`,
`event-contract`, `contract-test`, `data-contract`, `dataset-governance`,
`experiment-eval`, `ai-safety`, `cost-review`, `iac-change`,
`container-workload`, plus all Phase 3 skills: `skill-authoring`, `agent-evals`,
`mcp-trust-review`, `tool-policy`, `approval-policy`, `context-memory`,
`agent-observability`, `cost-limits`, `portability`, `iteration-planning`,
`contributor-onboarding`, `stakeholder-comms`, and `decision-facilitation`)
report each finding with the shared fields above. `dod`
keeps its pass/fail/blocked/manual verdicts, and `reversibility` keeps its class,
gate status, and verdict. No skill silently upgrades a warning to a pass or
hides a skipped gate. A release preflight consumes these reports or records a
waiver with gate, reason, approver/owner, and date; missing mandatory evidence
is `blocked`, not `pass`.

## UI track

UI work has two directions and one verification owner:

1. **No design artifact exists yet.** `ui-reverse-mockup` reconstructs the
   current screen, flow and states from the running app, labels claims
   `observed`, `inferred` or `unknown`, and records discrepancies and candidate
   changes. It does not edit application code.
2. **A change is chosen.** `ui-mockup` turns the decision into a reviewable
   to-be mockup at flow, screen or motion fidelity, using the repository's
   medium. It does not implement the UI.
3. **Implementation.** `implement` builds the change; `test` owns the shared
   harness.
4. **Evidence.** `ui-verify` builds the screen by state by check matrix,
   extends the `test` harness, and hands commands and manual observations to
   `dod`. Approximations from `ui-mockup` are not platform evidence.

## Defect loop

`bug` captures the report and asks `backlog` to create/link one row; `debug`
reproduces and isolates the cause and asks `test` to add a red regression check;
`implement` is the single fix owner; `test` reruns the check green; `review`
(and `quality` when needed) checks correctness/contract before `dod` verifies
and records evidence. `implement`/`quality` notify `bug` when code is ready for
review (`Fix in review`), and `dod` notifies `bug` with evidence for `Fixed`. `bug` then asks `backlog` to move the row. A defect that contradicts a
spec goes back to `spec`; a non-contradicting new concern goes to `backlog`.

## Cross-cutting skills

| Skill | Owns | Invoked when | Cooperates with |
| --- | --- | --- | --- |
| `interview` | the question and the answer record | two defensible options, missing scope, approval or value | `backlog`, `spec`, `adr`, `ui-mockup`, `reversibility` |
| `parallel` | dispatch plan (waves, slices, path/symbol conflict matrix), worktrees, landing order, ledger | two or more independent file-changing tasks | `backlog` Groom reports advisory candidates and owns `Deps`; `spec` owns `## Ownership`; workers use `implement`, `test`, `review`, `quality`; controller serialises shared artifacts through `backlog`, `spec`, `adr`, `release` |
| `vcs` | git state, branches, commit units | no repo, before large refactor or handoff, preparing a commit | `parallel` owns multi-worktree topology, task rebases and landing checks; `release` owns version bumps and `rollout` owns external execution; `reversibility` gates hard resets and history rewrites; landed rollback uses `git revert` |
| `reversibility` | action class, gate status, checkpoint, rollback rehearsal, verdict | delete, overwrite, force-push, migration, credential rotation, publish | `vcs`, `hygiene`, `release`, `rollout`, `migration`, `incident`; gates external/destructive actions before they run |
| `deps` | dependency declarations, lockfiles, dependency decisions | add, remove, upgrade or prune a package | `implement` and `quality` cannot add dependencies without it; `release` consumes it preflight; `release` owns version fields, not dependency entries |
| `security` | threat review and security surface | before release, new endpoint, permission, secret or approval bound | routes fixes to `implement`, `deps`, `env-audit`, `docs-audit`; owns secret-exposure gate policy |
| `env-audit` | env var and secret surfaces | config drift, new/renamed env var, release preflight | `security` for scopes; `release` for preflight; UI-bundled secret is `FAIL` |
| `hygiene` | working-tree residue | before handoff or release, cluttered repo | `vcs` first if git is absent; `deps` for depth; `reversibility` before cleanup |
| `docs-audit` | repository doc consistency (read-only gate) | before release or handoff, stale docs | routes fixes to `spec`, `adr`, `backlog`, `readme-updater`, `feature-summary`, `okf-generator`, `release`, `implement`; never patches another owner's artifact |
| `mutation` | test-suite strength probe | on demand, after core refactor, distrust of green suite | reports gaps to `test` and dead code to `quality`; never part of `dod` |
| `review-closure` | closure verdict and real-service case matrix (no separate artifact) | review-state item ready to close; PRs are not required | `backlog` records Done; `test` fixes harness gaps; `bug`/`debug`/`implement` handle findings; `dod`/`review` persist formal records when required |
| `feature-summary` | `docs/features/.../summary.md` | feature catalogue or user-facing summary needed | consumes `spec`, `dod`, `backlog`; never replaces the contract |
| `readme-updater` | user-facing README content | project metadata, install, usage need syncing | runs docs audit after editing; preserves generated sections |
| `markdown-crossref-validator` | markdown links and anchors | validating references | a link checker only; `docs-audit` owns repository-wide consistency |

## Phase 2 domain skills

These skills own their artifacts but join the lifecycle at the stage they
constrain; they do not replace the core chain owners.

| Cluster | Skill | Owns | Primary handoffs |
| --- | --- | --- | --- |
| Security/privacy | `threat-model` | `docs/threat-models/NNN-slug.md` design-time threats, abuse cases, controls | `spec`/`implement` controls, `test`/`dod` checks, `security` review, `privacy` obligations |
| Security/privacy | `privacy` | `docs/privacy/NNN-slug.md` inventory/classification, consent/basis, minimization, retention/deletion, rights, sharing/transfers, breach inputs | `spec`/`implement` requirements, `test`/`dod` checks, `security`/`incident`, `hygiene`/`reversibility` cleanup |
| NFR/docs | `performance` | `docs/performance/NNN-slug.md` budgets, baselines, benchmark/load/capacity evidence | `test`/`dod` suites, `observability` signals, `cost-review` capacity, `implement` fixes |
| NFR/docs | `accessibility-audit` | `docs/accessibility/NNN-slug.md` conformance target/scope, assistive-tech matrix, gaps/remediation | `ui-verify` screen checks, `implement` fixes, `release` gate, `backlog` remediation |
| NFR/docs | `i18n` | `docs/i18n/NNN-slug.md` locales/fallback, extraction/formatting, RTL/bidi, completeness/QA | `implement` strings, `test`/`ui-verify` checks, `ui-mockup` annotations, `user-docs` localization |
| NFR/docs | `compatibility` | `docs/compatibility/NNN-slug.md` supported environments, support window, last-tested evidence | `test`/`ui-verify` matrices, `release`/`api-lifecycle` support policy, `docs-audit`/`readme-updater`/`user-docs` claims |
| NFR/docs | `user-docs` | `docs/guides/NNN-slug.md` task guides, CLI/help, FAQ/troubleshooting, upgrade/migration notes | `readme-updater`/`feature-summary` links, `i18n` localization, `release` user notes, `docs-audit` checks |
| API/contracts | `api-contract` | `docs/api/NNN-slug.md` API design/schema source of truth, error/idempotency/pagination/compatibility rules | `spec`/`implement` values/handlers, `api-lifecycle` lifecycle, `contract-test` tests, `security` review |
| API/contracts | `api-lifecycle` | `docs/api-lifecycle/NNN-slug.md` versioning, consumer inventory, support window, deprecation/sunset, removal gate | `release` notice links, `user-docs` migration guides, `migration`/`rollout` removal, `compatibility` rows |
| API/contracts | `event-contract` | `docs/events/NNN-slug.md` envelope/payload, ordering/delivery/idempotency, retries/DLQ/replay, evolution | `spec`/`adr`, `contract-test` tests, `implement` producers/consumers, `observability` signals |
| API/contracts | `contract-test` | `docs/contract-tests/NNN-slug.md` consumer expectations, provider verification, version matrix, integration harness plan | `test`/`dod` suites/evidence, `api-contract`/`event-contract` drift, `ci-cd-pipeline` enforcement |
| Infra | `project-bootstrap` | `docs/bootstrap/NNN-slug.md` repo layout, `AGENTS.md`, docs dirs, runner/suite registry, env/CI plan | `vcs` init, `test`/`quality` harness/baseline, `env-audit`/`security`/`deps`/`devcontainer-config`, `ci-cd-pipeline` |
| Infra | `ci-cd-pipeline` | `docs/ci/NNN-slug.md` triggers, concurrency, permissions, required checks, cache/artifact flow, approvals | `test`/`dod` gates, `release`/`rollout` publishing/deploy, `iac-change`/`security`, `cost-review` |
| Infra | `iac-change` | `docs/iac/NNN-slug.md` plan/review, destructive actions, state locking/backup, drift, environment approvals | `reversibility`/`rollout`, `security`/`env-audit`, `ci-cd-pipeline`, `cost-review`, `observability` |
| Infra | `container-workload` | `docs/workloads/NNN-slug.md` image digest/security context, resources/probes/scaling, mounts/network, rollout settings | `iac-change`/`rollout`, `security`/`deps`, `performance`/`cost-review`, `observability`, `migration` |
| Infra | `cost-review` | `docs/cost/NNN-slug.md` cost model/baseline, budgets/tags, trade-offs, alert/review cadence | `adr`/`spec` constraint, `iac-change`/`container-workload`/`ci-cd-pipeline`, `performance`, `observability`, `release` |
| Infra | `data-operations` | `docs/data-ops/NNN-slug.md` backup coverage, RTO/RPO, restore/failover drills, corruption recovery, lifecycle | `reversibility`/`rollout`/`incident`, `observability`, `migration`, `privacy`/`security`, `cost-review` |
| Data/AI | `data-contract` | `docs/data-contracts/NNN-slug.md` schema/semantics, metric definitions, quality assertions, freshness/SLA, lineage | `test`/`dod` checks, `observability` freshness, `dataset-governance`/`privacy`, `migration`/`api-lifecycle` |
| Data/AI | `dataset-governance` | `docs/datasets/NNN-slug.md` dataset card/provenance/license, classification/access links, retention, splits/contamination | `privacy`/`security`, `data-contract`, `experiment-eval`, `data-operations`, `ai-safety` |
| Data/AI | `experiment-eval` | `docs/experiments/NNN-slug.md` offline/model/statistical eval design, hypothesis/baseline/pre-registered rule, dataset/scoring/thresholds/slices, run manifest | `test`/`dod`, `metrics-experiments`/`product-discovery`, `dataset-governance`, `ai-safety`, `backlog` |
| Data/AI | `ai-safety` | `docs/ai-safety/NNN-slug.md` abuse cases/safety slices, guardrail thresholds, adversarial/red-team evidence, escalation | `threat-model`/`security`/`privacy`, `experiment-eval`/`test`, `security`/`mcp-builder` for tools/MCP, `spec`/`implement`, `rollout`/`observability` |
| Data/AI | `model-ops` | `docs/model-ops/NNN-slug.md` model/prompt/config versions, compatibility, evidence gate, rollout/drift/rollback log | `experiment-eval`/`ai-safety`/`dataset-governance`, `rollout`/`observability`, `security`/`deps`, `incident` |
| Delivery/security | `supply-chain` | `docs/supply-chain/NNN-slug.md` SBOM, signing/provenance/attestation, dependency trust, disclosure/audit evidence | `deps`/`security` triage, `ci-cd-pipeline` enforcement, `release` evidence, `rollout`/`reversibility` |
| Product/API | `public-sdk` | `docs/sdks/NNN-slug.md` SDK surface, generation/source policy, versioning/compatibility, examples/docs, support matrix | `api-contract`/`api-lifecycle`, `contract-test`/`test`, `compatibility`, `release`/`rollout`, `user-docs` |
| Reliability | `reliability` | `docs/reliability/NNN-slug.md` failure modes, resilience controls, recovery, fault-injection plans, residual risk | `spec`/`implement`, `test`/`dod`, `observability`/`incident`, `data-operations`, `rollout` |
| Product/team | `rfc` | `docs/rfcs/NNNN-slug.md` design proposal, options/trade-offs, review window, comment-resolution log | `adr`/`spec` accepted decisions, `architecture`/`security`/`privacy`/`migration` review, `backlog` follow-ups |
| Product/team | `metrics-experiments` | `docs/metrics/NNN-slug.md` metric definitions/instrumentation, preregistered product experiments, results/decision | `spec`/`implement`/`test` instrumentation, `privacy`, `experiment-eval`, `observability`, `backlog`/`release` follow-ups |
| Product/team | `tech-debt-portfolio` | `docs/debt/README.md` debt register, scoring/repayment policy, trend summary | `backlog` rows, `spec`/`migration`/`implement` repairs, `deps`/`test`/`mutation`/`docs-audit` evidence |

## Phase 3 agent and collaboration skills

| Cluster | Skill | Owns | Primary handoffs |
| --- | --- | --- | --- |
| Agent authoring/eval | `skill-authoring` | `docs/skill-authoring/NNN-slug.md` create/split/merge/version/publish/sync/deprecate/retire lifecycle, ownership/trigger/budget review | `skill-validator` validation, `agent-evals` evidence, `release`/`rollout` version/publish/sync, `docs-audit`/`readme-updater` indexes |
| Agent authoring/eval | `agent-evals` | `docs/agent-evals/NNN-slug.md` task success/rubric/judge calibration, tool-call correctness, pass@k/flakiness, baseline snapshots, safety/cost/latency | `experiment-eval` statistical design, `test`/`dod` harness/evidence, `skill-authoring`/`custom-agent-creator`/`mcp-builder` fixes, `ci-cd-pipeline`, `ai-safety` |
| Agent controls | `mcp-trust-review` | `docs/mcp-trust/NNN-slug.md` server provenance/pinning, auth/scopes, tool inventory/risk, untrusted-content/adversarial review, negative tests, revocation | `mcp-builder`/`implement` fixes, `security`/`threat-model`/`ai-safety` abuse cases, `tool-policy`/`approval-policy`, `portability` |
| Agent controls | `tool-policy` | `docs/tool-policy/NNN-slug.md` per-agent capability matrix, allow/ask/deny, filesystem/network bounds, subagent boundaries, permission tests, drift | `custom-agent-creator`/`implement` configs, `mcp-trust-review`/`security`, `approval-policy`, `parallel`, `agent-observability` |
| Agent controls | `approval-policy` | `docs/approval-policy/NNN-slug.md` risk-based approval matrix, granularity, expiry/single-use, separation of duties, record contract, escalation/timeout/unattended fallback | `interview`/`reversibility`/`rollout`/`incident`/GitHub skills, `tool-policy`/`mcp-trust-review`, `agent-observability` |
| Agent operations | `context-memory` | `docs/context-memory/NNN-slug.md` memory schema/provenance/staleness, context budget/compaction, handoff/resume block, retrieval/invalidation/conflict, privacy/poisoning, retention | `parallel` handoff/resume, `implement`/`data-contract` storage, `privacy`/`security`, `data-operations`, `test`/`dod` |
| Agent operations | `agent-observability` | `docs/agent-observability/NNN-slug.md` trace/span/log schema, cross-subagent correlation, tool/approval audit, replay/reconstruction, redaction/retention, run metrics | `observability` service telemetry, `debug`/`bug`/`incident`, `approval-policy`, `tool-policy`, `cost-limits`, `implement`/`data-contract` |
| Agent operations | `cost-limits` | `docs/cost-limits/NNN-slug.md` token/spend/time/tool-call caps, model routing/fallback, rate-limit/retry/loop detection, exhaustion/approvals | `cost-review` cloud spend, `observability` service budgets, `agent-observability` metrics, `parallel` wave limits, `implement`, `approval-policy` |
| Agent operations | `portability` | `docs/portability/NNN-slug.md` client capability matrix, tool/permission/format translation, degraded mode, packaging/sync checks, cross-client smoke tests | `skill-authoring`, `custom-agent-creator`/`reusable-commands`, `compatibility`, `tool-policy`/`approval-policy`/`mcp-trust-review`, `readme-updater`/`user-docs` |
| Team/product | `iteration-planning` | `docs/iterations/NNN-slug.md` goal/timebox, capacity/constraints, selected items/range estimates, carry-over, checkpoints, retrospective | `backlog` rows/priority/status, `parallel` dispatch, `rfc`/`metrics-experiments`, `tech-debt-portfolio` actions |
| Team/product | `contributor-onboarding` | `docs/onboarding/NNN-slug.md` repo/architecture tour, glossary/ownership, clean-clone setup verification, workflow/artifacts, first-task ladder, drift check | `readme-updater`/`docs-audit`, `devcontainer-config`/`env-audit`, `backlog` starter items, `architecture`/`spec`/`adr` references |
| Team/product | `stakeholder-comms` | `docs/updates/YYYY-MM-DD-slug.md` audience/purpose/ask, TL;DR, progress vs plan, risks/blockers/decisions, next checkpoints, links | `backlog`/`iteration-planning`/`rfc`/`spec`/`adr` sources, `release`/`feature-summary`/`user-docs`, `incident` comms, `security`/`privacy` external disclosure review |
| Team/product | `decision-facilitation` | `docs/decision-log/NNN-slug.md` decision question/deadline, participants/roles, options/criteria, positions/dissent, outcome, follow-ups | `adr`/`spec`/`backlog` outcomes, `interview`/`rfc`, `product-discovery` evidence, `security`/`privacy` constraints, `stakeholder-comms` |

## Authoring and platform skills

These are available as standalone tools and plug into the lifecycle when the
task matches their trigger; they do not sit on the feature chain:

| Skill | Produces or checks |
| --- | --- |
| `skill-validator` | validates a skill for clarity, correctness, security and undeclared cross-skill assumptions |
| `system-prompt-validator` | validates agent prompt files such as `AGENTS.md` |
| `custom-agent-creator` | custom agent definitions for supported clients |
| `reusable-commands` | reusable slash commands |
| `mcp-builder` | MCP server implementations |
| `okf-generator` | validated Open Knowledge Format markdown documents |
| `devcontainer-config` | development container configuration |
| `github-create-issue`, `github-create-label`, `github-issue-form-templates` | GitHub issue setup and templates |
| `github-pull-request` | pull request submission |
| `github-pr-comments` | pull request feedback triage |

## Recipes: which skills to compose

| Agent task | Load in this order |
| --- | --- |
| Validate an idea before committing | `product-discovery` → `user-research` if evidence is missing → `backlog` for the validated opportunity; durable choice → `adr`, requirement → `spec` |
| Plan a new feature | `backlog` → `interview` if scope is open → `architecture` if cross-cutting → `adr` if durable choice → `spec` → `ui-mockup` if UI needs a decision |
| Change an existing screen before implementing | `ui-reverse-mockup` → review candidates → `ui-mockup` for chosen option → `spec` if contract changes → `implement` → `ui-verify` → `dod` |
| Implement an accepted item | `test` (red first) → `implement` → `review` → `quality` → `dod` → `backlog` and `spec` close |
| Fix a reported defect | `bug` → `debug` (diagnose) → `test` (red regression check) → `implement` (fix) → `review` → `quality` → `dod` → `bug` and `backlog` close |
| Review a change before merge | `review` → route fixes to `implement`/`test`/`security`/`quality` → `dod` evidence; `github-pr-comments` feeds external PR feedback into the review loop |
| Close a review-state item with real-service E2E evidence | `implement`/`test` → `review-closure` (at least five distinct real-service cases, no mocked services/connections, no bugs, use case met) → `backlog` moves the row to `Done`; PRs are optional |
| Plan a migration | `architecture` (as-is/target) → `migration` → `adr`/`spec` for accepted choices → `test`/`dod` checks → `reversibility` state gate → `rollout` |
| Run independent items together | `backlog` Groom candidates → `parallel` planner and ownership check (reads `spec` Ownership) → controller dispatches worktrees → workers run the implement recipe per worktree → controller lands with `vcs` and routes shared edits to the owning skills |
| Prepare a release | `hygiene` → `security` / `env-audit` / `docs-audit` → `deps` → `release` preflight (aggregates evidence) → `rollout` for approval-gated tag/publish/deploy; `reversibility` gates the external action |
| Deploy a release | `release` preflight → `reversibility` external gate → `rollout` strategy/approval/execution → `observability` post-publish health gates → `incident` on failure → `backlog` records release membership |
| Define observability | `observability` → `spec`/`implement` for instrumentation, `test`/`dod` for checks, `incident` for runbooks, `rollout` for health gates |
| Respond to an incident | `incident` (record/command) → `rollout`/`reversibility` for mitigation and rollback, `debug`/`implement` for root cause/fix, `security` for exposure → postmortem actions → `backlog`/`spec`/`observability` |
| Change an architecture decision | `interview` → `adr` (accept or supersede, never erase) → hand link to `spec` → `implement`; `rfc` for open design review |
| Review security/privacy of a design | `architecture`/`rfc` → `threat-model` + `privacy` → `security` review → controls/tests through `spec`/`implement`/`test` |
| Set NFR and compatibility targets | `spec` → `performance` / `accessibility-audit` / `i18n` / `compatibility` → `test`/`ui-verify` checks, `observability` signals, `release` gate |
| Define API/event/contracts | `api-contract` / `event-contract` / `api-lifecycle` → `contract-test` + `spec`/`implement` + `release` migration notes |
| Bootstrap a new repository | `project-bootstrap` → `vcs`/`test`/`quality`/`env-audit`/`security`/`deps`/`devcontainer-config` → `ci-cd-pipeline` |
| Change infrastructure or workloads | `architecture`/`cost-review` → `iac-change` / `container-workload` → `ci-cd-pipeline` + `reversibility` + `rollout` |
| Plan data/AI evaluation | `dataset-governance`/`data-contract` → `experiment-eval` + `ai-safety` → `model-ops` for versioned rollout/monitoring → `test`/`dod` + `release`/`rollout`/`observability` |
| Ship a public SDK | `api-contract`/`api-lifecycle` → `public-sdk` + `contract-test`/`compatibility` → `supply-chain` evidence → `release`/`rollout` |
| Harden supply chain or reliability | `supply-chain` links `deps`/`security`/`ci-cd-pipeline`/`release`; `reliability` links `architecture`/`observability`/`data-operations`/`test`/`dod` |
| Run design review or modernize debt | `rfc` → `adr`/`spec`; `tech-debt-portfolio` → `backlog` → `spec`/`migration`/`deps`; `metrics-experiments` closes outcome loops |
| Audit docs that feel stale | `docs-audit` read-only gate → route findings to `spec`, `adr`, `backlog`, `readme-updater`, `feature-summary`, `okf-generator`, `dod`, `release`, `implement`, Phase 2/3 artifact owners, and other domain owners |
| Document a finished feature for users | `feature-summary` → `user-docs` → `readme-updater` → `docs-audit` |
| Author, evaluate, secure, or port an agent workflow | `skill-authoring` → `tool-policy`/`mcp-trust-review`/`approval-policy` → `agent-evals` → `portability` → `release`/`rollout` |
| Plan an iteration, onboard a contributor, facilitate a decision, or send an update | `iteration-planning` (with `backlog`/`parallel`) / `contributor-onboarding` / `decision-facilitation` → `adr`/`spec`/`backlog` / `stakeholder-comms` → linked owners |

## How an agent should combine them

1. **Match the trigger first.** Load the skill whose description matches the
   work in progress, not every lifecycle skill. A single-purpose request may
   need only one.
2. **Read the owners' artifacts before acting.** `implement` reads the spec,
   ADR and backlog row; `review` reads the diff, spec, ADRs and invariants;
   `dod` reads the DoD and runner registry; `quality` reads the diff and scope.
   Do not restate another skill's file format from memory.
3. **Never write another owner's artifact.** Hand status changes, specs, ADRs,
   backlog rows, verification records, review records, architecture/migration
   plans, rollout logs and design artifacts to their owner skills. `parallel`
   workers are even more restricted and only report back to the controller.
4. **Stop at the right gate.** `interview` when a choice is genuinely open;
   `review` before quality/dod on a non-trivial change; `reversibility` before
   anything costly to undo; `security` or `env-audit` when the surface changes;
   `dod` before any Done or Implemented claim, unless repository policy uses a
   passing `review-closure` report for review-state closure; explicit approval
   before `rollout` external execution.
5. **Carry evidence forward.** Persist or link the red check from `test`,
   the verification report from `dod`, the review verdict/findings from
   `review`, the discrepancy log from `ui-reverse-mockup`, the skipped-risk line
   from `quality`, the migration/architecture notes, and the preflight reports
   from `hygiene`/`security`/`env-audit`/`docs-audit`/`deps`. The next skill's
   decision should cite those paths, not a chat recollection.
