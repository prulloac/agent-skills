# Contributing to Agent Skills

This repository is a single **Agent Plugins 1.0.0** package. Skills are portable
components; client-specific behaviour lives in extension namespaces or in
repository-development files.

## Before you add a skill

1. Check for an existing skill that already owns the capability. There is one
   owner per artifact or gate; do not add a second owner for something an existing
   skill already covers.
2. Keep the skill product-agnostic. Do not name the upstream product a skill was
   harvested from, and state the required files/commands in `metadata.requires`
   when the skill only fits a matching repository.
3. If you are replacing a skill, retire the old one (see below) rather than leaving
   two overlapping skills active.

## Skill layout

```text
skills/<skill-id>/
├── SKILL.md
├── references/        # optional, loaded on demand
├── scripts/           # optional, only when the user asked for scripts
└── assets/            # optional templates/examples
```

`<skill-id>` must be lowercase kebab-case, unique, and equal to the frontmatter
`name`. Clients discover **only** immediate `skills/*/SKILL.md`; there is no nested
skill discovery and no `.agents/skills` alias in this repository.

## Frontmatter

```yaml
---
name: my-skill                 # == directory, lowercase kebab-case
description: Use when ...      # one line, <= 1024 chars, trigger-oriented
compatibility: Requires ...    # optional, 1-500 chars (Agent Skills field)
metadata:
  version: "1.0.0"             # per-skill semver
  requires: "scripts/run-dod.mjs, docs/BACKLOG.md"   # optional, comma-separated
---
```

Agent Skills requires `metadata` to be a flat string-to-string map. Do not use
nested objects or YAML lists inside `metadata`; encode lists as comma-separated
strings.

Rules enforced by `node scripts/validate-plugin.mjs`:

- Agent Plugins 1.0.0 manifest and `mcp.json` shape; do not add custom top-level
  `plugin.json` fields.
- Every `skills/*/SKILL.md` has `name`, `description` and `metadata`.
- `name` equals the directory and is lowercase kebab-case.
- `metadata.version` is semver and `metadata` stays a flat string map.
- Skill files do not name the external products they were harvested from.
- Local links to `references/`, `assets/`, `scripts/`, `templates/` and `examples/`
  resolve.
- No package path escapes the plugin root.
- No secrets or credentials in skills, examples, MCP headers or env values.

Use `node scripts/validate-plugin.mjs` and `node scripts/validate-skills.mjs` before
opening a PR. `npm run readme:render` regenerates the README skills table.

## Retiring a skill

1. Harvest any unique value into the winner's `references/` first; do not leave a
   competing `SKILL.md`.
2. Delete the skill folder and its `skills-manifest.json` entry. There is no
   archive: git history is the record.
3. Record the removal and its successor in `CHANGELOG.md`.
4. Update every command, prompt, README mention and cross-reference; no active file
   may point at the removed ID.

Run `node scripts/validate-skills.mjs` to check the active count, the manifest and
the README table.

## Client-specific components

- Portable: `skills/` and `mcp.json`.
- Copilot-specific: `com.github.copilot/` (for example `commands/*.prompt.md`).
- OpenCode-specific: keep `.opencode/commands/` and `opencode.json` as
  repository-development files until OpenCode documents its Agent Plugins
  namespace; do not invent a namespace.

## Commits and review

- Use conventional commits (`feat:`, `fix:`, `docs:`, `refactor:`, `test:`).
- Stage named files; do not mix unrelated changes.
- Update `CHANGELOG.md` for user-visible changes (new/removed skills, packaging,
  compatibility).
- Never commit secrets, `.env` values, tokens, caches or build output.

## Definition of done

- [ ] `npm run check` passes.
- [ ] `node scripts/validate-plugin.mjs` passes without new warnings.
- [ ] README table regenerated and current.
- [ ] New references/assets are linked and exist.
- [ ] No active file references a removed skill ID.
- [ ] `metadata` accurately records the version and any required host artifacts.
