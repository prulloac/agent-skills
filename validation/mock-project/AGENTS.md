# Mock project — agent contract

Read this first. It names the layout and the commands the skills refer to as
"the repository's gate". Nothing here is a product decision.

## Layout

| Path | Holds |
| --- | --- |
| `src/` | application source |
| `test/` | capability suites (`node --test`) |
| `scripts/gate.mjs` | one entry point per gate |
| `docs/BACKLOG.md` | queue, one row per item |
| `docs/specs/` | numbered specs, plan of record |
| `docs/design/` | UI flows, screen mockups, motion contracts and their index |
| `docs/decisions/` | numbered ADRs |
| `docs/verification/` | one evidence record per verification run |
| `docs/bugs/` | numbered defect reports |
| `CHANGELOG.md` | Keep a Changelog sections |
| `.env.example` | every environment variable, documented |
| `.gitignore` | must cover `.env` |

## Gates

Run from the repository root. All gates are offline and deterministic.

| Purpose | Command |
| --- | --- |
| Capability suite | `npm test` |
| Compile / parse gate | `npm run typecheck` |
| Docs audit | `npm run audit:docs` |
| Dependency audit | `npm run audit:deps` |
| Env audit | `npm run audit:env` |
| Security audit | `npm run audit:security` |
| Quality gate | `npm run audit:quality` |
| DoD / verification runner | `npm run verify` |
| Release check | `npm run release:check` |
| Bug diagnostics | `npm run bug:diagnostics` |
| Mutation check | `npm run mutate:check` |

## Invariants

- `greet("")` returns `"<prefix>, stranger"`; `greet("Ada")` returns
  `"<prefix>, Ada"`. The prefix comes from `GREETING_PREFIX`, default `hello`.
- No dependency is required. Adding one is a decision, not a default.
- The suite must fail if the empty-name guard is inverted; `npm run mutate:check`
  proves it.
- Nothing in `src/` prints to stdout and no source file exceeds 200 lines.
