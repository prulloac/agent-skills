---
name: debug
description: Reproduce, isolate, and fix a Navi failure across the Tauri UI, Hono sidecar, Rust bridge, or shared contracts, then add a regression check; use when a test fails, a bug is reported, a suite is flaky, or behavior contradicts a spec.
metadata:
  source: navi
  version: "1.0.0"
  pack: navi
  applies_to: navi
  requires: "package.json"
---

# Debug

A fix without a reproducible symptom is a guess. This skill finds the smallest
cause that explains every symptom, fixes it at the right layer, and leaves a
regression check behind.

Run commands from the repository root. Do not edit specs or the backlog to make
a failure disappear.

## Workflow

1. **Capture the symptom.** Record the command, expected result, actual result,
   and environment: Windows version, display scaling, Node version, whether
   Ollama is running, and whether `.env` differs from
   `.env.example`.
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
   the matching `scripts/verify-*.mjs` suite, wired into `run-dod`.
7. **Re-run** the failing check and the nearest suite. Report root cause, the
   fix, evidence, and any residual risk. Hand the result to `implement`/`dod`.

## Triage table

| Symptom | Check first |
| --- | --- |
| `401 Unauthorized` | `AGENT_AUTH_TOKEN` in `.env`, Tauri `get_app_config`, `VITE_` fallback |
| SSE events missing or out of order | `runtime/src/routes/chat.ts`, `packages/shared/src/index.ts` |
| Reasoning appears in the answer | `runtime/src/thinking-parser.ts`, stub-model fixture |
| Overlay does not summon | shortcut registration, `capabilities/default.json`, another app owning `Alt+Space` |
| Click lands off target | normalized `0–1000` math, DPI scale factor, monitor selection |
| Typecheck fails only in one workspace | shared type change, import path, workspace resolution |
| Suite hangs or leaves processes | child cleanup, timeout, isolated port |
| Works in `dev`, fails in `build` | `VITE_*` fallback, CSP, asset path, env at build time |

## Rules

- Change one variable at a time. If two hypotheses are live, test the cheaper
  one first and record the result.
- Reproduce against the real surface when the bug is cross-process. A unit test
  that mocks the sidecar cannot prove the SSE contract.
- Distinguish a defect from a test defect. If the check is wrong, fix it with
  `test` and say so; do not weaken it to hide a product bug.
- A blocked check (`--allow-ui`, `--allow-network`, `--allow-build`) stays
  blocked. Do not simulate a manual result from code review.
- If the code is correct and the spec is wrong, hand the drift to the `spec`
  skill. Do not "fix" working code to match a stale document.

## Guardrails

- Do not add retries, sleeps, or `try/catch` swallows to mask a failure.
- Do not disable a check, lower a timeout, or mark a suite `manual` to close a
  bug.
- Do not change ports, env names, SSE names, or shared types as a debugging
  shortcut; that is a contract change and needs an ADR.
- Do not edit earlier verification records. Add a new run.
- Never paste `.env` values or bearer tokens into a report.


## Additional references

- [references/weave-profile.md](references/weave-profile.md) — Weave Go failure and `verify.sh` checks.
