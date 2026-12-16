# Backlog

One row per item. `Done` rows stay for history.

| ID | Item | Area | Pri | Size | Deps | Spec | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| ITEM-001 | Greeting helper with an empty-name fallback | greeting | P1 | S | — | 001 | Done |
| ITEM-002 | Localize the fallback text | greeting | P2 | S | — | — | Now |
| ITEM-003 | Cache the resolved prefix per process | greeting | P3 | S | ITEM-001 | — | Later |

## Notes

- `Area` is free-form lowercase kebab-case; reuse an existing area when it fits.
- `Spec` is the number in `docs/specs/`, or `—` while none exists.
- Only the `backlog` skill moves a row to `Done`, and only with an evidence
  record in `docs/verification/`.
