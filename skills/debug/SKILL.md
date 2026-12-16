---
name: debug
description: Reproduce, isolate, and fix a failure across process boundaries, then add a regression check; use when a test fails, a bug is reported, a suite is flaky, or behavior contradicts a spec.
metadata:
  version: "1.0.0"
---

# Debug

A fix without a reproducible symptom is a guess. This skill finds the smallest
cause that explains every symptom, fixes it at the right layer, and leaves a
regression check behind.

Run commands from the repository root. Do not edit specs or the backlog to make
a failure disappear.

## Workflow

1. **Capture the symptom.** Record the command, expected result, actual result,
   and environment: OS and version, display scaling, runtime versions, which
   services are running, and whether local env differs from `.env.example`.
2. **Reproduce deterministically.** Run the narrowest command that fails. If it
   is flaky, run it several times and report the failure rate; do not call it
   fixed after one green run.
3. **Localize by surface.** Use the table below. Read the logs and the relevant
   source before changing anything.
4. **State one hypothesis.** Write down the observation that would falsify it,
   then make that observation. Do not change code while guessing.
5. **Fix at the lowest layer that explains all symptoms.** Prefer a missing
   guard or a wrong mapping over a caller-side workaround.
6. **Add a regression check** with the `test` skill: one deterministic check in
   the owning suite, wired into the repository's verification runner.
7. **Re-run** the failing check and the nearest suite. Report root cause, the
   fix, evidence, and any residual risk. Hand the result to `implement`/`dod`.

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

- Do not add retries, sleeps, or `try/catch` swallows to mask a failure.
- Do not disable a check, lower a timeout, or mark a suite `manual` to close a
  bug.
- Do not change ports, env names, event names, or shared types as a debugging
  shortcut; that is a contract change and needs an ADR.
- Do not edit earlier verification records. Add a new run.
- Never paste `.env` values or tokens into a report.
