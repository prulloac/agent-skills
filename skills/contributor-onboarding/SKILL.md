---
name: contributor-onboarding
description: Use when a new contributor needs a verifiable onboarding path — owns docs/onboarding/NNN-slug.md repo/architecture tour, glossary, ownership/area map, environment setup verification from a clean clone, first-task ladder, decision/spec locations, and drift check; hands README updates to readme-updater, env setup to devcontainer-config/env-audit, and first tasks to backlog.
metadata:
  version: "1.0.0"
  requires: "AGENTS.md"
---

# Contributor onboarding

This skill owns `docs/onboarding/NNN-slug.md` — an onboarding guide a new
contributor can actually follow. It does not own README content
(`readme-updater`), environment config (`devcontainer-config`/`env-audit`), or
backlog/good-first-item status (`backlog`).

Create the owned docs directory if absent. Link evidence for terminal status or
keep `Draft`/`Blocked`. Read `AGENTS.md`, `README.md`, `CONTRIBUTING.md`,
`docs/architecture/`, `docs/decisions/`, and `docs/guides/` if present.

## Artifact

Create `docs/onboarding/NNN-slug.md` with the next monotonic three-digit number,
never reused or overwritten.

```markdown
# Contributor onboarding NNN: <Repo / area>

## Status
Draft — YYYY-MM-DD (or Verified — YYYY-MM-DD / Blocked — reason / Superseded)

## Audience and prerequisites
<New contributor role, expected background, time needed, accounts/access needed.>

## Repository and architecture tour
<Key directories, entry points, architecture map link, how the product fits together.>

## Glossary and ownership map
| Term / area | Meaning | Owner / source of truth | Where to ask / docs |
| --- | --- | --- | --- |

## Environment and verification
<Setup path (devcontainer/manual), required OS/tool versions, env template/secrets reference (names only), least-privilege/read-only onboarding access, exact command to verify a clean clone, expected output, evidence path/time.>

## Workflow and artifacts
<Where specs/ADRs/backlog/design/verification/docs live; how to pick work, branch/commit/review/test/release flow; approval/security rules.>

## First-task ladder
| Step | Task / skill to read | Expected evidence | Backlog link |
| --- | --- | --- | --- |

## Drift check
<Last verified date/command, doc/README links to keep aligned, owner.>
```

## Workflow

1. **Define audience and prerequisites.** Ask who is onboarding (contributor
   role, background, environment/access needs) and how much time they have.
   Record prerequisites/access request path; do not assume accounts/secrets.
2. **Tour repository and architecture.** Link `docs/architecture/` maps and key
   entry points; explain repo layout, main workflows, and where ownership lives.
   Keep detail linked rather than duplicated.
3. **Build glossary/ownership map.** List domain terms, areas, owners, source-of-
   truth artifacts, and where to ask questions; cite repo docs/owners.
4. **Make setup verifiable.** Link `devcontainer-config`/manual setup, required
   tools, `.env.example`/secret-owner references (names only), and an exact
   clean-clone verification command with expected output. Run/verify the path on
   a clean checkout where possible; record evidence or `Blocked`. Hand env/setup
   gaps to `devcontainer-config`/`env-audit`, README gaps to `readme-updater`.
5. **Explain workflow and artifacts.** Describe how work moves through
   `backlog`→`spec`/`adr`→`implement`/`test`/`review`/`quality`→`dod`→
   `release`/`rollout`, where artifacts live, approval/security rules, and
   documentation/backlog links.
6. **Create first-task ladder.** Propose safe starter tasks linked to backlog
   rows (docs fix, small test, etc.); hand good-first labels/priority/status to
   `backlog`, not edit rows. Include expected evidence for each step.
7. **Keep it fresh.** Record last verified date/command and owners; route drift
   to `docs-audit`/`readme-updater`/owners; supersede record when process/layout
   changes.

## Guardrails

- Do not paste secrets, tokens, personal data, internal URLs requiring access,
  or customer content; reference env variable names/owners only.
- Do not invent setup commands, tools, access, or verification results; test the
  clean-clone path or mark `Blocked`.
- Do not duplicate README/spec/architecture content as a second source of truth;
  link owners and route updates.
- Do not create/edit backlog items, labels, or priority from this skill; hand to
  `backlog`.
- Do not send a new contributor to production systems or destructive actions as
  a first task.

## Related skills

- `readme-updater`/`feature-summary`/`user-docs` own user-facing docs;
  `architecture`/`adr`/`spec` own system/decision/contract references.
- `devcontainer-config`/`env-audit`/`security` own setup/env/secret
  guidance; `test`/`quality`/`dod` own verification commands.
- `backlog` owns first-task rows; `docs-audit` checks drift; `skill-authoring`/
  `rfc` own contributor workflow changes.

## Report and gate

Report a status/verdict plus every finding with the shared audit fields:
**finding, gate (`FAIL`/`warn`/`info`/`blocked`), severity (`critical`/`high`/
`medium`/`low` when applicable), evidence (`file:line`), owner/next skill,
proposed fix, skipped risk**. Never upgrade a warning to a pass, hide a skipped
gate, or mark a terminal status without linked evidence/approval; missing
evidence or approval is `Blocked`.

## Worked example

See [references/example.md](references/example.md) for a filled example record.
