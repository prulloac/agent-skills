## General Agentic Guidelines

- Handle uncertainty by stating assumptions explicitly, asking for clarification when needed, and presenting multiple interpretations if they exist.
- Avoid training biases by prioritizing available skills and tools over improvisation; use established methods and libraries first.
- Use in-memory todo lists for tasks requiring more than 2 steps to track progress systematically.
- Respect agent-to-human output formats when present and explicit, ensuring they are not omitted by agents or subagents.

## Repository purpose

This repository is an **Agent Plugins 1.0.0** package: `plugin.json` + `skills/` +
`mcp.json`. It is a single, product-agnostic skill catalogue covering the software
delivery lifecycle (backlog → spec/ADR → implement → quality → test/DoD → release)
plus general planning, GitHub, documentation, validation and authoring tools.

**One owner per artifact.** Each skill owns distinct artifacts and gates; improve
an existing owner instead of adding a competing skill. Retired skills live in
`archive/` with a redirect in `skills-manifest.json` and must never be referenced
by an active skill, command or document.

**No product references.** Skill content must not name the upstream products a
skill was harvested from, and must not describe a product-specific repository
layout as if it were generic. The validator enforces the naming rule.

## Skill discovery

Skills are in `skills/<skill-id>/SKILL.md`. There is no `.agents/skills/` copy.
Clients that support Agent Plugins discover immediate `skills/*/SKILL.md`
automatically; clients that need a local directory can use
`node scripts/sync-skills.mjs --target <dir>`.

Do not create nested skills, and do not place a `SKILL.md` under `archive/` in a
location that a client could discover. `archive/` is outside `skills/` and is
excluded from validation and README generation.

## Plugin rules

- `plugin.json` is a closed Agent Plugins 1.0.0 manifest. Client data goes in
  `extensions`; provenance goes in `skills-manifest.json`, never as a custom
  top-level field.
- `skills/` is the fixed portable location. `mcp.json` is optional and must keep
  `$schema` + `mcpServers` only.
- Client-specific components live under a reverse-domain namespace
  (`com.github.copilot/`) or in repository-development files. Do not invent a
  client namespace.
- No path may escape the plugin root; no secrets in skills, examples, MCP headers
  or env values.
- Pin the Agent Plugins 1.0.0 schema. The 1.1.0 readiness check is advisory only.

## Commands

- Validate everything: `npm run validate`
- Regenerate the README skill table: `npm run readme:render`
- Full local check: `npm run check`
- Isolated conformance audit: `npm run validation:audit` (see `validation/README.md`)
- Sync the catalogue to a consumer: `node scripts/sync-skills.mjs --target .opencode/skills`
- Markdown lint (repository docs): `npx --yes markdownlint-cli2 "README.md" "CONTRIBUTING.md" "AGENTS.md" "MIGRATION.md" "CHANGELOG.md" "com.github.copilot/**/*.md"`

Run `npm run validate` after touching `plugin.json`, `mcp.json`, `skills/`,
`skills-manifest.json` or the README table. A failing validator blocks the change.

## Skill creation

When creating or editing a skill:

- Read `CONTRIBUTING.md` first; follow the frontmatter and metadata schema.
- Keep `SKILL.md` scannable; put detail in `references/`.
- Add only references/assets/scripts the skill actually uses.
- Use `metadata.requires` for host-repo dependencies instead of assuming paths.
- Do not name external products or attribute the skill to an upstream project.
- Add local links only to files that exist; no example path may masquerade as a real link.
- Prefer improving an existing skill, or harvesting into the closest skill, over
  creating a duplicate.
- Run `npm run validate` and regenerate the README table.

## Code review

When reviewing code changes:

- Ensure changes directly address the user's request without unnecessary additions.
- Verify code follows project conventions, including style, naming, and structure.
- Check for potential bugs, security issues, and performance implications.
- Confirm tests are included or updated for new functionality.
- Provide constructive feedback with specific suggestions for improvements.
- For skill changes, check provenance, retired-skill references, product-name
  references and the generated README table.

## Code generation

When generating code:

- Write minimal, readable code that solves the problem without overcomplication.
- Follow existing project patterns, libraries, and conventions.
- Include appropriate error handling and comments where necessary.
- Ensure code is testable and maintainable.
- Prioritize simplicity and clarity over advanced features unless requested.
- In this repository, validation tooling uses Node built-ins only; do not add a
  dependency without an explicit request.

## Safety

- Never commit secrets, `.env` values, tokens, credentials or captured screen content.
- Do not weaken a validation rule or delete a check to make a change pass; fix the
  cause or report the change as blocked.
- Do not run destructive cleanup on `archive/` or generated artifacts without an
  explicit request naming the paths.
