# Motion contract

Motion is specified before it is styled. The contract is a table a reviewer can
read without opening the animation code; the medium adapter implements it.

## The table

One row per interaction:

| Interaction | Trigger | Property | From → to | Duration | Easing | Reduced motion |
| --- | --- | --- | --- | --- | --- | --- |
| drawer open | tap menu | translateX | off-screen → 0 | slow | decelerate | appear |
| toast enter | save succeeds | opacity, translateY | 0, 8px → 1, 0 | fast | decelerate | fade only |
| skeleton → content | data ready | opacity | cross-fade | base | standard | instant |
| error shake | submit fails | translateX | 0 → ±4px → 0 | fast | standard | none |

Columns mean:

- **Interaction**: the named change a person or system causes.
- **Trigger**: what starts it, including programmatic ones.
- **Property**: only properties that do not trigger layout (transform, opacity;
  layout animation is a deliberate exception with a reason).
- **Duration** and **Easing**: token names, never raw numbers.
- **Reduced motion**: what replaces the animation when the platform setting is
  on. "none" is valid only when the motion carries no information.

## Tokens

Declare tokens once in the artifact and reuse them in the platform code:

| Token | Value | Use |
| --- | --- | --- |
| `duration-fast` | 120ms | state feedback, hover, press, small fades |
| `duration-base` | 200ms | overlays, toasts, content swaps |
| `duration-slow` | 320ms | drawers, sheets, full-screen transitions |
| `ease-standard` | cubic-bezier(0.2, 0, 0, 1) | elements on screen that start and end on screen |
| `ease-decelerate` | cubic-bezier(0, 0, 0.2, 1) | elements entering |
| `ease-accelerate` | cubic-bezier(0.4, 0, 1, 1) | elements leaving |

Guidance for choosing:

- Under 100ms reads as instant; over 500ms reads as slow unless it is a
  full-screen or ceremonial transition.
- Exit faster than enter for the same surface.
- Distance changes duration more than size does; a 4px shift does not need
  300ms.
- One easing family per artifact. Do not mix spring, linear and cubic curves
  without a stated reason.

## Interruption and repetition

- An in-flight transition must be cancellable and must not snap on cancel.
- Reversing mid-transition should continue from the current value, not restart
  from the endpoint.
- Rapid repeated triggers must not queue animations without bound; the latest
  state wins.
- Looping animation is reserved for indeterminate progress. No attention-seeking
  loops.

## Reduced motion per platform

| Platform | Setting | Mockup requirement |
| --- | --- | --- |
| Web | `prefers-reduced-motion: reduce` | a CSS block that removes transforms and sets durations to near zero, keeping opacity or an instant swap |
| iOS | Reduce Motion in Accessibility settings, read with `@Environment(\.accessibilityReduceMotion)` | branch the animation; prefer cross-fade or instant change |
| Android | system animation scale (animator duration scale), which Compose animations honour | give the preview a `reduceMotion` parameter and verify with the scale set to 0 |
| Windows | system "Show animations in Windows" setting, exposed through `UISettings.AnimationsEnabled` | branch theme transitions; keep an instant or fade variant |

The reduced-motion variant keeps every piece of information the motion carried.
If removing the animation removes meaning, the design needs a static cue as
well.

## What not to mock

- Gesture physics, velocity tracking and rubber-banding: a prototype problem,
  not a mockup problem unless the gesture is the decision.
- Scroll-linked choreography: hard to review in a static artifact and expensive
  to judge out of context.
- Haptics and sound: list them as open questions for the platform review.
- Video or animated image output: not diffable and goes stale. Ship the live
  medium artifact plus this contract instead.

## Review questions

- Does every row map to a state change listed in the screen mockup?
- Is there a reduced-motion row for every entry, and does it keep the meaning?
- Are durations and easings named tokens that the implementation can import?
- What happens if the trigger fires twice quickly?
- Which rows are guesses that need a device review?
