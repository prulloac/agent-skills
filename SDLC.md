# Agentic SDLC skill map

This catalogue is a set of cooperating skills, not a checklist to run end to
end. Each skill owns one artifact or gate and hands work to that owner instead
of editing it directly. An agent loads the skill for the step it is on, uses the
artifacts named in `metadata.requires` and `AGENTS.md`, and returns evidence to
the next owner.

Read this diagram as ownership flow. A skill may be used alone when its trigger
matches; `backlog` and `spec` are not mandatory for a one-line docs fix.

## Lifecycle at a glance

```mermaid
flowchart LR
  A[Idea or defect] --> B[backlog / bug]
  B --> C[spec / adr / ui mockup]
  C --> D[implement + test + quality]
  D --> E[dod verification]
  E --> F[backlog / spec close]
  F --> G[release]
  G --> H[shipped]
```

Supporting skills cross the chain rather than sit in one stage: `interview`
resolves decisions, `parallel` fans out independent work, `vcs` records changes,
`reversibility` gates hard-to-undo actions, `deps` owns dependencies,
`security`, `env-audit`, `hygiene` and `docs-audit` review before release.

## Core chain: owners and handoffs

| Stage | Owner | Reads | Produces | Hands to |
| --- | --- | --- | --- | --- |
| Queue | `backlog` | request, `docs/BACKLOG.md` | one-line `ITEM-NNN` rows, milestones | `spec` when an item is ready for detail; `implement` when a row is actionable |
| Defect intake | `bug` | user report, product behaviour | `docs/bugs/NNN-slug.md` plus one backlog row | `debug` to diagnose; `backlog` owns the row |
| Decisions | `adr` | forces, alternatives | `docs/decisions/NNNN-slug.md` and index | `spec` links it from Design; `implement` reads it |
| Contract | `spec` | backlog row, ADRs, contract facts | numbered `docs/specs/NN-slug.md` with testable DoD | `implement`; `test` maps DoD lines; `dod` verifies |
| Blocking choice | `interview` | the disagreement or missing fact | decisions and answers, written through the owning skill | the skill that owns the artifact being decided |
| Design, as-is | `ui-reverse-mockup` | built UI at a recorded state | as-is artifact, discrepancy log, candidate changes in design directory | `ui-mockup` for chosen options; `ui-verify` later verifies |
| Design, to-be | `ui-mockup` | spec, backlog item or design request | flow, screen or motion mockup in the design directory | `implement`; `ui-verify` for checks |
| Build | `implement` | accepted spec, ADRs, code, tests | source change, first red check, focused results, self-review | `quality` pass, then `dod`; status edits go to `backlog` and `spec` |
| Harness | `test` | DoD lines, runner suite registry | deterministic or gated checks wired into the runner | `implement` runs them red first; `dod` runs them for evidence |
| Quality gate | `quality` | finished diff, spec scope | smallest complete change, review findings, skipped-item risk | `dod`; out-of-scope findings go to `backlog` |
| Verification | `dod` | spec DoD, runner reports, manual observations | `docs/verification/NN-timestamp.md` with pass/fail/blocked per line | `backlog` closes to Done; `spec` flips to Implemented |
| Release | `release` | Done rows, `CHANGELOG.md`, version sources, preflight evidence | version bump, changelog release section, preflight report | the user; `reversibility` gates tag, publish or deploy |

Status is owned, not copied: only `backlog` moves rows and only `spec` flips a
spec. `dod` reports eligibility; it never closes rows or edits specs.

## UI track

UI work has two directions and one verification owner:

1. **No design artifact exists yet.** `ui-reverse-mockup` reconstructs the
   current screen, flow and states from the running app, labels claims
   `observed`, `inferred` or `unknown`, and records discrepancies and candidate
   changes. It does not edit application code.
2. **A change is chosen.** `ui-mockup` turns the decision into a reviewable
   to-be mockup at flow, screen or motion fidelity, using the repository's
   medium. It does not implement the UI.
3. **Implementation.** `implement` builds the change; `test` owns the shared
   harness.
4. **Evidence.** `ui-verify` builds the screen by state by check matrix,
   extends the `test` harness, and hands commands and manual observations to
   `dod`. Approximations from `ui-mockup` are not platform evidence.

## Defect loop

`bug` captures the report and links one backlog row; `debug` reproduces and
isolates the cause, adds a regression check through `test`, and hands the fix to
`implement` or `dod`. `bug` closes the report after `dod` evidence and asks
`backlog` to move the row. A defect that contradicts a spec goes back to `spec`;
a non-contradicting new concern goes to `backlog`.

## Cross-cutting skills

| Skill | Owns | Invoked when | Cooperates with |
| --- | --- | --- | --- |
| `interview` | the question and the answer record | two defensible options, missing scope, approval or value | `backlog`, `spec`, `adr`, `ui-mockup`, `reversibility` |
| `parallel` | dispatch plan (waves, slices, path/symbol conflict matrix), worktrees, landing order, ledger | two or more independent file-changing tasks | `backlog` Groom reports advisory candidates and owns `Deps`; `spec` owns `## Ownership`; workers use `implement`, `test`, `quality`; controller serialises shared artifacts through `backlog`, `spec`, `adr`, `release` |
| `vcs` | git state, branches, commit units | no repo, before large refactor or handoff, preparing a commit | `parallel` owns multi-worktree topology, task rebases and landing checks; `release` owns tags and versions; `reversibility` gates hard resets and history rewrites; landed rollback uses `git revert` |
| `reversibility` | action class, checkpoint, rollback rehearsal | delete, overwrite, force-push, migration, credential rotation, publish | `vcs`, `hygiene`, `release` |
| `deps` | manifests, lockfiles, dependency decisions | add, remove, upgrade or prune a package | `implement` and `quality` cannot add dependencies without it; `release` uses it preflight |
| `security` | threat review and security surface | before release, new endpoint, permission, secret or approval bound | routes fixes to `implement`, `deps`, `env-audit`, `docs-audit` |
| `env-audit` | env var and secret surfaces | config drift, new/renamed env var, release preflight | `security` for scopes; `release` for preflight |
| `hygiene` | working-tree residue | before handoff or release, cluttered repo | `vcs` first if git is absent; `deps` for depth; `reversibility` before cleanup |
| `docs-audit` | repository doc consistency | before release or handoff, stale docs | reports to `spec`, `adr`, `backlog`, `release`, `implement` instead of rewriting them |
| `mutation` | test-suite strength probe | on demand, after core refactor, distrust of green suite | reports gaps to `test` and dead code to `quality`; never part of `dod` |
| `feature-summary` | `docs/features/.../summary.md` | feature catalogue or user-facing summary needed | consumes `spec`, `dod`, `backlog`; never replaces the contract |
| `readme-updater` | user-facing README content | project metadata, install, usage need syncing | runs docs audit after editing; preserves generated sections |
| `markdown-crossref-validator` | markdown links and anchors | validating references | a link checker only; `docs-audit` owns repository-wide consistency |

## Authoring and platform skills

These are available as standalone tools and plug into the lifecycle when the
task matches their trigger; they do not sit on the feature chain:

| Skill | Produces or checks |
| --- | --- |
| `skill-validator` | validates a skill for clarity, correctness, security and undeclared cross-skill assumptions |
| `system-prompt-validator` | validates agent prompt files such as `AGENTS.md` |
| `custom-agent-creator` | custom agent definitions for supported clients |
| `reusable-commands` | reusable slash commands |
| `mcp-builder` | MCP server implementations |
| `okf-generator` | validated Open Knowledge Format markdown documents |
| `devcontainer-config` | development container configuration |
| `github-create-issue`, `github-create-label`, `github-issue-form-templates` | GitHub issue setup and templates |
| `github-pull-request` | pull request submission |
| `github-pr-comments` | pull request feedback triage |

## Recipes: which skills to compose

| Agent task | Load in this order |
| --- | --- |
| Plan a new feature | `backlog` → `interview` if scope is open → `adr` if durable choice → `spec` → `ui-mockup` if UI needs a decision |
| Change an existing screen before implementing | `ui-reverse-mockup` → review candidates → `ui-mockup` for chosen option → `spec` if contract changes → `implement` → `ui-verify` → `dod` |
| Implement an accepted item | `implement` → `test` (red first) → `quality` → `dod` → `backlog` and `spec` close |
| Fix a reported defect | `bug` → `debug` → `test` → `implement` → `dod` → `bug` and `backlog` close |
| Run independent items together | `backlog` Groom candidates → `parallel` planner and ownership check (reads `spec` Ownership) → controller dispatches worktrees → workers run the implement recipe per worktree → controller lands with `vcs` and routes shared edits to the owning skills |
| Prepare a release | `hygiene` → `security` / `env-audit` / `docs-audit` → `deps` → `release` → `reversibility` before publish or deploy |
| Change an architecture decision | `interview` → `adr` (supersede, never erase) → `spec` links it → `implement` |
| Audit docs that feel stale | `docs-audit` → route findings to `spec`, `adr`, `backlog`, `release`, `implement` |
| Document a finished feature for users | `feature-summary` and `readme-updater` → `docs-audit` |

## How an agent should combine them

1. **Match the trigger first.** Load the skill whose description matches the
   work in progress, not every lifecycle skill. A single-purpose request may
   need only one.
2. **Read the owners' artifacts before acting.** `implement` reads the spec,
   ADR and backlog row; `dod` reads the DoD and runner registry; `quality` reads
   the diff and scope. Do not restate another skill's file format from memory.
3. **Never write another owner's artifact.** Hand status changes, specs, ADRs,
   backlog rows, verification records and design artifacts to their owner
   skills. `parallel` workers are even more restricted and only report back to
   the controller.
4. **Stop at the right gate.** `interview` when a choice is genuinely open;
   `reversibility` before anything costly to undo; `security` or `env-audit`
   when the surface changes; `dod` before any Done or Implemented claim.
5. **Carry evidence forward.** The red check from `implement`/`test`, the
   verification report from `dod`, the discrepancy log from
   `ui-reverse-mockup` and the skipped-risk line from `quality` are what make
   the next skill's decision honest.
