---
name: ui-reverse-mockup
description: Use when an existing app has no design artifact or an update needs a baseline review — reconstructs a reviewable as-is mockup of the current screen, flow or state set so changes can be decided before implementation.
metadata:
  version: "1.0.0"
  requires: "AGENTS.md, docs/design"
---

# UI reverse mockup

An as-is mockup is a reconstruction of what the built interface does today. It
exists so a reviewer can inspect the current screen, flow and states, compare
options and decide what to change before anyone edits application code.

This skill owns the **as-is** design artifact and its observation record. It
does not design the future state: hand the candidate changes it produces to
`ui-mockup` for to-be variants. It never edits application source, tests, build
configuration or the repository's verification records. It does not replace
`ui-verify`, which verifies implementations against a target mockup.

Run commands from the repository root.

## When to use

- The UI is already implemented and no mockup exists for it.
- An update request is vague and needs the current layout, states and
  accessibility notes written down first.
- Existing code and runtime disagree and nobody has a single reference for the
  current behaviour.

If the request is a brand-new screen, a navigation change for something not yet
built, or a to-be proposal from a spec, use `ui-mockup` instead.

## Workflow

1. **Set the scope.** Name the screen or flow, the platform, the revision being
   reconstructed and the questions the analysis must answer. If the request
   asks what should change, list those decisions explicitly; otherwise stop at
   the as-is artifact.
2. **Gather evidence from the running UI first.** Inspect the interface at its
   real target size, theme and font scale, not only its source. Follow
   [references/extraction.md](references/extraction.md) for the platform's
   evidence sources and the rule for resolving source/runtime conflicts.
3. **Inventory states.** List every reachable state: default, empty, loading,
   error, disabled and request-specific states such as offline, permission
   denied or partial data. If a state cannot be triggered safely, mark it
   `unobserved` and say why.
4. **Reconstruct the artifact.** Write the as-is mockup in the repository's
   medium and design directory, using the same file conventions and naming
   already there. Start from [assets/as-is-template.md](assets/as-is-template.md)
   for the header, evidence table and analysis section. For a screen artifact,
   follow the same medium rules and templates the repository's design directory
   already uses; when in doubt, the web HTML adapter is the neutral fallback.
5. **Label every claim.** Mark layout and content as `observed`, `inferred`
   (from source or a related viewport) or `unknown`. Cite where each came from,
   such as route, build, viewport, theme and state. Never present inference as
   observation.
6. **Use synthetic content.** Replace real names, messages, tokens, avatars and
   account data with fictional data that preserves the shape and length of the
   original. Do not paste screenshots or dumps containing personal data,
   credentials or customer content into the artifact.
7. **Record discrepancies and decisions.** List where source and runtime differ,
   where the UI contradicts a spec or accepted ADR, and every open question the
   artifact still leaves. If changes are in scope, write candidate changes using
   [references/analysis.md](references/analysis.md) — problem, options, impact,
   and the decision needed — without implementing or silently choosing one.
8. **Hand off.** Add a row to `docs/design/index.md` using the shared schema
   owned by `ui-mockup` (`Kind: as-is`, level/platform/spec-item/status/reviewer),
   and if a spec exists hand the artifact path to the `spec` skill so `spec`
   links it from Design; do not edit specs. When a reviewed to-be artifact
   replaces this baseline, mark the as-is row `superseded by <artifact>`. Present
   what was observed, what was inferred, the candidate changes and the open
   questions. Stop there; do not implement the UI.

## Artifact requirements

- Header: title, platform, source revision or version, capture date, status
  (`as-is`, `reviewed`, `superseded`), reviewer and the questions it answers.
- Provenance table: screen or flow, route or entry point, target device or
  viewport, theme and text scale, state, evidence kind.
- Layout regions in reading order and realistic synthetic content, including
  one long and one short case when the original supports them.
- State set and per-state content: what is visible, enabled, focused and
  announced.
- Accessibility notes observed in the built UI: labels, roles, focus order,
  hit targets, contrast and text scaling. Mark unchecked items `not verified`.
- Candidate changes in a separate section from the as-is description so a
  reviewer can tell current behaviour from proposal.
- An approximation banner when the artifact is rendered in a different medium
  from the built UI, for example HTML standing in for a native screen.

## Honesty rules

- An as-is mockup is a reconstruction, not evidence of product behaviour. The
  running app remains the source of truth; cite it.
- Do not invent states, labels, copy or layout that you did not observe or
  infer from the source. Mark gaps `unknown`.
- Do not copy real user content or captured screens with personal information.
- A static reconstruction does not imply interactions work. Say what is static.
- Never claim platform conformance or a passing check from this artifact; that
  belongs to `ui-verify` on the target platform.

## Guardrails

- Do not edit application source, tests or build configuration to make the
  reconstruction easier.
- Do not add a framework, package or build step.
- Do not import the mockup into production navigation or ship it as a route.
- Do not quietly "fix" what looks wrong in the built UI. Record it as a
  discrepancy or candidate change and let the reviewer decide.
- Do not turn the as-is artifact into the to-be design; if the decision is made
  to change the UI, hand the baseline and chosen candidate to `ui-mockup`.
- Keep each artifact reviewable in one view; split a long flow into one file per
  screen with an index.

## Additional references

- [references/extraction.md](references/extraction.md) — evidence sources per medium, runtime versus source, state capture.
- [references/analysis.md](references/analysis.md) — discrepancy log, candidate change format and review questions.
- [assets/as-is-template.md](assets/as-is-template.md) — header, provenance and analysis template.
