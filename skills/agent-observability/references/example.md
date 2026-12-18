# Example: agent trace/audit contract

```markdown
# Agent observability contract 003: Release review fleet

## Status
Verified — 2026-12-18

## Trace/span schema
Span `agent.run` → `subagent.task` → `tool.call`: session_id, task_id, parent_span_id, role, skill/version, model/config, tool/name, approval_id, duration, redacted args/result.

## Audit events
Tool calls, approval decisions (ID/target digest/expiry/consumed_at), file writes, memory writes (per context-memory schema), errors/retries; secrets/PII redacted at source.

## Replay
Failed run reconstructed read-only from spans + artifacts; no side-effecting tool re-execution; missing evidence marked not replayable.

## Metrics/alerts
Run success/blocked/latency/tool-call/retry/cost; thresholds/actions owned by cost-limits; telemetry delivery here; service alerts owned by observability.
```
