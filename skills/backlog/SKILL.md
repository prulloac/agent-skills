---
name: backlog
description: Use when capturing, triaging, prioritizing, or promoting work items and tracking milestones in docs/BACKLOG.md — ideas, bugs, or chores; grooming or reprioritizing the queue; starting, blocking, reviewing, or closing work; promoting an item into a docs/specs spec; or adding, assigning, or closing a milestone.
metadata:
  version: "1.2.0"
  requires: "AGENTS.md, docs/BACKLOG.md"
---

# Backlog

`docs/BACKLOG.md` is the queue. `docs/specs/` is the detail layer. A backlog row
is always one line; if an item needs acceptance criteria or design discussion,
it is ready to become a spec. Milestones live in the same file and group items
toward a capability or release.

Run every command from the repository root.

## Read first

Read `docs/BACKLOG.md` before any mutation. Never edit a row from memory.
Today's date comes from the environment, not from guesswork.

## Schema

`## Milestones` appears once, before `## Now`. A milestone groups work toward a
capability or release; it is not a work item and does not consume the WIP limit.

| Column | Meaning |
| --- | --- |
| ID | `MS-NNN`, permanent, never reused |
| Milestone | short name |
| Target | `YYYY-MM-DD`, or `—` when unscheduled |
| Status | `Planned`, `Active`, `Done`, `Dropped` |
| Items | comma-separated `ITEM-NNN` IDs, or `—` |
| Exit criteria | one testable line: what must be true to call it done |
| Notes | blockers, sequencing, or why it was dropped; `—` when none |

Every item belongs to at most one milestone. `Done` requires every listed item
to be in `Done`. Do not invent a target date; use `—` until the user sets one.

Work sections appear in this order, each with exactly one table:

| Section | Columns | Meaning |
| --- | --- | --- |
| `Now` | ID, Item, Area, Pri, Size, Deps, Spec | WIP-limited (max 5), being worked |
| `Next` | same | prioritized, ready to start |
| `Later` | same | unscheduled queue |
| `Blocked` | ID, Item, Area, Pri, Size, Deps, Blocked by, Spec | not actionable, with the concrete blocker |
| `In review` | ID, Item, Area, Pri, Size, Deps, Spec | implemented, DoD or review unverified |
| `Done` | ID, Item, Area, Spec, Evidence, Release, Done | verified and accepted for release, kept for history |
| `Dropped` | ID, Item, Reason, Dropped | intentionally abandoned |

Allowed values:

- **Area** — lowercase kebab-case, free-form. Reuse an existing area when it fits;
  otherwise introduce a new one rather than forcing a poor match. Reuse the
  areas the repo already documents in `AGENTS.md`.
- **Pri** — `P0` broken or blocking, `P1` next up, `P2` planned, `P3` someday
- **Size** — `S` half a day or less, `M` about a day, `L` needs a spec
- **Deps** — comma-separated `ITEM-NNN` IDs, or `—` for none
- **Spec** — a filename inside `docs/specs/`, or `—` for none
- **Evidence** — for `Done`, a link to `docs/verification/` evidence, a linked `docs/bugs/` report with its regression check, `user:YYYY-MM-DD` for a small chore accepted directly by the user, or `review-closure:YYYY-MM-DD` for a review-state row closed through the `review-closure` gate
- **Release** — a release version once shipped, or `—` while unreleased; `backlog` records the version reported by `release`
- **Milestone target** — `YYYY-MM-DD`, or `—` for unscheduled
- **Dates** — `YYYY-MM-DD`

`Done` means verified and accepted for release, not necessarily shipped. A
`Done` row carries an `Evidence` link and `Release` marker; `release` reads
`Done` rows whose `Release` is `—` and asks this skill to mark them after the
release is cut.

IDs are `ITEM-NNN`, permanent, never reused or renumbered. Next ID is the highest
existing ID plus one, zero-padded to three digits.

## Operations

### Capture

1. Read the file and compute the next ID.
2. Check for an existing row that already covers the idea. If one exists, report
   its ID and stop; do not create a duplicate. If the request is an unvalidated
   opportunity rather than an actionable build item, suggest `product-discovery`
   before queueing; capture the row only if the user wants it queued now.
3. Append to `Later` with `Pri` `P3` and `Size` `M` unless the user stated
   otherwise. Keep the item imperative and one line, for example
   `Add retry with backoff to local model health checks`.
4. Set `Area` from the code it touches, reusing an existing area or adding a new
   lowercase kebab-case one. Set `Spec` to `—`. If the item plainly fits an
   existing milestone, propose assigning it; do not edit `Items` silently.
5. Run the backlog validator.

### Triage

Set `Area`, `Pri`, and `Size`; add `Deps`; move the item to the section the user
asked for. Ask instead of guessing a priority, a size, or a dependency.

Insert rows within a section by priority (`P0` first), then by ID. Do not reorder
unrelated rows.

### Start

Move an item to `Now` only when:

- `Now` currently holds fewer than five items,
- every dependency is in `Done`,
- a Size `L` item has a `Spec` link, and
- every linked spec is `Accepted` (or already `Implemented`); a `Draft` spec
  must be accepted through the `spec` skill first.

If any rule fails, say which rule blocks it and offer the concrete choice (swap
an active item, finish the dependency first, or ask `spec` to create/accept the
spec). Never silently demote another item.

### Block

Move the item to `Blocked`, keep its `Deps`, and fill `Blocked by` with the
specific blocker, for example `needs WebView2 test rig` or `waiting on vendor
reply`. Clear `Blocked by` and move it back to `Next` or `Now` when the blocker
lifts.

### Review

Move to `In review` when implementation is complete but verification or review
is still pending. A spec link is required when a spec exists; for a spec-less
item, link the bug report in `Item` or leave `Spec` as `—` and name the expected
evidence. Report which DoD or acceptance checks still need to run. When
repository policy allows autonomous review closure, run the `review-closure` gate
before moving the row to `Done`.

### Done

Move to `Done` only after evidence exists and either the user confirms the work
is accepted for release or repository policy authorizes closing a review-state
row through a passing `review-closure` report. Set `Spec` (or `—`), `Evidence`,
today's date, and keep `Release` as `—`; then drop `Pri`, `Size`, and `Deps` to
match the schema. Never delete the row.

- A spec-backed item requires a passing `docs/verification/` record from the
  `dod` skill; a failing or blocked check means the row is not `Done`.
- A bug-only or spec-less item requires a linked bug report with its regression
  check/evidence or `user:YYYY-MM-DD` for a small chore accepted directly.
- A review-state row may close through `review-closure` when at least five
  distinct end-to-end cases ran against real services and connections with no
  mocked services or connections (test data may be mocked), the cases differ and
  try to catch bugs, no bugs were found, and the feature expectation and use case
  are met. Record `review-closure:YYYY-MM-DD` or the repository evidence link in
  `Evidence`; a pull request is not required.
- A verified spec moves to `Implemented` through the `spec` skill, so the row
  and the spec close together.

When `release` reports a version, set the `Release` cell on the included `Done`
rows to that version. Check the item's milestone and close it when its last open
item is `Done`.

### Drop

Move to `Dropped` with a one-line reason and today's date. Keep the ID so it is
never reused.

### Groom

Read-only unless the user asks for changes. Report:

- what is in `Now`, and whether it respects the WIP limit
- the top three `Next` items whose dependencies are satisfied
- advisory parallel candidates: ready rows from `Now` or `Next` whose `Deps`
  are all `Done`, grouped by `Area`; label them candidates only and hand them
  to `parallel`, which checks paths, conflicts and dispatchability
- every `Blocked` item together with its `Blocked by` reason, so the user can
  confirm the blocker is still real
- probable duplicates or overlapping items, by ID
- items whose spec link is missing or points at a file that no longer exists
- each milestone's target, status, and item counts; call out targets earlier
  than today that are not `Done` and milestones whose items are all `Done`

### Milestone

Read the file and validate before changing anything.

- **Add** — compute the next `MS-NNN`, append to `## Milestones` with status
  `Planned`, target `—`, items `—`, and the exit criteria the user gave. Ask for
  a name and exit criteria; do not invent a target date.
- **Assign** — add or remove `ITEM-NNN` IDs in `Items`. Refuse an item that
  already belongs to another milestone; report the existing `MS-NNN`. If the
  item is in `Now`, `Next`, `Blocked`, or `In review`, ask whether the milestone
  becomes `Active`.
- **Status** — set `Planned`, `Active`, `Done`, or `Dropped`. `Done` only when
  every listed item is in `Done`. `Dropped` requires a note explaining why.
- **Keep in sync** — after any item move, check its milestone. A `Planned`
  milestone with an active or blocked item becomes `Active`; a milestone whose
  last open item reaches `Done` becomes `Done`. Ask before changing status.
- **Groom** — use the `Groom` report above; it includes milestone targets,
  status, and item counts.
- Run the backlog validator after every change.

### Promote

`spec` owns spec files and numbering; this skill only identifies the item to
promote and records the returned filename.

1. Confirm the item is a candidate for promotion and has no existing spec. Give
   `spec` the backlog ID, a short kebab-case slug suggestion (at most five words),
   and any contract facts or open questions already captured in the row.
2. Hand the promotion to the `spec` skill. `spec` creates and numbers
   `docs/specs/NN-slug.md`, returns the filename, and reports the open questions.
3. Put the returned filename in the row's `Spec` cell and move the item to
   `Next`; `Start` moves it to `Now` once the spec is `Accepted`, the WIP limit
   allows it, and its dependencies are `Done`.
4. Run the backlog validator.

## Guardrails

- Mutate the backlog only on an explicit request (capture, triage, start, block,
  review, close, drop, promote, groom-with-changes). Reading and proposing is
  always fine. A defect self-report handed over from `bug` is an explicit
  request for one new `Later` / `P3` row with its report link; `backlog`
  performs the write, runs the validator, and touches no other row.
- Do not invent priorities, sizes, dependencies, dates, spec links, evidence
  links, or release versions.
- Do not assert path disjointness, create worktrees, or treat Groom candidates
  as a dispatch decision; `parallel` owns dispatch planning.
- Do not invent milestone targets or exit criteria; ask for them.
- Do not assign an item to two milestones; surface both IDs and ask.
- Do not mark a milestone `Done` while any listed item is not `Done`.
- Do not merge duplicates silently; surface both IDs and ask.
- Do not mark anything `Done` without evidence and either the user's confirmation
  in this session or a passing `review-closure` report under repository policy.
  Do not mark a row `Done` merely because code was merged.
- Do not create or edit spec files from this skill; hand promotion to `spec`.
- Do not reuse, renumber, or delete IDs. Do not delete `Done` or `Dropped` rows.
- Do not put multi-line content in a table cell; promote the item to a spec.
- After every mutation, run the backlog validator and report the result. Fix
  failures before finishing.

## Checking

The host repository's backlog validator (documented in `AGENTS.md`; the queue
file is declared in `metadata.requires`) validates section order and columns, ID
format and uniqueness, enum values, dependency targets and cycles, the WIP limit,
`In review`/`Done` links and evidence columns, dates, and milestone IDs,
statuses, targets, item membership, and status consistency.

## Related Phase 3 handoffs

- Iteration planning record → `iteration-planning`; roadmap/prioritization views → [references/planning-views.md](references/planning-views.md); multi-stakeholder decision log → `decision-facilitation`; stakeholder status updates → `stakeholder-comms`.

## Additional references

- [references/sequencing.md](references/sequencing.md) — dependency, critical-path and batch planning aid.
- [references/sizing.md](references/sizing.md) — S/M/L task sizing guidance.
- [references/planning-views.md](references/planning-views.md) — roadmap, prioritization and iteration views as read-only/companion artifacts (backlog stays the source of truth).
