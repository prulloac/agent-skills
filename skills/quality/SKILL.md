---
name: quality
description: Use when keeping a Navi change minimal, clean and extendable — the smallest complete diff, one seam per feature, private-by-default exports and capability-level tests — and when auditing the result with `npm run audit:quality` before the Definition of Done; also use when a module feels bloated or over-exported, a suite tests internals instead of behaviour, or the user asks for simpler, leaner code.
metadata:
  source: navi
  version: "1.0.0"
  pack: navi
  applies_to: navi
  requires: "scripts/audit-quality.mjs, scripts/quality-baseline.json"
---

# Quality

Two jobs: keep the code small while you write it, and audit the result before
`dod` records it. The first job is a habit; the second is a gate with evidence.

The chain stays `backlog` → `spec` → `implement` → **quality** → `dod`. This
skill never edits `docs/BACKLOG.md`, `docs/specs/`, `docs/decisions/` or
`docs/verification/`; it points at those skills instead.

Run commands from the repository root.

## The rule behind every call

The best code is the code never written. Solve the whole problem with the least
new code a reader can follow in one pass. Minimal means *nothing extra*, not
*tightly packed*: a one-liner that needs decoding is not short.

End any quality report with one line: what you skipped or did not check, and the
risk that leaves.

## Scope before you write

Read the task and the code it touches. List every place the change must reach:

- callers, and callers of callers you are changing the shape of
- the suite that proves the capability, and the fixtures it reads
- config, env names, ports and shared types
- exports, and the barrel or index that publishes them

That is scope. Extra features, options and "for later" flexibility are not.

## The smallest complete change

Take the first option that fully works:

1. **Does it need to exist?** Drop features, flags and flexibility nobody asked
   for, and name what you dropped in one line.
2. **Already in this codebase?** Use the existing helper, component, route or
   pattern the way the surrounding code does. A house seam beats a new one.
3. **Platform or standard library?** Use it, unless the project has its own.
4. **An installed dependency?** Use it. Never add one for a few lines — that is
   the `deps` skill's decision, not yours.
5. **One line a reader gets at a glance?** One line.
6. **Otherwise:** the minimum code that works, in the layer that already owns
   the concern.

Then:

- Be lazy about the solution, never about the change. Finish the callers, the
  suite, the fixtures and the docs the change breaks.
- No wrapper, adapter, option object, config knob or interface with one
  implementation. Add the seam when the second real caller arrives, not before.
- Deletion beats addition. Prefer removing a branch to adding one.
- Keep the layers, naming and error shapes the repo already uses.
- Comment only the *why* the code cannot show, in one line.
- A bug fix starts with `grep` over every caller, then fixes the root cause once
  in the shared code — not at each call site.
- Code you move or merge keeps its validation and error handling. Moving is not
  permission to drop checks.
- A shortcut with a known limit gets one line: `shortcut: <the limit>, <when to
  upgrade>`.

### Never cut, however small the diff

Validation at trust boundaries, error handling that prevents data loss, abort
handling, HITL approval bounds, bearer auth, secret redaction, accessibility, and
anything the spec or the user asked for.

## Navi invariants that outrank brevity

| Surface | Keep |
| --- | --- |
| Ports | sidecar `43210`, Rust bridge `43211`, Vite `1420` |
| Auth | `GET /health` open; every `/api/*` bearer-guarded, constant-time compare |
| SSE | `reasoning` → `token` → (`tool_request` / `tool_result`) → `done`; `error` may appear |
| Shared types | `packages/shared/src/index.ts`, dependency-free |
| Webview | token and ports from the Tauri `get_app_config` IPC; no secret in the bundle |
| OS actions | normalized `0–1000` coordinates, HITL approval |
| Secrets | never printed, logged, documented or committed |

If a choice is clearer but moves one of these, it is not a quality improvement.
Stop and use the `adr` skill.

## Where a change belongs

Add the thing where its kind already lives; do not create a second home.

| Adding | Touch | Budget |
| --- | --- | --- |
| One tool | one family module in `runtime/src/tools/builtin/`, plus that family in `builtin/index.ts` | 2 files |
| One tool family | a new module plus one line in `builtin/index.ts` | 2 files |
| One agent | `runtime/src/agents/descriptors.ts` | 1 file |
| One provider | `runtime/src/providers/` registry and ids | 3 readers |
| One streaming event | the `SSEEvent` union, the emit site, the parser and the consumer | 7 readers |
| One route | `runtime/src/routes/<name>.ts` plus its registration | 2 files |
| One UI surface | a component beside its siblings; state in the hook that already owns it | 1–2 files |

The budgets are the `audit:quality` seam baselines. Exceeding one means the new
code should fold into an existing reader, or the baseline is edited deliberately
in review. Never edit a budget to make a diff pass.

## Tests prove capabilities

A suite proves what a user or a peer process can observe. See ADR 0031.

- One suite per capability, driving the real surface: boot the sidecar, spawn
  the runtime, call the route, send the SSE turn, render the component.
- Fixtures only at the boundary — a stub model, a temp workspace, a trusted hook
  file. Reuse `scripts/stub-model.mjs`; never add a second fake upstream.
- A unit test is allowed only for pure branching logic (a parser, a hash, a
  validator) and sits beside the suite it serves, not in a parallel test tree.
- No per-method tests. Do not assert a private function's return value or call
  count; assert the observable result of the turn, route or screen.
- An existing per-method test is left alone unless you are already touching that
  file, in which case fold it into the capability suite.
- One DoD line, one check. If a line needs two observations, split the line.

| Good | Bad |
| --- | --- |
| Boots the real sidecar on a free port and asserts the response | Calls a private helper and asserts what the helper returned |
| Sends one turn through the loop and reads event order | Stubs the loop and asserts the stub was called |
| Renders the component and reads the accessible text | Re-implements the component's logic in the test |

## The review pass

Run this on the finished diff, before `dod`. Work top to bottom; stop at the
first finding that needs a decision from the user.

| # | Look at | Pass when | When it fails |
| --- | --- | --- | --- |
| 1 | Scope | every caller, suite, fixture and export the change reaches is updated | finish it in this pass |
| 2 | Job | each module you touched has one job, sayable in one sentence | split, or backlog the split |
| 3 | Size | under 400 lines; over 800 is a split, not a commit | backlog the split; do not baseline |
| 4 | Exports | public only when another module uses it; types may stay exported | make it private or delete it |
| 5 | Duplication | a second caller reuses the existing helper; a third justifies a seam | fix local copies in this pass |
| 6 | Names | domain words, no `data`/`helper`/`manager`/`util`/`handle` | rename what you touched |
| 7 | Tests | the capability suite covers the behaviour, no assertion locks a private function, and the handoff shows it failing before the change | fix in this pass |
| 8 | Residue | no dead code, commented-out blocks, debug logs or debug-only flags | remove it |
| 9 | Gate | `npm run audit:quality` exits 0 with no *new* hard finding | see below |

`npm run audit:quality` checks what text can decide: dependency direction, file
size, dead exported values, seam fan-out, baseline freshness, duplicate blocks
(warn) and unit-shaped suites (warn). Taste stays in this table, because taste
needs a reader who can disagree.

Also run the narrow suite for the surface you touched plus `npm run typecheck`;
the `dod` skill owns the full record.

## Fix or backlog

| Finding | Action |
| --- | --- |
| Dead export, duplicate of an existing helper, one-line simplification, stray log, comment nobody needs | Fix it in this pass. |
| Rename inside the files you already changed | Fix it in this pass. |
| Split a module, move a seam, change a shared type, rename a public symbol, delete a suite | Do **not** fix it here. Add a `Later` / `P3` backlog row via the `backlog` skill, one line, with the area and the finding count. |
| A finding the spec already scopes | Fix it; the spec is the permission. |
| A finding outside the spec | Backlog it. The `implement` guardrail is one concern per pass. |

A structural finding that blocks the current change is not a backlog row: report
it as `blocked` and ask, rather than growing the diff.

## Baseline policy

`scripts/quality-baseline.json` records debt that existed when the gate landed.
It works one way only:

- A new hard finding fails the run. Fix it; do not add a baseline line.
- An entry that no longer applies fails the run. Delete the line that stopped
  applying — in the same commit that removes the debt.
- `--write-baseline` is for a deliberate, reviewed baseline change only, never
  to get a green run. Never regenerate it to silence a failure you did not fix.

The file states this itself so a later session does not read it as permission.

## Report

Keep it short and evidence-shaped:

```text
quality: <verdict: fixed / backlogged / clean>
  fixed      <finding> — <file>
  backlogged NAV-NNN <finding>
  gate       npm run audit:quality — <exit code, counts>
  tests      <suite> — <pass/fail>
skipped: <what you did not check>; risk: <what that leaves>
```

## Guardrails

- Never weaken, skip or delete a check to get a green run. Report `blocked`.
- Never edit `scripts/quality-baseline.json` entries that still apply.
- Do not rename a public contract, port, env var or SSE event opportunistically;
  that needs an accepted ADR.
- Do not add a dependency, formatter or linter; the `deps` skill owns that.
- Do not refactor outside the spec, even when the code deserves it — backlog it.
- Do not ask the user to bless a large refactor inside a small change.
- Keep the report about the change, not about the codebase; one line of risk is
  enough.
