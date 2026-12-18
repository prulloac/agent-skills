---
name: decision-facilitation
description: Use when multiple stakeholders disagree or a non-architecture decision needs structured facilitation — owns docs/decision-log/NNN-slug.md agenda, options/trade-off matrix, criteria, positions/dissent, decision owner, deadline, outcome, and follow-ups; complements interview/adr/spec/backlog without replacing their artifacts.
metadata:
  version: "1.0.0"
  requires: "AGENTS.md"
---

# Decision facilitation

`interview` asks one requester structured questions; `adr` records durable
architecture decisions; `spec`/`backlog` own contracts/priorities. This skill
owns structured multi-stakeholder facilitation and non-architecture decision
records under `docs/decision-log/NNN-slug.md` — agenda, options, criteria,
positions/dissent, owner/deadline, outcome, follow-ups. It does not edit
ADR/spec/backlog artifacts or force consensus.

Create the owned docs directory if absent. Link evidence for terminal status or
keep `Draft`/`Blocked`. Read `AGENTS.md`, relevant `docs/rfcs/`,
`docs/decisions/`, `docs/specs/`, `docs/discovery/`, and `docs/BACKLOG.md`.

## Artifact

Create `docs/decision-log/NNN-slug.md` with the next monotonic three-digit
number, never reused or overwritten.

```markdown
# Decision record NNN: <Question / disagreement>

## Status
Draft — YYYY-MM-DD (or In facilitation / Blocked — reason / Decided — YYYY-MM-DD / Deferred — YYYY-MM-DD / Superseded)

## Decision to make and deadline
<One decision question, why now, needed-by date, decision owner/approver, impact if deferred, decision rule/quorum, escalation path/owner.>

## Participants and roles
<Facilitator, decision owner, contributors, consulted/dissent roles, absent stakeholders, confidentiality/access class, conflict-of-interest process (sensitive details off-repo).>

## Options and criteria
| Option | Pros | Cons / risks | Cost / reversibility | Weighted criteria | Linked evidence |
| --- | --- | --- | --- | --- | --- |

## Positions and dissent
<Attribution policy (named vs role/aggregated); each position/concern, unresolved disagreement, what would change their view.>

## Outcome
<Decision, rationale, decision owner/date + owner confirmation/evidence link, dissent acknowledged, conditions/expiry, next review, resulting adr/spec/backlog/rfc link (or Deferred with owner/next date).>

## Follow-ups
| Action | Owner | Due | Routed to (backlog/spec/adr/other) |
| --- | --- | --- | --- |
```

## Workflow

1. **Frame one decision.** State the single decision question, why it is needed
   now, deadline, decision owner/approver, and consequence of deferral. Split
   multiple decisions into separate records.
2. **Identify participants and method.** List facilitator, decision owner,
   contributors, consulted parties, and absent stakeholders. Choose async
   options matrix, live facilitation agenda, or interview-style rounds; record
   confidentiality/conflict-of-interest constraints.
3. **Prepare options and criteria.** Define decision criteria/weights, options
   (including do nothing/smallest option), pros/cons, cost/reversibility, and
   linked evidence. Ask for missing options/criteria; do not bias the framing
   toward the facilitator's preferred answer.
4. **Capture positions and dissent.** Record each stakeholder's position,
   concern, and what would change their view; surface unresolved disagreement
   rather than manufacturing consensus. Keep personal/HR or sensitive details
   out of the repo record.
5. **Facilitate to a decision or explicit deferral.** With the decision owner,
   record outcome/rationale/date, dissent acknowledged, conditions/expiry, and
   review date. If no decision is made, record `Deferred` with owner/next date;
   never infer consent from silence/partial response.
6. **Route outcomes to owners.** Durable architecture/technology choice →
   `adr`; contract values → `spec`; priority/scope/milestone → `backlog`;
   product requirement/evidence gap → `product-discovery`/`spec`; security/
   privacy constraint → `security`/`privacy`; implementation → `implement`.
   Do not edit those artifacts from this skill.
7. **Follow up and supersede.** Track action owners/due dates and verify closure
   with owners; supersede a changed decision with a new record rather than
   rewriting history.

## Guardrails

- Do not decide for the named decision owner, fabricate consensus, or treat
  silence/timeout as agreement; record dissent and deferral explicitly.
- Do not include personal/HR information, secrets, customer identifiers, or
  private communications in the record; summarize roles and concerns.
- Do not edit specs, ADRs, backlog rows, or RFCs from this skill; route outcomes
  to their owners.
- Do not force a decision beyond the recorded deadline/authority; escalation
  path/owner must be explicit.
- Do not hide options/criteria or change weights after the outcome without
  recording a new decision/review.

## Related skills

- `interview` asks a single requester structured decision questions; `rfc` owns
  open design proposals; `adr` owns durable architecture decisions.
- `spec`/`backlog` own contracts/priority/scope; `product-discovery` supplies
  evidence/success criteria; `security`/`privacy` supply constraints.
- `stakeholder-comms` can announce a decision with approval; `docs-audit` checks
  links/record consistency; `backlog` tracks follow-ups.

## Report and gate

Report a status/verdict plus every finding with the shared audit fields:
**finding, gate (`FAIL`/`warn`/`info`/`blocked`), severity (`critical`/`high`/
`medium`/`low` when applicable), evidence (`file:line`), owner/next skill,
proposed fix, skipped risk**. Never upgrade a warning to a pass, hide a skipped
gate, or mark a terminal status without linked evidence/approval; missing
evidence or approval is `Blocked`.

## Worked example

See [references/example.md](references/example.md) for a filled example record.
