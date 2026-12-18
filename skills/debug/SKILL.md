---
name: debug
description: Use when a failure needs reproduction and isolation across process boundaries — a test fails, a bug is reported, a suite is flaky, or behavior contradicts a spec. Diagnoses the smallest cause and hands a red regression-check request and fix brief to test and implement; does not edit application source.
metadata:
  version: "1.0.0"
---

# Debug

A fix without a reproducible symptom is a guess. This skill reproduces the
smallest cause that explains every symptom and hands a precise fix brief to
`implement`; it does not edit application source. `test` owns the regression
check, `implement` owns the fix, `dod` verifies, and `bug` owns the report
status.

Run commands from the repository root. Do not edit application source, specs,
the backlog, or bug reports to make a failure disappear.

## Workflow

1. **Capture the symptom.** Record the command, expected result, actual result,
   and environment: OS and version, display scaling, runtime versions, which
   services are running, and whether local env differs from `.env.example`.
2. **Reproduce deterministically.** Run the narrowest command that fails. If it
   is flaky, run it several times and report the failure rate; do not call it
   fixed after one green run.
3. **Localize by surface.** Use the table below. Read the logs and the relevant
   source before proposing a change.
4. **State one hypothesis.** Write down the observation that would falsify it,
   then make that observation. Do not propose a fix while guessing.
5. **Name the lowest-layer fix.** Prefer a missing guard or a wrong mapping over
   a caller-side workaround, but do not apply it. State the file, symbol, and
   change `implement` should make.
6. **Request the red regression check from `test`.** Hand `test` the symptom,
   reproduction command, owning suite, and expected failing assertion. Keep the
   command, first failing line, and `docs/verification/red/` path that `test`
   returns.
7. **Hand off to `implement`.** Provide root cause, reproduction evidence, the
   red-check command and first failure, the suggested lowest-layer fix, and
   residual risk. After `implement` fixes, `test` reruns green, and `review`
   checks non-trivial changes, `implement` notifies `bug` (`Fix in review`) and
   `dod` records verification evidence; `debug` does not edit source or status
   artifacts. If the failure is an active production outage, hand command to
   `incident` instead of continuing a local-only diagnosis.

## Triage table

| Symptom | Check first |
| --- | --- |
| An auth failure (`401`/`403`) | the credential source, the trusted config path, and any public fallback |
| Events or stream output missing or out of order | the emitter, the shared contract, and the consumer |
| Internal reasoning leaks into the answer | the parser that separates reasoning from output |
| A UI surface does not open or respond | shortcut/registration, permission scope, another app owning the binding |
| Pointer input lands off target | coordinate math, scale factor, monitor selection |
| Typecheck fails only in one workspace | shared type change, import path, workspace resolution |
| A suite hangs or leaves processes | child cleanup, timeout, isolated port |
| Works in development, fails in a production build | build-time env inlining, CSP, asset paths |

## Rules

- Change one variable at a time. If two hypotheses are live, test the cheaper
  one first and record the result.
- Reproduce against the real surface when the bug is cross-process. A unit test
  that mocks the boundary cannot prove the contract.
- Distinguish a defect from a test defect. If the check is wrong, fix it with
  `test` and say so; do not weaken it to hide a product bug.
- A gated check (UI, network, build) stays blocked. Do not simulate a manual
  result from code review.
- If the code is correct and the spec is wrong, hand the drift to the `spec`
  skill. Do not "fix" working code to match a stale document.

## Guardrails

- Do not edit application source, tests, specs, backlog rows, or bug reports;
  hand the fix brief to `implement` and the red-check request to `test`.
- Do not add retries, sleeps, or `try/catch` swallows to mask a failure.
- Do not disable a check, lower a timeout, or mark a suite `manual` to close a
  bug.
- Do not change ports, env names, event names, or shared types as a debugging
  shortcut; that is a contract change and needs an ADR.
- Do not edit earlier verification records. Add a new run.
- Never paste `.env` values or tokens into a report.

## Related Phase 3 handoffs

- Failed agent-run reconstruction/redacted traces → `agent-observability`; active production incident → `incident`; agent evals for reproducible failing tasks → `agent-evals`.
