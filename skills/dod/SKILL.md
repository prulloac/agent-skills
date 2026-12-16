---
name: dod
description: Run a spec's Definition of Done with the repository's verification runner, capture evidence in docs/verification, and report pass/fail/blocked per item; use when closing a backlog item, verifying a spec, or reviewing work before a release.
metadata:
  version: "1.0.0"
  requires: "docs/verification"
---

# Definition of Done

A spec is not done because the code exists. It is done when every DoD line has
evidence. This skill runs the checks, writes the evidence record, and reports
what still blocks closure. It never edits the backlog.

## Evidence record

The repository's verification runner, named in `AGENTS.md`, writes one report to
`docs/verification/NN-<timestamp>.md` with the commands, exit codes, durations,
environment, and redacted output. One report per run; never overwrite an earlier
one.

Run it from the repository root with the target spec and the suites you need:

```text
<verify> --spec NN <suite>...
```

Most runners offer a dry-run that prints the plan, an output-path override, and
consent flags for intrusive checks. Read the runner's own help before using a
flag the repo does not document.

## Suites

The runner owns a registry of named suites. Treat that registry as the single
source of truth: list it, pick the smallest set that covers the spec, and do not
copy the table into this skill, where it will drift.

Each suite should state what it covers and whether it needs a consent gate. A
suite that needs the desktop, the network, a build, or an installer reports
`blocked` until its gate is passed.

## Verdicts

- **pass** — the command exited 0 and its observable result matches the spec.
- **fail** — non-zero exit, timeout, or the output contradicts the DoD.
- **blocked** — a precondition is missing (no desktop session, no model server,
  no credential, gate not granted). Blocked is never pass.
- **manual** — a person observed the result. Record what they saw and when.

Never infer a pass from reading code or from a previous run. Re-run after any
change.

## Workflow

1. Read the target spec's Definition of Done and the matching backlog row.
2. Choose the smallest suite set that covers the spec. Do not run everything by
   default; UI, network, build and install suites need consent.
3. Run the suites through the repository's verification runner.
4. Open the report and fill the `## DoD mapping` section. One row per DoD line,
   mapped to a suite or a manual check. For a new capability, quote the red
   evidence from the handoff — the command that failed before the change and its
   first failing assertion. A line with no red run is recorded as
   `pass — not seen red`, so the gap stays visible instead of reading as proof.
   Add a `- DoD verdict: X pass / Y blocked` line under the suite summary so the
   overall result is not confused with the suite pass count.
5. Run the manual checks the spec requires, such as confirming a UI interaction
   or an OS-level action on the target platform. Ask the user to confirm what
   they saw.
6. Report the verdict and the report path. If every line passes, say the backlog
   row is eligible for `Done`; hand the evidence to the `backlog` skill and the
   `spec` skill. Backlog closes the row, and the spec flips to `Implemented` with
   the verification link.
7. If an item fails, report the failing check and the first actionable error.
   Do not modify code or tests to make it pass; that is separate work.

## Gates and consent

- A UI suite may take over the keyboard or open a window and interfere with the
  user's desktop. Ask before granting it.
- A network suite talks to a live server or provider and may need a credential.
  Ask before granting it.
- A build suite is slow. Ask before granting it.
- An installer suite installs and uninstalls the app in the current-user
  profile. Ask before granting it.
- Do not run checks that touch the network, the UI, or a release build in a loop
  or unattended.

## Guardrails

- Redact secrets. Never paste `.env` values or tokens into a report; the runner
  already scrubs known secret values and auth headers.
- Do not edit or delete earlier reports; append a new run instead.
- Do not mark backlog rows `Done`, `In review`, or `Dropped` from this skill.
- A skipped or gated suite is `blocked`, not `pass`. Say so explicitly.
- If the spec's DoD is unfalsifiable, use the `spec` skill to fix the DoD before
  claiming verification.
- Manual checks require a human. Do not simulate them from code review.
