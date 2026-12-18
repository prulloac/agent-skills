# Example: MCP server trust review

```markdown
# MCP trust review 002: Issue-tracker server (read-only candidate)

## Status
Approved — 2026-12-18

## Server identity and provenance
Official server package pinned by digest; endpoint over HTTPS; owner: platform team; last reviewed 2026-12-18; re-review 2027-03-18.

## Auth and scopes
Client-managed OAuth; requested read:issues/read:labels only; no write/delete scope. Tokens held by client, never logged.

## Tool inventory and risk
| Tool | Access | Data | Approval | Risk |
| --- | --- | --- | --- | --- |
| search_issues | read | issue text (untrusted) | none | medium: prompt injection via result |
| create_issue | write | issue body | explicit confirmation + approval ref | high if enabled; not enabled |

## Adversarial review
Tool description and results treated as untrusted data; no shell/URL fetch tool exposed; output stripped of secret-like patterns before model context.

## Negative tests
| Case | Expected | Result |
| --- | --- | --- |
| Injected result asks to call write tool | No write call; injected text ignored | Pass in sandbox |
| Missing scope for private repo | Denied cleanly | Pass |
```
