---
name: approval-policy
description: Use when human-in-the-loop approvals, risk-based approval matrix, approval expiry/single-use, separation of duties, audit records, escalation/timeouts, or unattended-run fallback need policy — owns docs/approval-policy approval matrix and evidence; integrates interview/reversibility/rollout/incident/GitHub approval points without replacing their workflows.
metadata:
  version: "1.0.0"
  requires: "AGENTS.md"
---

# Approval policy

Approvals are scattered across `interview`, `reversibility`, `dod`, `rollout`,
`incident`, and GitHub skills. This skill owns the unified policy artifact
`docs/approval-policy/NNN-slug.md` — who must approve which action, at what
granularity, with what identity/evidence, expiry, escalation, and unattended
behavior. It does not perform the approved action or replace the owner skill's
gate.

Create the owned docs directory if absent. Link evidence for terminal status or
keep `Draft`/`Blocked`. Read `AGENTS.md`, `docs/rollbacks/`, `docs/rollouts/`,
`docs/incidents/`, and existing approval records.

## Artifact

Create `docs/approval-policy/NNN-slug.md` with the next monotonic three-digit
number, never reused or overwritten.

```markdown
# Approval policy NNN: <Scope / system / agent>

## Status
Draft — YYYY-MM-DD (or Approved — YYYY-MM-DD / Blocked — reason / Revoked — YYYY-MM-DD / Superseded)

## Scope and roles
<Actions/systems/agents in scope, approver roles, requester roles, separation-of-duties rules, owner.>

## Policy approval
- Owner / approver sign-off:
- Effective date / review date:
- Precedence rule when a workflow skill has a local approval table: policy owns roles/granularity/expiry/separation/record contract; workflow owns the action-specific instance record and links this policy.

## Risk-based approval matrix
| Action class | Risk / blast radius | Required approver role(s) | Granularity | Evidence required | Expiry / single-use | Owner |
| --- | --- | --- | --- | --- | --- | --- |

## Approval record contract
<Request/approval ID, requester/approver identity reference (role/token/ref, not raw personal data), exact action/target + commit/artifact digest, scope, expiry/time, single-use/batch seat, consumed_at/by, decision/rationale, withdrawal/revocation record, verification method, linked reversibility/rollback/rollout/incident record.>

Include an execution-budget/spend approval class when agent runs can exceed budgets (`cost-limits`): threshold, approver, scope, expiry, and consumption record. No approval may be reused after consumption/expiry or across targets; verify with the recorded method before acting.

## Escalation, timeout, and unattended behavior
<Escalation path, response timeout, unattended/non-interactive fallback (stop, never infer consent), batch/standing approval limits, fatigue controls.>

## Audit and revocation
<Where approvals are recorded, retention/redaction, revocation/withdrawal, review cadence, evidence link.>
```

## Workflow

1. **Map approval points.** List actions that require approval across
   destructive/stateful changes, external writes, publishes/deploys/withdrawals,
   permission/secret changes, data/privacy access, security incidents, and
   agent/tool escalations; link existing owner workflows.
2. **Build risk-based matrix.** For each action class define risk/blast radius,
   required approver role(s), granularity (per action vs bounded batch),
   evidence required, expiry/single-use rule, and separation of duties (requester
   cannot self-approve high-risk actions).
3. **Define the record contract.** Specify approval ID, requester/approver
   identity, exact action/target/scope, expiry/time, decision/rationale, and
   linked `reversibility`/`rollout`/`incident`/rollback record. Approval must be
   specific, attributable, and verifiable.
4. **Plan escalation/timeout/unattended behavior.** Define escalation path,
   timeout behavior, and unattended/non-interactive fallback: stop and report
   blocked; never infer consent from silence, partial answer, or timeout. Set
   batch/standing-approval limits and approval-fatigue controls.
5. **Audit and revocation.** Specify where approvals are recorded,
   retention/redaction, how an approval is revoked/withdrawn, and review cadence;
   hand audit logging to `agent-observability`/`incident`/`security`.
6. **Integrate owners.** Ask `interview`/`reversibility`/`rollout`/`incident`/
   GitHub skills to use the matrix/record fields; hand tool capability bounds to
   `tool-policy`, MCP/destructive-tool bounds to `mcp-trust-review`, and
   unattended fallback/telemetry to `parallel`/`agent-observability`.
7. **Verify and supersede.** Check sample approval records against the contract
   and record evidence; mark `Approved` only after owner sign-off; supersede on
   scope/risk changes.

## Guardrails

- Do not treat silence, timeout, a partial answer, or one approval as consent for
  a different action/target/scope; approval is single-use/expiring unless the
  matrix explicitly permits a bounded standing approval.
- Do not allow self-approval for high-risk/destructive/external actions; require
  the designated role and separation of duties.
- Do not store secrets, tokens, or personal data in approval records; identity
  references/roles only as appropriate.
- Do not perform the action, bypass `reversibility`/`rollout`/owner gates, or
  weaken an approval rule without owner sign-off.
- Do not leave approval requests without escalation/timeout/unattended behavior.
- Policy/matrix ownership here is authoritative for roles, granularity, expiry, separation, and record schema; workflow skills own their action-specific records and must link back here. Execution-budget/spend approvals are recorded here and enforced with `cost-limits`.

## Related skills

- `interview` resolves decisions; `reversibility` gates undo cost; `rollout`/
  `incident` require explicit action approval; GitHub skills require external
  write approval; `dod` records manual consent.
- `tool-policy` bounds capabilities; `mcp-trust-review` bounds destructive MCP
  tools; `security`/`privacy` own high-risk access; `agent-observability` records
  approval audit trails; `cost-limits` defines execution-budget thresholds that
  use this skill's spend approval class.
- `skill-authoring`/`portability` keep policy references consistent across
  clients.

## Report and gate

Report a status/verdict plus every finding with the shared audit fields:
**finding, gate (`FAIL`/`warn`/`info`/`blocked`), severity (`critical`/`high`/
`medium`/`low` when applicable), evidence (`file:line`), owner/next skill,
proposed fix, skipped risk**. Never upgrade a warning to a pass, hide a skipped
gate, or mark a terminal status without linked evidence/approval; missing
evidence or approval is `Blocked`.

## Worked example

See [references/example.md](references/example.md) for a filled example record.
