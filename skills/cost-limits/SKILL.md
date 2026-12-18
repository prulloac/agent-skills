---
name: cost-limits
description: Use when agent or automation runs need token/spend/time/tool-call budgets, model routing/fallback, rate-limit/retry handling, runaway-loop detection, budget-exhaustion behavior, or spend approvals — owns docs/cost-limits execution-budget policy and evidence; defers cloud/infrastructure cost to cost-review and application usage budgets to observability.
metadata:
  version: "1.0.0"
  requires: "AGENTS.md"
---

# Agent execution cost and limits

`cost-review` owns cloud/infrastructure spend; `observability` owns service
budgets/alerts. This skill owns execution budgets for agent/automation runs
under `docs/cost-limits/NNN-slug.md` — token/spend/time/tool-call caps, model
routing/fallback, rate-limit/loop handling, exhaustion behavior, and approvals.
It does not implement enforcement code (`implement`) or own provider billing.

Create the owned docs directory if absent. Link evidence for terminal status or
keep `Draft`/`Blocked`. Read `AGENTS.md`, `docs/cost/`, `parallel`,
`docs/agent-observability/`, and existing cost-limit records.

## Artifact

Create `docs/cost-limits/NNN-slug.md` with the next monotonic three-digit
number, never reused or overwritten.

```markdown
# Execution budget policy NNN: <Task / agent / workflow>

## Status
Draft — YYYY-MM-DD (or Approved — YYYY-MM-DD / Verified — YYYY-MM-DD / Blocked — reason / Superseded)

## Scope and owner
<Task/agent/workflow/fleet, environments, owner, billing owner, model/provider assumptions.>

## Budgets
| Dimension | Limit / threshold | Scope | Measurement source | Action on threshold | Owner |
| --- | --- | --- | --- | --- | --- |
| Tokens | | | | | |
| Spend / currency | | | | | |
| Wall time | | | | | |
| Tool calls / retries | | | | | |
| Concurrency / rate | | | | | |

## Model routing and fallback
<This skill owns budget-based thresholds and cheaper-tier fallback/stop; `model-ops` owns model capability/version routing/fallback and compatibility constraints. Allowed models/tiers, cost/quality trade-off, and escalation when budget fallback would violate capability/safety.>

## Rate limits, retries, and loop detection
<429/backoff/jitter/cap, retry budget, repeated-action/loop detection, cancellation, timeout, max depth/subagents.>

## Exhaustion and approvals
<Stop/partial-result behavior, escalation contact, spend approval threshold/approver + approval ref via `approval-policy`, resumption rule, audit link.>

## Evidence and review
<Run/budget evidence, alert/enforcement test, review cadence, waiver: approver/approval ref, reason, scope, expiry/conditions, review date; unset dimensions default to safe caps/default-stop and a Draft policy blocks execution.>
```

## Workflow

1. **Scope the budget.** Identify task/agent/workflow/fleet, owner, billing
   owner, model/provider assumptions, and dimensions (tokens, spend, wall time,
   tool calls/retries, concurrency/rate). Link cloud spend to `cost-review` and
   run telemetry to `agent-observability`; do not invent prices/rates.
2. **Set limits/actions.** For each dimension set limit/threshold, scope,
   measurement source, action on threshold (warn/pause/stop/escalate), and owner.
   Mark unset targets as open questions; do not invent spend authority.
3. **Define model routing/fallback.** Specify allowed models/tiers, routing
   conditions, fallback/deny behavior, capability/context/cost trade-offs, and
   compatibility constraints (`compatibility`/`model-ops`). Do not silently route
   to an unapproved model/provider.
4. **Plan rate/retry/loop behavior.** Define 429/backoff/jitter/caps, retry
   budget, repeated-action/loop detection, cancellation/timeout, depth/concurrency
   limits, and partial-result handling. Hand enforcement to `implement`/`parallel`,
   alerts/metrics to `agent-observability`, and provider/cloud budgets to
   `observability`/`cost-review`.
5. **Define exhaustion/approval.** State what happens at limit exhaustion (stop,
   return partial with evidence, escalate), spend approval threshold/approver,
   resumption rule, and audit link; align with `approval-policy`.
6. **Verify and review.** Test threshold/stop/loop behavior in a safe sandbox or
   synthetic run; mark `Verified` with evidence; review on model/provider/pricing/
   workload change and supersede.

## Guardrails

- Do not invent prices, spend limits, approval authority, or provider quotas;
  link owner/pricing source and mark assumptions.
- Do not silently reroute to a different model/provider/tier or weaken budgets
  to finish a task; require explicit owner approval.
- Do not run unbounded retries/loops, unattended spend, or load against
  production; caps and cancellation must be explicit.
- Do not store API keys/tokens/billing secrets in the record; reference secret
  owners by name.
- Do not duplicate `cost-review` cloud-cost budgets or `observability` service
  SLIs; this policy covers execution budgets only. Use safe default caps/default-stop when a dimension is unset, block execution while Draft, and route spend approval through `approval-policy`; model capability/version routing remains `model-ops`.

## Related skills

- `agent-observability` supplies token/latency/tool metrics; `parallel` enforces
  per-wave/subagent limits; `implement` enforces caps/backoff/loop detection.
- `model-ops` owns model/prompt config/rollout; `cost-review` owns cloud spend;
  `observability` owns service budgets/alerts; `approval-policy` defines spend
  approvers and expiry.
- `test`/`dod` verify enforcement behavior; `release`/`rollout` consume budget
  evidence when relevant.

## Report and gate

Report a status/verdict plus every finding with the shared audit fields:
**finding, gate (`FAIL`/`warn`/`info`/`blocked`), severity (`critical`/`high`/
`medium`/`low` when applicable), evidence (`file:line`), owner/next skill,
proposed fix, skipped risk**. Never upgrade a warning to a pass, hide a skipped
gate, or mark a terminal status without linked evidence/approval; missing
evidence or approval is `Blocked`.

## Worked example

See [references/example.md](references/example.md) for a filled example record.
