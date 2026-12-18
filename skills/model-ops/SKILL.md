---
name: model-ops
description: Use when a model, prompt, agent configuration, or AI feature needs versioned lifecycle operations — owns docs/model-ops prompt/model/config versioning, compatibility, registry/approval, staged rollout, drift/quality monitoring, rollback, and release handoff; consumes experiment-eval/ai-safety/dataset-governance evidence and hands execution to rollout/observability.
metadata:
  version: "1.0.0"
  requires: "AGENTS.md"
---

# Model and prompt operations

An AI feature changes behaviour when its model, prompt, tools, retrieval, or
configuration changes. This skill owns `docs/model-ops/NNN-slug.md` — versioned
model/prompt/config records, compatibility, rollout plans, monitoring, and
rollback. It does not run production rollouts itself (`rollout`), own service
telemetry (`observability`), invent guardrails (`ai-safety`), or replace eval
design (`experiment-eval`).

Create the owned docs directory if absent. Read `AGENTS.md`,
`docs/experiments/`, `docs/ai-safety/`, `docs/datasets/`, `docs/rollouts/`, and
`docs/observability/` records if present. Run from repo root.

## Artifact

Create `docs/model-ops/NNN-slug.md` with the next monotonic three-digit number,
never reused or overwritten.

```markdown
# Model ops record NNN: <Feature / model / prompt / config>

## Status
Draft — YYYY-MM-DD (or Approved — YYYY-MM-DD / Rolling out — YYYY-MM-DD / Active — YYYY-MM-DD / Rolled back — YYYY-MM-DD / Superseded)

## Scope and version
<Feature, owner, model/provider/version or pinned snapshot, prompt/config/tool/retrieval versions, compatibility and provider limits.>

## Evidence gate
- Eval record(s): <docs/experiments/... link + threshold/slice result>
- AI-safety record: <docs/ai-safety/... status/threshold>
- Dataset/eval provenance: <docs/datasets/... link>
- Approval owner/date:

## Compatibility and evaluation matrix
<Supported model/prompt/config combinations, fallback/abstraction, known capability differences, deprecation of old model/version.>

## Rollout and monitoring
<Shadow/canary/flag strategy, health/quality/drift/latency/cost signals and thresholds, observability links, rollback/kill switch owner.>

## Run log
| Change / version | Date | Eval/safety evidence | Rollout outcome | Owner |
| --- | --- | --- | --- | --- |

## Rollback and residual risk
<Rollback target/trigger/owner, data/security/privacy risks, open questions.>
```

## Workflow

1. **Identify the versioned surface.** Record feature, model/provider/version or
   pinned snapshot, prompt/config/tool/retrieval versions, owner, and provider
   limits. Treat prompt/model/config changes as changes requiring their own
   record, not silent edits.
2. **Gate on evidence.** Require linked `experiment-eval` results (baseline,
   slices, thresholds/margins), `ai-safety` status/guardrails for adversarial
   risks, and `dataset-governance` provenance where eval data is used. Missing or
   failed evidence is `Blocked`, not `Approved`.
3. **Define compatibility/fallback.** State supported model/prompt/config
   combinations, provider capability differences, fallback/model routing,
   abstraction boundary, and deprecation path for old models/versions. Hand
   provider/dependency changes to `deps`; API shape to `spec`/`api-contract`.
4. **Plan rollout and monitoring.** With `rollout`, define shadow/canary/flag
   strategy, cohort, bake windows, and kill switch/rollback target. With
   `observability`/`metrics-experiments`, define quality/drift/latency/cost/
   guardrail signals and alert thresholds/owners. User-facing experiments require
   `privacy`/consent review and explicit approval.
5. **Approve and hand off.** Record named approval owner/date and `reversibility`
   gate for external actions; hand execution/withdrawal to `rollout`; do not
   publish or deploy from this skill.
6. **Log and verify.** After the execution owner acts, record the observed
   outcome, eval/safety evidence, and monitoring result. On regression/drift or
   guardrail breach, trigger rollback/kill switch and notify `incident`.
7. **Supersede/retire.** Keep old version records; mark deprecated/retired with
   owner, replacement, and date. Hand prompt/model docs/change notes to
   `user-docs`/`release` when user-visible.

## Guardrails

- Do not deploy models/prompts/configs or flip production flags from this
  skill; execution is `rollout` with approval and `reversibility`.
- Do not approve a model/prompt change without linked eval/safety evidence or
  an explicit owner waiver with rationale/date.
- Do not invent model capabilities, pricing, context limits, or provider
  commitments; record verified limits and open questions.
- Do not place API keys, prompts containing secrets, real personal data, or
  sensitive eval examples in the record; use secret references and synthetic data.
- Do not ignore drift/quality/latency/cost monitoring or rollback ownership;
  unmonitored rollout is `Blocked`.

## Related skills

- `experiment-eval` owns eval design; `ai-safety` owns adversarial/guardrail
  evidence; `dataset-governance`/`privacy` own eval data handling.
- `rollout` owns deployment/withdrawal; `observability` owns monitoring signals;
  `incident` handles active harm/outage; `metrics-experiments` owns product
  outcome experiments.
- `release`/`security`/`deps` handle release, provider security, and package
  dependencies; `user-docs`/`release` carry user-facing change notes.

## Related Phase 3 handoffs

- Behavioral eval gates → `agent-evals` (statistical/offline design via `experiment-eval`); agent runtime traces/cost caps → `agent-observability`/`cost-limits`; approval record/matrix → `approval-policy`; capability/version fallback remains here, budget-based cheaper fallback → `cost-limits`.
