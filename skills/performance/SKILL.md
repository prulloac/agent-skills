---
name: performance
description: Use when a system or feature needs runtime performance budgets, benchmark evidence, load/soak/capacity validation, or performance regression gates — owns docs/performance budgets, measurement commands, baselines, thresholds, environment metadata, and capacity assumptions; hands checks to test/dod and health signals to observability.
metadata:
  version: "1.0.0"
  requires: "AGENTS.md"
---

# Performance

Performance budgets make runtime cost a testable contract. This skill owns
`docs/performance/NNN-slug.md` — budgets, measurement methods, baselines,
benchmark/load profiles, and regression evidence. It does not implement
optimizations (`implement`), run unattended load tests, or own production
alerts (`observability`).

Read `AGENTS.md`, relevant `docs/specs/`, `docs/architecture/`, and
`docs/design/`/`docs/observability/` if present. Run commands from repository
root.

Create the owned output directory if it is absent before writing the first record. Link the evidence or verification record for any terminal status (`Verified`, `Reviewed`, `Approved`, `Complete`, `Accepted`, etc.); without evidence, keep the record `Draft` or `Blocked`.

## Artifact

Create `docs/performance/NNN-slug.md` with the next monotonic three-digit
number, never reused or overwritten.

```markdown
# Performance budget NNN: <Surface or capability>

## Status
Draft — YYYY-MM-DD (or Verified — YYYY-MM-DD / Blocked — reason)

## Scope and user-facing metric
<Surface, workload, target device/environment, metric definition and why it matters.>

## Budgets
| Metric | Budget / threshold | Baseline | Tolerance | Measurement command | Environment |
| --- | --- | --- | --- | --- | --- |

## Workloads
- Benchmark:
- Load / stress / spike / soak:
- Capacity / saturation / backpressure:
- Recovery after overload:

## Evidence
| Run | Date/commit | Environment | Result | Variance / sample | Pass / fail / blocked |
| --- | --- | --- | --- | --- | --- |

## Risks and open questions
<What is not measured, cold-start/regional/device limits, owner, review date.>
```

## Workflow

1. **Name the user-visible metric.** Define the operation, user experience,
   workload, and target environment (startup, interaction latency, frame/jank
   budget, bundle/build size, memory, CPU, battery, network payload, throughput,
   error rate, saturation). Link the spec/NFR and architecture constraints.
2. **Set budgets with the owner.** Propose thresholds and tolerances; mark
   unset targets as open questions rather than inventing them. Separate
   regression tolerance from absolute budget.
3. **Choose the measurement harness.** Record the exact command, dataset,
   warm-up, sample size, hardware/runtime, and environment. Use `test`'s
   benchmark/load suite kinds and the repository runner; do not add a second
   harness if one exists.
4. **Baseline and compare.** Capture a baseline on the representative
   environment before optimizing. Compare with variance/percentiles where
   applicable; one run is not a trend. Record flakiness or environment noise.
5. **Model load and capacity.** For load/stress/soak/spike runs, specify
   concurrency/rate/duration/data size, isolated environment, p95/p99/error/
   saturation metrics, backpressure/timeout/retry behavior, and recovery.
   These runs are gated and require explicit approval, a time cap, isolation,
   and teardown; do not run them unattended or in a loop.
6. **Hand off.** Budgets/test commands → `test`/`dod`; instrumentation/SLO
   signals → `observability`; capacity/cost implications → `cost-review` when
   present; optimizations → `implement`; architecture constraint → `adr`;
   unsupported environment rows → `compatibility`.
7. **Verify and review.** Mark `Verified` only with evidence in the recorded
   environment; mark `Blocked` for missing consent/environment. Re-run after
   performance-sensitive changes or before release and supersede stale records.

## Guardrails

- Do not claim a performance pass from a single unrecorded run or a different
  environment; record baseline, variance, and environment metadata.
- Do not run load/soak tests without explicit approval, a time cap, isolation,
  and teardown; never point them at production or real user data.
- Do not add load-testing/benchmark dependencies without `deps`; do not edit
  application source from this skill.
- Do not use real user data, secrets, or personal payloads in fixtures;
  generate synthetic or redacted datasets.
- Do not treat code-size budgets in `quality` as runtime performance evidence.

## Related skills

- `spec` records the NFR/budget reference; `architecture` records constraints
  and topology; `test` owns benchmark/load suites; `dod` records evidence.
- `observability` owns SLOs/alerts and rollout health gates; `cost-review`
  consumes capacity assumptions; `compatibility` owns supported environments.
