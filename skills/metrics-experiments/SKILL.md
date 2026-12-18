---
name: metrics-experiments
description: Use when a product capability needs success-metric definitions, online product A/B experiment design, instrument mapping, or a post-launch outcome review — owns docs/metrics metric definitions/instrumentation, preregistered product experiment hypotheses/decision rules/results, and keep/iterate/kill decisions; offline/model evaluation belongs to experiment-eval. Hands instrumentation to spec/test, privacy review to privacy, follow-ups to backlog.
metadata:
  version: "1.0.0"
  requires: "AGENTS.md"
---

# Metrics and product experiments

`product-discovery` sets a success/kill signal; `observability` keeps services
healthy; this skill owns the product outcome measurement that closes the loop
after launch. It owns `docs/metrics/NNN-slug.md` — metric definitions,
instrumentation maps, preregistered product experiments, and outcome reviews. It
does not implement analytics code (`implement`), own service SLOs
(`observability`), or edit backlog/statuses.

Read `AGENTS.md`, relevant `docs/discovery/`, `docs/specs/`, `docs/metrics/`,
and `docs/privacy/` before writing. Run from repo root.

Create the owned output directory if it is absent before writing the first record. Link the evidence or verification record for any terminal status (`Verified`, `Reviewed`, `Approved`, `Complete`, `Accepted`, etc.); without evidence, keep the record `Draft` or `Blocked`.

## Artifact

Create `docs/metrics/NNN-slug.md` with the next monotonic three-digit number,
never reused or overwritten.

```markdown
# Product metric / experiment NNN: <Metric or hypothesis>

## Status
Draft — YYYY-MM-DD (or Accepted — YYYY-MM-DD / Running / Blocked — reason / Stopped — reason / Complete — YYYY-MM-DD / Superseded)

## Metric definition
| Metric | Formula / numerator-denominator | Unit | Segment / filters | Source / event | Owner |
| --- | --- | --- | --- | --- | --- |

## Instrumentation map
<Event/field names, owner, spec/data-contract link, privacy/consent classification, validation check.>

## Hypothesis and decision rule (experiments)
<Baseline, variants, primary + guardrail metrics, duration/sample assumption, pre-registered ship/iterate/kill rule, stop/peeking policy, privacy/consent review and owner approval, flag/kill-switch owner (rollout) for user-facing experiments.>

## Results and decision
<Observed baseline vs variant, sample/variance/confidence, slice findings, decision, date, owner.>

## Privacy / data handling
<Consent/aggregation/minimization/retention links and open owner questions.>

## Follow-ups
<Backlog/spec/observability/metrics/experiment items with owners.>
```

## Workflow

1. **Define metrics from the decision.** Link `product-discovery` success/kill
   criteria; for each metric record formula, unit, segment/filters, source/event,
   and owner. Avoid vanity/undefined metrics; distinguish product outcomes from
   service health/SLOs (`observability`).
2. **Map instrumentation.** Specify event/field names, source of truth, schema/
   data-contract link, validation checks, and ownership. Hand contract/instrumentation
   changes to `spec`/`implement`/`test` and analytics contracts to
   `data-contract`; ensure privacy/consent classification with `privacy`.
3. **Preregister experiments.** Before running, record hypothesis, baseline,
   variants, primary/guardrail metrics, duration/sample assumption, segmentation,
   stop/peeking policy, and ship/iterate/kill rule. If metrics need statistical
   eval design for a model/AI feature, coordinate with `experiment-eval`.
4. **Run and inspect safely.** Any experiment touching users requires a
   `privacy`/consent review, explicit owner approval, a pre-registered stop rule,
   and a feature-flag/kill switch owned by `rollout`; do not expose real user PII
   and use aggregated cohorts/approved analytics. Report sample/variance/
   confidence and planned slices; do not cherry-pick results or change criteria
   after seeing data.
5. **Decide and route follow-ups.** Record ship/iterate/kill with evidence and
   owner. Route outcome follow-up to `backlog`, contract/scope changes to
   `spec`, instrumentation fixes to `implement`, service health signals to
   `observability`, and discovery refreshes to `product-discovery`.
6. **Close and supersede.** Mark `Complete` only with recorded results/decision;
   supersede a changed metric/experiment with a new record.

## Guardrails

- Do not invent metric definitions, baselines, targets, sample sizes, or results;
  mark missing data/owners.
- Do not change a pre-registered primary metric/decision rule after looking at
  results; post-hoc analysis is exploratory and needs a new run.
- Do not collect/telemetry personal data without `privacy`/consent review; no
  real user identifiers or secrets in records/fixtures.
- Do not treat a ship/iterate/kill recommendation as permission to change scope
  or priority; `backlog`/`spec` own those decisions.
- Do not edit `docs/discovery/`, `docs/specs/`, `docs/BACKLOG.md`, or
  verification records from this skill.

## Related skills

- `product-discovery` sets hypotheses/success/kill criteria; `user-research`
  supplies qualitative evidence; `experiment-eval` handles model/AI/statistical
  evaluation design.
- `spec`/`implement`/`test` carry instrumentation and checks; `data-contract`
  owns analytics schemas; `observability` owns service SLIs/alerts.
- `privacy` reviews telemetry/consent; `backlog`/`release` consume outcome
  decisions and follow-ups.
