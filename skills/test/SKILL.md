---
name: test
description: Add or extend the repository's verification harness and wire new suites into its runner; use when a spec's Definition of Done needs a command, a capability is added, or a bug needs a regression check.
metadata:
  version: "1.0.0"
---

# Test

The harness is the repo's proof. The repository's verification runner owns the
suite registry; the check scripts it calls own the assertions. This skill adds
and extends them without turning the default run into a live-system test.

Run commands from the repository root.

## Map a DoD line to a check

A DoD line is only done when it has a command that exits 0 or an observable
result a person can confirm. For each line, decide:

| Kind | Use when | Output |
| --- | --- | --- |
| deterministic check | request shape, parser, routing, file rules | exit code + assertion lines |
| gated check | live server, desktop UI, production build | same, behind a flag |
| manual check | screen position, visual target, real keystroke | recorded observation |
| blocked | precondition missing | explicit `blocked`, never `pass` |

If a line says "works correctly", "robust", or "as expected", hand it to the
`spec` skill before writing a check.

## Workflow

1. Read the spec's Definition of Done and the runner's suite registry.
2. Choose the smallest existing suite. Reuse the repo's existing stub upstream
   for any model or network path; do not add a second fake.
3. Write the check and run it against the unmodified tree **first**. Keep the
   command and the first failing assertion; see "Write it red".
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

## Good and bad checks

| Good | Bad |
| --- | --- |
| Boots the real service on a free port | Asserts a mock returns what the mock was told |
| Sends a real request and reads the event order | Sleeps and hopes the stream is ready |
| Fails with a specific missing assertion | Prints a warning and exits 0 |
| Uses the existing stub upstream | Requires a live provider in the quick group |
| Repeats a flaky check enough to expose the flake | Retries until green |

## Guardrails

- Default suites stay offline. Live-server, UI and build suites remain gated
  behind their consent flags.
- Do not run UI, network, or build checks unattended or in a loop.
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
