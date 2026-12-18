---
name: incident
description: Use when a production incident is active or when a symptom runbook or blameless postmortem is needed — owns docs/incidents records (severity, impact, roles, timeline, comms, mitigation handoffs, postmortem) and docs/runbooks symptom procedures with escalation, verification, and last-tested dates.
metadata:
  version: "1.0.0"
  requires: "AGENTS.md, docs/incidents, docs/runbooks"
---

# Incident

An incident is about restoring service and learning from it, not assigning
blame. This skill owns `docs/incidents/` — active incident records, timelines,
mitigation handoffs, and postmortems — and `docs/runbooks/` — symptom-based
on-call procedures. It does not edit code, specs, backlog rows, or verification
records; fixes route to their owners.

Read `AGENTS.md`, `docs/observability/` definitions, and relevant
`docs/runbooks/` before acting. Run commands from the repository root.

## Incident record

Create `docs/incidents/NNN-slug.md` with the next monotonic three-digit number,
never reused or overwritten; keep the file after closure.

```markdown
# Incident NNN: <User-visible symptom>

## Status
Active — YYYY-MM-DD (or Mitigated / Resolved / Postmortem complete)

## Severity and impact
<Severity, affected users/surfaces, data/security impact, start time, detection source.>

## Roles and contacts
<Incident commander, communications owner, technical owner, approver if needed.>

## Timeline
| Time | Event / decision | Owner | Evidence |
| --- | --- | --- | --- |

## Mitigation
| Time | Action / command | Approver + approval ref | Reversibility record / gate | Result / verification | Owner |
| --- | --- | --- | --- | --- | --- |

## Security and privacy
<Affected data/systems, containment, evidence preservation/hold, credential
rotations, notification obligations/deadlines/owner, linked security or privacy
record. Mark N/A only after checking.>

## Communications
<Audience, channel, last update, next update time, known unknowns.>

## Postmortem
### What happened
### Contributing factors
### Detection and response gaps
### What worked
### Action items
| Action | Owner | Target | Routed to | Status | Evidence |
| --- | --- | --- | --- | --- | --- |

## Open questions
- [ ] <Question and who can answer it.>
```

## Runbook record

Create `docs/runbooks/NNN-symptom.md` with a monotonic number, or extend the
existing service runbook only by superseding it.

```markdown
# Runbook NNN: <Symptom>

- **Owner:** <team or role>
- **Last tested:** YYYY-MM-DD (or Never — blocked)
- **Alert links:** <observability record/alert names>

## Trigger and impact
<Symptom, likely impact, and how to confirm this is the right runbook.>

## False positives / verify
1. <Read-only check that confirms or rules out the symptom.>

## Diagnosis
1. <Safe read-only check; expected result and next branch.>

## Mitigation
1. <Approved action, owner, and reversibility gate if destructive.>

## Rollback / escalation
1. <Rollback/flag switch path and escalation contact/role; no secrets in commands.>

## Post-checks
- [ ] <Confirm service recovery, evidence to record, and follow-up handoff.>
```

## Workflow

1. **Start the record immediately for an active incident.** Declare severity,
   impact, incident commander, communications owner, and start time from
   observed facts; mark unknown impact as unknown rather than guessing.
2. **Stabilize before root cause.** Use the matching runbook; route rollback or
   flag changes to `rollout`/`reversibility`, diagnosis to `debug`, security
   exposure or breach handling to `security`, fixes to `implement`, hotfix
   packaging to `release`, and defect documentation to `bug`. Record every
   handoff and timestamp.
3. **Communicate on a cadence.** State what is known, what is unknown, current
   impact, next update time, and who owns the next action. Do not paste secrets,
   tokens, personal data, or unredacted logs into updates.
4. **Keep roles and approvals visible.** Record each mitigation with command or
   action, named approver and approval reference, and the `reversibility` record
   and gate status for destructive/state-changing actions. A rollout plan or
   runbook may pre-authorize a bounded emergency rollback condition before
   launch with a named on-call/incident-commander approver; record the gate and
   execution when invoked. Never infer approval from silence.
5. **Mitigate and verify.** Record the effect of each mitigation and confirm
   recovery through `observability` signals and user-facing checks. If a change
   makes things worse, stop and reassess; do not stack unverified mitigations.
6. **Write or update the runbook.** Ensure every page-worthy alert has a runbook
   owner, read-only verification steps, escalation, and post-checks. Test safe
   steps where possible and record `Last tested`; mark untested instead of
   claiming it works.
7. **Run a blameless postmortem.** Separate timeline from contributing factors;
   include detection/response gaps and what worked. Create action items with
   owner, target, routed-to skill, status, and evidence; hand them to `backlog`,
   `spec`, `observability`, `test`, `architecture`, or the runbook owner and
   verify closure with evidence.
8. **Close carefully.** Mark `Resolved` only after service and data/security
   impact are verified. Mark `Postmortem complete` only when the postmortem is
   written and every action item has an owner and a tracked status (open items
   may remain open with a due/target date). Fill the security/privacy section
   before closing a security incident; keep the record append-only.

## Guardrails

- Never include secrets, tokens, credentials, personal data, or unredacted
  screen content in an incident, update, runbook, or postmortem.
- Do not run destructive mitigations without explicit approval and a
  `reversibility` gate; do not edit code/specs/backlog/verification records from
  this skill.
- Do not invent timeline events, root causes, impact counts, or customer
  notifications. Mark unknowns and owners.
- Runbooks should prefer read-only checks first; label any command that changes
  state and link its rollback/escalation.
- Do not delete incident, runbook, or postmortem history; supersede with a new
  record and link it.
- A security incident must include `security` handling for containment,
  evidence retention, credential rotation, and notification obligations.

## Related skills

- `observability` defines signals, alerts, and alert-to-runbook links.
- `rollout` owns deployment rollback/flag execution; `reversibility` gates
  destructive or state-changing mitigation.
- `debug`, `implement`, `release`, `bug`, `security`, and `backlog` receive the
  mitigation and follow-up handoffs; postmortem work stays in the incident
  record and routes actions to owners.

## Related Phase 3 handoffs

- Incident comms cadence/external updates → `stakeholder-comms` (this skill owns incident comms/approval); agent-run trace reconstruction → `agent-observability`; approval matrix/record contract → `approval-policy`.
