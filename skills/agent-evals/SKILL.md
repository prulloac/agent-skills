---
name: agent-evals
description: Use when a prompt, agent, skill, command, or MCP tool needs behavioral evaluation and regression gates — owns docs/agent-evals task success/rubric/judge calibration, tool-call correctness, pass@k/flakiness, baseline snapshots, safety cases, cost/latency capture, and CI evidence; hands statistical/offline model eval design to experiment-eval and harness mechanics to test.
metadata:
  version: "1.0.0"
  requires: "AGENTS.md"
---

# Agent and skill behavioral evaluation

`skill-validator` evals check trigger/output contains; `mcp-builder` evals are
fixed read-only QA pairs; `experiment-eval` owns statistical/offline model
evaluation design. This skill owns behavioral evaluation of agents, prompts,
skills, commands, and tools under `docs/agent-evals/NNN-slug.md` — task success,
tool-call quality, judges/rubrics, non-determinism, regression gates, and
cost/latency. It does not own the test runner (`test`/`dod`), model rollout
(`model-ops`/`rollout`), or live production probing.

Create the owned docs directory if absent. Link evidence/verification for any
terminal status or keep `Draft`/`Blocked`. Read `AGENTS.md`, relevant
`docs/experiments/`, `docs/model-ops/`, `docs/ai-safety/`, and existing eval
records.

## Artifact

Create `docs/agent-evals/NNN-slug.md` with the next monotonic three-digit
number, never reused or overwritten.

```markdown
# Agent eval plan NNN: <Agent/skill/prompt/tool surface>

## Status
Draft — YYYY-MM-DD (or Verified — YYYY-MM-DD / Blocked — reason / Superseded)

## Target and version
<Target artifact/version/commit, model/config, tools/MCP servers, owner, environment.>

## Tasks and rubric
| ID | Task / prompt | Expected observable outcome | Tool/decision constraints | Grading method (deterministic/rubric/judge) | Owner |
| --- | --- | --- | --- | --- | --- |

## Metrics and thresholds
<Task success, tool-call correctness, safety/guardrail pass, pass@k/flakiness, latency/cost/token budget; baseline, threshold/margin, sample/tries, seed/config. `experiment-eval` owns statistical/offline design and judges for model/AI eval; this skill owns agent/prompt/skill/tool behavioral tasks, rubric/tool-call checks, and regression snapshots; `test` owns harness mechanics.>

## Judge / rubric calibration
<Judge model/version if any, rubric anchors, agreement/calibration evidence, known bias, anti-gaming rules.>

## Dataset and holding
<Dataset/version/hash, synthetic/approved fixtures, contamination/leakage check, privacy/redaction, retention.>

## Evidence
| Run | Target version | Model/config | Result by metric | Flaky/pass@k | Cost/latency | Verdict |
| --- | --- | --- | --- | --- | --- | --- |

## Residual risk and follow-ups
<Unexplained failures, slices not covered, owner/backlog links.>
```

## Workflow

1. **Name target and behavior.** Record artifact/version/commit, model/config,
   tools/MCP servers, environment, and the observable task/tool behavior to
   evaluate. Define what is out of scope; do not test private reasoning text.
2. **Design tasks and rubric.** Cover normal, ambiguous, failure, tool-error,
   permission-boundary, and safety cases. Use deterministic assertions where
   possible; for rubric/judge grading, write anchors, scale, and anti-gaming
   rules, and record judge version/calibration/agreement.
3. **Set metrics and thresholds.** Define task success, tool-call correctness,
   guardrail/safety pass, pass@k/flakiness, latency/cost/token budgets, baseline,
   threshold/margin, tries/sample, and stop/waiver rule with the owner. Do not
   invent thresholds after seeing results.
4. **Prepare datasets safely.** Use synthetic or approved fixtures; record
   dataset/version/hash, contamination/leakage checks, privacy/redaction, and
   retention. Hand dataset governance to `dataset-governance`/`privacy` and
   statistical design to `experiment-eval` when needed.
5. **Run and record.** Execute in an isolated environment with an approved
   harness (`test`/eval runner) and mocked/stubbed side-effecting tools; apply
   `tool-policy` capability bounds, `cost-limits` token/spend/time caps, and
   `approval-policy`/`reversibility` approval for any unavoidable external side
   effect. Record target version, model/config, tries, variance/flakiness,
   cost/latency, redacted evidence, and failures. No live production/user probing
   without authorization and `ai-safety`/`security` review.
6. **Gate and hand off.** Mark `Verified` only with recorded thresholds/results;
   `Blocked` for missing environment/consent. Route prompt/agent/skill fixes to
   their owners (`implement`/`skill-authoring`/`custom-agent-creator`),
   tool/MCP fixes to `mcp-trust-review`/`mcp-builder`, safety issues to
   `ai-safety`, and harness/CI wiring to `test`/`ci-cd-pipeline`.
7. **Version and supersede.** Re-run on prompt/model/tool/version changes; keep
   baseline snapshots/regression evidence and supersede stale records.

## Eval task pack and runner

The task pack shape in `assets/eval-tasks.json` gives each task a deterministic
assertion set. Validate it before running, then run it against the repository's
approved agent command and store the JSON report with the eval evidence:

```sh
node <skill-dir>/scripts/run_eval_tasks.cjs --tasks <skill-dir>/assets/eval-tasks.json --dry-run
node <skill-dir>/scripts/run_eval_tasks.cjs --tasks <skill-dir>/assets/eval-tasks.json \
  --command "<approved agent command>" --repeat 3 --timeout 120 --report <evidence.json>
```

A task passes only when every repeated attempt passes; a timed-out or failed
command is a failed run, never an inferred pass.

## Report and gate

Report a status/verdict plus every finding with the shared audit fields:
**finding, gate (`FAIL`/`warn`/`info`/`blocked`), severity (`critical`/`high`/
`medium`/`low` when applicable), evidence (`file:line`), owner/next skill,
proposed fix, skipped risk**. Never upgrade a warning to a pass, hide a skipped
gate, or mark `Verified` without recorded task results; missing environment or
approval is `Blocked`.

## Guardrails

- Do not claim agent quality from a single happy-path prompt or a few samples;
  record baseline, tries, variance/pass@k, and failing slices.
- Do not rely on an uncalibrated judge model as ground truth; record judge
  version, calibration/agreement, and known bias; use deterministic checks where
  feasible.
- Do not include secrets, real user data, or production logs in eval fixtures;
  use synthetic/redacted data and approved storage.
- Do not test live production users/systems, jailbreak external services, or run
  unbounded loops without authorization, time cap, and stop conditions.
- Do not claim release/model safety from this skill alone; link `ai-safety`,
  `experiment-eval`, `test`/`dod`, and `model-ops` evidence.

## Related skills

- `skill-validator` owns static skill validation; `mcp-builder` owns MCP server
  QA; `experiment-eval` owns statistical/offline model eval design; `test` owns
  the harness and red/regression protocol.
- `skill-authoring`/`custom-agent-creator`/`reusable-commands` own evaluated
  artifacts; `mcp-trust-review`/`tool-policy` own tool/MCP controls.
- `model-ops`/`rollout` consume eval gates; `ai-safety`/`security` own safety/
  adversarial review; `ci-cd-pipeline`/`dod` store evidence/check IDs.

## Worked example

See [references/example.md](references/example.md) for a filled example record.
