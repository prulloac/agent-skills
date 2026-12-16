# Windows checks

Use the repository's existing unit and UI test projects. Windows UI checks need
the Windows SDK/run environment; a Linux container cannot provide this evidence.

## Unit and UI checks

- Assert state and view-model logic with the repository's unit test project.
- XAML design-time previews and the state switcher are review surfaces, not
  tests.
- UI automation only with the repository's existing driver and test project
  (WinAppDriver/Appium or the platform's UI test framework); do not introduce a
  driver unasked.
- Assert automation names, enabled state and visible text for controls whose
  meaning is not obvious.
- Keep UI automation gated; it is slow and environment-bound.

## Accessibility checks

- `AutomationProperties.Name`, `HelpText` and `LiveSetting` present where
  needed; decorative elements hidden with `AccessibilityView`.
- Heading levels and tab order form a sensible keyboard path.
- 40×40 effective pixel minimum hit targets; confirm against current Fluent
  guidance for the control family.
- Keyboard accelerators exist for primary actions and are discoverable.
- Manual pass with Narrator: reading order, announcements, focus after
  navigation and dialogs.

## Environment matrix

- Small, medium and large window widths the app supports; no clipped content at
  the smallest.
- Light, dark and high-contrast themes; high contrast must use system brushes.
- 100%, 150% and 200% display scaling.
- Text scaling at 200%.
- Right-to-left flow if the app localizes into an RTL language.
- System animation effects turned off; verify every animated surface has its
  reduced variant.

## Motion and manual observations

Timing feel, interruption, theme transitions and window-chrome behaviour are
manual observations. Record the Windows version, display scaling and observer.

A web approximation from `ui-mockup` is not Windows evidence. If the Windows
toolchain is unavailable, mark the platform checks `blocked` and say so.
