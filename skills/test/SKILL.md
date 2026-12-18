---
name: test
description: Use when a spec's Definition of Done needs a command, a capability is added, or a bug needs a regression check; owns the repository verification harness, assertions, suite registry, and red-check protocol.
metadata:
  version: "1.0.0"
  requires: "docs/verification"
---

# Test

The harness is the repo's proof. The repository's verification runner owns the
suite registry; the check scripts it calls own the assertions. This skill adds
and extends them without turning the default run into a live-system test. It owns test shape, suite placement, registry wiring, the
red-check protocol, and `docs/verification/red/` (the append-only red-evidence
store; green reports remain `dod`'s). `implement` invokes it for new-behaviour
checks, `debug` hands it regression-check requests, `quality` audits capability
coverage rather than restating these rules, and `dod` runs existing checks.

Run commands from the repository root.

## Map a DoD line to a check

A DoD line is only done when it has a command that exits 0 or an observable
result a person can confirm. For each line, decide:

| Kind | Use when | Output |
| --- | --- | --- |
| deterministic check | request shape, parser, routing, file rules | exit code + assertion lines |
| characterization / golden-master | capturing existing legacy behaviour before a refactor or migration | recorded baseline + diff/approval evidence |
| benchmark / performance | runtime budget, baseline, latency/throughput/memory check | metrics + threshold + environment metadata |
| load / soak / capacity | throughput, stress, spike, endurance or saturation check (bounded, consented run) | profile + duration + metrics + recovery result |
| locale / device / compatibility | locale, RTL, browser/OS/device/version matrix checks | pass/fail + environment/locale row |
| gated check | live server, desktop UI, production build | same, behind a flag |
| manual check | screen position, visual target, real keystroke | recorded observation |
| blocked | precondition missing | explicit `blocked`, never `pass` |

If a line says "works correctly", "robust", or "as expected", hand it to the
`spec` skill before writing a check.

## Workflow

1. Read the target: the spec's Definition of Done, or the bug report's expected
   behavior for a regression check, and the runner's suite registry.
2. Choose the smallest existing suite. Reuse the repo's existing stub upstream
   for any model or network path; do not add a second fake.
3. Write the check and run it against the unmodified tree **first**. Keep the
   command and the first failing assertion; see "Write it red". Write the red
   evidence to `docs/verification/red/<target>-<timestamp>.md` and hand that
   path back to `implement` or `debug` in the handoff, not only as chat text.
   - run on an isolated port and a temp directory
   - assert the observable, not the implementation detail
   - print `ok`/`FAIL` lines and exit non-zero on failure
   - use a timeout and clean up child processes
   - redact secrets before printing
4. Wire it up:
   - add a suite to the runner's registry
   - add it to the runner's quick group only if it is offline and non-intrusive
   - add a task-manifest script if it is a standalone entry point
5. Update any generated scripts or suite table the repo keeps, for example in
   `README.md`; the runner's registry stays the single source of truth.
6. Run the suite directly, then through the runner in dry-run and for real.

## Write it red

A check that has never failed is not evidence. Before the source changes, the
new assertion must fail because the behaviour is missing, and the failure has to
come from the behaviour, not from the harness:

| Valid red | Invalid red |
| --- | --- |
| an assertion on the missing field or value | a syntax error, a type error, an import error |
| `404` / `501` for a route that is not there yet | a port already in use, or a timeout on a server that never starts |
| the old value where the new one belongs | the wrong suite, a missing fixture, a stale temp dir |
| an event that never arrives | the check throwing before it asserts anything |

Record the command and the first failing line; the handoff and the DoD mapping
quote them. Two outcomes are allowed when the check is green before the change:

- the behaviour already exists — say so; the check is regression protection,
  not evidence for a new line;
- the assertion is too weak — strengthen it until it can fail, then run it red.

After the change, re-run the same check and confirm it passes for the reason it
failed. Do not swap in an easier assertion along the way.

## Red evidence path

For every red check, write `docs/verification/red/<target>-<timestamp>.md`
(create the directory if absent; never overwrite an earlier file). `<target>` is
`NN` for a spec, `ITEM-NNN`, `BUG-NNN`, or `CASE-slug` for a standalone check.
Record:

- the command and owning suite;
- the tree state (commit or worktree) before the source change;
- the first failing assertion and why the failure is valid red per the table
  above;
- the path or change request that `implement`/`debug` will make;
- the timestamp and author.

`test` owns this path; `implement`, `debug`, `quality`, and `dod` cite it but do
not edit it. If the runner writes its own red artifact, point to that path and
record the runner's target/suite instead; do not duplicate it.

## Test shape

- One suite per capability, driving the real surface: start the service, call
  the route, send the request, render the component.
- Fixtures only at the boundary — a stub upstream, a temp workspace, a trusted
  hook file. Reuse the repo's existing fixture; never add a second fake upstream.
- A unit test is allowed only for pure branching logic (a parser, a hash, a
  validator) and sits beside the suite it serves, not in a parallel test tree.
- No per-method tests. Do not assert a private function's return value or call
  count; assert the observable result of the request, route or screen.
- An existing per-method test is left alone unless you are already touching that
  file, in which case fold it into the capability suite.
- One DoD line, one check. If a line needs two observations, split the line
  through `spec`.

| Good | Bad |
| --- | --- |
| Boots the real service and asserts the response | Calls a private helper and asserts what the helper returned |
| Sends one request through the real path and reads the result | Stubs the path and asserts the stub was called |
| Renders the component and reads the accessible text | Re-implements the component's logic in the test |

## Specialized suites

- **Characterization:** before a behavior-preserving refactor or migration,
  capture the current observable behaviour as golden fixtures/approval cases,
  record known quirks explicitly, and run the baseline green before changing code.
  These checks identify the legacy baseline; new behaviour still needs a red check.
- **Benchmark / performance:** record the command, dataset, hardware/runtime,
  warm-up, metric definition, baseline, tolerance, and sample size. A threshold
  check compares against the recorded budget and reports variance, not one run.
- **Load / soak / capacity:** define workload (concurrency/rate/duration/data
  size), isolated environment, p95/p99/error/saturation metrics, recovery check,
  and teardown. These are gated and require explicit approval, a time cap, and
  no unattended loop; a bounded soak run is an explicit exception to the default
  offline/no-loop rule.
- **Locale / device / compatibility:** source target locales, browsers, OS
  versions, devices, and viewports from the compatibility matrix; record the
  exact environment row for every result.
- **Multi-service / integration:** describe how dependencies are composed or
  virtualized (ephemeral services, sandboxes, stubs), network-failure/timeout/
  retry cases, data isolation, and teardown. Use the existing harness before
  adding a second orchestration layer; `contract-test` owns cross-service/version
  expectations and wires its suites through this harness.
- **Mutation probe:** after a core refactor or when a green suite is suspiciously
  easy, request `mutation`; route surviving mutants to `test` (assertion gaps)
  and dead exported code to `quality`. Never make mutation part of the default DoD
  gate.

## Good and bad checks

| Good | Bad |
| --- | --- |
| Boots the real service on a free port | Asserts a mock returns what the mock was told |
| Sends a real request and reads the event order | Sleeps and hopes the stream is ready |
| Fails with a specific missing assertion | Prints a warning and exits 0 |
| Uses the existing stub upstream | Requires a live provider in the quick group |
| Repeats a flaky check enough to expose the flake | Retries until green |

## Guardrails

- Do not edit application source or make a failing product behaviour pass; own
  only test assertions, suite placement, runner wiring, and red-check evidence.
- Default suites stay offline. Live-server, UI and build suites remain gated
  behind their consent flags.
- Do not run UI, network, or build checks unattended or in a loop; a bounded
  load/soak run is allowed only with explicit approval, a time cap, isolation,
  and teardown.
- Do not weaken an existing assertion, raise a timeout, or delete a check to
  get a green run. Report the failure instead.
- Do not write a check after the implementation and call it done. Run it red
  first, or record it as regression protection for behaviour that already
  existed.
- Do not commit secrets, real tokens, or captured screen content as fixtures.
- One check per DoD line. If a line needs two observations, split the line.
- Keep the suite registry in one place; do not hardcode a second list in another
  skill.


## Additional references

- [references/bdd-profile.md](references/bdd-profile.md) — Given/When/Then scenarios and the layer map for behaviour tests.
