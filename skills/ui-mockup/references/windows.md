# Windows adapter (XAML design-time preview)

The Windows adapter renders a mockup in the repository's XAML toolchain — WinUI,
UWP or WPF — as a design-time surface with sample data and a state switcher. It
is the honest medium for window chrome, theme resources and Fluent conventions.

## Placement

- Put the design surface in a dedicated design folder or a design-only page and
  keep it out of the production navigation. A mockup window must not be
  reachable by users.
- Bind to design-time sample data or a mock view model; never call real services
  or touch storage from a design surface.
- Reuse the repository's theme resources, styles and design-system controls. Do
  not hard-code colours that ignore light, dark and high-contrast themes.

## Structure

- One design surface per screen, with a state selector (a combo box or tabs)
  driven by a design-time state enum. States can also be separate pages; the
  index links them.
- Set explicit design width and height for the target window size.
- Declare design-time data with the XAML design namespace (`d:`) or a design
  instance so the preview is never blank.
- Cover compact, medium and large window widths the app supports; window chrome
  and title bar change the usable area.
- Cover light, dark and high-contrast themes, 200% text scaling, right-to-left
  flow when supported, and at least 100% and 150% display scaling.

## State set

Default, empty, loading, error, disabled, plus the states the request names.
For each state decide what is visible, what is enabled, and whether the state is
announced to assistive technology.

## Accessibility annotations

- `AutomationProperties.Name`, `HelpText` and `LiveSetting` where visible text is
  not enough.
- `AccessibilityView` for decorative or grouped elements.
- Heading levels and `TabIndex` order for keyboard navigation.
- 40×40 effective pixels minimum hit targets; confirm against current Fluent
  guidance for the control family.
- Keyboard accelerators for primary actions.
- Focus visuals preserved; never remove them without a replacement.

## Motion

- Use theme transitions and storyboards, or the platform's composition APIs, and
  write the contract from [motion.md](motion.md).
- Read the system animation setting (`UISettings.AnimationsEnabled` or the
  equivalent theme property) and branch to instant or fade-only behaviour.
- Do not animate layout beyond what the platform's theme transitions provide.

## Convention checks

- Fluent controls, navigation view and title bar conventions
- window sizing and resizing behaviour; no clipped content at the smallest size
- high-contrast theme uses system brushes, not hard-coded colours
- keyboard-only completion of the screen's primary task
- DPI scaling at 100%, 150% and 200%

## No toolchain

If the Windows SDK or designer is unavailable, produce a web approximation
labelled per [web.md](web.md) and list the XAML review as blocked. Do not present
the HTML render as a Windows mockup.
