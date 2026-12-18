---
name: interview
description: Use whenever a task is blocked on a preference, scope call, approval, or value only the user can supply, or when a backlog, spec, ADR, design, or implementation choice has more than one defensible answer — asks for decisions and missing facts as a structured interview instead of guessing.
metadata:
  version: "1.0.0"
---

# Interview

Guessing is the expensive default. When the next step depends on something only
the user knows — a preference, a priority, an acceptance criterion, a name, a
date, a scope cut, an approval — stop and interview them. One decision per
question, the recommended answer first, and a free-text escape always available.

Run the interview **before** the change that depends on it, never after.

## Rules

1. **Read before you ask.** Search the repo, the backlog row, the spec, the ADRs
   and the code first. Never ask for a fact the workspace already answers.
2. **Ask in the `question` tool.** Do not bury a decision in prose. The tool
   renders options and appends its own "Type your own answer" field, so never
   add an "Other" or free-text option yourself.
3. **One decision per question.** Split "which database and which port?" into
   two. Only independent questions may share a call; dependent ones wait for the
   answer that changes them.
4. **Recommend, do not neutrally list.** Put the option you would pick first and
   suffix its label with `(Recommended)`. Say why in its description.
5. **Ask only what blocks the next action.** Deferrable unknowns become open
   questions in the spec, not interview questions.
6. **Stop when the next action is unambiguous.** Do not interview for its own
   sake, and never re-ask something already answered in this session.
7. **Record the outcome.** Restate each answer in one line and carry it into the
   artifact that owns it (backlog row, spec, ADR, code comment, commit message).

## Question shapes

### Yes/no

Use when the decision is genuinely binary and both outcomes are real. Put the
recommended answer first and state the consequence of each.

```text
question: "Should the new tool run inside the sandbox by default?"
header:   "Sandbox default"
options:  "Yes (Recommended)" — matches Spec 25; no new approval prompt
          "No"               — every call needs HITL approval; slower
```

Skip yes/no when the honest answer is "it depends"; that is an options
question. Never use a yes/no to smuggle in a decision the user should see
spelled out.

### Options

Use for a real choice among two to four defensible paths. Each label is short,
each description carries the trade-off, cost or risk. Do not pad the list with
strawmen, and do not include an "Other" row — the tool provides free text.

```text
question: "Where should the interview decisions be recorded?"
header:   "Decision record"
options:  "Spec open questions (Recommended)" — no new file; closes with the spec
          "ADR"                                — durable, but ADRs are for architecture
          "Backlog notes"                      — lightweight, easy to lose
```

### Free text

Only when the value cannot be enumerated: a name, a target date, a URL, a
threshold, exit criteria. Still offer concrete suggestions, and say what format
you expect.

```text
question: "What is the exit criterion for MS-009? One testable line."
header:   "MS-009 exit criterion"
options:  "Both backends pass test:tools (Recommended)" — mirrors MS-008
          "Installer is code-signed"                    — narrower, ships sooner
```

## Protocol

1. **Collect.** Read the owning artifact and list every open decision.
2. **Filter.** Drop anything readable from the repo, and anything that does not
   change the next action. Keep the blocking set.
3. **Order.** Ask in dependency order: goal and scope, then contract, then
   implementation detail, then verification and naming. An answer to a later
   question must not invalidate an earlier one.
4. **Ask.** One question at a time. A single call may carry up to three
   *independent* questions; otherwise wait for the reply.
5. **Interpret.** Restate the answer as a decision, then continue. If it
   contradicts an earlier answer, surface both and ask which wins.
6. **Summarise.** Before a large or irreversible change, show a short
   `Decisions` list and ask for a final yes/no.

## Handling answers

| Answer | Response |
| --- | --- |
| Clear choice | Restate it in one line; proceed. |
| "You decide" | Adopt the recommendation, name the assumption, proceed; do not re-ask. |
| "Not now" / "later" | Leave it as an open question in the artifact. Never invent the value. |
| Free text that matches an option | Treat it as that option and confirm only if materially different. |
| Partial or ambiguous | Ask one narrow follow-up; do not restart the interview. |
| Contradiction | Quote both answers and ask which one stands. |

## Where decisions land

- Problem validation, target user, success/kill criteria → `product-discovery`;
  user evidence plan/limits → `user-research`.
- Scope, priority, size, dependency, milestone, status → `backlog` skill.
- System boundary/topology or current-state facts → `architecture`; durable
  choice → `adr` skill; phased state/system change → `migration`.
- Contract, ports, env vars, acceptance criteria → `spec` skill.
- A defect's expected behaviour → `bug` skill.
- Runtime health/SLO or alert policy → `observability`; incident severity,
  mitigation, comms or postmortem → `incident`; deployment/withdrawal approval →
  `rollout`; review verdict/waiver → `review`.
- A command, default or value the user alone can supply → the change itself,
  with the assumption named in the response or commit message.

## Guardrails

- Do not ask a question whose answer is in the repo; read first.
- Do not ask leading questions, and do not attach a recommendation to a
  destructive or irreversible action without stating exactly what it destroys.
- Do not batch unrelated decisions into one option list.
- Do not include a free-text or "Other" option; the tool adds one.
- Do not ask for approval you already have, and do not re-ask a settled question.
- Do not treat silence, a partial answer or an unrelated reply as consent.
- Do not guess a user preference to avoid asking, and do not interview when the
  answer cannot change the outcome.
- If the `question` tool is unavailable (non-interactive or unattended run),
  write the same shape as a numbered prompt and stop instead of guessing.
- This skill is repo-local by decision; do not copy it into a global user
  skills directory without asking first.

## Example interview

Task: capture a new backlog item for a sandboxed browser tool.

1. Yes/no — "Is this the same milestone as the script tool (`MS-008`)?"
2. Options — "Which sandbox level: process-only, workspace-only, or network
   denied (recommended)?" with one line of consequence each.
3. Free text — "What is the one-line exit criterion?"

Three questions, each changing the next action, each with a recommendation.

## Related Phase 3 handoffs

- Multi-stakeholder facilitation/decision log → `decision-facilitation`; approval matrix/expiry/separation of duties → `approval-policy`; roadmapping/iteration views → `backlog`/`iteration-planning`.
