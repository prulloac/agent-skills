# Web checks

Use the repository's existing runner, DOM environment and accessibility scanner.
Do not add a browser driver, snapshot library or scanner without approval.

## Component and state checks

- Render each state of the component or screen and assert the observable: text,
  enabled/disabled controls, busy status, error message and recovery action.
- Assert the state mapping from props/state to output, not class names or
  internal structure.
- Keep network calls stubbed with the repository's existing stub; no live
  services in the default suite.

## Accessibility checks

- Every input has an accessible name; every action has a label.
- Headings follow a sensible order and landmarks exist once per page.
- Error messages have a live region or `role="alert"` and are associated with
  the field.
- Focus is visible and moves to the new surface when a dialog opens.
- Run the repository's scanner across each state, not only the default one.

## Keyboard and focus

- Tab reaches every control in reading order; Shift+Tab returns.
- Escape closes overlays; focus returns to the trigger.
- No focus trap in dialogs; no invisible focusable elements.
- Custom controls respond to Enter/Space appropriately.

## Breakpoints and scaling

- Test each breakpoint the design documents; assert no horizontal overflow at
  the narrowest supported width (320 CSS px is the reflow baseline).
- Zoom to 200% and confirm content reflows without clipping.
- Test with the longest supported translation and long content.

## Themes and reduced motion

- If the app supports a dark or forced-colors theme, assert each state in it.
- Emulate `prefers-reduced-motion: reduce` and confirm transforms are removed
  and durations are near zero while information remains.
- Snapshot with animations disabled so baselines are stable.

## Visual snapshots

- Only if the repository already keeps baselines; use the same viewport sizes,
  theme and font setup as the existing suite.
- Mask dates, avatars and dynamic text.
- Never capture real user data.

## Manual pass

- Real screen reader: reading order and announcements.
- Real touch device: hit targets, scroll and gestures.
- Animation feel and interruption.
- Contrast on a real display, including against images or gradients.

Keep visual, interaction and browser checks behind the repository's gated UI
flag; they do not run unattended in the default suite.
