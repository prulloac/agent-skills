---
name: user-docs
description: Use when end users need task-oriented documentation — getting started, how-to guides, CLI/help reference, FAQ/troubleshooting, upgrade/migration guides, or user-facing release notes — owns docs/guides, keeps commands/examples runnable, links localized copy through i18n, and hands README/repo claims to readme-updater/docs-audit.
metadata:
  version: "1.0.0"
  requires: "AGENTS.md"
---

# User documentation

`readme-updater` owns repository README content; `feature-summary` owns the
feature/stakeholder catalogue. This skill owns task-oriented end-user
documentation under `docs/guides/` — getting started, how-to/task guides,
CLI/help reference, FAQ/troubleshooting, upgrade/migration guides, and
user-facing release notes. It does not invent product behaviour; it documents
accepted/verified behaviour and routes gaps to owners.

Read `AGENTS.md`, relevant `docs/specs/`, `docs/features/` summaries if present,
`docs/compatibility/`, `docs/api/`/`docs/events/` if present, and
`CHANGELOG.md`. Run commands from the repository root.

Create the owned output directory if it is absent before writing the first record. Link the evidence or verification record for any terminal status (`Verified`, `Reviewed`, `Approved`, `Complete`, `Accepted`, etc.); without evidence, keep the record `Draft` or `Blocked`. See [references/example.md](references/example.md) for a filled task-oriented guide.

## Artifact

Create `docs/guides/NNN-slug.md` with the next monotonic three-digit number,
never reused or overwritten, or maintain a named guide updated in place with a
dated revision note.

```markdown
# Guide NNN: <User task or topic>

## Audience and prerequisite
<Who this is for, what they need installed/configured, and the supported version range.>

## Task / quick start
1. <Exact command or action, expected result.>
2. ...

## Configuration / options
<Option, default, supported values, compatibility/locale constraints; link rather than duplicate env/schema tables.>

## Troubleshooting / FAQ
<Symptom → check → fix; link to error reference/known limitations.>

## Upgrade / migration notes
<Affected versions, breaking changes, compatibility/support window, migration steps.>

## Related docs and localization
<Links to README/feature/API/compatibility/release notes; locale owner/status if localized.>
```

## Workflow

1. **Choose the user task.** Start from a user goal/symptom, not internal module
   names. Confirm the supported version/platform/localization scope in
   `docs/compatibility/` and `docs/specs/`.
2. **Verify the source of truth.** Read the accepted spec, feature summary,
   compatibility matrix, API/event docs, and release notes; if behaviour is
   missing or contradictory, route the gap to `spec`/`feature-summary` rather
   than guessing.
3. **Write runnable steps.** Use exact commands, expected output, errors, and
   remediation. Prefer links to canonical config/schema tables over duplication;
   keep examples synthetic and current.
4. **Cover task variants.** For user-facing changes, include getting started,
   common tasks, options/configuration, troubleshooting/FAQ, and upgrade/
   migration/removal notes where applicable. Keep long reference material in
   its own guide.
5. **Localize through owners.** Hand translatable guide content/key extraction
   to `i18n` and localized copy to the translation review owner; do not paste
   unreviewed machine translation into `docs/guides/` as official copy.
6. **Hand off.** README install/usage changes → `readme-updater`; feature
   catalogue → `feature-summary`; user-facing release-note links → `release`;
   broken/contradictory repo docs → `docs-audit`; unsupported claims →
   `compatibility`; missing product behaviour → `backlog`.
7. **Verify and review.** Check commands/links/examples against the repository's
   docs audit/lint where available; mark unsupported or unverified commands as
   blocked/open. Re-review guides when specs, compatibility, or release notes
   change.

## Guardrails

- Do not invent features, commands, flags, defaults, error text, compatibility
  claims, release dates, or migration paths; mark gaps and owners.
- Do not copy real user data, secrets, private screen content, or production
  logs into examples/screenshots; use synthetic content.
- Do not duplicate README, feature-summary, API/schema, or changelog content as
  a second source of truth; link to the owner.
- Do not publish unreviewed machine translation as final localized copy.
- Do not edit application source, `docs/specs/`, `docs/design/`,
  `CHANGELOG.md`, or verification records from this skill.

## Related skills

- `feature-summary` and `readme-updater` supply capability/README context;
  `spec` and `dod` supply verified behaviour and limits.
- `i18n` owns localization readiness; `compatibility` owns supported
  environments; `release` owns user-facing release-note links.
- `docs-audit` checks claims/links and routes repo-wide drift.
