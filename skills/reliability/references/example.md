# Reliability review 001: Greeting helper

## Status
Verified — 2026-12-18

## Scope and dependencies
Greeting helper used by the local service and the client preview. Depends on the environment prefix value and the capability suite. SLO link: `docs/observability/README.md`; data store: none.

## Failure modes
| Failure / dependency | Impact / blast radius | Detection signal | Mitigation / fallback | Owner |
| --- | --- | --- | --- | --- |
| missing prefix value | wrong greeting for every caller | startup config check and capability test | default prefix with startup warning | service owner |
| duplicate delivery | repeated side effect in a retry | idempotency key and duplicate log event | deduplicate before applying the change | integration owner |

## Resilience controls
Set a request deadline and timeout for each external call; retries use exponential backoff plus jitter with a capped attempt count; open the circuit breaker after repeated failures; deduplicate via idempotency key; bound queues with backpressure; degrade to a safe read-only response offline; graceful shutdown waits for in-flight work; restart recovery reconstructs state from the authoritative record.

## Data and recovery
No persistent store; link `docs/data-ops/README.md` for the repository backup plan. Recovery expectation: restart the service and rerun the capability suite before serving traffic.

## Verification and operations
Fault-injection and timeout/retry checks are bounded, isolated, time-capped, explicitly approved, and run with teardown. Recovery evidence: capability suite pass plus synthetic failure run. Alert and runbook handoff: `docs/observability/README.md`.

## Residual risk and open questions
Accepted risk: restart behavior on the preview host is not device-tested; owner: service owner; review by 2027-01-15. Missing dependency assumption: none.
