# Contributing to Agent Skills

This repository is a single **Agent Plugins 1.0.0** package. Skills are portable
components; client-specific behaviour lives in extension namespaces or in
repository-development files.

## Before you add a skill

1. Check for an existing skill that already owns the capability. Precedence is
   **navi > weave > agent-skills**; do not add a second owner for an artifact or
   gate that a navi skill already owns.
2. Decide whether the skill is general (`core`), Navi-bound (`navi`) or Weave-bound
   (`weave`). Navi-bound skills must not be presented as generic: name the required
   files/commands in `metadata.requires` and word the description so it only triggers
   in a matching repository.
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
  source: agent-skills         # agent-skills | weave | navi
  version: "1.0.0"             # per-skill semver
  pack: core                   # core | navi | weave
  applies_to: navi             # optional for repo-bound skills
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
- Local links to `references/`, `assets/`, `scripts/`, `templates/` and `examples/`
  resolve.
- No package path escapes the plugin root.
- No secrets or credentials in skills, examples, MCP headers or env values.

Use `node scripts/validate-plugin.mjs` and `node scripts/validate-skills.mjs` before
opening a PR. `npm run readme:render` regenerates the README skills table.

## Retiring a skill

1. Move the skill folder to `archive/<source>/<skill-id>/`.
2. Add `RETIRED.md` naming the successor and the harvested reference (if any).
3. Add/update the entry in `skills-manifest.json` with `status: "retired"` and a
   `redirect` to an active skill.
4. Update every command, prompt, README mention and cross-reference; no active file
   may point at the retired ID.
5. If the skill has unique value, harvest it into the winner's `references/` — do not
   leave it as a competing `SKILL.md`.

Run `node scripts/validate-skills.mjs` to check redirects, archive presence and the
README table.

## Client-specific components

- Portable: `skills/` and `mcp.json`.
- Copilot-specific: `com.github.copilot/` (for example `commands/*.prompt.md`).
- OpenCode-specific: keep `.opencode/commands/` and `opencode.json` as
  repository-development files until OpenCode documents its Agent Plugins
  namespace; do not invent a namespace.

## Commits and review

- Use conventional commits (`feat:`, `fix:`, `docs:`, `refactor:`, `test:`).
- Stage named files; do not mix unrelated changes.
- Update `CHANGELOG.md` for user-visible changes (new/retired skills, packaging,
  compatibility).
- Never commit secrets, `.env` values, tokens, caches or build output.

## Definition of done

- [ ] `npm run check` passes.
- [ ] `node scripts/validate-plugin.mjs` passes without new warnings.
- [ ] README table regenerated and current.
- [ ] New references/assets are linked and exist.
- [ ] Retired skills have archive + redirect entries and no dangling references.
- [ ] `metadata` accurately records source, pack and required host artifacts.
