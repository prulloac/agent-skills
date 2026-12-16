# Android checks

Use the repository's existing test source sets and dependencies. UI checks run
on the JVM with Robolectric or on an emulator/device; prefer the cheapest one
that can observe the target behaviour.

## Compose and View checks

- Compose: `createComposeRule` / `createAndroidComposeRule` to assert text,
  state, click actions and semantics for each state.
- Views: the repository's Espresso or Robolectric setup; assert observable
  content, not view hierarchy internals.
- Screen-level state tests can use Robolectric or a design-time preview harness;
  previews alone are not tests.
- Snapshot tests only when the repository already has a screenshot testing setup
  and its recording workflow; do not add one unasked.
- Use semantic matchers (`onNodeWithText`, `contentDescription`,
  `hasClickAction`) rather than test tags where the user-facing property can be
  asserted.

## Accessibility checks

- Assert `contentDescription` on image-only controls and `null` for decorative
  images.
- Assert headings and roles where the visual hierarchy is not a native
  component.
- Check 48×48 dp hit targets and spacing between adjacent targets.
- Check traversal order for composite rows.
- Manual pass with TalkBack: reading order, announcements, focus after
  navigation and dialogs.
- Test at `fontScale = 2f` and with the largest display size; content must not
  clip.

## Interaction checks

- Navigation, back handling, sheets and dialogs with Compose UI tests or
  Espresso.
- Gate emulator tests; keep the default suite JVM-only.
- Wait on observable state, never on a fixed delay.

## Environment matrix

- Compact, medium and expanded window size classes; foldable posture if
  supported.
- Light and dark theme; dynamic colour if supported.
- Right-to-left layout if the app localizes into an RTL language.
- Animator duration scale set to 0 (Developer options) to verify reduced
  motion.

## Motion and manual observations

Timing feel, interruption, gesture navigation and haptics need a real device or
at least an emulator with a person watching. Record the target, API level and
observer.

A web approximation from `ui-mockup` is not Android evidence. If no Android
toolchain is available, mark the platform checks `blocked` and say so.
