---
name: data-operations
description: Use when database or data-store provisioning, backup/retention, restore drills, point-in-time recovery, replication/failover, or disaster recovery objectives need planning and evidence — owns docs/data-ops backup coverage, restore schedule/evidence, RTO/RPO, failover/corruption procedures, and data-lifecycle operations.
metadata:
  version: "1.0.0"
  requires: "AGENTS.md"
---

# Data operations

Data migrations get a plan; backups and restores need proof. This skill owns
`docs/data-ops/NNN-slug.md` — data-store operating plans, backup/restore drills,
RTO/RPO, failover, and corruption-recovery evidence. It does not run production
backups/restores from the planning step, change schema (`migration`), or own
privacy policy (`privacy`); actual state changes are gated by `reversibility`.

Read `AGENTS.md`, `docs/architecture/`, `docs/migrations/`, `docs/compatibility/`,
and `docs/privacy/` if present. Run from repo root.

Create the owned output directory if it is absent before writing the first record. Link the evidence or verification record for any terminal status (`Verified`, `Reviewed`, `Approved`, `Complete`, `Accepted`, etc.); without evidence, keep the record `Draft` or `Blocked`.

## Artifact

Create `docs/data-ops/NNN-slug.md` with the next monotonic three-digit number,
never reused or overwritten.

```markdown
# Data operations plan NNN: <Data store or service>

## Status
Planned — YYYY-MM-DD (or Verified — YYYY-MM-DD / Blocked — reason / Superseded)

## Scope and ownership
<Stores, environments, owner, data classification, provider/region, retention constraints.>

## Backup and retention
| Data/store | Backup method | Frequency | Retention | Encryption/access | Restore owner | Evidence |
| --- | --- | --- | --- | --- | --- | --- |

## Recovery objectives
<RTO, RPO, acceptable data loss, business/service owner, dependencies.>

## Restore and failover drills
| Scenario | Environment / data basis | Approval + privacy handling | Procedure / runbook link | Last tested | Result (pass/fail/blocked) | Cleanup / gaps owner |
| --- | --- | --- | --- | --- | --- | --- |

## Corruption and disaster recovery
<Detection, isolation, restore-to-new-instance/point-in-time, replay of writes, reconciliation, communication handoff.>

## Lifecycle and cleanup
<Retention/purge job owner, deletion propagation, cost/capacity review, supersession.>
```

## Workflow

1. **Inventory stores and obligations.** Map databases, object/blob stores,
   caches, queues, search indexes, analytics stores, backups, and replicas.
   Record owner, classification, retention, region, and provider; hand privacy
   obligations to `privacy`/`security`.
2. **Define backup coverage.** For each store specify method, frequency,
   retention, encryption/access, offsite/region copy, restore owner, and
   evidence. Identify stores with no backup or untested backup as `FAIL`/blocked
   before launch.
3. **Agree RTO/RPO and dependencies.** Get business/service owner input on
   recovery time and acceptable data loss; map dependency order for recovery
   (identity, secrets, network, queues, data, app). Do not invent targets.
4. **Plan restore/failover drills.** Write step-by-step restore/recovery runbook
   for corruption, accidental deletion, region/provider failure, and point-in-time
   recovery. Prefer restore to isolated/new instance; include reconciliation and
   replay of writes since backup.
5. **Hand off execution gates.** Any restore/overwrite/failover is a state
   action: use `reversibility` for checkpoint/gate, and `rollout`/`incident` for
   coordinated execution. Hand schema changes to `migration`, backup encryption/
   access to `security`, observability of lag/backup age to `observability`.
6. **Run and record drills.** Run only with explicit approval in a safe/rehearsal
   environment; record duration, actual RTO/RPO, data reconciled, and gaps.
   Mark untested plans `Blocked`, not `Verified`.
7. **Review and supersede.** Recheck after topology/store/retention changes or on
   the recorded cadence; supersede old plans and link incident lessons.

## Guardrails

- Do not run production restores, failovers, deletions, or backup-disable
  commands from this skill without explicit approval and a `reversibility` gate.
- Do not test restores against production personal data; use synthetic or
  isolated copies. If a minimized, redacted copy is unavoidable, require
  `privacy` approval, a named environment/owner, recorded teardown/cleanup, and
  redacted evidence; never copy raw production personal data into test systems.
- Do not claim a backup is usable because a job exited 0; require restore drill
  evidence and actual reconciled data.
- Do not store credentials/tokens in runbooks; reference secret owners by name.
- Do not edit `docs/migrations/`, `docs/specs/`, or verification records from
  this skill; route owners.

## Related skills

- `migration` owns schema/backfill phases; `reversibility` gates state actions;
  `rollout`/`incident` coordinate recovery execution and communication.
- `observability` watches backup age/lag/capacity; `cost-review` reviews storage/
  backup spend; `privacy`/`security` own retention/encryption/access obligations.
- `container-workload`/`iac-change` own store provisioning/topology.

## Related Phase 3 handoffs

- Context/memory retention purge and derived summaries/embeddings/backups → `context-memory` (this skill owns backup/restore/DR); agent-run audit retention → `agent-observability`.
