---
name: cost-review
description: Use when an architecture, cloud, CI, data, or capacity change needs cost impact review or budget governance — owns docs/cost estimates, budget/alert expectations, tagging/allocation, right-sizing, environment/data-transfer/storage cost trade-offs, and cost constraints for architecture/ADRs/release.
metadata:
  version: "1.0.0"
  requires: "AGENTS.md"
---

# Cost review

Cloud and infrastructure cost is an architectural constraint, not a surprise on
the invoice. This skill owns `docs/cost/NNN-slug.md` — cost models, budgets,
trade-offs, and review evidence. It does not change cloud resources or pricing,
and it does not invent financial commitments; unresolved pricing questions get
an owner.

Read `AGENTS.md`, relevant `docs/architecture/`, `docs/specs/`, `docs/workloads/`,
`docs/ci/`, and `docs/performance/` if present. Run from repo root.

Create the owned output directory if it is absent before writing the first record. Link the evidence or verification record for any terminal status (`Verified`, `Reviewed`, `Approved`, `Complete`, `Accepted`, etc.); without evidence, keep the record `Draft` or `Blocked`.

## Artifact

Create `docs/cost/NNN-slug.md` with the next monotonic three-digit number, never
reused or overwritten.

```markdown
# Cost review NNN: <Change or system>

## Status
Draft — YYYY-MM-DD (or Reviewed — YYYY-MM-DD / Superseded)

## Scope and assumptions
<Resources/services, environments, regions, expected usage/volume, baseline period, owner, pricing source/date.>

## Cost model
| Resource / driver | Unit | Baseline | Proposed | Delta | Assumption / confidence | Owner |
| --- | --- | --- | --- | --- | --- | --- |

## Budgets and allocation
<Budget/alert thresholds, tags/cost centers, unit economics, spend anomaly owner.>

## Trade-offs and alternatives
<Smaller/cheaper option, reserved/committed/usage options, data transfer/storage/egress, environment sizing.>

## Guardrails and verification
<Budget alerts, tagging policy, review cadence, stop/scale-down trigger, evidence/owner.>
```

## Workflow

1. **Establish baseline and assumptions.** Read architecture, workload
   resources, CI runners, observability/capacity data, and environment inventory.
   Record usage volume, region/currency, pricing source/date, and confidence;
   mark unknowns.
2. **Model the delta.** Estimate cost drivers: compute/memory, storage, network/
   data transfer/egress, managed services, CI runner minutes, logging/metrics
   retention, backup/DR, per-environment overhead. Show unit assumptions and
   ranges rather than one false-precision number.
3. **Compare alternatives.** Include the smallest/cheapest viable option,
   environment sizing, storage/retention, reserved/commit/usage options, and
   data-transfer implications. Link the chosen architecture trade-off to `adr`;
   do not optimize cost by weakening security/privacy/accessibility without an
   explicit accepted decision.
4. **Set budgets/alerts/allocation.** Define budget or anomaly alert thresholds,
   tagging/cost-center ownership, review cadence, and scale-down/stop trigger;
   hand alert/instrumentation implementation to `observability`/`implement`.
5. **Hand off.** Cost constraint/choice → `adr`/`spec`; infrastructure changes →
   `iac-change`/`container-workload`; capacity assumptions → `performance`;
   CI runner spend → `ci-cd-pipeline`; retention/data lifecycle → `privacy`/
   `data-operations`; release cost evidence → `release` preflight when relevant.
6. **Verify and review.** Check tag/budget config where tooling exists; record
   evidence or `blocked`. Re-run before major launch/capacity changes and
   supersede stale estimates.

## Guardrails

- Do not invent prices, discounts, contract commitments, budgets, or usage
  forecasts; cite the pricing source/date and mark assumptions/confidence.
- Do not weaken security, privacy, reliability, or accessibility controls to
  hit a cost target without an explicit owner decision/waiver.
- Do not expose account IDs, billing secrets, customer usage, or credentials in
  cost records; use aggregate/synthetic figures.
- Do not apply cloud/infrastructure changes from this skill; route them to
  `iac-change`/`rollout` with approval and `reversibility`.
- Do not treat a one-time estimate as a recurring budget without recording the
  period/usage assumption.

## Related skills

- `architecture`/`adr`/`spec` own system choices and constraints; `performance`
  owns capacity/load evidence; `observability` owns spend/budget signals.
- `iac-change` and `container-workload` own resource configuration; `ci-cd-pipeline`
  owns runner spend; `release` consumes cost evidence when a release changes cost.
- `privacy`/`data-operations` own retention/backup lifecycle; `user-docs` may
  communicate plan changes through their owner.

## Related Phase 3 handoffs

- Agent/automation execution budgets and spend caps → `cost-limits`; cloud/infrastructure spend remains here; model routing/fallback policy → `model-ops`.
