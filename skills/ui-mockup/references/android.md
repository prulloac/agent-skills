# Android adapter (Compose preview)

The Android adapter renders each state as a Jetpack Compose `@Preview` in the
repository's existing module. For a Views/XML repository, use the layout editor
with `tools:` sample data instead.

## Placement

- Put mockup composables and previews in a dedicated previews package or a debug
  source set so production navigation cannot reach them.
- Do not add a preview-only dependency if the repository already has the tooling
  library; if it is missing, raise it as a dependency decision instead of
  adding it silently.
- Reuse the repository's theme, design-system composables and spacing tokens.

## Structure

- One `@Preview` per state, using `name = "Empty"` and friends.
- Use `@PreviewParameter` to feed state fixtures rather than branching inside
  the composable.
- Set the preview device size and `showSystemUi = true` when the status bar or
  system chrome affects the layout.
- Cover `uiMode` light and dark, `fontScale = 2f`, a narrow width, and
  `layoutDirection` right-to-left when the app supports it.
- Use `LocalInspectionMode` or preview parameters for sample data; never call
  real services from a preview.

## State set

Default, empty, loading, error, disabled, plus the states the request names.
For each state decide what is visible, what is enabled, and what TalkBack
announces first.

## Accessibility annotations

- `contentDescription` where the visible text is not enough; `null` for
  decorative images.
- `semantics { heading(); role = ... }` where the visual hierarchy is not
  expressed by native components.
- 48×48 dp minimum hit targets and separation between adjacent targets.
- Traversal order and focus groups for composite rows.
- Colour is never the only carrier of state.
- Text scales with `fontScale` without clipping.

## Motion

- Use Compose animation APIs (`animate*AsState`, `AnimatedVisibility`,
  `AnimatedContent`) with duration and easing tokens from
  [motion.md](motion.md).
- Compose animations follow the system animator duration scale; verify a state
  with the scale at zero and give previews a reduced-motion parameter where the
  animation is not automatic.
- Use `AnimatedContent` transition specs named after the motion contract rows.

## Convention checks

- Material 3 components and typography unless the app has its own design system
- edge-to-edge insets and system bar handling
- system back behaviour for sheets and nested navigation
- window size classes for compact, medium and expanded widths, including
  foldable posture when supported
- dark theme and dynamic colour if supported

## No toolchain

If the build toolchain is unavailable, produce a web approximation labelled per
[web.md](web.md) and list the Compose review as blocked. Do not present the HTML
render as an Android mockup.
