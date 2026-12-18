---
name: observability
description: Use when a service or feature needs measurable health before or after release — owns docs/observability definitions for SLIs/SLOs, error budgets, logs/metrics/traces, dashboards, symptom-based alerts, routing, runbook links, redaction/retention, and verification that alert signals can fire.
metadata:
  version: "1.0.0"
  requires: "AGENTS.md, docs/observability"
---

# Observability

A feature is not operable until the team can tell whether it is healthy and who
should respond when it is not. This skill owns `docs/observability/` — service
and feature observability contracts. It does not own live incident command
(`incident`), rollout execution (`rollout`), or alert code changes
(`implement`).

Read `AGENTS.md`, relevant `docs/specs/`, `docs/architecture/`, and
`docs/rollouts/` plans before writing. Run commands from the repository root.

## Artifact

Create `docs/observability/NNN-slug.md` with the next monotonic three-digit
number, never reused or overwritten.

```markdown
# Observability NNN: <Service or capability>

## Status
Draft — YYYY-MM-DD (or Verified — YYYY-MM-DD / Blocked — reason / Superseded by Observability NNN)

## Scope and owners
<Capability, environments, service owner, on-call owner.>

## SLIs and SLOs
| SLI | Definition / query intent | Target SLO | Window | Error budget | Policy when exhausted | Owner |
| --- | --- | --- | --- | --- | --- | --- |

## Telemetry contract
- Logs: <event names, required fields, redaction rules>
- Metrics: <name, unit, dimensions, cardinality limits>
- Traces: <spans, boundaries, sampling, correlation ID>
- Dashboards: <panels and owner>

## Alerts and routing
| Symptom | Severity | Signal / threshold | Page/ticket + escalation target | Runbook | Owner |
| --- | --- | --- | --- | --- | --- |

## Privacy, redaction, and retention
<No secrets or unnecessary personal data; retention and access rules.>

## Verification
- [ ] <How the signal, alert, dashboard, or query was checked before release.>

## Open questions
- [ ] <Question and who can answer it.>
```

## Workflow

1. **Name the user-visible health question.** Define what “healthy” means for
   the capability in terms a responder can observe. Link the spec/architecture
   and any rollout health gates.
2. **Define SLIs and SLOs.** For each SLI give a precise measurement intent, a
   target and window, an error-budget policy, and the policy/action when the
   budget is exhausted. Mark targets the user has not set as open questions; do
   not invent them.
3. **Specify telemetry.** List required log events, metrics with units and
   bounded dimensions, trace spans, correlation identifiers, dashboards, and
   the owner. Keep the contract small enough to implement and test.
4. **Design symptom-based alerts.** Prefer page-worthy symptoms and burn-rate
   conditions over cause-based noise. For each launchable alert name the severity,
   threshold/window, routing (page/ticket) and escalation target, owner, and
   linked runbook. A draft alert with a missing owner/route/runbook must be
   labelled non-paging and cannot gate a rollout. Hand runbook authoring to
   `incident`.
5. **Protect data.** Specify redaction of secrets, tokens, personal data, and
   screen content; set retention and access expectations. Hand exposure review
   to `security` and config/env changes to `env-audit`.
6. **Hand off implementation and checks.** Instrumentation requirements → `spec`
   and `implement`; test/alert checks → `test` and `dod`; rollout health gates →
   `rollout`; missing runbooks → `incident`; alert/dashboard config findings →
   `implement`; cost/capacity concerns → `backlog` or a capacity owner.
7. **Verify the signal.** Confirm the alert/query/dashboard can actually fire
   or report in a safe test where the repo supports it. Record `Verified` with
   the check evidence, or `Blocked` with the missing environment/consent; never
   mark `Verified` from configuration review alone.
8. **Review after incidents.** `incident` feeds missed signals and noisy alerts
   back here; update or supersede the observability record and keep the status
   truthful (`Draft`/`Verified`/`Blocked`/`Superseded`).

## Guardrails

- Do not put secrets, tokens, personal data, full user paths, or captured screen
  content into log fields, dashboards, or alert labels.
- Do not create a launchable/page-worthy alert without an owner, routing and
  escalation target, and runbook link. A draft alert missing any of those must
  be marked non-paging and cannot gate a rollout.
- Do not claim an alert works from configuration review alone; record the test
  or mark it blocked.
- Do not edit application source, `docs/runbooks/`, `docs/incidents/`,
  `docs/specs/`, `docs/BACKLOG.md`, or verification records from this skill.
- `observability` defines signals and alerts; `incident` owns live response and
  runbooks; `rollout` owns deployment execution.

## Related skills

- `spec` and `implement` carry instrumentation requirements into code.
- `test` and `dod` verify telemetry, alert, dashboard, and health-gate checks.
- `rollout` consumes SLIs/SLOs as health gates; `incident` uses alert links,
  runbooks, and postmortem findings to improve them.
- `security`/`env-audit` review sensitive configuration and exposure;
  `performance` supplies runtime/capacity signals; `event-contract` supplies
  event lag/DLQ/replay telemetry needs; `cost-review` connects budget signals.

## Related Phase 3 handoffs

- Agent/subagent run traces and tool/approval audit → `agent-observability`; execution-budget caps/thresholds → `cost-limits`; service SLIs/alerts remain here.
