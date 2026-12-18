---
name: user-research
description: Use when planning or synthesizing user research — defines research questions, interview or task guides, consent/redaction rules, observation records, evidence synthesis, and an opportunity list; complements product-discovery and is not the decision interview skill.
metadata:
  version: "1.0.0"
  requires: "AGENTS.md, docs/BACKLOG.md, docs/research"
---

# User research

User research produces user evidence, not stakeholder opinion. This skill owns
`docs/research/` — research plans, redacted notes, synthesis, and opportunity
lists. It does not make product or architecture decisions for the requester;
those decisions land through `product-discovery`, `backlog`, `spec`, and `adr`.

Read `AGENTS.md`, relevant `docs/discovery/` briefs, `docs/BACKLOG.md`, and
existing `docs/research/`. Use the `interview` skill for decision questions to
the requester; use this skill for plans and synthesis of user evidence.

## Artifact

Create `docs/research/NNN-slug.md` with the next monotonic three-digit number,
never reused or overwritten. Do not store raw participant identities or
unredacted recordings in the repository; link to an approved secure location by
neutral ID if needed.

```markdown
# Research NNN: <Question>

## Status
Planned — YYYY-MM-DD (or Complete)

## Research question and decision
<What decision this informs, and who owns it.>

## Method and participants
- Method: <interview / task session / survey / observation>
- Participants: <synthetic IDs only, segment, count; no names or contact data>
- Session approval: <who approved, date, and scope>
- Consent: <version/scope/status/date; who consented and for what use>
- Storage and access: <approved storage location, access roles; no raw PII in repo>
- Retention and deletion: <retention date, deletion owner, withdrawal procedure>
- Re-identification rule: <how small-sample quotes/attributes are suppressed>

## Guide
1. <Neutral question or task prompt; no leading wording.>
2. ...

## Observations
| ID | Observation | Type (observed/stated/inferred) | Source |
| --- | --- | --- | --- |

## Synthesis
- Findings: <evidence-backed patterns with IDs>
- Opportunities: <ranked by severity/frequency and confidence>
- Contradictions or unknowns: <what the evidence does not support>

## Limitations
<Sample bias, missing segments, what was not tested, and what cannot be inferred.>

## Handoffs
- Discovery: <brief path / open question>
- Backlog: <validated requests, if any>
- Bug: <defect evidence, if any>
- Spec: <contract-relevant behaviour, if any>
- UI: <ui-mockup / ui-verify observations, if any>
```

## Workflow

1. **State the decision.** Write the research question, the decision it informs,
   and the owner who will act on it. If no decision can change, stop and say so.
2. **Choose the lightest method.** Prefer existing notes or a small task
   session over a large study. Name participants by synthetic IDs and segment
   only; never invent participants or observations.
3. **Write the plan and guide.** Use neutral, open questions; avoid asking users
   to design the solution. Record structured consent (scope/version/status/date),
   approved storage location and access roles, retention/deletion date and owner,
   participant withdrawal procedure, and a re-identification suppression rule
   for small samples. Obtain recorded session approval before any session; for
   sensitive data/personal data, ask `security` and `privacy` to
   review the handling plan.
4. **Capture observations.** Label each item `observed`, `stated`, or
   `inferred`. Record only the minimum needed; no secrets, credentials, raw
   screen content, or unnecessary personal data.
5. **Synthesize with links.** Group evidence into findings and opportunities,
   show frequency/severity and confidence, and keep contradictions visible. Do
   not turn one anecdote into a universal claim.
6. **Hand off evidence.** Route: feature requests/opportunities → `backlog`;
   problem validation and hypotheses → `product-discovery`; defects → `bug`;
   contract-relevant behaviour → `spec`; UI decisions → `ui-mockup`. Do not edit
   those owners' artifacts.
7. **Report limits.** Fill the `Limitations` section: sample bias, missing
   segments, what was not tested, and what cannot be inferred.

## Usability / UAT sessions

For built-software usability or acceptance sessions, use the same plan/consent/
redaction contract and add task-based evidence: representative tasks, assistive-
technology environment where relevant, task success/failure, time-on-task, error/
help-seeking rate, and severity-rated observations. See
[references/usability-uat.md](references/usability-uat.md) for the session
evidence table, metrics, assistive-technology conditions, synthesis, and handoff
rules. `ui-verify` supplies technical screen/accessibility checks; `dod` records
manual UAT observations. Route task failures to `bug`/`backlog`, spec mismatches
to `spec`, and design questions to `ui-mockup`/`ui-verify`; do not present a
small session as statistical proof.

## Guardrails

- This is not `interview`: do not use it for a Q&A with the requester about
  preferences or approvals.
- Do not fabricate quotes, participants, counts, or consensus. Keep verbatim
  quotes short and de-identified.
- Never record real names, contact details, credentials, customer identifiers,
  or unredacted screen/personal data. Redact before writing.
- Do not edit `docs/BACKLOG.md`, `docs/specs/`, `docs/decisions/`,
  `docs/bugs/`, or design artifacts from this skill.
- Do not run interviews, recordings, or external research sessions without the
  user's explicit approval and the repo's consent rules.

## Related skills

- `product-discovery` owns the opportunity brief and proceed/pivot/stop decision.
- `interview` resolves decisions that need the requester's answer.
- `ui-mockup` and `ui-verify` use research findings for design and usability
  decisions; this skill does not replace technical verification.

## Related Phase 3 handoffs

- Usability/UAT technical checks → `ui-verify`/`dod`; multi-stakeholder decision → `decision-facilitation`; task-oriented user guides → `user-docs`.
