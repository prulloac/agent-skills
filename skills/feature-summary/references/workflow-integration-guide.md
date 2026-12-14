# Integrating feature-summary with the lifecycle

## Recommended flow

1. **backlog** — capture/triage the item and link its spec.
2. **spec** — write the goal, non-goals, contract and Definition of Done; get
   approval.
3. **implement** — add the failing check first, then the smallest change.
4. **quality** — review scope, exports, seams and test shape.
5. **dod** — run the suites and record verification.
6. **feature-summary** — write the user-facing summary, configuration and
   reference docs from the accepted contract and the shipped behavior.

## What to read

- The spec: behavior, contract, limitations and open questions.
- The verification record: what was proven and what was blocked/manual.
- The code and tests: actual paths, options, defaults and error messages.

## Keeping docs current

- Update `summary.md` when behavior or status changes.
- Add a limitation only when it is real; do not turn open questions into facts.
- Move a roadmap item out of "Future enhancements" only when it ships.
- Link related features and specs rather than restating them.

## Boundaries

- The spec is authoritative; if the summary and spec disagree, report the drift
  and fix the summary (or hand the spec question to `spec`).
- Do not invent acceptance criteria, verification evidence or version numbers.
- Do not rewrite `docs/BACKLOG.md`, `docs/specs/`, `docs/decisions/` or
  `docs/verification/`; those have owners.
