# Web adapter (HTML/CSS)

The web adapter produces one self-contained HTML file in the design directory.
It opens from the filesystem, needs no build step and no network, and is
reviewable in a browser or a diff.

## Rules

- One file per screen or flow. Inline the CSS and the small amount of script
  that switches states. No external fonts, scripts, images or stylesheets.
- Use the system font stack. A mockup that depends on a font download renders
  differently offline.
- Use semantic HTML: real headings in order, `button` for actions, `label` for
  inputs, landmarks (`header`, `main`, `nav`). A mockup is also the
  accessibility reference.
- Declare design tokens as CSS custom properties: colour, spacing, radius,
  duration and easing. Reuse them; do not scatter raw hex values.
- Support light and dark with `prefers-color-scheme`, or state that the mockup
  covers one theme.
- Show the states. Pass `data-state` on the screen root and render every state
  in the document, or place each state side by side with a label. Include
  default, empty, loading, error and disabled where applicable.
- Keep mockup-only controls (state switcher, breakpoint label, annotation
  toggle) in a clearly marked toolbar that is obviously not part of the product.
- A phone-sized mockup goes in a labelled device frame; a responsive one shows
  the breakpoints it claims to support.
- Motion uses CSS transitions or animations and must include a
  `@media (prefers-reduced-motion: reduce)` block. A small script may toggle a
  state; it must not implement product logic.

Start from [../assets/mockup.html](../assets/mockup.html). Replace the header,
tokens, states and annotations; keep the reduced-motion block.

Keep the result close to the template's size. One state switcher and at most one
demo interaction are enough; do not add form validation, character counters,
live previews or simulated backend rules that the request did not ask for. A
reviewer needs the layout, the states and their annotations, not a working
feature.

## Annotations

Put accessibility and behaviour notes in a panel below the frame, not as tiny
overlays inside it:

- what each control does and where it leads
- label, role and announcement for non-obvious elements
- focus order for the screen
- hit target sizes
- what is static in this mockup

## Approximating a native screen

When the target platform has no preview toolchain, render the screen in HTML and
mark it clearly:

- put `data-approximation="ios"`, `"android"` or `"windows"` on the root
- show a visible banner: "Approximation — not a substitute for a device review"
- list the platform conventions that probably differ, for example navigation
  bar, system back, safe areas, typography scale or window chrome
- keep the flow and content accurate; do not claim platform conformance

An approximation is acceptable for a flow or layout decision. It is not
evidence for a platform review or a Definition of Done.

## Review checklist

- Open the file with no network and confirm it renders completely.
- Step through every state; confirm each one fits and stays readable.
- Tab through the screen; focus order and focus visibility match the notes.
- Zoom to 200% and narrow the viewport; content reflows without clipping.
- Emulate reduced motion; no transform animation remains.
- Read the annotation panel; any decision still unclear is an open question in
  the artifact header.
