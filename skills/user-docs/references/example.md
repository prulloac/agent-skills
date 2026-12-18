# Guide 001: Greeting helper quick start

## Audience and prerequisite
For contributors using the greeting helper in a local preview. No account or
network access is required; the repository's declared verification command is
the only setup prerequisite.

## Task / quick start
1. Copy `.env.example` to a local environment file and keep the default prefix
   unless you have an approved custom value.
2. Run the repository's declared check command from the repo root and confirm it
   exits 0 with the greeting assertion passing.
3. Call the greeting helper with a blank name and confirm the prefix plus the
   fallback text are returned.

## Configuration / options
`GREETING_PREFIX` is documented in `.env.example`; its default is `hello`. See the
compatibility notes in `docs/compatibility/README.md` before claiming support on
another runtime.

## Troubleshooting / FAQ
- **Prefix missing from output:** confirm `.env.example` and the service reader
  agree on the default; route env drift to `env-audit`.
- **Empty name returns the wrong text:** compare behaviour with
  `docs/specs/001-greeting.md`; route defects to `bug`.

## Upgrade / migration notes
No breaking changes in this example. When a change lands, link the release note
from `CHANGELOG.md` instead of duplicating its table here.

## Related docs and localization
Source of truth: `docs/specs/001-greeting.md` and `docs/compatibility/README.md`.
Localized copy and locale review stay with `i18n`; README install steps stay with
`readme-updater`.
