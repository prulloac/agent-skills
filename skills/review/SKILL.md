---
name: review
description: Use when a diff, branch, or pull request needs first-party correctness and contract review before quality or dod — compares the change with its spec, ADRs, repository invariants, and observable behaviour, records findings and a verdict under docs/reviews, and routes fixes to their owners without editing code.
metadata:
  version: "1.1.0"
  requires: "AGENTS.md, docs/specs, docs/reviews"
---

# Review

`quality` owns minimality and structure. `security` owns threat review. `test`
owns the harness. `github-pr-comments` triages external feedback. `review` owns
`docs/reviews/`.

This is the independent **correctness and contract-conformance review** of a
first-party change and its recorded findings/verdict. `review` is read-only with
respect to the change: it may write its own review record only. It never edits
source, tests, specs, backlog rows, ADRs, or verification records.

Read `AGENTS.md`, the accepted `docs/specs/`, linked `docs/decisions/`, the
backlog row, and the diff. Run commands from the repository root.

## Artifact

Create `docs/reviews/NNN-slug.md` with the next monotonic three-digit number,
never reused or overwritten.

```markdown
# Review NNN: <Change or PR>

## Status
Open — YYYY-MM-DD (or Complete / Superseded)

## Target
- Branch / commit / diff base:
- Spec / ADR / backlog item:
- Author / reviewer:

## Scope reviewed
- Base / head commit:
- Coverage: <X of Y files inspected; generated/lockfile/binary files excluded: list>
- What was not reviewed:

## Findings
| ID | Gate | Status | Finding | Evidence (file:line) | Owner / next skill | Proposed fix | Resolution / evidence |
| --- | --- | --- | --- | --- | --- | --- | --- |
| F1 | FAIL / warn / info | Open / Resolved | <specific issue> | <path:line> | <skill> | <action> | <commit/note or —> |

## Verdict
Approve | Request changes | Blocked — <reason>

## Skipped risk
<What was not checked, why, and what risk remains. Any waiver names the owner,
rationale, and date. Partial coverage cannot be `Approve` unless every excluded
area is named and explicitly waived.>

## Handoffs
- Correctness/contract fixes → `implement`
- Structural findings → `quality`
- Security findings → `security`
- Dependency/manifest changes → `deps`
- Docs/spec drift → `docs-audit`
- Missing/weak checks → `test`
- Verification → `dod`
```

## Workflow

1. **Establish the contract and specialist evidence.** Read the accepted spec,
   linked ADRs, backlog row, and relevant architecture/migration notes. When the
   change touches a specialist surface, read the applicable Phase 2 records
   (`threat-model`, `privacy`, `performance`, `accessibility-audit`, `i18n`,
   `compatibility`, `api-contract`/`event-contract`/`api-lifecycle`, `data-`/
   `ai-safety`/`experiment-eval` records): an unresolved `FAIL`/blocked gate or
   missing required evidence blocks approval. For a non-trivial change with no
   accepted contract, ask whether the review target is a backlog item/bug report
   or whether `backlog`/`spec` should create one; do not invent acceptance
   criteria. Small trivial changes may use the repo's stated invariants.
2. **Read the whole diff in context.** Inspect changed callers, tests, fixtures,
   configuration, and docs, not only added lines. Record base/head commit and
   coverage counts. If the diff is too large to review as one unit (for example
   more than one independent area or an unreviewable file count), ask for it to
   be split or create linked area records; do not issue one broad `Approve`.
   Check the change stays inside its scope and does not silently change a
   public contract, port, env name, event order, or shared type.
3. **Review correctness and failure paths.** Check error handling, data-loss
   risk, abort/cancel behaviour, ordering, idempotency, concurrency, boundary
   validation, redaction, and rollback assumptions. Prefer observable evidence
   over style opinions.
4. **Check evidence.** Confirm the red-evidence path exists under
   `docs/verification/red/` for new behaviour, or that the handoff records the
   check as regression protection. Confirm the change is ready for `quality`
   and `dod`; do not re-run the whole harness unless needed to verify a finding.
5. **Record findings with IDs, gate, status, and owner.** Use `FAIL` for a
   correctness, contract, data-loss, or security-boundary defect that blocks
   merge/progress; `warn` for a tracked risk needing a decision; `info` for
   non-blocking advice. Every finding has evidence `file:line`, status, and an
   owner/next skill. Do not bury a blocking defect in a style note.
6. **Route, don't fix.** Hand correctness/contract fixes to `implement`, test
   shape/red-evidence gaps to `test`, structural/minimality findings to
   `quality`, security surface findings to `security`, dependency/manifest
   changes to `deps`, docs/spec drift to `docs-audit`, and verification to
   `dod`. For an `Open` review, update finding status/resolution evidence in
   place as owners resolve; once `Complete`, write a new re-review record that
   links the prior one instead of rewriting history.
7. **Issue the verdict.** `Approve` only when there are no `FAIL` findings, no
   unresolved `Open` blockers, and every skipped risk has a named waiver owner,
   rationale, and date; partial coverage cannot be `Approve` without explicit
   waivers for each excluded area. `Request changes` for actionable FAIL
   findings; `Blocked` when a missing contract, environment, or decision
   prevents review. Hand the verdict path to `implement`/`quality`/`dod` and,
   when relevant, `github-pr-comments`.

## Guardrails

- Write only `docs/reviews/` from this skill. Never edit application source,
  tests, specs, ADRs, backlog rows, or verification records.
- Do not approve with unresolved `FAIL` findings or a missing contract; do not
  downgrade a correctness/security issue to style.
- Do not paste secrets, personal data, or unredacted logs into review findings.
- Do not treat `quality`'s minimality review or `security`'s threat review as
  substitutes for correctness review; each owner keeps its gate.
- Do not review a change you authored as an independent approval; note the
  conflict and ask for another reviewer.
- Do not reopen or delete an earlier completed review record; add a new
  re-review record and link the superseded one. An `Open` record may be updated
  in place to resolve findings, with resolution evidence.

## Related skills

- `implement` authors the change and responds to findings; `test` owns red
  evidence and harness checks; `quality` reviews minimality/structure.
- `security` handles threat review; `dod` records verification evidence.
- `review-closure` owns the real-service end-to-end closure gate when repository
  policy allows a review-state row to close without a pull request.
- `github-pr-comments` triages external PR comments and hands code fixes back
  through `implement` → `quality`/`vcs`.
