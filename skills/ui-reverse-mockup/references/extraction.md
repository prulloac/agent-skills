# Extracting the current UI

Capture the built interface before summarizing it. The running target is the
primary evidence; source code explains how it is produced but does not prove
what a person sees.

## Evidence order

1. **Running target** at the real device, viewport, theme and text scale the
   request names.
2. **Rendered output** from the app's own preview or test harness, if a live
   target is unavailable.
3. **Source** for labels, layout constants, tokens and conditional branches
   that the running capture cannot reach.
4. **Spec or design docs** for intended behaviour; label as intent, not
   observation.

When source and runtime disagree, record both and mark the runtime observation
as current behaviour. Do not resolve the conflict on your own; list it as a
discrepancy.

## Per-medium capture

| Medium | Observe | Record with the artifact |
| --- | --- | --- |
| Web | DOM structure, computed styles, breakpoints, focus order, hover/focus/disabled states, theme | route, viewport, theme, zoom and whether the screenshot came from a real browser |
| iOS | Simulator or device screen, navigation chrome, safe areas, Dynamic Type, dark mode, VoiceOver order | device class, OS version, orientation, text size and appearance |
| Android | Emulator or device screen, system bars, font scale, TalkBack order, dark theme | device class, OS version, orientation, font scale and theme |
| Windows | Running window or design-time preview, window chrome, accent/contrast themes, Narrator order | window size, scaling, theme and high-contrast setting |

If the target toolchain is unavailable, reconstruct in a neutral medium (HTML)
and place a visible banner: "Approximation — not a substitute for a device
review." List the platform conventions that probably differ and do not claim
platform conformance.

## State capture

For every screen, walk the state set and record how each state was reached:

- default and populated
- empty and first-run
- loading, skeleton and slow request
- error, offline and retry
- disabled, permission denied and read-only
- partial data, long content, truncation and localization expansion
- focus, selected and keyboard navigation where supported

If a state needs destructive data, a real account or an unreachable backend,
do not fabricate access. Mark it `unobserved`, say why and note what would be
needed to observe it. Keep test data synthetic before you capture; never copy
real account screens into the artifact.

## Tokens and measurements

Read colour, spacing, radius, typography, shadow, motion duration and easing
from the running UI or the repository's design tokens. Prefer token names when
they exist and record raw values only when no token does. Record breakpoints,
device frame, safe areas and hit target sizes where they affect decisions.

## Accessibility capture

Take the accessibility tree or screen-reader reading order when it is available.
Record labels, roles, announcements, focus order, visible focus, hit target
sizes, contrast observations and text-scaling behaviour. Mark anything not
actually exercised as `not verified`; a contrast or screen-reader pass belongs
to `ui-verify` and manual observation, not to inspection alone.

## Privacy

Strip personal data before it enters the artifact or any evidence file kept in
the repository. Use fictional content with the same shape and length. Do not
commit tokens, cookies, customer names, message bodies, avatars or URLs with
secrets. When in doubt, describe the shape of the content and use a placeholder.
