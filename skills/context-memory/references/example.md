# Example: memory/context contract

```markdown
# Context/memory policy 002: Long-running review workflow

## Status
Approved — 2026-12-18

## Memory schema
| Record | Fields | Writer/trust | Promotion | TTL |
| --- | --- | --- | --- | --- |
| decision-link | spec/ADR path, summary | controller/trusted | cite authoritative record | until source superseded |
| tool-note | provenance, source URL, hash | tool/untrusted | quarantine until human/controller verifies | 7 days |

## Compaction
Keep decisions/open questions/evidence paths verbatim; summarize stale chatter. `parallel` original worker brief + controller ledger remain the operational resume format; this record supplies cited memory content.

## Deletion
Erase request deletes record + derived summaries + embeddings/cache entries; backup expiry recorded; verification evidence attached.
```
