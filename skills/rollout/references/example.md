# Rollout 001: Greeting helper 0.4.1

## Status
In progress — 2026-12-18

## Release input
- Version: 0.4.1
- Preflight evidence: `docs/verification/README.md`
- Resilience / migration plan: `docs/reliability/README.md`
- Observability record: `docs/observability/README.md`
- Target environment(s): preview
- Artifact(s) and digest/signature if available: package artifact `greet-0.4.1`

## Strategy
Roll out to the preview cohort behind a feature flag, then expand after the bake window.

## Health gates
| Signal | Threshold / condition | Window | Owner | On failure |
| --- | --- | --- | --- | --- |
| greeting error rate | below 1 percent | 30 minutes | service owner | pause rollout and roll back |

## Approval
- External actions: tag and preview deploy
- Named approver and date: release owner, 2026-12-18
- Reversibility record and gate status: `docs/rollbacks/README.md`, approved
- Rollback/withdrawal message: revert to previous preview artifact
- Emergency pre-authorization (optional, bounded): none

Approval never carries across stages, environments, or action classes. Record
each external action before running it:

| Action / exact command | Target / digest | Environment | Approver + approval ref/time | Scope / expiry |
| --- | --- | --- | --- | --- |
| deploy preview artifact | greet-0.4.1 | preview | release owner, AR-001, 2026-12-18T10:00Z | preview stage only, 24h |

## Feature flags
| Flag | Owner | Purpose / cohort | Kill switch | Expiry / cleanup criteria | Cleanup backlog link |
| --- | --- | --- | --- | --- | --- |
| greet-banner | release owner | preview cohort | disable greet-banner flag | remove by 2026-12-31 after full rollout | ITEM-010 in `docs/BACKLOG.md` |

## Execution log
| Time | Phase / action | Result | Verification / evidence |
| --- | --- | --- | --- |
| 2026-12-18T10:05Z | deploy preview artifact | accepted | `docs/verification/README.md` |

## Rollback / forward
- Trigger and owner: error budget breach, service owner
- Rollback command or flag kill switch: disable greet-banner flag and redeploy previous artifact
- Pre-authorized emergency condition (if any): none
- Forward-fix conditions: fix forward only after a new review
- Post-rollback verification: rerun smoke checks and record evidence

## Post-publish verification
- [x] Smoke and health gate evidence linked in `docs/verification/README.md`.
