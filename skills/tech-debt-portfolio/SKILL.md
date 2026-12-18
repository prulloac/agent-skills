---
name: tech-debt-portfolio
description: Use when technical debt, modernization candidates, outdated dependencies, missing tests, or risky seams need a managed register rather than per-change leftovers — owns docs/debt register with type/location/interest/effort/owner/evidence/scoring, repayment policy/budget, review cadence, trend view, and backlog handoffs.
metadata:
  version: "1.0.0"
  requires: "AGENTS.md"
---

# Technical debt portfolio

`quality` records debt only as per-change leftovers; `deps`, `mutation`, and
`docs-audit` find narrow slices. This skill owns `docs/debt/README.md` — the
technical-debt register, scoring/repayment policy, and trend view. It does not
edit backlog rows, approve refactors, or fix code; it makes debt visible and
hands candidate work to its owners.

Read `AGENTS.md`, `docs/BACKLOG.md`, and existing outputs from `quality`
baselines, `deps`, `mutation`, `hygiene`, `docs-audit`, `architecture`,
`security`, and `observability`. Run from repo root.

Create the owned output directory if it is absent before writing the first record. Link the evidence or verification record for any terminal status (`Verified`, `Reviewed`, `Approved`, `Complete`, `Accepted`, etc.); without evidence, keep the record `Draft` or `Blocked`.

## Artifact

Maintain `docs/debt/README.md` with the policy, review cadence, and one-row
register. Do not invent items without a linked evidence source.

```markdown
# Technical debt portfolio

- **Policy/owner:** <scoring method, review cadence, repayment budget, approval owner>
- **Review date:** YYYY-MM-DD

| ID | Type | Location / evidence | Interest / impact | Effort / confidence | Score | Owner | Introduced | Links | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| DEBT-001 | code/test/deps/architecture/docs/ops | <path/evidence link> | <what it slows/risks> | S/M/L or range | <score> | <owner> | YYYY-MM-DD | <backlog/spec/ADR> | open/planned/paying/closed |

## Repayment plan
<Selected items for the next cycle, budget, exit criteria, owner, backlog links.>

## Trend summary
<Open/closed counts, high-interest themes, new debt sources, trend vs last review.>
```

## Workflow

1. **Collect evidence from owners.** Read quality baseline findings, dependency/
   license/vulnerability drift (`deps`), mutation survivors (`mutation`), tree/
   docs residue (`hygiene`/`docs-audit`), architecture risks, incident/postmortem
   actions, and known fragile seams. Record the evidence link; do not create
   debt items from rumor.
2. **Classify and deduplicate.** Assign type, location/evidence, introduced
   date/source, and owner. Group duplicates/related items; avoid mixing a small
   cleanup with a multi-quarter migration in one row.
3. **Describe interest and effort.** State what the debt slows or risks (change
   lead time, defects, incident risk, onboarding, cost, security) and a coarse
   effort range/confidence. Use the repo's stated scoring method; if none, ask
   the owner rather than inventing precision.
4. **Set repayment policy and plan.** Agree scoring/prioritization, review
   cadence, repayment budget/capacity, and selected items for the next cycle
   with the owner. For each selected item, hand a backlog row/candidate to
   `backlog`; ledger/status changes stay with backlog.
5. **Hand off repair work.** Refactors/architecture seams → `spec`/`migration`/
   `implement`; dependency/license debt → `deps`; test gaps → `test`/`mutation`;
   docs debt → `readme-updater`/`docs-audit`; security/ops debt →
   `security`/`iac-change`/`observability`.
6. **Review trend.** On the recorded cadence, update statuses from linked
   evidence, close verified paid debt, note new debt sources, and report trends
   to the owner. Supersede closed detail rather than erasing history.
7. **Gate new debt.** When a change intentionally defers cleanup, capture a
   candidate row (or ask `quality` to) with owner and review date; do not let
   "later" become untracked.

## Guardrails

- Do not invent scores, effort estimates, incidents, or debt evidence; use the
  repo's scoring method and linked sources.
- Do not edit `docs/BACKLOG.md`, `docs/specs/`, `docs/decisions/`, or
  verification records from this skill; hand rows/changes to owners.
- Do not let the register become a dumping ground: every open item needs an
  owner, evidence, and review status; close or split stale/duplicate items. Do
  not duplicate the same item as both a backlog row and a register row; link the
  `ITEM-NNN` for priority/status instead.
- Do not include secrets, personal data, customer identifiers, or unredacted
  incident content in debt descriptions.
- Do not treat a planned repayment item as approved work; backlog/spec/ADR own
  priority and scope.

## Related skills

- `quality`, `deps`, `mutation`, `hygiene`, `docs-audit`, `architecture`,
  `security`, and `observability` supply debt evidence.
- `backlog` owns queue/priority; `spec`/`migration`/`implement` own repairs;
  `deps` owns dependency/license remediation.
- `rfc`/`adr` handle structural choices; `release`/`rollout` own shipping any
  repayment work.
