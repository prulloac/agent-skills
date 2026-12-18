---
name: mutation
description: Use when the user asks how good the tests are, after refactoring a core module, before trusting a green suite, or when a DoD passes but the behaviour still feels unproven — measures whether suites would notice a wrong implementation by mutating a module and rerunning the suite that should catch it, on demand rather than in the lifecycle.
metadata:
  version: "1.0.0"
  requires: "AGENTS.md"
---

# Mutation

A green suite proves the code passes the checks that exist. Mutation testing asks
a narrower question: **if the implementation were wrong, would any check fail?**

This skill is on demand. It is not a lifecycle gate, it is not part of the DoD
runner, and it never runs as part of a quick check. Run it when the answer
matters: after moving a core module, before trusting a suite you just wrote, or
when a feature keeps regressing despite passing checks.

Run commands from the repository root.

## What it does

The repository's mutation command, documented in `AGENTS.md`, ships a module to a
throwaway `git worktree` of `HEAD`, proves its suite is green there, then lets
the language's mutation framework inject small faults and run the suite after
each one. Use whichever framework the repo already configures for its language;
do not add a second one.

A fault the suite catches is **killed**; one it does not is **survived** — a spot
where the implementation can be wrong and nothing complains.

Your checkout is never mutated. The worktree and the framework sandbox are
disposable.

## Price the run first

One mutant costs one full suite run, so cost is `mutants × suite seconds`:

| Suite | Suite time | 10 mutants |
| --- | --- | --- |
| a fast unit suite | seconds | seconds |
| a service-level suite | tens of seconds | minutes |
| an end-to-end suite | minutes | hours |

Read the mutant count from the framework's instrumentation line before it runs a
single mutant. Above the cap it should stop and suggest a narrower line range
instead of burning the budget. **Pick the cheapest suite that would genuinely
catch the fault**; a slow suite is a slow answer, not a better one.

## Run it

```text
<mutate> --list
<mutate> --module <name>
<mutate> --module <name> --lines A-B
<mutate> --module <name> --max-mutants 5 --minutes 10
```

| Flag | Meaning |
| --- | --- |
| `--module NAME` | a curated module from the repo's mutation map |
| `--max-mutants N` | refuse a priced run above `N` |
| `--minutes N` | wall-clock stop |
| `--lines A-B` | mutate only a line range |
| `--force` | run anyway when the price is over the cap |
| `--reset` | forget stored incremental results for the module |
| `--out PATH` | write a short Markdown report |
| `--keep` | keep the sandbox for inspection |

Incremental results are cached per module so a rerun reuses what already ran. If
the framework shards large files, a run above the cap covers the first shard.

## Read the result

```text
[mutate] 44 result(s) of 44: 21 killed, 22 survived, 1 timeout, 0 invalid
[mutate] mutation score 49% (21/43 scored)
  survived src/<module>:47  ConditionalExpression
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
| A branch operator (`if`, comparison, boolean) | the branch is not exercised, or its result is not asserted | add the capability assertion (`test`) |
| A user-facing string literal | the exact copy is not asserted | ignore unless the wording is a contract |
| A method or object literal on an exported function | nothing calls it | delete it (`quality`) |
| Anything in a 0% module | the suite does not cover the file | fix the module map, not the tests |
| A timeout everywhere | the suite is slow or the timeout is too tight | raise the wall-clock cap, narrow the line range |

Do not chase the number. Fix the survivors that would hide a real bug, and say
which ones you left alone and why.

## Module map

The repo's mutation map pairs a module with the suite expected to notice a wrong
implementation, plus a `covers` line. Add an entry when a new capability lands; a
pair that scores 0% is either a wrong pairing (fix the map) or a real gap (fix
the suite). Both are useful answers.

## Limits

- A package whose dependencies are symlinked back to the main checkout cannot be
  a target: a mutant there would not be loaded.
- Some frameworks only exercise unit-level behavior; suite-level behavior in a
  different layer is not covered.
- Gated suites (UI, desktop, network) are excluded; mutation is offline only.
- Some frameworks cannot stop mid-run with partial results: a stopped run keeps
  nothing, so keep each run under its price cap and let it complete.
- Equivalent mutants survive by definition. A survivor is a question, not a bug.

## Guardrails

- Never mutate the working tree; always go through the harness.
- Never lower a suite or delete a check to raise the score.
- Never add a test that asserts a private function's return value; add the
  capability assertion instead.
- Do not run a mutation check in the quick set, in a loop, or as part of `dod`.
- Do not report a score without the module, the suite and the run's result count.
- Keep the run under its cap; a multi-hour run is a decision, not a default.

## Report

```text
mutation: <module> via <suite> — <score>% (<killed>/<scored>)
  survivors <n>: <file:line> <mutator> — <what the suite fails to assert>
  fixed     <the assertion added, or the dead code removed>
  skipped   <survivors left alone>; risk: <what that leaves>
```
