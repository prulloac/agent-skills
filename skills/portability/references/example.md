# Example: cross-client portability contract

```markdown
# Portability contract 002: Catalogue package

## Status
Verified — 2026-12-18

## Clients
| Client/version | Support | Last tested |
| --- | --- | --- |
| Client A 1.4 | full | 2026-12-18 |
| Client B 2.1 | degraded: no question tool/worktrees | 2026-12-18 |

## Capability matrix
Tools/permissions: translated to least-privilege config; question/HITL: client B stops and reports blocked; worktrees: client B uses sequential isolated workdir; MCP config: reference path only; slash commands: format adapter.

## Smoke tests
Trigger skill load, read-only audit, approval prompt, denied write; client B confirms ask/deny never downgraded to allow. Live-profile sync requires approval + reversibility backup.
```
