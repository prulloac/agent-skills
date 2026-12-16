---
name: deps
description: Manage dependencies across every manifest and lockfile in the repository by adding or removing packages, finding unused or duplicate versions, aligning lockfiles, and re-running the suites; use when upgrading, pruning, adding a package, or before a release.
metadata:
  version: "1.0.0"
---

# Dependencies

A repository can span several dependency surfaces — a root workspace manifest,
one manifest per service or package, and a native layer with its own package
manager. Version drift or an unused package is easy to miss because nothing
imports it.

Run the repository's dependency audit, documented in `AGENTS.md`, from the
repository root.

## Map the surfaces

List every manifest and lockfile the repository declares before touching one;
the project's `AGENTS.md` names them. A typical layout:

| Surface | Files |
| --- | --- |
| Root workspace | the workspace manifest and its lockfile |
| Each service | that service's manifest and lockfile |
| Each shared package | that package's manifest |
| Native layer | the native manifest and lockfile, if the repo has one |

## Workflow

1. Run the audit. Separate findings into missing, invalid, extraneous, unused,
   and duplicate.
2. **Add** a dependency only when the standard library or an existing package
   cannot do the job. Prefer the smaller package; check that it supports the
   runtime version the repo declares.
3. **Remove** a dependency only after confirming no import remains. Use the
   package manager, not a hand edit.
4. **Upgrade** one ecosystem at a time. Do not combine two package managers'
   bumps in one change. Major bumps need explicit approval.
5. Let each package manager write its lockfile. Never hand-edit a lockfile.
6. Re-run the repo's typecheck gate, the affected suites, and its build when the
   dependency reaches the UI or the native layer.
7. Record a user-visible change in `CHANGELOG.md` through the `release` skill.

## Known exceptions

- A dependency staged for a planned feature may look unused until that work
  lands. Check the spec or backlog row before removing it.
- A package can be reachable indirectly (macros, plugins, generated code). Treat
  "not referenced in source" as a question, not a verdict.
- A shared workspace package may pin a wildcard version by design.

## Guardrails

- Do not use force, legacy-peer-deps, or precise-version overrides without
  explaining why and getting approval.
- Do not run an unattended upgrade loop or an automatic audit fix.
- Do not add a package that duplicates an existing one for a small convenience.
- Do not change an engine or runtime version requirement without checking CI and
  developer machines.
- Do not treat an empty listing as a clean bill of health; it does not cover the
  native layer or runtime behavior.
- A dependency change that alters a contract belongs in an ADR first.
