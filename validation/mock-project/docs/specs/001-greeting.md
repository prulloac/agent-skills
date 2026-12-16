# Spec 001: Greeting helper

## Status

Implemented — 2026-12-01

- Verification: `docs/verification/01-2026-12-01T09-00-00-000Z.md`

## Goal

Give every caller one function that turns a name into a greeting, so the
fallback wording and the configurable prefix live in one place.

## Non-goals

- Translation. The listed item is tracked separately as ITEM-002.
- Caching the resolved prefix per process; that is ITEM-003.
- Any network or file access.

## Contract

| Surface | Contract |
| --- | --- |
| Module | `src/greet.mjs` exports `greet(name)` |
| Input | a string, or a value that is not a string |
| Output | `"<prefix>, <trimmed name>"`, or `"<prefix>, stranger"` when empty |
| Env | `GREETING_PREFIX`, default `hello`, documented in `.env.example` |

## Design

The function resolves the prefix at call time so a test can set the variable
without re-importing the module. The trim happens before the empty check, so
whitespace-only input takes the fallback path.

## Definition of Done

- [x] `npm test` exits 0 and covers a name, whitespace, empty and the env prefix.
- [x] `npm run audit:env` reports `GREETING_PREFIX` as documented.
- [x] `npm run mutate:check` kills the inverted-guard mutant.

## Open questions

- [ ] Should the fallback text be localizable in this module? Owner: product.
