# Agent Skills

Portable skills for AI coding agents, packaged as an **Agent Plugins 1.0.0** plugin.
The package combines the general-purpose `agent-skills` catalogue with the canonical
Navi delivery skills and the Weave product/knowledge skills.

Agent Plugins is the open, vendor-neutral standard for packaging reusable agent
components ([agent-plugins.org](https://agent-plugins.org), [spec](https://github.com/agentplugins/agent-plugins-spec)).
Version 1.0.0 is published; the package pins its canonical `$schema` URLs and treats
1.1.0 as an advisory readiness check.

## What is in the package

| Component | Location | Portable |
| --- | --- | --- |
| Plugin manifest | `plugin.json` | yes — closed Agent Plugins manifest |
| Agent Skills | `skills/<id>/SKILL.md` + `references/` | yes |
| MCP servers | `mcp.json` | yes — `$schema` + `mcpServers` |
| GitHub Copilot components | `com.github.copilot/` | client extension namespace |
| Internal provenance/packs | `skills-manifest.json` | no — repository tooling only |
| Retired skills | `archive/<source>/<id>/` | no — never discovered |
| Distribution/validation | `scripts/` | no — repository tooling |

`plugin.json`, `skills/` and `mcp.json` are the portable surface. Extra repository
files (README, LICENSE, scripts, tests, `.github/`, `.opencode`, `.devcontainer`) are
development infrastructure, not plugin components.

## Use the plugin

Point a client that supports Agent Plugins at this repository directory (the
directory containing `plugin.json`). The client discovers every immediate
`skills/*/SKILL.md` and the MCP configuration in `mcp.json`.

Tested/known clients and caveats:

- **VS Code / GitHub Copilot** — supports Agent Plugins 1.0.0 packages and reads
  Copilot-specific components from `com.github.copilot/`.
- **OpenCode** — its Agent Plugins support is recent; verify your installed version
  loads a plugin directory before relying on it.
- **Older clients** — use the copy fallback below.

### Copy fallback

For clients that only discover a local skills directory, copy a pack from the
manifest:

```sh
node scripts/sync-skills.mjs --pack core --target .opencode/skills
node scripts/sync-skills.mjs --pack navi --target .opencode/skills
node scripts/sync-skills.mjs --pack weave --target .opencode/skills
```

`core` = general skills, `navi` = Navi lifecycle skills (they expect a Navi-like
repository), `weave` = Weave product and OKF skills. `--pack all` copies everything.
Packs are an internal selection mechanism, not an Agent Plugins concept: plugin
clients discover all 35 skills.

Weave CLI can also be installed directly for OpenCode:

```sh
./scripts/weave/install.sh            # global
./scripts/weave/install.sh --project  # current repo
# Windows:
.\scripts\weave\install.ps1
```

## Layout

```text
agent-skills/
├── plugin.json
├── skills/                     # fixed discovery location, immediate children only
├── mcp.json                    # $schema + mcpServers
├── com.github.copilot/        # Copilot extension namespace
├── archive/                    # retired skills + RETIRED.md redirects
├── scripts/
│   ├── validate-plugin.mjs
│   ├── validate-skills.mjs
│   ├── render-skills-table.mjs
│   ├── sync-skills.mjs
│   └── weave/                  # Weave CLI installers, check and conformance
├── skills-manifest.json
├── CHANGELOG.md
├── CONTRIBUTING.md
├── AGENTS.md
├── MIGRATION.md
└── LICENSE
```

## Skills

<!-- BEGIN SKILLS -->

| Skill | Pack | Source | Purpose |
| --- | --- | --- | --- |
| [`custom-agent-creator`](skills/custom-agent-creator/SKILL.md) | core | agent-skills | Skill to create custom agents for VS Code Copilot or OpenCode, helping users configure and generate agent files with proper formatting and configurat… |
| [`devcontainer-config`](skills/devcontainer-config/SKILL.md) | core | agent-skills | Comprehensive guide for creating, editing, and validating devcontainer.json configuration files. |
| [`feature-summary`](skills/feature-summary/SKILL.md) | core | agent-skills | Create comprehensive user-facing feature documentation that describes current and future capabilities, business value, technical implementation and r… |
| [`github-create-issue`](skills/github-create-issue/SKILL.md) | core | agent-skills | Create GitHub issues with intelligent template matching and tool selection. |
| [`github-create-label`](skills/github-create-label/SKILL.md) | core | agent-skills | Create GitHub issue labels using intelligent tool selection. |
| [`github-issue-form-templates`](skills/github-issue-form-templates/SKILL.md) | core | agent-skills | Create and manage GitHub issue form templates using YAML syntax. |
| [`github-pr-comments`](skills/github-pr-comments/SKILL.md) | core | agent-skills | Analyze and manage GitHub pull request comments with automated categorization, severity assessment, and intelligent response handling. |
| [`github-pull-request`](skills/github-pull-request/SKILL.md) | core | agent-skills | Create pull requests on GitHub using GitHub MCP, GitHub CLI (gh), or the GitHub REST API. |
| [`markdown-crossref-validator`](skills/markdown-crossref-validator/SKILL.md) | core | agent-skills | Use this skill when validating markdown links, anchors and file references so they point to existing sections, headings or files. |
| [`mcp-builder`](skills/mcp-builder/SKILL.md) | core | agent-skills | Guide for creating high-quality MCP (Model Context Protocol) servers that enable LLMs to interact with external services through well-designed tools. |
| [`readme-updater`](skills/readme-updater/SKILL.md) | core | agent-skills | Use this skill when you need to keep a repository's README.md file updated with project metadata, installation instructions, usage examples, and more. |
| [`reusable-commands`](skills/reusable-commands/SKILL.md) | core | agent-skills | Create reusable commands for OpenCode or GitHub Copilot. |
| [`skill-validator`](skills/skill-validator/SKILL.md) | core | agent-skills | Use this skill when validating an agent skill for correctness, readability, workflow clarity, security and declared dependencies, and when checking t… |
| [`system-prompt-validator`](skills/system-prompt-validator/SKILL.md) | core | agent-skills | Validate agent system prompts (such as agents.md) for being objective-driven, clear, readable, free of duplicated intentions, without missing or brok… |
| [`adr`](skills/adr/SKILL.md) | navi | navi | Record and maintain architecture decisions in docs/decisions; use when choosing a durable cross-process contract, technology, or trade-off, or when a… |
| [`backlog`](skills/backlog/SKILL.md) | navi | navi | Capture, triage, prioritize, and promote Navi work items and track milestones in docs/BACKLOG.md; use when adding ideas, bugs, or chores to the backl… |
| [`bug`](skills/bug/SKILL.md) | navi | navi | Capture a Navi defect as a numbered report in docs/bugs with redacted diagnostics and a linked backlog item, then track it through reproduce, fix and… |
| [`debug`](skills/debug/SKILL.md) | navi | navi | Reproduce, isolate, and fix a Navi failure across the Tauri UI, Hono sidecar, Rust bridge, or shared contracts, then add a regression check; use when… |
| [`deps`](skills/deps/SKILL.md) | navi | navi | Manage Navi's npm and Cargo dependencies by adding or removing packages, finding unused or duplicate versions, aligning lockfiles, and re-running the… |
| [`docs-audit`](skills/docs-audit/SKILL.md) | navi | navi | Use when auditing Navi's docs and skills for drift across README tables, CHANGELOG, spec shape and status, ADR index, backlog links and skill command… |
| [`dod`](skills/dod/SKILL.md) | navi | navi | Run a spec's Definition of Done with the Dod runner, capture evidence in docs/verification, and report pass/fail/blocked per item; use when closing a… |
| [`env-audit`](skills/env-audit/SKILL.md) | navi | navi | Audit Navi environment variables and secrets across .env.example, the Node sidecar, Rust shell, and Vite frontend; use when config drifts, before a r… |
| [`hygiene`](skills/hygiene/SKILL.md) | navi | navi | Use when auditing the Navi working tree for stray files, backups, logs, session exports, large artifacts and ignored build output; run before a hando… |
| [`implement`](skills/implement/SKILL.md) | navi | navi | Implement a Navi change from an accepted spec or backlog item by reading the contract, making the smallest edit, running focused checks, and self-rev… |
| [`interview`](skills/interview/SKILL.md) | navi | navi | Ask the user for decisions and missing facts as a structured interview instead of guessing; use whenever a task is blocked on a preference, scope cal… |
| [`mutation`](skills/mutation/SKILL.md) | navi | navi | Measure whether the suites would notice a wrong implementation by mutating a module and re-running the suite that should catch it, on demand rather t… |
| [`parallel`](skills/parallel/SKILL.md) | navi | navi | Run independent file-changing tasks in parallel by giving each subagent its own git worktree and branch, with a controller that owns plans, questions… |
| [`quality`](skills/quality/SKILL.md) | navi | navi | Use when keeping a Navi change minimal, clean and extendable — the smallest complete diff, one seam per feature, private-by-default exports and capab… |
| [`release`](skills/release/SKILL.md) | navi | navi | Cut a Navi release by choosing a semver bump, syncing versions across package.json, Cargo.toml and tauri.conf.json, updating CHANGELOG.md, and runnin… |
| [`security`](skills/security/SKILL.md) | navi | navi | Use when reviewing Navi's security surface before release or when adding an endpoint, permission, env var or OS action; covers bearer auth, CORS, CSP… |
| [`spec`](skills/spec/SKILL.md) | navi | navi | Author and audit Navi specs in docs/specs; use when drafting a new spec, promoting a backlog item, checking a spec against runtime code, ports, or SS… |
| [`test`](skills/test/SKILL.md) | navi | navi | Add or extend Navi's verification harness in scripts/verify-*.mjs and wire new suites into scripts/run-dod.mjs; use when a spec's Definition of Done… |
| [`vcs`](skills/vcs/SKILL.md) | navi | navi | Initialize and use git for Navi safely by checking status, ignoring secrets and build output, committing in small logical units, and recovering witho… |
| [`okf-generator`](skills/okf-generator/SKILL.md) | weave | weave | Use when generating or validating Open Knowledge Format (OKF v0.2) markdown documents with YAML frontmatter, following the Google Cloud knowledge-cat… |
| [`weave-cli`](skills/weave-cli/SKILL.md) | weave | weave | Use when operating a Weave knowledge workspace — create workspaces, add and remove bundles, ingest, sync, export and maintain embeddings — and route… |

<!-- END SKILLS -->

## Which skill wins?

This catalogue resolves overlapping skills deliberately:

1. **Navi** skills own the SDLC/artifact lifecycle and take precedence in any overlap.
2. **Weave** skills cover Weave-specific product and knowledge work.
3. **agent-skills** provides the remaining general-purpose toolbox.

Retired skills stay in `archive/` with a redirect and are never discovered:

| Retired | Redirect | Source |
| --- | --- | --- |
| `feature-breakdown` | `spec` | agent-skills |
| `feature-planning` | `spec` (`backlog` for sequencing) | agent-skills |
| `git-commit-workflow` | `vcs` | agent-skills |
| `git-worktrees-usage` | `parallel` | agent-skills |
| `semver-changelog` | `release` | agent-skills |
| `spec-writer` | `spec` | weave |
| `bdd-tester` | `test` | weave |
| `tdd-coder` | `implement` | weave |
| `git-stack-reviewer` | `vcs` / `parallel` | weave |
| `systematic-debugging` | `debug` | weave |

## Validation

```sh
npm run validate          # plugin + skills manifest + README table
npm run readme:render     # regenerate the table above after catalogue changes
npm run readme:check      # fail if the table is stale
npm run check             # validate + readme check
```

The validator enforces the Agent Plugins 1.0.0 manifest shape, `mcp.json` shape,
name constraints, fixed `skills/` discovery, Agent Skills frontmatter, local
reference links, path containment, and manifest/redirect consistency. Weave
conformance:

```sh
WEAVE_BIN=/path/to/weave ./scripts/weave/conformance.sh
# or build from a checkout:
WEAVE_REPO=/path/to/weave ./scripts/weave/conformance.sh
```

CI runs validation, Markdown lint, an advisory Agent Plugins 1.1.0 readiness check,
and Weave conformance.

## MCP

`mcp.json` declares the GitHub remote MCP server:

```json
{
  "$schema": "https://agent-plugins.org/schemas/1.0.0/mcp.schema.json",
  "mcpServers": {
    "github": {
      "type": "streamable-http",
      "url": "https://api.githubcopilot.com/mcp/"
    }
  }
}
```

Authentication is client-managed (OAuth); no credentials are embedded. If a client
cannot establish the connection, the package can ship a valid empty `mcpServers`
object instead.

## Contributing and provenance

See [CONTRIBUTING.md](CONTRIBUTING.md) for the skill format, metadata schema,
precedence rules and validation. See [MIGRATION.md](MIGRATION.md) for the
consolidation record and source commits.

## License

MIT — see [LICENSE](LICENSE).
