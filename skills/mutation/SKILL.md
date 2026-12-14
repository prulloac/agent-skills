---
name: mutation
description: Measure whether the suites would notice a wrong implementation by mutating a module and re-running the suite that should catch it, on demand rather than in the lifecycle; use when the user asks how good the tests are, after a refactor of a core module, before trusting a green suite, or when a DoD passes but the behaviour still feels unproven.
metadata:
  source: navi
  version: "1.0.0"
  pack: navi
  applies_to: navi
  requires: "scripts/mutate-check.mjs"
---

# Mutation

A green suite proves the code passes the checks that exist. Mutation testing asks
a narrower question: **if the implementation were wrong, would any check fail?**

This skill is on demand. It is not a lifecycle gate, it is not in `run-dod`, and
it never runs as part of `quick`. Run it when the answer matters: after moving a
core module, before trusting a suite you just wrote, or when a feature keeps
regressing despite passing checks.

Run commands from the repository root.

## What it does

`npm run mutate:check` ships a module to a throwaway `git worktree` of `HEAD`,
proves its suite is green there, then lets the language's framework inject small
faults and run the suite after each one:

| Language | Framework | Test command |
| --- | --- | --- |
| TypeScript | StrykerJS, `command` runner | the module's `test:<suite>` script |
| Rust | `cargo-mutants` | `cargo test --lib` |

A fault the suite catches is **killed**; one it does not is **survived** — a
spot where the implementation can be wrong and nothing complains.

Your checkout is never mutated. The worktree, the framework sandbox and the
Rust scratch copy are all disposable.

## Price the run first

One mutant costs one full suite run, so cost is `mutants × suite seconds`:

| Suite | Suite time | 10 mutants | A 44-mutant file |
| --- | --- | --- | --- |
| `cards` | ~1s | ~10s | ~45s |
| `pi-runtime` | ~3s | ~30s | ~2min |
| `agents` | ~4s | ~40s | ~3min |
| `sidecar` | ~17s | ~3min | ~12min |
| `router` | ~150s | ~25min | hours |

The harness reads the mutant count from the framework's instrumentation line
before it runs a single mutant. Above `--max-mutants` it stops and suggests a
narrower `--lines` range instead of burning the budget. **Pick the cheapest
suite that would genuinely catch the fault**; a slow suite is a slow answer, not
a better one.

## Run it

```text
npm run mutate:check -- --list
npm run mutate:check -- --module agentRoster
npm run mutate:check -- --module chat --lines 40-90
npm run mutate:check -- --module fs --max-mutants 5 --minutes 10
npm run mutate:check -- --module context --max-mutants 1
```

| Flag | Meaning |
| --- | --- |
| `--module NAME` | curated module from the map in `scripts/mutate-check.mjs` |
| `--max-mutants N` | refuse a priced run above `N` (default `10`) |
| `--minutes N` | wall-clock stop (default `20`) |
| `--lines A-B` | mutate only a line range (TypeScript) |
| `--force` | run anyway when the price is over the cap |
| `--reset` | forget stored incremental results for the module |
| `--out PATH` | write a short Markdown report |
| `--keep` | keep the sandbox for inspection |

TypeScript results persist in `%TEMP%/navi-mutation/<module>.json` so a rerun
reuses what already ran. Rust shards instead: a 152-mutant file with
`--max-mutants 10` runs shard 1 of 16.

## Read the result

```text
[mutate] 44 result(s) of 44: 21 killed, 22 survived, 1 timeout, 0 invalid
[mutate] mutation score 49% (21/43 scored)
  survived runtime/src/agents/registry.ts:47  ConditionalExpression
```

- **Killed** — a check noticed. Good.
- **Survived** — a wrong implementation passed every check. This is the finding.
- **Timeout** — the mutant hung the suite. Check the timeout is derived from the
  suite, not a fixed number; a genuinely infinite mutant is fine.
- **Invalid** (`CompileError`, `RuntimeError`, `UNVIABLE`) — the mutant did not
  compile or crashed at load. Ignore; it says nothing about the suite.

The score is `killed / (killed + survived)`. It is a diagnostic, not a target:
100% is impossible (equivalent mutants exist) and a low score often means the
module map paired the wrong suite.

### Triage survivors

| Survivor | Reading | Action |
| --- | --- | --- |
| `BlockStatement`, `ConditionalExpression`, `EqualityOperator` in a branch | the branch is not exercised, or its result is not asserted | add the capability assertion (`test`) |
| `StringLiteral` in a user-facing message | the exact copy is not asserted | ignore unless the wording is a contract |
| `MethodExpression`, `ObjectLiteral` on an exported function | nothing calls it | delete it (`quality`) |
| Anything in a 0% module | the suite does not cover the file | fix the module map, not the tests |
| `Timeout` everywhere | the suite is slow or the timeout is too tight | raise `--minutes`, narrow `--lines` |

Do not chase the number. Fix the survivors that would hide a real bug, and say
which ones you left alone and why.

## Module map

`MODULES` in `scripts/mutate-check.mjs` pairs a module with the suite expected to
notice a wrong implementation, plus a `covers` line. Add an entry when a new
capability lands; a pair that scores 0% is either a wrong pairing (fix the map)
or a real gap (fix the suite). Both are useful answers.

## Limits

- `packages/shared` cannot be a target: `node_modules/@navi/*` are absolute links
  back to the main checkout, so a mutant there would not be loaded.
- Rust runs `cargo test --lib`; suite-level Rust behaviour in the Tauri app is
  not covered by cargo-mutants.
- Gated suites (`overlay`, `workspace`, `tts`, …) are excluded; mutation is
  offline only.
- TypeScript cannot stop mid-run with partial results: a stopped run keeps
  nothing, so keep each run under its price cap and let it complete.
- Equivalent mutants survive by definition. A survivor is a question, not a bug.

## Guardrails

- Never mutate the working tree; always go through the harness.
- Never lower a suite or delete a check to raise the score.
- Never add a test that asserts a private function's return value; add the
  capability assertion instead (ADR 0031).
- Do not run a mutation check in `quick`, in a loop, or as part of `dod`.
- Do not report a score without the module, the suite and the run's result count.
- Keep the run under its cap; a 25-minute `router` run is a decision, not a
  default.

## Report

```text
mutation: <module> via <suite> — <score>% (<killed>/<scored>)
  survivors <n>: <file:line> <mutator> — <what the suite fails to assert>
  fixed     <the assertion added, or the dead code removed>
  skipped   <survivors left alone>; risk: <what that leaves>
```
