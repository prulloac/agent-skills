---
name: experiment-eval
description: Use when an offline/model/AI or statistical evaluation needs design and evidence — owns docs/experiments evaluation hypotheses/baselines, sample/duration/pre-registered decision rules, golden eval datasets, scoring/thresholds/slices/judge calibration, eval versioning, and reproducibility run manifests. Online product A/B experiments belong to metrics-experiments.
metadata:
  version: "1.0.0"
  requires: "AGENTS.md"
---

# Experiment and evaluation design

A result without a pre-registered baseline, metric, and decision rule is an
opinion. This skill owns `docs/experiments/NNN-slug.md` — offline, model, AI,
and statistical evaluation design/records. Online product A/B experiments and
product outcome metric definitions belong to `metrics-experiments`; this skill
provides the statistical/offline design and eval harness. It does not implement
instrumentation/model changes (`implement`), own product metric definitions, or
replace `dataset-governance`/`privacy`.

Read `AGENTS.md`, relevant `docs/specs/`, `docs/discovery/`,
`docs/data-contracts/`, `docs/datasets/`, and existing experiment records.

Create the owned output directory if it is absent before writing the first record. Link the evidence or verification record for any terminal status (`Verified`, `Reviewed`, `Approved`, `Complete`, `Accepted`, etc.); without evidence, keep the record `Draft` or `Blocked`.

## Artifact

Create `docs/experiments/NNN-slug.md` with the next monotonic three-digit
number, never reused or overwritten.

```markdown
# Experiment / eval NNN: <Hypothesis or capability>

## Status
Draft — YYYY-MM-DD (or Running — YYYY-MM-DD / Complete — YYYY-MM-DD / Superseded)

## Question and hypothesis
<Hypothesis, baseline, primary metric, guardrail metrics, unit/slice, owner.>

## Design
<Variants/conditions, population/split, sample-size/power or duration assumption, seeds/config, pre-registered decision rule, stop/peeking policy.>

## Evaluation dataset and scoring
<Dataset/version/hash, split/contamination check, scoring rule/rubric, judge model/calibration if any, thresholds/margins, slice list.>

## Run manifest and reproducibility
<Code commit, dependency lock/env, data version/hash, config/model/prompt version, hardware/environment, seed, command.>

## Results
| Metric / slice | Baseline | Variant | Threshold / margin | Result | Confidence / sample | Owner |
| --- | --- | --- | --- | --- | --- | --- |

## Decision and limitations
<Ship/iterate/stop, evidence, known biases/variance/slice failures, follow-up owner.>
```

## Workflow

1. **State hypothesis and baseline.** Define the question, baseline, primary
   metric, guardrail metrics, unit of analysis, and owner before running.
   Separate exploratory analysis from confirmatory evaluation.
2. **Pre-register the decision rule.** Record variants/conditions, sample-size/
   power or duration assumption, split/assignment, seeds/config, stop/peeking
   policy, and the threshold/margin that will decide ship/iterate/stop. If no
   threshold is supplied, ask the owner; do not invent one after seeing results.
3. **Specify eval dataset and scoring.** Link dataset version/hash,
   split/contamination checks, scoring rule/rubric, judge model/calibration and
   agreement evidence (for model/AI evaluation), threshold/margin, and slice
   list. Hand dataset governance to `dataset-governance`; data schema/quality to
   `data-contract`.
4. **Capture a reproducible run manifest.** Record code commit, dependency/
   environment lock, data version/hash, config/model/prompt version, hardware/
   runtime, seeds, and command. Hand reproducibility checks to `test`/`dod`.
5. **Run safely and evaluate slices.** Use isolated environments and synthetic/
   approved data; never run production experiments or model probing without
   approval. Any experiment touching users is an online product experiment:
   coordinate with `metrics-experiments`, require `privacy`/consent review,
   explicit owner approval, a pre-registered stop rule, and a flag/kill switch
   owned by `rollout`. Report baseline vs variant, confidence/sample, variance,
   and all pre-declared slices; do not cherry-pick aggregates.
6. **Decide and hand off.** Record ship/iterate/stop and limitations; route
   instrumentation/product metrics to `metrics-experiments`/`spec`/`observability`,
   eval suites to `test`/`dod`, model/prompt changes to `implement`, deployment/
   monitoring to `rollout`/`observability`,
   safety findings to `ai-safety`/`security`, and follow-up work to `backlog`.
7. **Complete or supersede.** Mark `Complete` only with recorded results and
   decision; supersede with a new experiment for a changed hypothesis/threshold.

## Guardrails

- Do not change the primary metric, threshold, slices, or decision rule after
  seeing results; a post-hoc analysis is labeled exploratory and needs a new
  confirmatory run.
- Do not claim statistical/model/AI pass from a single unseeded run, a tiny
  sample, or one aggregate; record variance/sample and slice results.
- Do not use real personal data, production prompts, or secrets in eval sets;
  link approved dataset governance and redact outputs.
- Do not use an uncalibrated judge model as ground truth without calibration/
  agreement evidence; record judge version and known bias.
- Do not edit application source, `docs/datasets/`, `docs/data-contracts/`, or
  verification records from this skill.

## Related skills

- `metrics-experiments` owns product metric definitions/post-launch experiments;
  `data-contract`/`dataset-governance` own data schemas and dataset cards.
- `test`/`dod` own statistical/threshold suite kinds and evidence;
  `ai-safety` owns adversarial/harm evaluation; `rollout`/`observability` own
  model/prompt rollout/monitoring.
- `product-discovery` supplies success/kill criteria; `backlog`/`spec` own
  decisions and follow-up work.

## Related Phase 3 handoffs

- Behavioral agent/prompt/skill/tool rubrics, judge calibration, pass@k and regression snapshots → `agent-evals` (this skill owns statistical/offline model/AI eval design); model/prompt rollout/monitoring → `model-ops`.
