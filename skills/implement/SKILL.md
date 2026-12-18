---
name: implement
description: Use when building an accepted spec or backlog item — starting or finishing code work, or making a fix handed over from debug. Reads the contract, keeps the smallest edit, runs focused checks, self-reviews, and hands evidence to quality and dod.
metadata:
  version: "1.0.0"
  requires: "AGENTS.md"
---

# Implement

The chain is `backlog` → `spec` → **implement** → `review` → `quality` → `dod`.
This skill owns the source change between an accepted contract and verified
evidence. It does not close backlog rows or edit specs.

Run commands from the repository root. Read `AGENTS.md` first when it exists.

## Before editing

1. Read the backlog row and its spec. If the spec is `Draft`, ask before
   building; if it is missing and the work needs a contract, ask `backlog` to
   promote the item through `spec`. For a defect fix, read the bug report and
   the fix brief from `debug`.
2. Read the accepted ADRs linked from the spec's Design section, or the ADR
   handed over for a contract change.
3. Confirm the row is in `Now` or `Next`, its dependencies are `Done`, and the
   spec's contract facts are current: ports, paths, event names, shared types.
4. Read the code you will touch, plus its callers and its tests. Do not plan
   from the spec alone. For UI work, read the reviewed mockup/design index row,
   its state list, accessibility annotations and motion tokens; report a
   mockup/implementation mismatch through `review`/`spec` instead of silently
   diverging.

If the spec and code disagree, stop and use the `spec` skill to report the
drift. Do not silently implement one interpretation.

## Workflow

1. **Restate the contract.** One sentence for the goal, one for the non-goals,
   then the contract facts that must not change. If any fact is unknown, ask.
2. **Map the touchpoints.** List the surfaces the change crosses. `AGENTS.md`
   names the layers; typically they are the shared contract, the service or
   backend, the UI, a native or IPC layer, the verification scripts, and the
   docs (spec/backlog/ADR).
3. **Plan the smallest change.** Name the files, the symbols, and the checks.
   Prefer extending an existing seam over adding a parallel one.
4. **Get the red check from `test` first.** For every DoD line that describes
   behaviour that does not exist yet, ask the `test` skill to add its assertion
   to the owning suite and run that suite **before** editing the source. It
   must fail for the intended reason — the route is absent, the field is missing,
   the value is wrong — not because the suite is broken. Keep the command, the
   first failing line, and the red-evidence path under
   `docs/verification/red/<target>-<timestamp>.md` written by `test`; `test`
   owns the valid and invalid failure signatures.
   A check that passes before the change is guarding existing behaviour, not
   proving new behaviour. Say which one it is.
5. **Edit in small steps.** One logical change per step. Keep existing style,
   error shapes, and naming. Do not rename public contracts opportunistically.
6. **Run focused checks** before the broad ones, and re-run the checks that were
   red in step 4 — they must now pass for the same reason they failed:
   - the repo's typecheck or compile gate, for a typed change
   - the narrow suite named by the spec's DoD
   - the backlog validator, when a backlog row changed
   - the repo's quality gate, for structure: size, dead exports, seam fan-out
   - the verification runner's dry run, to see the full plan
7. **Self-review the diff.** Run the `quality` skill's review pass: scope, one
   job per module, exports, duplication, names, test shape and residue. Check
   auth, abort handling, event order, env names, error messages and redaction.
   Remove debug logs and stray files.
8. **Report and hand off.** List the files changed, each check with its result,
   the red evidence path and first failing assertion for every new DoD line,
   residual risk, the assumptions you proceeded under and the observation that
   would falsify each, and which spec/backlog/bug updates are still owed. Hand
   evidence to `review` for the correctness/contract gate (and to `quality`
   for the minimality/structure gate), then `dod` for verification. Notify
   `bug` when a defect fix is ready for review (`Fix in review`). `backlog`,
   `spec`, and `bug` make the status changes; `review`/`quality`/`dod` report
   their verdicts and evidence.

## Surface checklist

| Surface | Before you call it done |
| --- | --- |
| shared contract | types compile in every consumer; no dependency added |
| service / backend | health route still open; data routes still guarded; abort still cancels |
| UI | config from the trusted bridge; no secret in the bundle; cancel still works; reviewed mockup states, accessibility annotations and motion tokens honored; approximation not treated as parity |
| native / IPC layer | command registered; permission granted; no new broad scope |
| scripts | check is deterministic; wired into the verification runner and the task manifest |
| docs | spec/backlog links updated only through their skills |

## Guardrails

- Do not edit `docs/BACKLOG.md`, `docs/specs/`, `docs/decisions/`, or
  `docs/verification/` from this skill; those have owners.
- Do not add or reshape test assertions yourself; `test` owns the harness,
  assertion shape, suite registry, and red-check protocol. Ask `test` for a red
  check before editing source.
- Do not weaken, skip, or rewrite a check to make a change pass. Fix the cause
  or report it as `blocked`.
- Do not write the check after the implementation and call it evidence. Run it
  red first; a check with no red run proves the code runs, not that it is right.
- Do not add a dependency without the `deps` skill. Do not change a port, env
  name, event name, or shared type without an accepted ADR.
- Do not change more than one concern in a pass. If the diff grows past the
  spec, split the work and record it in the backlog.
- After a core refactor or large deletion, ask `mutation` (when available) to
  probe the affected suite; fix assertion gaps through `test` rather than
  weakening the check.
- Ask before network, UI, or release-build runs; they are gated in `dod`.
- Never print `.env` values or tokens. Redact before reporting.
