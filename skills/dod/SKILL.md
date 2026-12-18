---
name: dod
description: Use when verifying a spec, a spec-less backlog item or bug fix, or a release target with the repository's verification runner — writes evidence in docs/verification and reports pass/fail/blocked per item.
metadata:
  version: "1.0.0"
  requires: "AGENTS.md, docs/verification"
---

# Definition of Done

A spec is not done because the code exists. It is done when every DoD line has
evidence. This skill runs the checks, writes the evidence record, and reports
what still blocks closure. It never edits the backlog.

## Evidence record

The repository's verification runner, named in `AGENTS.md`, writes one report to
`docs/verification/<target>-<timestamp>.md` with the commands, exit codes,
durations, environment, and redacted output. One report per run; never overwrite
an earlier one. `<target>` is:

- `NN` — a numbered spec (`docs/specs/NN-slug.md`);
- `ITEM-NNN` — a spec-less backlog item;
- `BUG-NNN` — a bug-only fix;
- `RELEASE-<version>` — release preflight.

Run it from the repository root with the target and the suites you need. Use the
runner's documented target option; a typical spec invocation is:

```text
<verify> --target NN <suite>...
```

If the runner only documents `--spec NN`, use it for specs and use its
non-spec target option (or the nearest covering spec plus the target ID recorded
in the report) for `ITEM`/`BUG`/`RELEASE` runs; do not silently omit the target.
Most runners offer a dry-run that prints the plan, an output-path override, and
consent flags for intrusive checks. Read the runner's own help before using a
flag the repo does not document. `release` may invoke the runner for a
`RELEASE-<version>` target; it does not hand-write this record — `dod` owns the
report shape and the runner writes the file.

## Suites

The runner owns a registry of named suites. Treat that registry as the single
source of truth: list it, pick the smallest set that covers the spec, and do not
copy the table into this skill, where it will drift.

Each suite should state what it covers and whether it needs a consent gate. A
suite that needs the desktop, the network, a build, or an installer reports
`blocked` until its gate is passed.

## Verdicts

- **pass** — the command exited 0 and its observable result matches the spec; for
  threshold/statistical checks, the required threshold was met with the recorded
  sample/confidence and environment.
- **fail** — non-zero exit, timeout, out-of-tolerance metric, or the output
  contradicts the DoD.
- **blocked** — a precondition is missing (no desktop session, no model server,
  no credential, gate not granted, required sample/load duration not approved).
  Blocked is never pass.
- **manual** — a person observed the result. Record what they saw and when.

Never infer a pass from reading code or from a previous run. Re-run after any
change.

## Specialized evidence

For characterization/golden-master checks, record the baseline fixture and
whether the diff is an accepted behavior change. For benchmark/performance and
load/soak checks, record the metric definition, baseline/budget, threshold,
sample size, environment/hardware, duration/profile, variance, and recovery
result; a single run is not a trend. For locale/device/compatibility checks,
record the exact locale/browser/OS/device row against the compatibility matrix.
For statistical or AI/model evaluations, record the eval dataset version,
scoring rule, threshold/margin, slice results, and judge calibration evidence
where applicable; use `test`/`experiment-eval` for the suite contract. Operational evidence (alert firing, restore drill) must name the
environment and observation; missing consent or environment stays `blocked`.

## Workflow

1. Read the target: the spec's Definition of Done and its backlog row; for a
   spec-less item or bug-only fix, read the row/bug report and ask the user for
   the observable acceptance checks, then record them in the report. For a
   release target, read the preflight checklist from `release`. Read any
   `docs/reviews/` record and `quality` report: a `FAIL` review finding or a
   blocked quality gate makes the verification `blocked`, not `pass`. Read any
   applicable Phase 2 specialist evidence (threat/privacy/performance/a11y/i18n/
   compatibility/API-event/data-AI records); a blocked specialist gate is
   `blocked`, not `pass`.
2. Choose the smallest suite set that covers the target. Do not run everything by
   default; UI, network, build and install suites need consent.
3. Run the suites through the repository's verification runner.
4. Open the report and fill the `## DoD mapping` section. One row per DoD or
   acceptance line, mapped to a suite or a manual check. For a new capability,
   cite the persisted red-evidence path (`docs/verification/red/<target>-<timestamp>.md`)
   from the `test`/`implement` handoff — the command that failed before the
   change and its first failing assertion. A line with no red run or persisted
   path is recorded as `pass — not seen red`, so the gap stays visible instead of
   reading as proof.
   Add a `- DoD verdict: X pass / Y blocked` line under the suite summary so the
   overall result is not confused with the suite pass count.
5. Run the manual checks the target requires, such as confirming a UI interaction
   or an OS-level action on the target platform. Ask the user to confirm what
   they saw and record the observation.
6. Report the verdict and the report path. If every line passes:
   - spec target → hand evidence to `backlog` and `spec`; `backlog` closes the
     row and `spec` flips to `Implemented` with the verification link;
   - `ITEM-NNN` target → hand evidence to `backlog` for closure;
   - `BUG-NNN` target → notify `bug` with the evidence path so it can move to
     `Fixed`, and hand evidence to `backlog`;
   - `RELEASE-<version>` target → hand the report to `release` for preflight.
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

## Related Phase 3 handoffs

- Behavioral agent/skill/tool eval evidence → `agent-evals` (suite mechanics remain `test`); approval record contract → `approval-policy`; agent-run trace evidence → `agent-observability`.
