# iOS checks

Use the repository's existing test target and helpers. UI checks run on macOS
with the iOS simulator; a Linux or web container cannot provide this evidence.

## Unit and snapshot checks

- Assert state models and view logic with XCTest where the screen's content is
  derived from state.
- Snapshot tests are appropriate only when the repository already has a
  snapshot library and recording workflow; do not introduce one unasked.
- A SwiftUI preview is not a test. It is a manual review surface; assertions
  belong in XCTest or XCUITest.

## Accessibility checks

- XCUITest can assert labels, traits, values and enabled state of controls;
  assert them for controls whose meaning is not visible.
- Check 44×44 pt minimum hit targets (system controls already satisfy this).
- Verify reading order and grouping; large cells should announce as one element
  with a useful label.
- Check Dynamic Type at the largest supported size for clipping and overlap.
- Manual pass with VoiceOver: swipe order, announcements, focus after
  navigation and modal presentation.

## Interaction checks

- XCUITest for navigation, back, sheets, alerts and state changes that matter.
- Keep interaction tests gated; they are slower and need a booted simulator.
- Do not assert on animation completion timing; wait on an observable element
  or state.

## Environment matrix

- Smallest and largest supported device sizes.
- Light and dark appearance.
- Increase Contrast if the app supports it.
- Right-to-left layout if the app localizes into an RTL language.
- Reduced Motion: enable it in the simulator's Accessibility settings and
  verify the reduced variant on every animated surface.

## Motion and manual observations

Timing feel, interruption, gesture physics and haptics cannot be judged from a
simulator screenshot. Record them as manual observations on a real device when
available, and note when only the simulator was used.

A web approximation from `ui-mockup` is not iOS evidence. If no macOS or Xcode
is available, mark the platform checks `blocked` and say so.
