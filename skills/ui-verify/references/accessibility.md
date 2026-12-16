# Accessibility checklist

Applies to every platform. For each screen, mark every item as asserted by a
check, observed manually, or out of scope with a reason.

## Perceivable

- Text meets WCAG 2.2 AA contrast (4.5:1 for normal text, 3:1 for large text);
  UI boundaries and focus indicators meet 3:1 non-text contrast.
- Information is not carried by colour alone; pair colour with text, icon or
  shape.
- Images and icons have a text alternative, or are hidden from assistive
  technology when decorative.
- Content reflows and remains usable at the supported zoom or text scale
  (web: 200% zoom and 320 CSS px width; mobile: largest Dynamic Type / font
  scale; Windows: 200% text scaling).

## Operable

- Every action works from a keyboard or external input, with no trap.
- Focus is visible, ordered by reading order and moved deliberately when a
  dialog, sheet or drawer opens or closes.
- Hit targets meet the platform minimum: 44×44 pt (iOS), 48×48 dp (Android),
  40×40 effective pixels (Windows), 24×24 CSS px minimum with 44×44 preferred
  (web).
- Gesture-only actions have a visible alternative.
- No flashing above three times per second; no autoplay media.

## Understandable

- Controls have visible labels; placeholders are not labels.
- Errors are announced, describe what to do, and stay long enough to read.
- Forms keep entered data on error and mark invalid fields programmatically.
- Navigation and terminology are consistent across screens of the flow.

## Robust

- Native controls or correct platform semantics/roles; headings form a
  sensible outline.
- Dynamic state changes that matter (toast, error, result count) are announced
  through a live region or platform equivalent.
- The interface works with the platform screen reader, speech or switch input;
  a manual pass is required because the semantics tree is not proof of a good
  reading experience.

## Motion

- The platform reduced-motion setting is honoured on every animated surface.
- No essential information exists only in an animation.
- Nothing loops indefinitely except an indeterminate progress indicator.

## Platform mapping

| Concern | Web | iOS | Android | Windows |
| --- | --- | --- | --- | --- |
| Label | accessible name, `label` | `.accessibilityLabel` | `contentDescription` | `AutomationProperties.Name` |
| Semantics tree | DOM + ARIA | SwiftUI accessibility | Compose semantics | XAML automation peers |
| Screen reader | VoiceOver, NVDA, Orca | VoiceOver | TalkBack | Narrator |
| Text scale | browser zoom | Dynamic Type | font scale | text scaling |
| Reduced motion | `prefers-reduced-motion` | Reduce Motion | animator duration scale | animation effects setting |
| High contrast | `forced-colors` | Increase Contrast | high-contrast themes | high-contrast themes |

## Manual pass to keep honest

Automated scanners miss focus traps, misleading announcements, reading order in
complex layouts and contrast against images or gradients. Record the manual
pass with the target, OS version and observer; do not infer it from a green
scanner.
