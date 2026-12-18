---
name: stakeholder-comms
description: Use when a project, incident, release, or decision needs audience-appropriate status updates, executive briefs, decision announcements, or launch notes — owns docs/updates/YYYY-MM-DD-slug.md with audience/purpose/ask, TL;DR, progress vs milestone/roadmap, risks/blockers, decisions needed, and next checkpoints; links owners instead of duplicating changelog/feature docs/incident comms.
metadata:
  version: "1.0.0"
  requires: "AGENTS.md"
---

# Stakeholder communication

This skill owns audience-appropriate communication artifacts under
`docs/updates/` (dated filename `<date>-slug.md`) — status updates, executive briefs, decision
announcements, launch notes. It reads authoritative artifacts and does not edit
`CHANGELOG.md` (`release`), feature docs (`feature-summary`), incident comms
(`incident`), roadmap/backlog (`backlog`), or decisions (`adr`).

Create the owned docs directory if absent. Link evidence for terminal status or
keep `Draft`/`Blocked`. Read `AGENTS.md`, `docs/BACKLOG.md`, relevant
`docs/iterations/`, `docs/rfcs/`, `docs/features/`, `CHANGELOG.md`, and
`docs/updates/` history.

## Artifact

Create `docs/updates/` (dated filename `<date>-slug.md`) (never overwrite an earlier update;
use a dated suffix if same-day). Do not reuse/rename historical updates.

```markdown
# <Update type>: <Topic>

## Status
Draft — YYYY-MM-DD (or Sent — YYYY-MM-DD; channel/distribution ref / Blocked — reason / Superseded)

## Audience and purpose
<Audience, why they are receiving this, what decision/action is requested.>

## Approval and sensitivity
<Approval reference/approver, approved version/hash, channel/distribution-list reference (no personal emails), sensitivity/external-review sign-off.>

## TL;DR
<3-5 bullets: current state, impact, ask/decision, next checkpoint.>

## Progress vs plan
<Done/in-progress/blocked linked to backlog/milestone/spec/release; state what changed since last update.>

## Risks, blockers, and decisions needed
<Risk/blocker, impact, owner, needed-by date, decision options/recommendation link.>

## Next checkpoints
| Date | Milestone / event | Owner | What to expect |
| --- | --- | --- | --- |

## Links
<Spec/ADR/backlog/release/feature/incident links; no duplicated source-of-truth tables.>
```

## Workflow

1. **Identify audience/ask.** Determine audience (team, executives, customers,
   partners), purpose (status, decision, launch, risk), desired action, and
   cadence. Ask if missing; do not guess confidentiality/recipient list.
2. **Gather from owners.** Read backlog/milestone status, iteration/roadmap
   views, spec/dod/release evidence, feature summaries, incident status, and
   decisions. Cite source paths; mark unverified claims as open questions.
3. **Write a decision-first update.** Lead with TL;DR, current state, impact,
   and the ask; separate facts from assumptions; include risks/blockers with
   owner/date and decisions needed with options/recommendation links.
4. **Tailor detail.** Exec brief: outcomes/risks/ask, minimal jargon. Team status:
   progress/blockers/next actions. Customer/partner: verified user impact,
   timeline, workaround, next update; no internal jargon/secrets. Incident comms:
   coordinate `incident` owner; do not publish independently.
5. **Check claims and sensitivity.** Verify numbers/status/date against owner
   artifacts; remove secrets, personal data, customer identifiers, unredacted
   incident details, internal blame, and unannounced roadmap commitments. Label
   proposals vs commitments.
6. **Hand off and publish with approval.** Ask for explicit approval before
   sending/posting externally; hand README/changelog/feature docs to their owners
   instead of copying. Route needed decisions to `backlog`/`rfc`/`adr`, and
   follow-ups to owners.
7. **Record and supersede.** Mark `Sent` with channel/date; next update links
   prior; if facts change, issue a new dated correction/superseding update rather
   than rewriting history.

## Guardrails

- Do not invent dates, progress, metrics, commitments, customer impact, or
  decisions; cite owner artifacts or mark unverified.
- Do not include secrets, tokens, personal data, customer identifiers, private
  incident details, or internal-only info in an external update without explicit
  approved redaction.
- Do not announce a roadmap/release/decision as committed unless the owner
  artifact/approver confirms it.
- Do not edit backlog/spec/ADR/CHANGELOG/feature/incident artifacts; route
  changes to owners.
- Do not publish externally or to broad distribution without explicit approval;
  do not use this to bypass incident/security/legal notification obligations.

## Related skills

- `backlog`/`iteration-planning` sources supply status/plan; `spec`/`adr`/
  `rfc` supply decisions/contracts; `release` supplies release facts.
- `feature-summary`/`user-docs` supply user-facing explanations; `incident`
  owns incident comms/cadence; `security`/`privacy` review sensitive external
  disclosure.
- `metrics-experiments` supplies outcome evidence; `docs-audit`/`readme-updater`
  keep linked docs current.

## Report and gate

Report a status/verdict plus every finding with the shared audit fields:
**finding, gate (`FAIL`/`warn`/`info`/`blocked`), severity (`critical`/`high`/
`medium`/`low` when applicable), evidence (`file:line`), owner/next skill,
proposed fix, skipped risk**. Never upgrade a warning to a pass, hide a skipped
gate, or mark a terminal status without linked evidence/approval; missing
evidence or approval is `Blocked`.

## Worked example

See [references/example.md](references/example.md) for a filled example record.
