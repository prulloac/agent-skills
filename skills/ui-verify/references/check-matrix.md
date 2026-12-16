# Check matrix

One row per screen, state and check. The matrix is the plan; it is not a
replacement for the repository's verification record.

## Shape

| Screen | State | Check | Kind | Where | Evidence |
| --- | --- | --- | --- | --- | --- |
| Sign in | default | renders form and primary action | component | default suite | command + assertion |
| Sign in | empty | shows first-run copy and action | component | default suite | command + assertion |
| Sign in | loading | disables submit, exposes busy | component | default suite | command + assertion |
| Sign in | error | announces message, focus stays | accessibility | default suite | command + assertion |
| Sign in | default | labels and roles present | accessibility | default suite | command + assertion |
| Sign in | default | visual baseline | visual snapshot | gated | baseline diff |
| Sign in | default | keyboard reaches every control | interaction | gated | command or manual |
| Drawer | motion | open/close timing and reduced motion | manual | target device | observation record |

## Coverage rules

1. Every state in the mockup's state list is covered by at least one row.
2. Every platform in the repository is covered; a screen that exists on two
   platforms has two matrices.
3. Every breakpoint, theme, font scale and layout direction the DoD names gets a
   row, or a written reason it is out of scope.
4. Reduced motion gets a row whenever the screen has motion.
5. A manual row names the target and the observer; "nobody checked" is
   `blocked`, not `pass`.

## Choosing the kind

- If the state can be decided from props, state or a view model, a component
  check is enough and fastest.
- If the concern is semantics, focus or labels, an accessibility check on the
  semantics tree comes next.
- If the concern is visual drift and the repository already keeps baselines, a
  visual snapshot is justified; otherwise do not introduce one just for one
  screen.
- If the concern is navigating or a gesture, use an interaction check when a
  driver exists, otherwise manual.
- If the concern is how it feels over time, only a person can answer it.

## Report shape

End the report with:

- commands run and their result
- checks added to the harness, by suite
- manual observations: target, OS, what was seen, observer
- skipped checks and the risk they leave
- mismatches found, with the spec or mockup line they contradict

Truthfulness beats completeness: a missing row is visible, a fake pass is not.

## Triage

| Symptom | Likely cause | Action |
| --- | --- | --- |
| state check fails only after change | state mapping or prop contract changed | fix the implementation or the spec |
| snapshot differs in a small region | intentional visual change | review and update the baseline in the same change |
| snapshot differs everywhere | font, zoom, theme or environment drift | fix the environment; do not update the baseline |
| accessibility check fails on labels | label removed or moved | fix the control; do not relax the assertion |
| interaction check is flaky | timing, animation or port race | wait on an observable state; no retries |
| manual observation contradicts the mockup | mockup is stale or implementation drifted | raise the mismatch; decide which is right |
