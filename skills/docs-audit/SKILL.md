---
name: docs-audit
description: Use when auditing a repository's docs and skills for drift across README tables, CHANGELOG, spec shape and status, ADR index, backlog links and skill commands; run before a release or handoff, or when the docs feel stale.
metadata:
  version: "1.0.0"
  requires: "README.md, CHANGELOG.md"
---

# Docs audit

Docs drift silently: a script is renamed, a skill is added, a spec keeps a
status the code no longer supports. This skill finds the drift and proposes
patches. It is read-only unless the user asks for fixes.

Run the repository's docs-audit command, documented in `AGENTS.md`, from the
repository root. Pass its strict flag, when it has one, to treat spec drift as a
failure.

## What the audit checks

- **Skills** — every `skills/*/SKILL.md` has `name` and `description`
  frontmatter, and appears in the README skill table.
- **Commands** — every command a skill names exists in the repo's task manifest
  or on disk.
- **Specs** — `NN-slug.md` has a matching H1, a `## Status` in the allowed set,
  Goal, Non-goals, Definition of Done, and Open questions. An `Implemented`
  spec links to a `docs/verification/` record.
- **ADRs** — every `NNNN-*.md` has a row in `docs/decisions/README.md`, and every
  index row points at a real file.
- **Backlog links** — delegated to the backlog validator; run both.
- **Release docs** — `CHANGELOG.md` exists and has an `Unreleased` section.
- **Repo map** — `AGENTS.md` exists and names the current commands.

## Severity

- **FAIL** — a broken link, a missing skill file, a command that no longer
  exists, or a duplicate/missing ADR number.
- **warn** — a spec that predates the current template, an `Implemented` status
  without evidence, or a README list that omits a skill.

The strict flag promotes spec-shape warnings to failures. Use it before a release
once the existing specs have been aligned.

## Workflow

1. Run the docs audit and the backlog validator.
2. Group findings by artifact and severity. Cite the file and the missing or
   stale text.
3. Propose a patch per artifact; do not rewrite accepted decisions or the body
   of a spec.
4. Hand each fix to its owner:
   - specs → `spec`
   - decisions → `adr`
   - backlog rows and links → `backlog`
   - release notes and versions → `release`
   - code and scripts → `implement`
5. Re-run the audit and report what changed. Do not mark a spec `Implemented`
   from this skill.

## Guardrails

- Read-only by default. Ask before editing.
- Do not restate a spec or ADR in the README; link it.
- Do not invent missing sections, verification links, or changelog entries.
- Do not "fix" a spec to match stale code; the `spec` skill decides which side
  is the source of truth.
- Do not duplicate the backlog validator; it owns table and ID integrity.
- Keep the skill list in one place (README) and let the audit compare reality
  against it.
