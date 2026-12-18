---
name: agent-observability
description: Use when agent, subagent, tool-call, approval, or skill runs need traces/audit records, replay, redaction/retention, or operational metrics — owns docs/agent-observability trace/span/log schema, cross-subagent correlation IDs, tool-call/approval audit, redaction/PII/retention, success/latency/cost metrics, and incident reconstruction; hands service telemetry to observability.
metadata:
  version: "1.0.0"
  requires: "AGENTS.md"
---

# Agent run observability

`observability` owns service SLIs/alerts; `dod` keeps verification records;
`parallel` keeps a controller ledger. This skill owns observability/audit for
agent and subagent runs under `docs/agent-observability/NNN-slug.md` — trace/
span schema, tool-call/approval audit, correlation, redaction, retention, replay,
and run metrics. It does not implement logging SDKs (`implement`) or own service
alerts (`observability`).

Create the owned docs directory if absent. Link evidence for terminal status or
keep `Draft`/`Blocked`. Read `AGENTS.md`, `docs/observability/`, `docs/privacy/`,
security, `docs/approval-policy/`, and existing observability records.

## Artifact

Create `docs/agent-observability/NNN-slug.md` with the next monotonic three-digit
number, never reused or overwritten.

```markdown
# Agent observability contract NNN: <Workflow / agent fleet>

## Status
Draft — YYYY-MM-DD (or Approved — YYYY-MM-DD / Verified — YYYY-MM-DD / Blocked — reason / Superseded)

## Scope and signals
<Agents/subagents/workflows, environments, owner, required vs optional signals.>

## Trace and span schema
| Field / span | Meaning | Source | Correlation / parent | Redaction / retention | Owner |
| --- | --- | --- | --- | --- | --- |

## Audit events
<Tool calls, approvals/denials with approval ID/target digest/expiry/consumption reference, file/network/secret access, memory reads/writes (link `context-memory` schema), model/config/version, errors/retries; actor/role/action/target/result/time.>

## Replay and incident reconstruction
<How a failed run is reconstructed read-only from spans/events/approvals/artifacts; correlation IDs; what is not replayable; no re-execution of side-effecting tool calls without `approval-policy`/`reversibility`; evidence links.>

## Metrics and alerts
<Run success/failure, blocked rate, latency, tool-call/retry, token/cost, approval wait, handoff failure; owner/threshold/route. `cost-limits` owns budget thresholds/actions, this skill owns telemetry delivery, `observability` owns service alerts.>

## Privacy, retention, and access
<PII/secrets redaction, access roles, retention/deletion/export, tamper-evidence, audit retention.>

## Evidence
<Validation/synthetic run, redaction test, retention/deletion test, dashboard/alert check.>
```

## Workflow

1. **Map runs and signals.** Identify agent/subagent workflows, tool calls,
   approvals, memory/storage access, handoffs, and artifacts. Define required
   traces/events/metrics and owners; link service observability but do not
   duplicate its SLIs/alerts.
2. **Define trace/span schema.** Specify correlation/parent IDs, session/task/
   subagent IDs, model/agent/skill/version, tool name/args summary/result status,
   approval refs, errors/retries, timestamps, and redaction/retention fields.
3. **Specify audit events.** Cover tool calls, approvals/denials, filesystem/
   network/secret access, memory reads/writes, config/model changes, and handoff/
   failure events with actor/role/action/target/result/time. Never log raw
   secrets/prompts containing PII; redact by contract.
4. **Plan replay/incident reconstruction.** State which events/spans/artifacts
   reconstruct a failed run, how correlation crosses subagents, what cannot be
   replayed, and how `debug`/`incident`/`bug` access redacted evidence.
5. **Define metrics/alerts.** Specify run success/failure, blocked/gated rate,
   latency, tool-call/retry/loop, token/cost, approval wait, handoff failure;
   owner, threshold/route, dashboard/evidence; hand service health alerts to
   `observability` and budget alerts to `cost-limits`/`cost-review`.
6. **Harden privacy/retention.** With `privacy`/`security`, specify redaction,
   access roles, retention/deletion/export, tamper-evidence/audit retention, and
   handling of user/screen content. Hand storage/pipeline changes to
   `implement`/`data-contract`, policy to `privacy`/`security`, approval fields
   to `approval-policy`.
7. **Verify and supersede.** Test schema/redaction/retention/deletion and a
   synthetic failed-run reconstruction; mark `Verified` only with evidence;
   record version/trigger for re-review and supersede changes.

## Guardrails

- Do not log raw secrets, tokens, credentials, unredacted personal data, full
  prompts containing user data, or captured screen content; redact at source and
  verify with a test.
- Do not create a second service-observability owner; link `observability` SLIs
  and `cost-review` cloud budgets instead of duplicating.
- Do not claim replay/reconstruction works if required spans/artifacts are not
  retained; record gaps/blocked.
- Do not edit logging/tracing code, storage, or retention jobs from this skill;
  route to `implement`/`data-operations`/`reversibility`.
- Do not expose audit logs to unauthorized roles; specify access and tamper-
  evidence/retention rules.

## Related skills

- `observability` owns service telemetry/SLIs/alerts; `debug`/`bug`/`incident`
  consume redacted run evidence; `parallel` supplies controller ledger/resume data.
- `approval-policy` owns approval matrix/records; `tool-policy`/`mcp-trust-review`
  own tool/capability audits; `cost-limits` uses run/token metrics.
- `privacy`/`security` own redaction/access; `implement`/`data-contract`/`test`/
  `dod` implement and verify the trace contract.

## Report and gate

Report a status/verdict plus every finding with the shared audit fields:
**finding, gate (`FAIL`/`warn`/`info`/`blocked`), severity (`critical`/`high`/
`medium`/`low` when applicable), evidence (`file:line`), owner/next skill,
proposed fix, skipped risk**. Never upgrade a warning to a pass, hide a skipped
gate, or mark a terminal status without linked evidence/approval; missing
evidence or approval is `Blocked`.

## Worked example

See [references/example.md](references/example.md) for a filled example record.
