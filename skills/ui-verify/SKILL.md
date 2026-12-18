---
name: ui-verify
description: Use when a UI change needs evidence, a visual or accessibility check fails, or a Definition of Done line names a screen — derives and runs the UI check matrix for an implemented screen against its reviewed mockup and DoD across web, iOS, Android and Windows, through test's harness.
metadata:
  version: "1.0.0"
  requires: "AGENTS.md"
---

# UI verification

`test` owns the repository's verification harness; this skill owns the **UI
check matrix** and the platform checks that feed it. It does not create a second
runner and it does not write verification records — it hands evidence to `dod`.

Run commands from the repository root. Read `AGENTS.md` for the UI gate, the
supported devices and any existing visual or accessibility tooling. Target
locales/RTL, assistive-tech/conformance targets, and supported browser/OS/device
rows come from `i18n`, `accessibility-audit`, and `compatibility`; this skill
does not define a competing matrix.

## From screens to checks

Start from the mockup under the design directory and the spec's Definition of
Done. For every screen and every state, pick the cheapest check that can fail
for the right reason:

| Check kind | Catches | Runs in |
| --- | --- | --- |
| component or logic check | state mapping, conditional rendering, input handling | default suite |
| accessibility check | missing labels, roles, focus order, contrast, scaling | default or gated |
| visual snapshot | layout and style drift | gated, per platform |
| interaction check | navigation, keyboard, gestures, transitions | gated |
| manual observation | timing feel, device-only behaviour, real screen reader | recorded by a person |

Rules:

- Every state in the mockup's state list gets at least one check, or an explicit
  manual note saying why it cannot be automated.
- Assert state logic before pixels. A snapshot that only proves pixels is the
  fallback, not the default.
- Check the observable, not the implementation detail.
- A new check follows `test`'s red-first rule: run it against the unmodified
  tree before the change.
- A new tool or dependency needs the `deps` decision and explicit approval; do
  not add a visual-diff library or browser driver on your own.

## Workflow

1. Read the spec DoD, the mockup and `AGENTS.md`. List the platforms in scope.
2. Load the platform references for those platforms:
   [references/web.md](references/web.md), [references/ios.md](references/ios.md),
   [references/android.md](references/android.md),
   [references/windows.md](references/windows.md).
3. Build the check matrix — screen × state × check kind — using
   [references/check-matrix.md](references/check-matrix.md). Record the mockup
   path, status/reviewer and design-index revision in the matrix header; if no
   reviewed mockup exists, record the as-is baseline/code reference and mark the
   gap for `review`/`spec`.
4. Add missing checks to the repository's harness following `test`: same suite
   registry, same helpers, gated flags for device, visual and interaction work.
5. Run the new checks on the unmodified tree first, then after the change.
6. Run the manual observations once on a real target or device and record them
   as observations, not passes.
7. Hand the commands, outputs and manual results to `dod` for the verification
   record. List skipped checks and the risk they leave, as `quality` does.
8. Report every mockup/implementation mismatch as a bug or a spec question. Do
   not quietly update the mockup to match a bug.

## Accessibility

Run the cross-platform checklist in
[references/accessibility.md](references/accessibility.md) for every screen.
Automate what can be asserted from the tree; leave the real screen-reader pass,
contrast on real displays and motion feel as manual observations.

## Usability / UAT handoff

Technical screen/state/accessibility checks are this skill's scope. Task-based
usability/UAT sessions (task success, time/error/help-seeking, assistive-tech
user testing) are planned and synthesized by `user-research`; record manual UAT
observations in the `dod` verification record and route task defects to
`bug`/`backlog`, spec mismatches to `spec`, and design questions to
`ui-mockup`/`ui-verify`.

## Manual observations

Some lines cannot be automated honestly: animation feel, interruption,
device-only gestures, real screen-reader reading order, font rendering and
high-contrast themes. A manual observation is evidence only when it records:

- target and device, with OS version
- what was done, step by step
- what was observed, including the surprise
- who observed it and when

Never record a manual check as `pass` when nobody ran it. Use `blocked` or
`not run`.

## Guardrails

- Do not weaken, skip or delete an existing check to get green.
- Do not run device, visual or interaction checks unattended or in a loop.
- Do not capture real user data, secrets or personal screens into snapshots or
  fixtures.
- Do not create a second verification runner; extend the repository's.
- Do not count an approximation from `ui-mockup` as platform evidence; verify on
  the target platform.
- Do not add retries to hide flakiness. Fix the flake or put the check behind a
  gate.
- Do not mark a screen verified from a single viewport, theme or font scale when
  the DoD names more.

## Additional references

- [references/check-matrix.md](references/check-matrix.md) — matrix, coverage rules and report shape.
- [references/example.md](references/example.md) — filled matrix, manual observation and report example; validate with `node <skill-dir>/scripts/check_ui_matrix.cjs --file <matrix.md>`.
- [references/accessibility.md](references/accessibility.md) — cross-platform accessibility checklist.
- [references/web.md](references/web.md) — browser checks, breakpoints and reduced motion.
- [references/ios.md](references/ios.md) — XCTest, snapshots, Dynamic Type and VoiceOver.
- [references/android.md](references/android.md) — Compose tests, screenshots, TalkBack and font scale.
- [references/windows.md](references/windows.md) — WinUI checks, Narrator, contrast and animation settings.
