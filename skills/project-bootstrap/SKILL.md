---
name: project-bootstrap
description: Use when a new repository or host project needs delivery scaffolding before lifecycle skills can run — owns the docs/bootstrap setup plan and routes repo layout, AGENTS.md, task manifest, docs dirs, verification runner/registry, quality baseline, env template/gitignore, and minimal CI to their owners (vcs, test, quality, env-audit, security, deps, devcontainer-config, ci-cd-pipeline).
metadata:
  version: "1.0.0"
---

# Project bootstrap

Most lifecycle skills assume a repository already has `AGENTS.md`, docs
directories, a verification runner, and gates. This skill owns
`docs/bootstrap/NNN-slug.md` — the setup plan and verification evidence for a
new repository/host project. It owns only that plan; every repository file is
written by its owner (`vcs`, `test`, `quality`, `env-audit`, `security`,
`deps`, `devcontainer-config`, `ci-cd-pipeline`, `system-prompt-validator` for
`AGENTS.md` quality). It does not write feature code or replace those owners.

Read `AGENTS.md` if present, otherwise plan its creation, and any repository
setup request/constraints. Run commands from the repository root.

Create the owned output directory if it is absent before writing the first record. Link the evidence or verification record for any terminal status (`Verified`, `Reviewed`, `Approved`, `Complete`, `Accepted`, etc.); without evidence, keep the record `Draft` or `Blocked`.

## Artifact

Create `docs/bootstrap/NNN-slug.md` with the next monotonic three-digit number,
never reused or overwritten.

```markdown
# Bootstrap NNN: <Project or workspace>

## Status
Planned — YYYY-MM-DD (or Complete — YYYY-MM-DD / Superseded)

## Scope and prerequisites
<Repo/workspace boundaries, languages/toolchains declared, owners, what already exists.>

## Layout and docs
| Item | Path | Owner | Status |
| --- | --- | --- | --- |
| Repo map/AGENTS contract | `AGENTS.md` | | |
| Docs dirs (specs/decisions/backlog/verification/design/research/etc.) | | | |

## Gates and runner
<Verification runner command, suite registry, quick group, gated checks, quality baseline, typecheck/lint, docs/env/security/deps/dod commands.>

## Environment and security
<Env template/.gitignore, dependency manager/lockfile, secret handling, devcontainer plan if any, CI permissions/approvals.>

## First-run evidence
- [ ] Fresh clone/install can run the documented quick gate — evidence path/time:
- [ ] Each declared command in `AGENTS.md` exists or is marked planned — check link:
- [ ] `.env.example`/`.gitignore` cover env/local artifact hazards — audit/evidence link:
```

## Workflow

1. **Confirm scope and toolchain.** Inspect existing files/owners and ask for
   missing choices (language/toolchain, repo boundaries, CI provider) through
   `interview`; do not invent stack preferences or overwrite existing setup.
2. **Lay out the repository and docs.** Propose directory layout, `AGENTS.md`
   invariant/command map, task manifest, and placeholder docs directories
   (`docs/specs/`, `docs/decisions/`, `docs/BACKLOG.md`, `docs/verification/`,
   `docs/design/` etc. only as needed). Hand git initialization to `vcs`.
3. **Wire the verification runner.** Choose the smallest deterministic runner
   and suite registry, quick offline group, gated live/UI/build checks, and
   quality baseline. Hand test/harness creation to `test`, quality gate/baseline
   to `quality`, and command documentation to `AGENTS.md`/`implement`.
4. **Set environment and security defaults.** Create/route `.env.example`,
   `.gitignore`, dependency manager/lockfile, secret redaction, and CI auth
   model; hand env audit to `env-audit`, dependency policy to `deps`, security
   review to `security`, and devcontainer setup to `devcontainer-config`.
5. **Plan minimal CI.** Define the smallest CI job that runs the quick gate and
   required checks with least-privilege permissions; hand pipeline implementation
   to `ci-cd-pipeline` and verify it there. Ask before adding network/credentialed
   jobs.
6. **Verify on a clean checkout.** Run the documented quick gate from a fresh
   clone/workspace, record evidence, and mark any missing toolchain/credential as
   `blocked`. Hand release/versioning setup to `release` and docs audit to
   `docs-audit`.
7. **Close or hand off.** Record the owner and path for every scaffolded item;
   do not leave placeholder commands that do not exist. Supersede the plan when
   ownership changes.

## Guardrails

- Do not invent toolchain commands, CI provider features, credentials, or
  deployment targets; ask and record assumptions.
- Do not consume real secrets/tokens in examples or CI config; use placeholders
  and document who/config stores the real value.
- Do not add feature code or unrelated dependencies while scaffolding; use the
  smallest standard-library/existing tool that works.
- Do not silently overwrite an existing repository's files, licenses, or
  conventions; read first and ask.
- Do not edit application source, `docs/specs/`, `docs/decisions/`, or
  verification records from this skill; route owners to their skills.

## Related skills

- `vcs` initializes git/commits; `test`/`quality` create the harness and baseline;
  `env-audit`/`security`/`deps` set env/dependency/security defaults.
- `devcontainer-config` owns local dev containers; `ci-cd-pipeline` owns CI/CD
  pipelines; `release`/`rollout` own versioning and external delivery.
- `architecture` records the system baseline after/alongside scaffolding;
  `docs-audit` validates docs/commands once created.

## Related Phase 3 handoffs

- New-contributor onboarding path after scaffolding → `contributor-onboarding`; AGENTS prompt quality → `system-prompt-validator`; skill/package lifecycle → `skill-authoring`.
