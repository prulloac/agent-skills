# Example: creating a skill record

```markdown
# Skill authoring record 003: Add example-skill

## Status
Reviewed — 2026-12-18

## Scope and ownership
Action: create a portable skill with one owned artifact. Owner: catalogue maintainer.

## Trigger and artifact contract
Use when an example artifact needs a reviewable record. Not for: product code or release packaging.
Owned artifact: `docs/example/NNN-slug.md`. Handoffs: `skill-validator`, `release`, `docs-audit`.

## Structure and budget
SKILL.md + `references/example.md`; no script; description stays trigger-first under 300 chars.

## Validation and eval evidence
Host validate and strict validation audit commands pass. Behavioral scenario `example-record` recorded separately.

## Release / deprecation
Version/changelog/publish handled by `release`; README regenerated. Retirement requires successor, migration note, and active-reference update.
```
