# Design

UI flows, screen mockups and motion contracts. One artifact per screen or flow,
named after the item or spec it serves (for example `ITEM-004-<slug>.md` or
`SPEC-002-<slug>.html`). `docs/design/index.md` uses the shared schema owned by
`ui-mockup`: `Artifact | Kind | Level | Platform | Spec/item | Status | Reviewer`.

Status values: `draft`, `reviewed`, `superseded`.

`ui-reverse-mockup` marks as-is rows and supersedes them when a reviewed to-be
artifact replaces the baseline.
