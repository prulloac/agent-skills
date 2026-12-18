---
name: adr
description: Use when choosing or maintaining a durable architecture decision in docs/decisions — a cross-process contract, technology, or trade-off that is expensive to reverse — or when an existing decision needs accepting or superseding.
metadata:
  version: "1.0.0"
  requires: "docs/decisions/README.md"
---

# ADR

`docs/decisions/` records decisions that outlive a conversation. Specs say what
to build; ADRs say why a durable choice was made and what it costs.

Read `references/template.md` before writing. Run commands from the repository
root.

## Layout

```text
docs/decisions/
├── README.md                    # index
├── 0001-record-architecture-decisions.md
└── NNNN-slug.md
```

- Numbers are four digits, monotonic, never reused.
- Slug is lowercase kebab-case, at most six words.
- One decision per record. Split coupled choices instead of writing an essay.
- `README.md` is the index; add one row per record and keep it ordered.

## Status

`Proposed`, `Accepted`, `Superseded by NNNN`, or `Deprecated`. An accepted ADR
is immutable except for typo fixes and added links. To change a decision, write
a new ADR that supersedes it and update the old record's `## Status` section.

`adr` owns the status change: draft as `Proposed`, ask the user through
`interview` when the choice is open, then set `Accepted` only after the user
confirms the decision. Do not mark an ADR `Accepted` from an assumption or a
partial answer.

## When to write one

Write an ADR for a choice that is:

- cross-process or cross-workspace (ports, auth, shared types, storage),
- expensive to reverse (a framework or runtime swap, a hosted vs local
  dependency, a cross-process contract),
- likely to be re-litigated by a future session, or
- a deliberate deviation from a spec.

Skip it for reversible, local choices — a backlog item or a code comment is
enough. If the decision cannot be stated in one sentence, it is probably two
decisions.

## Authoring

1. Find the highest `NNNN` in `docs/decisions/`; the new record is one higher.
2. Copy `references/template.md` to `docs/decisions/NNNN-slug.md`.
3. State the context as forces, not narrative. Name the constraints that make
   the choice necessary.
4. Write the decision in the present tense: "We will ...".
5. List positive and negative consequences. An ADR with no downside is
   unfinished.
6. Record the alternatives that were actually considered and why they lost.
   Include the boring option — the smallest change that works — and a kill
   criterion: the observation that would reopen this decision.
7. Link related specs, backlog IDs, and other ADRs in the header.
8. Add a row to `docs/decisions/README.md`.
9. If a spec depends on it, hand the record path and one-line relationship to
   the `spec` skill so `spec` can add the link under Design. Do not edit
   `docs/specs/` directly.

## Guardrails

- Do not rewrite accepted decisions; supersede them.
- Do not record a decision the user has not made. Draft as `Proposed` and ask.
- Do not put implementation detail or full code listings in an ADR.
- Do not create an ADR for every change; the index should stay short enough to
  read in one sitting.
- Cite the concrete constraint (an OS API limitation, a permission rule), not a
  preference.
- An ADR is for choosing a hard-to-reverse option; before executing a costly or
  stateful action, use the `reversibility` skill for the action gate. A choice
  already accepted as an ADR still needs the `spec` handoff for its current
  concrete contract values.
- For a system-level choice, read the relevant `architecture` map/baseline; for
  a phased rollout of the choice, hand the accepted decision to `migration` and
  `rollout` rather than encoding deployment steps in the ADR.

## Related Phase 3 handoffs

- Multi-stakeholder facilitation/decision log → `decision-facilitation`; open design proposal → `rfc`; approval matrix for durable agent controls → `approval-policy`.
