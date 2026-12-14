---
name: release
description: Cut a Navi release by choosing a semver bump, syncing versions across package.json, Cargo.toml and tauri.conf.json, updating CHANGELOG.md, and running preflight checks; use when preparing, versioning, or documenting a release.
metadata:
  source: navi
  version: "1.0.0"
  pack: navi
  applies_to: navi
  requires: "CHANGELOG.md, scripts/verify-release.mjs"
---

# Release

A release means one version number agrees everywhere and the changelog matches
what shipped. Run commands from the repository root.

## Version sources

All of these must agree:

| Source | Field |
| --- | --- |
| `package.json` | `version` |
| `package-lock.json` | root `version` and `packages[""].version` |
| `src-tauri/Cargo.toml` | `[package] version` |
| `src-tauri/tauri.conf.json` | `version` |
| `src-tauri/Cargo.lock` | local `navi` package version (refreshed by cargo) |

Start with `npm run release:check`. It fails on a mismatch and reports whether
`CHANGELOG.md` has an entry.

## Workflow

1. Read `docs/BACKLOG.md` (`Done` rows since the last release) and the
   `Unreleased` section of `CHANGELOG.md`.
2. Propose a bump and ask before changing anything:
   - **major** — a contract break: ports, SSE names/order, auth, shared types.
   - **minor** — a new capability or a completed spec.
   - **patch** — fixes and tooling only.
3. Bump with tooling, not by hand where a tool exists:
   - `npm version <version> --no-git-tag-version`
   - edit `[package] version` in `src-tauri/Cargo.toml`
   - edit `version` in `src-tauri/tauri.conf.json`
   - refresh the lockfiles: `cargo metadata --no-deps --format-version 1 | Out-Null`
4. Update `CHANGELOG.md`: move `Unreleased` entries under
   `## [<version>] - YYYY-MM-DD`, then leave a fresh empty `Unreleased`.
   Group under Added, Changed, Fixed, Removed. Link specs and backlog IDs. Do
   not invent entries; derive them from `Done` rows and merged work.
5. Run preflight through the DoD runner so the suite registry stays in one
   place (`scripts/run-dod.mjs`):
   - `node scripts/run-dod.mjs quick`
   - `node scripts/run-dod.mjs overlay --allow-ui` (Windows only; with consent)
   - `node scripts/run-dod.mjs build --allow-build` (with consent)

   `quick` covers `release:check`, `typecheck`, `sidecar`, `router`, `backlog`,
   `env`, `hygiene`, `docs`, `security`, and `deps`. Use
   `node scripts/run-dod.mjs --list` for the current registry; do not keep a
   second copy of the suite list. Stop before the gated suites if `quick` fails.
   Combine the authorized suites into one invocation so a single
   `docs/verification/` record covers the release.
6. Only with explicit approval, run `npm run tauri build` (slow) and inspect the
   bundle output.
7. Report the version, the artifacts built, checks run, and anything skipped.

## Guardrails

- Never publish, tag, or commit without an explicit request. This checkout may
  not be a git repository at all.
- Never bump a version without approval.
- Do not hand-edit lockfile versions; let npm and cargo write them.
- A failed check stops the release. Do not fix forward under a release branch
  without saying so.
- Do not move backlog rows to `Done` from this skill; that is the `backlog`
  skill's job, and it needs evidence.
- Keep versions numeric semver. No dates, build numbers, or `v` prefixes in the
  version fields.
- If `CHANGELOG.md` is missing, create it from the Keep a Changelog shape rather
  than inventing a format.


## Additional references

- [references/semver-changelog.md](references/semver-changelog.md) — SemVer bump and Keep a Changelog classification reference.
