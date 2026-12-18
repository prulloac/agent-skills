# Example: agent tool policy

```markdown
# Tool policy 004: Review agent

## Status
Approved — 2026-12-18

## Capability matrix
| Role | Tool | Access | Filesystem | Network | Approval bound |
| --- | --- | --- | --- | --- | --- |
| reviewer | search | allow | workspace read | deny | none |
| reviewer | write/edit | deny for review role | — | — | requires implement role |
| implementer | write/edit | allow | workspace write | deny | normal task |
| any agent | network fetch | ask | — | allowlist only | per host, expiring |

## Verifications
Denied write/tool/path-escape tests pass; metadata/private-range egress denied. Temporary exception: none. Denied attempts sent to `agent-observability`.
```
