# Example: facilitated decision log

```markdown
# Decision record 004: Keep authoring skills separate

## Status
Decided — 2026-12-18

## Decision to make
Keep `custom-agent-creator` and `reusable-commands` separate or merge; needed by 2026-12-20; decision owner: maintainers lead; escalation: engineering manager; rule: consensus of owners, tie-break by decision owner.

## Options and weighted criteria
| Option | Pros | Cons | Weighted criteria | Evidence |
| --- | --- | --- | --- | --- |
| Separate | smaller triggers, clear personas vs one-shots | shared config guidance drift | 4.2 / 5 | overlap audit |
| Merge | one entry point | larger skill, migration cost | 3.4 / 5 | trigger list |

## Positions and dissent
Role-attributed summaries only; one reviewer dissents citing trigger overlap; condition: revisit if collisions persist.

## Outcome
Decided separate after fixes; owner confirmation linked in ticket; resulting decision note links `rfc`/`backlog` follow-up ITEM-022. Deferred: shared reference prototype.
```
