---
name: rfc
description: Use when a significant design proposal needs structured review before a spec/ADR hardens — owns docs/rfcs RFCs with problem/goals/non-goals, options/trade-offs, risks, rollout/migration, open questions, reviewer list, review window, and comment-resolution log; hands accepted durable decisions to adr and contracts to spec.
metadata:
  version: "1.0.0"
  requires: "AGENTS.md"
---

# RFC / design review

`spec` is the accepted contract, `adr` records durable decisions, and `review`
checks implemented diffs. This skill owns the design-review proposal lifecycle
under `docs/rfcs/` — the place to debate options and resolve comments before a
spec/ADR hardens. It does not implement code or replace an ADR/spec.

Read `AGENTS.md`, relevant `docs/discovery/`, `docs/architecture/`, `docs/specs/`,
and `docs/decisions/` before writing. Run from repository root.

Create the owned output directory if it is absent before writing the first record. Link the evidence or verification record for any terminal status (`Verified`, `Reviewed`, `Approved`, `Complete`, `Accepted`, etc.); without evidence, keep the record `Draft` or `Blocked`.

## Artifact

Create `docs/rfcs/NNNN-slug.md` with the next monotonic four-digit number, never
reused or overwritten.

```markdown
# RFC NNNN: <Title>

## Status
Draft — YYYY-MM-DD (or In review / Accepted / Rejected / Superseded by RFC NNNN)

## Problem and goals
<Problem/evidence, goals, non-goals, affected users/systems.>

## Proposal
<Recommended option and enough design to evaluate it; link architecture/spec.>

## Alternatives and trade-offs
| Option | Pros | Cons | Cost/risk | Why chosen/rejected |
| --- | --- | --- | --- | --- |

## Risks and mitigations
<Security/privacy/operability/compatibility/migration risks, owners, controls.>

## Rollout / migration / validation
<Phased approach, compatibility, metrics/validation, rollback, open work.>

## Review
- Reviewers/roles:
- Review window / decision owner:
- Decision: <Accepted / Rejected / Deferred> — YYYY-MM-DD; approver/sign-off ref:
- Comment-resolution log:
| Comment / concern | Resolution / rationale | Owner | Status |
| --- | --- | --- | --- |

## Open questions
- [ ] <Question and owner.>
```

## Workflow

1. **Frame the proposal.** State the problem, evidence, goals/non-goals, affected
   systems/users, and the decision needed. Keep it scoped to one design question;
   split unrelated proposals.
2. **Describe options.** Include the recommended option and at least the
   credible alternative(s) with trade-offs/costs/risks. Link discovery,
   architecture, specs, and constraints instead of restating them.
3. **Open review.** Set reviewer roles, review window, decision owner, and
   explicit review criteria. Hand to relevant owners (`security`, `privacy`,
   `observability`, `migration`, `release`, etc.) for concerns; record comments
   and resolutions in the log with owner/status.
4. **Resolve and decide.** Move `Draft` → `In review` when the proposal is ready;
   after the review window and resolution of blocking comments, record
   `Accepted`/`Rejected` with decision owner and date. Do not claim consensus
   without recorded sign-off or an explicit owner decision.
5. **Hand off accepted decisions.** Durable architecture/technology choices →
   `adr` (link, do not duplicate); contract values → `spec`; phased change →
   `migration`; rollout/validation → `rollout`/`observability`; follow-up work →
   `backlog`. Do not edit those owners' artifacts.
6. **Supersede history.** Rejected/accepted RFCs stay; a changed proposal writes
   a new RFC linked as superseding rather than rewriting old comments.

## Guardrails

- Do not write an RFC as a disguised ADR/spec; if a decision is already made,
  use `adr`/`spec` and link the RFC only for context.
- Do not edit `docs/specs/`, `docs/decisions/`, `docs/BACKLOG.md`,
  `docs/architecture/`, or verification records from this skill.
- Do not invent approvals, reviewer sign-offs, evidence, metrics, or dates.
- Do not include secrets, personal data, customer identifiers, or unredacted
  incidents in the proposal; summarize and link the owning record.
- Do not leave blocking comments without an owner/resolution/status before
  marking `Accepted`.

## Related skills

- `interview` resolves open choices with the requester; `architecture`/`adr`
  supply design context and record accepted durable decisions.
- `spec` owns the contract; `migration`/`rollout` own phased delivery;
  `security`/`privacy`/`observability` review specific risks.
- `backlog` tracks follow-up work; `review` checks implementation after acceptance.

## Related Phase 3 handoffs

- Multi-stakeholder facilitation/decision log → `decision-facilitation`; accepted decisions → `adr`/`spec`; announcement/status update → `stakeholder-comms`.
