---
name: deps
description: Use when adding, removing, upgrading, pruning, or auditing dependencies across manifests and lockfiles — finds unused/duplicate versions, aligns lockfiles, re-runs suites, and hands verification evidence to release; does not edit version fields or changelogs.
metadata:
  version: "1.0.0"
  requires: "AGENTS.md"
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
| Container / toolchain / infrastructure | base image, toolchain image, and infrastructure module/provider version pins if declared |

## Workflow

1. Run the audit. Separate findings into missing, invalid, extraneous, unused,
   duplicate, vulnerability/advisory, and license. Report each finding with the
   shared audit fields: finding, gate (`FAIL`/`warn`/`info`), evidence
   (`file:line` or lockfile entry), owner/next skill, proposed fix, skipped risk.
2. **Triage vulnerabilities.** Run the ecosystem audit with network consent;
   classify direct/transitive, reachable/exploitability, severity, and whether a
   patched version exists. `FAIL` for a known exploited/critical reachable issue
   without an accepted mitigation; route code/exploitability questions to
   `security`. Do not auto-apply audit fixes.
3. **Check licenses.** Record direct/transitive licenses, attribution/NOTICE
   obligations, and any incompatible/copyleft license needing approval. An
   unreviewed incompatible license is `warn`/blocking before release, not a
   silent install.
4. **Add** a dependency only when the standard library or an existing package
   cannot do the job. Prefer the smaller package; check that it supports the
   runtime version the repo declares and that install scripts/provenance are
   understood.
5. **Remove** a dependency only after confirming no import remains. Use the
   package manager, not a hand edit.
6. **Upgrade** one ecosystem at a time. Do not combine two package managers'
   bumps in one change. Major bumps need explicit approval.
7. Let each package manager write its lockfile. Never hand-edit a lockfile.
8. Re-run the repo's typecheck gate, the affected suites, and its build when the
   dependency reaches the UI or the native layer. Ask before network/build/install
   runs; the same consent rules apply as `release`/`vcs`.
9. Hand a one-line user-visible change note (package, version, reason) to the
   `release` skill when preparing a release; do not edit `CHANGELOG.md` or
   version fields during dependency work. Hand SBOM/provenance/license evidence
   to `release` preflight when an independent supply-chain record is required.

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
- A major framework/runtime/ecosystem upgrade with compatibility phases or
  layered coexistence uses `migration`/`architecture` for the phased plan; this
  skill still owns the package manifests, lockfiles, and version bumps.
