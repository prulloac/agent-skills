# Example: approval matrix and record

```markdown
# Approval policy 005: Release and spend controls

## Status
Approved — 2026-12-18

## Policy approval
Owner: engineering lead; approver sign-off: recorded in ticket; effective 2026-12-18; review 2027-03-18.

## Risk-based approval matrix
| Action | Risk | Approver | Granularity | Expiry / single-use |
| --- | --- | --- | --- | --- |
| Publish/tag/deploy | high | release owner | per action/target | single-use, 24h |
| Wire transfer-like data deletion | high | data owner + security | per action | single-use |
| Spend above budget | medium | budget owner | per run | single-use |
| Issue/label/comment write | low | requester confirmation | per action | single-use |

## Record example
Approval AR-014: requester ref role/reviewer; target commit `abc123` + package digest; scope staging publish; expires 2026-12-18T18:00Z; consumed_at 17:10Z by release job; decision approved; linked rollback RR-009.
```
