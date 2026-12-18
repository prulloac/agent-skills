---
name: ui-mockup
description: Use when a screen, navigation flow, state set, transition or interaction needs a decision before implementation — turns a spec, backlog item or UI request into a reviewable to-be mockup at the cheapest useful fidelity (flow, screen or motion) in the repository's own medium, under the design directory.
metadata:
  version: "1.0.0"
  requires: "AGENTS.md, docs/design"
---

# UI mockup

A mockup is a decision artifact, not production code. It exists so a reviewer
can judge a screen, a flow or a transition before implementation commits to it.
Pick the cheapest fidelity that answers the open question, render it in the
repository's own medium, and stop.

This skill owns the design directory (for example `docs/design/`) and its
index `docs/design/index.md`. It never edits `docs/BACKLOG.md`, `docs/specs/`,
`docs/decisions/` or `docs/verification/`; hand the mockup path to the `spec`
skill so `spec` can link it from Design.

The shared design index has one row per artifact:

| Artifact | Kind | Level | Platform | Spec/item | Status | Reviewer |
| --- | --- | --- | --- | --- | --- | --- |
| `<file>` | `as-is` / `to-be` | flow/screen/motion | web/iOS/Android/Windows | `<spec or ITEM-NNN>` | draft/reviewed/superseded | `<name or —>` |

Use `draft` until reviewed; mark an accepted to-be artifact `reviewed` and point
any replaced as-is/to-be artifact at its successor in the same row or a linked
row (`superseded by <artifact>`). Run commands from the repository root.

## Choose the fidelity

| Level | Answers | Artifact | Use when |
| --- | --- | --- | --- |
| Flow | which screens exist, how they connect, what each must show | markdown flow with a diagram and tables | scope or navigation is still open |
| Screen | what one screen looks like and every state it can be in | file in the repository's medium | layout, hierarchy or content is contested |
| Motion | how a state change feels and how long it takes | screen mockup plus a motion contract | timing, transition or reduced-motion behaviour is a decision |

Default to the lowest level that answers the question. Do not render a screen
mockup to settle a navigation question, and do not add motion to a screen
nobody has agreed on yet. The content checklist per level lives in
[references/fidelity.md](references/fidelity.md).

## Pick the medium

Read the repository before choosing. `AGENTS.md` names the platform and the
preview command; layout and manifests confirm it. Then load the matching
adapter:

| Medium | Adapter | Artifact |
| --- | --- | --- |
| Web | [references/web.md](references/web.md) | self-contained HTML/CSS |
| iOS | [references/ios.md](references/ios.md) | SwiftUI preview |
| Android | [references/android.md](references/android.md) | Compose preview |
| Windows | [references/windows.md](references/windows.md) | XAML design-time preview |

A repository can carry more than one platform; match the surface the request
touches. If the target has no preview toolchain available, use the web adapter
and label the artifact an approximation (see "Honesty rules").

## Workflow

1. Read the request and its spec or backlog row. List the open questions the
   mockup must answer. If there are none, stop and say so.
2. Choose fidelity and medium. Check the design directory for an existing
   artifact on the same surface and extend it instead of duplicating it.
3. Start from the matching asset: `assets/flow-template.md` for flows,
   `assets/mockup.html` for web screens. Replace every placeholder.
4. Cover every applicable state, not only the happy path: default, empty,
   loading, error, disabled, plus the states the request names. A screen with
   one state is a sketch, not a mockup.
5. Annotate accessibility decisions where they belong: WCAG 2.2 AA target,
   label, role, focus order and focus return, hit target, contrast, text
   scaling, live-region/announcement behaviour, error association and reduced
   motion. Do not leave them to implementation.
6. If motion is in scope, write the motion contract before styling it:
   trigger, property, duration, easing and reduced-motion behaviour. Use tokens,
   not magic numbers. See [references/motion.md](references/motion.md).
7. Write the artifact under the design directory using the naming that
   directory already uses, add a row to `docs/design/index.md` using the shared
   schema, and hand the artifact path to the `spec` skill so `spec` can link it
   from Design. Do not edit specs.
8. Present the questions the mockup resolves and any it leaves open. Do not
   implement the UI.

## Honesty rules

- An approximation says so on the artifact: "Approximation — not a substitute
  for a device review." Never claim platform conformance from an HTML render of
  a native screen.
- Use fictional or synthetic content. Do not copy customer data, real messages,
  tokens or captured screens with personal information.
- Label what is static: a disabled button in a mockup does not imply the
  behaviour exists.
- Leave production implementation details out of the mockup unless the request
  is specifically about them.

## Guardrails

- Do not touch application source, tests or build configuration. A preview file
  is the one exception, and only under the medium's adapter rules.
- Do not add a framework, package or build step to produce a mockup.
- Do not mock a screen that contradicts an accepted ADR or the spec's contract;
  raise the conflict instead.
- Do not import the mockup into production navigation or ship it as a route.
- Keep each artifact reviewable in one view; split a long flow into one file per
  screen with an index.
- Keep a screen mockup compact: start from the template, add only what the
  states and annotations need, and stay close to its size. A mockup does not
  validate input, compute counters or simulate backend rules.
- Mark the artifact's status (draft, reviewed, superseded) and who reviewed it.

## Related skills

- `ui-reverse-mockup` reconstructs the as-is artifact from a built UI and logs discrepancies; this skill owns to-be mockups and the shared design index.
- `ui-verify` checks implemented screens against the mockup; `spec` links the design artifact; `implement` builds from it.

## Additional references

- [references/fidelity.md](references/fidelity.md) — per-level content checklist and review questions.
- [references/motion.md](references/motion.md) — motion contract, tokens and reduced-motion per platform.
- [references/web.md](references/web.md) — HTML/CSS adapter and approximation rules.
- [references/ios.md](references/ios.md) — SwiftUI preview adapter.
- [references/android.md](references/android.md) — Compose preview adapter.
- [references/windows.md](references/windows.md) — XAML design-time adapter.
