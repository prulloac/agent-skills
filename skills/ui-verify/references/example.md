# Example UI verification report

## Check matrix

| Screen | State | Check | Kind | Where | Evidence |
| --- | --- | --- | --- | --- | --- |
| Greeting | default | shows configured prefix and primary action | component | default suite | command and assertion pass |
| Greeting | empty name | shows empty-name message and keeps action focus | accessibility | default suite | command and assertion pass |
| Greeting | loading | disables submit and announces busy | component | default suite | command and assertion pass |
| Greeting | motion | open/close timing and reduced-motion behavior | manual | target device | observation record below |

## Manual observations

| Screen | State | Target/OS | Steps | Observed | Observer | When |
| --- | --- | --- | --- | --- | --- | --- |
| Greeting | motion | target browser on OS 18.2 | open and close the greeting panel twice with reduced motion enabled | panel fades instantly with no motion surprise | reviewer A | 2026-12-18 |

## Report

- Commands run: capability suite passed; gated visual check not configured.
- Checks added: component and accessibility assertions in the default suite.
- Skipped checks and risk: native device check skipped because the target scope is web-only; residual risk is platform-specific focus behavior.
- Mismatches: none; mockup and implemented states agree on labels and focus order.
