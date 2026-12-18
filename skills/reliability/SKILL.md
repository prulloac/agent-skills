---
name: reliability
description: Use when a service or feature needs failure-mode analysis and resilience design — owns docs/reliability failure modes, timeouts/retries/backoff/jitter, circuit breakers, idempotency, degraded/offline behaviour, graceful shutdown/restart recovery, backup/DR links, SLO/alert handoffs, and fault-injection plans.
metadata:
  version: "1.0.0"
  requires: "AGENTS.md"
---

# Reliability and resilience

Reliability is designed from failure modes, not claimed from a green test suite.
This skill owns `docs/reliability/NNN-slug.md` — failure-mode analysis,
resilience requirements, and fault-injection plans. It does not implement
retries (`implement`), own alert thresholds (`observability`), own backups/DR
(`data-operations`), or run production fault injection without approval.

Create the owned docs directory if absent. Read `AGENTS.md`,
`docs/architecture/`, `docs/specs/`, `docs/observability/`,
`docs/data-ops/`, and `docs/rollouts/` if present. Run from repo root.

## Artifact

Create `docs/reliability/NNN-slug.md` with the next monotonic three-digit number,
never reused or overwritten.

```markdown
# Reliability review NNN: <Service or capability>

## Status
Draft — YYYY-MM-DD (or Reviewed — YYYY-MM-DD / Verified — YYYY-MM-DD / Blocked — reason / Superseded)

## Scope and dependencies
<Service/feature, environments, owners, upstream/downstream dependencies, data stores, SLO/architecture links.>

## Failure modes
| Failure / dependency | Impact / blast radius | Detection signal | Mitigation / fallback | Owner |
| --- | --- | --- | --- | --- |

## Resilience controls
<Timeout/deadline, retry with backoff+jitter, circuit breaker, idempotency/dedupe, rate limit/queue/backpressure, graceful degradation/offline behavior, graceful shutdown/drain, restart/crash recovery.>

## Data and recovery
<Backup/restore/DR link to data-operations, RTO/RPO, reconciliation, corruption/failover expectations.>

## Verification and operations
<Fault-injection/load scenarios (bounded/approved), recovery tests, SLO/alert links, runbook/incident handoff, owner/cadence.>

## Residual risk and open questions
<Untested failures, accepted risk owner/date, missing dependency assumptions.>
```

## Workflow

1. **Map dependencies and failure modes.** Read architecture/spec/observability/
   data-ops. List external dependencies, data stores, queues, networks, regions,
   and failure modes (timeout, partial failure, duplicate delivery, overload,
   crash/restart, corruption, dependency outage). Rate blast radius and owners.
2. **Specify resilience controls.** For each failure mode define timeouts/
   deadlines, retry policy with backoff+jitter and caps, circuit breaker/fallback,
   idempotency/dedup key, rate limits/backpressure/queue bounds, degraded/offline
   behaviour, graceful shutdown/drain, and restart/crash recovery. Hand
   requirements to `spec`/`implement`; avoid retry storms and unbounded queues.
3. **Define recovery.** Link `data-operations` backup/restore/DR plan and
   RTO/RPO; define reconciliation/failover expectations and corruption handling.
   Do not duplicate data-operations records; link them.
4. **Plan verification.** Specify fault-injection, chaos-like, timeout/retry,
   partial-failure, overload/backpressure, restart, and recovery checks for
   `test`/`dod`. Fault injection/load runs are gated, isolated, time-capped, and
   require explicit approval; never point them at production.
5. **Hand off observability/operations.** Detection signals and SLO/alerts →
   `observability`; runbook/incident response → `incident`; rollout health gates
   → `rollout`; resilience/implementation changes → `implement`; security
   failure modes → `security`/`threat-model`.
6. **Verify and review after incidents.** Mark `Verified` only with recorded
   recovery/fault evidence; `Blocked` for missing environment/consent. `incident`
   postmortems feed missed failure modes/controls back here; supersede stale
   records.

## Record checker and example

Validate a reliability record with

```sh
node <skill-dir>/scripts/check_reliability_record.cjs --file <reliability-review.md>
```

The checker verifies required sections, failure-mode rows, resilience controls
(timeouts, retries/backoff/jitter, circuit breaker, idempotency, rate limits,
degradation, shutdown, restart recovery), bounded/approved fault-injection
evidence, and verified-status evidence. See [references/example.md](references/example.md).

## Guardrails

- Do not run fault injection, kill processes, overload production, or fail over
  real systems from this skill; execution is gated, isolated, approved, and
  time-capped with teardown.
- Do not claim reliability from unit tests or code review; require recovery/
  failure-mode evidence or mark blocked.
- Do not invent SLOs, RTO/RPO, or dependency guarantees; link owner records or
  open questions.
- Do not introduce unbounded retries, duplicate side effects, or silent
  fallbacks that mask data loss; record idempotency/backpressure explicitly.
- Do not edit application source, `docs/observability/`, `docs/data-ops/`,
  `docs/specs/`, or verification records from this skill.

## Related skills

- `architecture`/`spec` supply dependencies/contracts; `implement` applies
  resilience controls; `test`/`dod` verify fault/recovery scenarios.
- `observability` owns detection/SLO/alerts; `incident` owns live response/
  runbooks/postmortems; `rollout` owns deployment/rollback.
- `data-operations` owns backup/restore/DR; `security`/`threat-model` own
  adversarial failure modes; `performance` owns load/capacity evidence.
