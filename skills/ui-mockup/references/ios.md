# iOS adapter (SwiftUI preview)

The iOS adapter renders each state as a SwiftUI preview inside the repository's
existing app or package target. A preview is a real render of the platform, so
it is the most honest mockup available for an iOS surface.

## Placement

- Put mockup views and previews in a dedicated design or previews folder, or in
  a `#if DEBUG` block, so production navigation cannot reach them.
- Reuse the repository's design-system components, colours and typography when
  they exist. A mockup that invents a parallel style is not a mockup of this app.
- If the repository has a separate preview or design target, use it. Do not add
  a target on your own; raise it as an open question.

## Structure

- One `#Preview` per state, named with the state ("Empty", "Error", "Loading").
  Use the repository's existing convention where it differs.
- Preview the screen inside the container it lives in — `NavigationStack`,
  `TabView`, sheet presentation — when its layout or chrome depends on it.
- Use `@Previewable` state or a small preview wrapper to select states; do not
  wire real view models, network clients or storage into a preview.
- Provide synthetic sample data through a mock type; keep it in the preview
  folder.
- Cover long content and the largest supported Dynamic Type size, not only the
  default content size.

## State set

Default, empty, loading, error, disabled, plus the states the request names.
For each state decide what is visible, what is enabled, and what VoiceOver
announces first.

## Accessibility annotations

- `.accessibilityLabel`, `.accessibilityHint`, `.accessibilityValue` on controls
  whose meaning is not obvious from the visible text.
- `.accessibilityElement(children:)` and sort priority for grouped rows.
- 44×44 pt minimum hit targets; system controls already meet this.
- Text styles, not fixed font sizes, so Dynamic Type scales.
- Contrast checked against the rendered preview, not by eye alone.
- Focus order follows reading order unless the screen is a canvas.

## Motion

- Use `withAnimation` / transitions in the preview and write the contract from
  [motion.md](motion.md).
- Read `@Environment(\.accessibilityReduceMotion)` and branch to a cross-fade or
  instant change.
- Previews do not prove timing; mark feel as a device review open question.

## Convention checks

- navigation bar, back affordance and safe areas
- standard controls and gestures (swipe back, pull to refresh) where relevant
- typography scale and spacing match the rest of the app
- dark mode and, if supported, increased contrast
- at least the smallest and largest supported device sizes

## No toolchain

If Xcode is unavailable, produce a web approximation labelled per
[web.md](web.md) and list the SwiftUI review as blocked. Do not present the HTML
render as an iOS mockup.
