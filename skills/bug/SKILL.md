---
name: bug
description: Use when capturing a product defect in docs/bugs with redacted diagnostics and a linked backlog item, or updating a report through review and close — a bug shows up while using the product, a user describes broken behavior, the agent discovers a defect it did not cause, or an existing report needs updating. Keeps local reports as the source of truth unless the project explicitly routes defects to another issue tracker.
metadata:
  version: "1.0.0"
  requires: "docs/bugs"
---

# Bug

A bug report records what was observed, not what someone guessed the cause is.
This skill owns `docs/bugs/` — numbering, shape, status and redaction — and
hands everything else to its owner skill. Diagnosis is `debug`; the red
regression check is `test`; fixing is `implement`; verification evidence is
`dod`; the queue is `backlog`.

Read `references/template.md` before writing a report. Run commands from the
repository root. Never put a secret in a report.

## Lifecycle

| Stage | Owner | Result |
| --- | --- | --- |
| Intake | `bug` | symptom, repro rate, environment |
| Capture | `bug` + `backlog` | `docs/bugs/NNN-slug.md` and one `ITEM-NNN` row |
| Diagnose | `debug` | cause, hypothesis, and reproduction; no source change |
| Regression check | `test` | red check wired into the runner before the fix |
| Fix | `implement` | code change that makes the red check pass |
| Review | `review` | correctness/contract verdict for non-trivial fixes; `implement` notifies `bug` when the fix is ready for review |
| Verify | `test` / `dod` | verification evidence the defect is gone |
| Close | `bug` | `Fixed`, history row, asks `backlog` to move the row |

## Self-report

The agent files a report itself when it finds a defect it did not cause. Do not
ask first and do not stop the current task to do it; capture the observation,
file, then name the bug and backlog IDs in the same response. This is the one
sanctioned exception to the `backlog` skill's explicit-request rule, and it is
limited to a new `Later` / `P3` row — never triage, reprioritize or move another
row under it.

File when all hold:

- the failure appeared in a command, test, build, launch or live run, and
- the change in progress does not explain it, and
- it is not already covered by an existing report or backlog item (grep
  `docs/bugs/` and `docs/BACKLOG.md` for the command, error text and surface).

Do not file for a failure you just introduced (fix it with `debug`/`implement`), a
typo or missing import in your own edit, a rerun that went green once with no
recorded rate, a user-environment change you cannot observe (ask), or a missing
feature that is not a contradiction of a contract (hand it to `backlog`).

1. Record what you saw now: exact command, expected, actual, `N/M` attempts and
   the time window. Depth-first diagnosis is `debug`'s job, not this one.
2. Run the repo's bug-diagnostics command when it is read-only. If it needs a consent flag
   or a live surface, skip it and say why in the report instead of fabricating
   an environment.
3. Write the report from `references/template.md` with the next number. Set
   `Reproduced` when the attempts reproduced it, otherwise `Open`. Fill `History`
   with `Report created` and `agent`.
4. Ask the `backlog` skill to capture one row in `Later` / `P3` with the report
   link in the `Item` cell and `Spec` as `—`; do not edit `docs/BACKLOG.md`
   yourself. Record the returned `ITEM-NNN` in the report's Backlog field.
5. Run the backlog validator and the docs audit; fix a failure before
   returning to the original task.
6. Continue the task unless the defect blocks it. If it does, use `debug` or say
   plainly what is blocked.

## Intake

If the defect is causing active customer impact or an outage, start an
`incident` record first and capture the bug report alongside it; active
mitigation is `incident`'s job, not this report's. Ask only for what is missing;
do not interrogate the user for fields the diagnostics already answer.

1. What the user was doing, in their words.
2. What they expected and what happened instead, including exact text.
3. Whether it repeats — always, sometimes, or once.
4. When it started, and what changed near that time (update, install, config).

If the user cannot reproduce it, say so plainly and set the report to `Cannot
reproduce` only after the environment is captured.

## Diagnostics

Run the repo's bug-diagnostics command. It collects versions, OS, git state, env **key
names**, port states and `GET /health`, and passes everything through a
redactor. Add `--log <path>` for a file the user already has; never ask for
`.env`, clipboard contents, session text or a bearer token.

- The bundle never reads `.env` values and never calls `/api/*`.
- Any new secret shape (a new token env var, a new credential prefix) belongs in
  the redactor's `REDACTIONS` list **and** its self-test case list.
- After touching the redactor, run the diagnostics self-test
  and keep it green. A failing self-test blocks the report.
- If the redactor is broken and cannot be fixed now, write the report without a
  diagnostics block and say why. Do not paste an unredacted bundle.

## Reproduce

Reproduce with the narrowest read-only step first: launch the app, open the
affected screen, rerun the failing command. Ask before a run that needs network, a UI
session, a build or an installer, and keep to the repo's consent flags.

- Record the repro rate as attempts (`2/2`, `0/5`). One observed failure is not a
  rate.
- If it does not reproduce, capture the environment and the exact time window
  anyway. A report with evidence of absence is still useful.
- Do not change code, ports, env values, or config to make a symptom appear.

## Writing the report

1. Pick the number: highest `NNN` in `docs/bugs/` plus one, three digits, never
   reused or renumbered. Create the directory if it is absent.
2. Copy `references/template.md` to `docs/bugs/NNN-kebab-slug.md`. The slug is at
   most five words.
3. Fill `Summary`, `Steps to reproduce`, `Expected` and `Actual` from what was
   observed. Link the spec or ADR that defines correct behavior; if none exists,
   say "no contract covers this" rather than inventing one.
4. Paste the redacted diagnostics under `Environment`. Put long log tails in a
   file beside the report and link it.
5. Leave `Suspected cause` out unless an observation supports it. One
   hypothesis, the observation that would falsify it, and its status.
6. Add the `History` row with today's date.
7. Ask the `backlog` skill to capture one row with the report link in the
   `Item` cell: `Fix <symptom> ([bug 001](../bugs/001-<slug>.md))`. When
   `backlog` returns the `ITEM-NNN` ID, record it in the report's Backlog field
   and add a History row. Hand `backlog` the severity-to-`Pri` suggestion; never
   write `Pri` or edit `docs/BACKLOG.md` from this skill.
8. Run the backlog validator and the docs audit.

## Severity

Severity describes the defect; the backlog owns `Pri`. Suggest the mapping, do
not write `Pri` yourself.

| Severity | Meaning | Suggested `Pri` |
| --- | --- | --- |
| `S1` | Data loss, a stuck process, a token or secret exposed, or the product unusable | `P0` |
| `S2` | A core flow fails with no reasonable workaround | `P1` |
| `S3` | A feature is degraded or wrong but has a workaround | `P2` |
| `S4` | Cosmetic, or a wording and layout defect | `P3` |

## Status

Exactly one:

- `Open` — recorded, not reproduced.
- `Reproduced` — reproduces on demand; `debug` has a target.
- `Fix in review` — `implement` changed code; review/quality/verification not
  recorded. `implement` notifies `bug` when the fix is ready for `review`.
- `Fixed` — evidence exists: a passing regression check recorded in the report
  or a `docs/verification/` record. For a manual-only defect, record the user's
  observation and date. `dod` notifies `bug` with the evidence path.
- `Cannot reproduce` — environment captured, symptom did not recur.
- `Duplicate of NNN` — same defect as an earlier report; keep the body.

Never set `Fixed` from "the code looks right" or from the presence of a commit
alone. When a report closes, add a `History` row with the evidence path, ask
`backlog` to move the linked row, and keep the file. Reports are append-only; do
not delete or renumber.

## Guardrails

- One report per file, one defect per report. Split unrelated symptoms.
- Never record a secret, a bearer token, an env value, a full user path, or
  clipboard and session content. Redact before writing, not after.
- Do not invent repro steps, error text, versions, or an environment you did not
  observe.
- Do not file a GitHub issue unless the user explicitly asks for that workflow;
  the local report remains the source of truth unless the project routes
  defects elsewhere. Ask before any network run.
- Do not weaken a check, disable a suite, or lower a timeout to close a report.
- Do not promote a report to a spec; hand that to `backlog`/`spec` when the fix
  needs a contract.
- Do not edit the backlog, specs, ADRs, or verification records from this skill.
- Do not mark a report `Fixed` without evidence, and do not close the backlog row
  before the user confirms.
