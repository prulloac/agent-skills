# Spec NN: <Title>

## Status

Draft — YYYY-MM-DD

## Goal

<One paragraph. What changes for the user or the system, and why now.>

## Non-goals

- <Explicitly out of scope.>

## Contract

<Cross-process facts only. Delete rows that do not apply.>

| Surface | Contract |
| --- | --- |
| HTTP / RPC | request, response, auth; schema path and compatibility mode if present |
| Events / stream | names and order; event schema path and delivery guarantees if present |
| Ports | service, bridge, dev server |
| Paths | files and modules |
| Types | symbols in the shared contract module |
| Data / metrics | dataset/metric contract path, freshness/quality assertions, retention/classification if present |
| NFRs | accessibility target, locales/fallback, performance budget ref, compatibility matrix ref, reliability/SLO ref |
| Security / privacy | security/privacy impact, threat-model or privacy-review path, authn/authz/data-handling obligations if present |

## Ownership

<Optional. Include when two or more slices may run in parallel; omit it for
single-writer specs. Paths are repository-relative files, `dir/`, `dir/**`, or
conservative globs. Mark shared artifacts `serialized:` in Notes.>

| Slice | Paths | Symbols | Notes |
| --- | --- | --- | --- |
| <slice-id> | `path/`, `other/**` | <exported symbols or —> | <serialized: reason, or —> |

## Design

<Only decisions that are not obvious. Link `docs/decisions/` records instead of
restating the reasoning.>

## Definition of Done

- [ ] <A command that exits 0, or an observable result.>
- [ ] <...>

## Open questions

- [ ] <Unresolved decision and who can answer it.>
