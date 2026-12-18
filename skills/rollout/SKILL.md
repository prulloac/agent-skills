---
name: rollout
description: Use when an approved release must be published or deployed, or a production change needs progressive delivery and rollback — owns deployment strategy, canary/blue-green/flags, health gates, approval-gated tag/publish/deploy, post-publish verification, withdrawal, and rollback/forward records under docs/rollouts.
metadata:
  version: "1.0.0"
  requires: "AGENTS.md, CHANGELOG.md, docs/verification, docs/rollouts"
---

# Rollout

`release` prepares a version, changelog, and preflight evidence. `rollout` owns
what happens next: the deployment strategy and the approval-gated external
execution of tags, packages, or deployments, including verification, withdrawal,
and rollback/forward records. `rollout` owns `docs/rollouts/`.

`rollout` never edits version fields, `CHANGELOG.md`, dependency manifests,
specs, or backlog rows.

Read `AGENTS.md`, the `release` preflight report, `CHANGELOG.md`, and any
`docs/migrations/` plan for stateful changes. Run commands from the repository
root.

## Artifact

Create `docs/rollouts/NNN-slug.md` with the next monotonic three-digit number,
never reused or overwritten.

```markdown
# Rollout NNN: <Version or change>

## Status
Planned — YYYY-MM-DD (or In progress / Complete / Withdrawn)

## Release input
- Version:
- Preflight evidence: <docs/verification/RELEASE-... path>
- Resilience / migration plan: <docs/migrations/... or —>
- Observability record: <docs/observability/... status Verified|Blocked|—>
- Target environment(s):
- Artifact(s) and digest/signature if available:

## Strategy
<Rolling / blue-green / canary / feature-flag / staged cohort; traffic or flag percentages; bake windows.>

## Health gates
| Signal | Threshold / condition | Window | Owner | On failure |
| --- | --- | --- | --- | --- |

## Approval
- External actions: <tag / publish / deploy / withdraw>
- Named approver and date:
- Reversibility record and gate status: <docs/rollbacks/... / approved|blocked>
- Rollback/withdrawal message:
- Emergency pre-authorization (optional, bounded): <condition + named on-call/incident-commander approver>

Approval never carries across stages, environments, or action classes. Record
each external action before running it:

| Action / exact command | Target / digest | Environment | Approver + approval ref/time | Scope / expiry |
| --- | --- | --- | --- | --- |

## Feature flags
| Flag | Owner | Purpose / cohort | Kill switch | Expiry / cleanup criteria | Cleanup backlog link |
| --- | --- | --- | --- | --- | --- |

## Execution log
| Time | Phase / action | Result | Verification / evidence |
| --- | --- | --- | --- | --- |

## Rollback / forward
- Trigger and owner:
- Rollback command or flag kill switch:
- Pre-authorized emergency condition (if any):
- Forward-fix conditions:
- Post-rollback verification:

## Post-publish verification
- [ ] <Smoke/health/SLO/metric check and evidence path.>
```

## Workflow

1. **Confirm release readiness.** Read the `release` preflight report and its
   evidence links. For a new or changed runtime capability, require a linked
   `observability` record at status `Verified`; if a health-gate signal/query/
   alert is unverified or stale, keep the external action blocked and hand the
   gap to `release`/`observability`.
2. **Check the undo gate.** Before any external action, complete `reversibility`
   for the tag/publish/deploy/withdraw class. Keep the external action `blocked`
   and the rollout status `Planned` until `Gate status: approved` and the verdict
   is not `pending`; record the named approver and rollback/withdrawal path.
3. **Choose the smallest safe strategy.** Prefer a reversible flag or staged
   rollout over a big-bang deploy when health signals exist. Name traffic/flag
   targets, bake windows, health thresholds, abort triggers, and the owner for
   each. When a `migration` plan is present, stop between phases until its
   exit/reconciliation gate and reversibility record pass.
4. **Ask before every external write.** Show the exact tag, package registry,
   environment, command, digest/target, and approver, then wait for explicit
   confirmation. Record each approval in the approval table; approval never
   carries across stages, environments, or action classes. A rollout or runbook
   may pre-authorize a bounded emergency rollback condition with a named
   on-call/incident-commander approver before launch; invoke it only within that
   scope and log the gate/record.
5. **Execute and log.** Run the repository's declared release/deploy tooling or
   the user-approved command; append time, phase/action, result, and verification
   evidence to the execution log. Never print secrets or tokens.
6. **Verify after publish/deploy.** Run post-deploy smoke checks, health/SLO
   gates, and the `observability` signals named in the plan. On failure, stop
   promotion and trigger the rollback/flag kill switch through `reversibility`;
   an active approved emergency rollback may proceed within its pre-authorized
   condition, and `incident` takes over when customers are affected.
7. **Close the loop.** On healthy completion, hand the version and included item
   IDs to `backlog` so it records the `Release` cell; update the rollout status;
   hand post-launch observations/actions to `observability`, `incident`, or
   `backlog`. If an artifact was published but deployment was withdrawn or only
   partially rolled out, record `Withdrawn` with the artifact/deployment split,
   reason, and removal verification; do not ask `backlog` to record a release
   for the withdrawn deployment.
8. **Keep it auditable.** Supersede a rollout with a new numbered record rather
   than overwriting history. Every feature flag used for rollout must have an
   owner, kill switch, expiry/cleanup criterion, and cleanup item handed to
   `backlog`/`tech-debt-portfolio`; a permanent flag without an owner is a
   tracked debt item.

## Feature-flag cleanup check

Before closing a rollout, or on a schedule for active flags, run:

```sh
node <skill-dir>/scripts/check_flag_cleanup.cjs --file <rollout-record.md> --today YYYY-MM-DD
node <skill-dir>/scripts/check_flag_cleanup.cjs --dir docs/rollouts --today YYYY-MM-DD
```

It rejects flags missing an owner, kill switch, purpose/cohort, expiry or
cleanup criterion, cleanup backlog/debt link, or flags past expiry that remain
listed. See [references/example.md](references/example.md) for a filled plan.

## Guardrails

- Never perform an external tag, publish, deploy, or withdrawal without the
  user's explicit request and confirmation; `reversibility` must be approved.
- Do not edit `CHANGELOG.md`, version fields, dependency manifests, lockfiles,
  `docs/specs/`, `docs/decisions/`, or `docs/BACKLOG.md` from this skill.
- Do not hand-write verification records under `docs/verification/`. `release`
  runs the runner; `dod` owns report shape.
- Do not deploy without a named rollback/withdrawal path, verified observability
  signal/gates for new or changed runtime behaviour (or an explicit waiver), and
  post-publish verification check, unless the user explicitly accepts a
  `no-return` action recorded through `reversibility`.
- Do not reuse one approval across stages, environments, action classes, or
  later withdrawals; each external write needs its own recorded confirmation
  except a bounded emergency rollback pre-authorized in the plan/runbook.
- Do not run destructive state changes from this skill; a migration plan and
  `reversibility` state gate are required.
- Do not claim success from a command exit alone if the health gate is blocked.

## Related skills

- `release` owns version/changelog/preflight and hands approved artifacts here.
- `reversibility` owns the action gate, checkpoint, and rollback record.
- `observability` defines health signals and alerts; `incident` takes over
  active customer-impacting failures; `migration` defines stateful phase order.
- `backlog` records release membership after successful completion.

## Related Phase 3 handoffs

- Approval policy/matrix/record contract → `approval-policy`; launch/status communications → `stakeholder-comms`; agent/model cost caps/alerts → `cost-limits`/`agent-observability`; feature-flag cleanup → `tech-debt-portfolio`/`backlog`.
