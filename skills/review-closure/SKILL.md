---
name: review-closure
description: Use when a review-state backlog item or feature needs closure based on real end-to-end behavior — executes at least five distinct end-to-end cases against real services and connections with no mocked services or connections, where test data may be mocked, cases must differ and try to catch bugs, and review closes only when no bugs are found and the feature expectation and use case are met; pull requests are not required.
metadata:
  version: "1.0.0"
  requires: "AGENTS.md, docs/BACKLOG.md, docs/reviews"
---

# Review Closure

`review-closure` is the closure gate for implemented work waiting in review. It
answers one question: can this review-state backlog row close as done because
real end-to-end behavior was exercised well enough to trust it?

This skill produces a verdict and case report only. It writes no repository
files. `review` records independent correctness findings in `docs/reviews/`.
`test` owns the verification harness, assertions, suite placement and red-check
protocol. `dod` writes formal reports in `docs/verification/`. `bug`, `debug`
and `implement` own defect capture, diagnosis and fixes. `backlog` performs
every row transition in `docs/BACKLOG.md`. A pull request is not required for
review or closure.

Run commands from the repository root.

## Closure rule

A review-state row or feature may close only when all of these hold:

1. At least **five different end-to-end cases** were executed against the real
   product entry point and the real services and connections it exercises.
   Services and connections must not be mocked, stubbed, faked or replaced by
   in-process doubles. Test data and fixtures may be synthetic or mocked.
2. The cases differ meaningfully from each other. They cover distinct user
   goals, control paths, input classes or failure conditions; parameterized
   variants of one path count as one case. Each case names a plausible bug class
   it tries to catch and asserts an observable result.
3. All five or more cases pass with no product bugs detected. A failing case, an
   environment block, a flaky rerun, or a missing real service or connection
   stops closure.
4. The feature expectation and real use case are met, not merely green tests:
   compare observed behavior with the accepted contract, backlog acceptance line
   and user goal.

If the feature cannot exercise a real service or connection, do not invent one or
downgrade to a mocked service. Report the gate blocked and hand back to the
repository's normal review, verification or test owner.

## Case set

Plan cases before running them and keep the set in the report. Spread cases
across different risk surfaces rather than repeating one happy path:

| Case | Distinct user goal or control path | Real entry point, service and connection | Targeted bug class | Expected observable result | Result |
| --- | --- | --- | --- | --- | --- |
| C1 | ... | ... | ... | ... | pass/fail/blocked |

Useful bug-catching angles, only where they fit the feature: invalid and
boundary input, duplicate or idempotent retry, persistence across restart or
source removal, conflict and rollback, permission or sensitive-data handling,
concurrency or ordering, migration or compatibility, failing dependency, and
output shape or round-trip. Negative and error-path cases count when they differ
meaningfully from the rest. Do not count unit, contract or in-process harness
checks that replace a service or connection.

## Workflow

1. Read the repository's `AGENTS.md`, the review-state row in
   `docs/BACKLOG.md`, the accepted contract, any review record under
   `docs/reviews/` and the verification command/runner from `AGENTS.md`.
   Confirm the feature expectation and use case, and identify the real product
   entry point plus each real service or connection in scope.
2. Design at least five distinct cases using the table above. Confirm that no two
   cases exercise the same flow with only different data, and that each case can
   catch a plausible defect rather than only proving a happy path.
3. Execute every case against the real product and real services and
   connections, following repository consent rules for builds, UI, network or
   destructive actions. Synthetic data and temporary fixtures are fine. Record
   the exact command or reproducible procedure, environment, inputs, expected
   and observed results.
4. Inspect failures instead of loosening the check. If a case finds a bug, report
   it and hand it to `bug` and `debug`; do not close review. If a test is wrong or
   weak, hand it to `test`; if the expectation is unclear, hand it to `spec` or
   `backlog`.
5. Decide: **closed** only when every closure rule holds; **blocked** when a real
   service, connection or environment is unavailable; **bug-found** when any
   case exposes a defect. Report the case table, count, mocked-data note, bug
   list or none, expectation check, and handoffs.
6. Hand the passing verdict to `backlog` so it can record the row closure under
   repository policy. If the repository requires a persisted evidence link, hand
   the report to `dod` or `review` for its own artifact. Do not edit
   `docs/BACKLOG.md`, `docs/reviews/` or `docs/verification/` yourself.

## Report and gate

```text
review-closure: <closed | blocked | bug-found>
  case        <C1> <distinct goal> — <real entry point/service/connection> — <targeted bug class> — pass/fail — <command/evidence>
  count       <N distinct cases; >=5 required; mocked services/connections=0; mocked data: <note>>
  expectation <met | not met: reason>
  bugs        <none | bug link or failing case and symptom>
  handoff     backlog: <row transition>; dod/review: <record owner>; bug/debug/implement: <fix owner>
skipped: <what was not exercised>; risk: <what that leaves>
```

Never count the same case twice, never count a mocked-service check as real
end-to-end coverage, never claim no bugs from code reading or a test plan, and
never close with a failing, flaky or blocked case. Do not require a pull request.

## Guardrails

- Do not mock, stub, fake or bypass services or connections to manufacture the
  five cases; test data may be synthetic, service behavior may not be.
- Do not treat five data variants of one happy path as five distinct cases.
- Do not close review with fewer than five passing distinct cases, a detected
  bug, a blocked environment, or an unmet feature expectation or use case.
- Do not edit application source, tests, specs, ADRs, `docs/BACKLOG.md`,
  `docs/reviews/` or `docs/verification/`; hand those to their owners.
- Do not invent commands, results, environments or bug findings; capture exact
  evidence and skipped risk.
- Do not weaken a check, delete a fixture or raise a timeout to get a pass;
  route the failure to `bug`, `debug`, `test` or `implement`.
- Do not require a pull request; a pull request is optional for review and
  closure.

## Related skills

- `review` performs independent correctness and contract review; `review-closure`
  is the distinct real-service end-to-end closure gate.
- `test` owns the harness, assertions and red evidence; `mutation` probes whether
  suites notice wrong implementations; neither replaces this gate.
- `dod` records formal verification evidence; `backlog` owns row transitions;
  `bug`, `debug` and `implement` handle defects found by closure cases.
