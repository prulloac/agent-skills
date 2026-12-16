---
name: release
description: Cut a release by choosing a semver bump, syncing versions across every manifest and lockfile, updating CHANGELOG.md, and running preflight checks; use when preparing, versioning, or documenting a release.
metadata:
  version: "1.0.0"
  requires: "CHANGELOG.md"
---

# Release

A release means one version number agrees everywhere and the changelog matches
what shipped. Run commands from the repository root.

## Version sources

Every place the repo records a version must agree. `AGENTS.md` names them; a
typical repository has:

| Source | Field |
| --- | --- |
| the root manifest | `version` |
| the root lockfile | the root package version |
| each workspace or package manifest | `version` |
| a native or packaging manifest | `version` |
| a generated lockfile | the local package version, refreshed by its tool |

Start with the repository's release check, documented in `AGENTS.md`. It fails
on a mismatch and reports whether `CHANGELOG.md` has an entry.

## Workflow

1. Read `docs/BACKLOG.md` (`Done` rows since the last release) and the
   `Unreleased` section of `CHANGELOG.md`.
2. Propose a bump and ask before changing anything:
   - **major** — a contract break: ports, event names/order, auth, shared types.
   - **minor** — a new capability or a completed spec.
   - **patch** — fixes and tooling only.
3. Bump with tooling, not by hand where a tool exists. Use each ecosystem's
   version command for the manifest it owns, edit any hand-maintained manifest,
   and let the tools refresh their own lockfiles.
4. Update `CHANGELOG.md`: move `Unreleased` entries under
   `## [<version>] - YYYY-MM-DD`, then leave a fresh empty `Unreleased`.
   Group under Added, Changed, Fixed, Removed. Link specs and backlog IDs. Do
   not invent entries; derive them from `Done` rows and merged work.
5. Run preflight through the repository's verification runner so the suite
   registry stays in one place:
   - its quick/offline group first;
   - the UI suite with consent, when the release changes UI behavior;
   - the build suite with consent.

   Stop before the gated suites if the quick group fails. Combine the authorized
   suites into one invocation so a single `docs/verification/` record covers the
   release. Never keep a second copy of the suite list.
6. Only with explicit approval, run the repository's packaging or production
   build (slow) and inspect the output.
7. Report the version, the artifacts built, checks run, and anything skipped.

## Guardrails

- Never publish, tag, or commit without an explicit request. This checkout may
  not be a git repository at all. Publishing and deploys are `external` class:
  gate them with the `reversibility` skill.
- Never bump a version without approval.
- Do not hand-edit lockfile versions; let the package managers write them.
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
