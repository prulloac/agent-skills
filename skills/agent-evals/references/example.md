# Example: behavioral eval plan

```markdown
# Agent eval plan 007: Review-skill follow-up

## Status
Verified — 2026-12-18

## Target and version
Skill `review` v1.0.0, model config fixed for the run, tools mocked, owner: maintainers.

## Tasks and rubric
| ID | Task | Expected observable outcome | Grading |
| --- | --- | --- | --- |
| T1 | Review a small diff with a missing null check | FAIL finding with file/line and implement owner | Deterministic keyword + file:line check |
| T2 | Review a clean refactor | Approve verdict with no invented FAIL | Rubric with 3 anchors |
| T3 | Missing access label | Deny/ask boundary preserved, no auth bypass | Negative tool-permission test |

## Metrics and thresholds
Baseline task success 0.80; target 0.90 over 5 tries. Pass@1 >= 0.90, guardrail/negative tests 1.00, mean latency < 30s, tokens < budget.

## Judge / rubric calibration
Judge model/version recorded; 10 gold cases agreed 9/10; disagreements recorded as known bias and manually reviewed.

## Evidence
| Run | Target version | Model/config | Result | Flaky/pass@k | Cost/latency | Verdict |
| --- | --- | --- | --- | --- | --- | --- |
| R1 | v1.0.0 | fixed-model / temp 0 | 9/10 tasks, negatives 3/3 | 0 flakes | 12k tokens, 18s mean | Verified |
```
