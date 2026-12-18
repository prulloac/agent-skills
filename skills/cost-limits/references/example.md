# Example: execution budget policy

```markdown
# Execution budget policy 002: Migration review

## Status
Approved — 2026-12-18

## Budgets
| Dimension | Limit | Action | Owner |
| --- | --- | --- | --- |
| Tokens | 40k | warn at 80%, stop at 100%, return partial evidence | workflow owner |
| Spend | $5 | stop; require approval via approval-policy for more | budget owner |
| Wall time | 20 min | stop/cancel | controller |
| Tool retries | 3 | stop loop, report failure | tool runner |

## Routing
Budget-based cheaper tier fallback allowed only if model-ops compatibility says capability is sufficient; otherwise stop. Unset dimensions use safe defaults; Draft policy blocks execution.

## Waiver
One-off waiver: approver + approval ref AR-014, scope staging run, expires 24h, compensating control log + review date. Enforcement tested in sandbox; budget alert thresholds owned here, telemetry delivery via agent-observability.
```
