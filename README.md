# Agent Skills

Portable skills for AI coding agents, packaged as an **Agent Plugins 1.0.0** plugin.
The catalogue is product-agnostic: it covers the software delivery lifecycle,
general planning, GitHub automation, validation and documentation.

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
| Internal provenance | `skills-manifest.json` | no — repository tooling only |
| Retired skills | `archive/<upstream>/<id>/` | no — never discovered |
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

For clients that only discover a local skills directory, copy the catalogue:

```sh
node scripts/sync-skills.mjs --target .opencode/skills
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
│   └── sync-skills.mjs
├── skills-manifest.json
├── CHANGELOG.md
├── CONTRIBUTING.md
├── AGENTS.md
├── MIGRATION.md
└── LICENSE
```

## Skills

<!-- BEGIN SKILLS -->

| Skill | Purpose |
| --- | --- |
| [`adr`](skills/adr/SKILL.md) | Record and maintain architecture decisions in docs/decisions; use when choosing a durable cross-process contract, technology, or trade-off, or when a… |
| [`backlog`](skills/backlog/SKILL.md) | Capture, triage, prioritize, and promote work items and track milestones in docs/BACKLOG.md; use when adding ideas, bugs, or chores to the backlog, g… |
| [`bug`](skills/bug/SKILL.md) | Capture a product defect as a numbered report in docs/bugs with redacted diagnostics and a linked backlog item, then track it through reproduce, fix… |
| [`custom-agent-creator`](skills/custom-agent-creator/SKILL.md) | Skill to create custom agents for VS Code Copilot or OpenCode, helping users configure and generate agent files with proper formatting and configurat… |
| [`debug`](skills/debug/SKILL.md) | Reproduce, isolate, and fix a failure across process boundaries, then add a regression check; use when a test fails, a bug is reported, a suite is fl… |
| [`deps`](skills/deps/SKILL.md) | Manage dependencies across every manifest and lockfile in the repository by adding or removing packages, finding unused or duplicate versions, aligni… |
| [`devcontainer-config`](skills/devcontainer-config/SKILL.md) | Comprehensive guide for creating, editing, and validating devcontainer.json configuration files. |
| [`docs-audit`](skills/docs-audit/SKILL.md) | Use when auditing a repository's docs and skills for drift across README tables, CHANGELOG, spec shape and status, ADR index, backlog links and skill… |
| [`dod`](skills/dod/SKILL.md) | Run a spec's Definition of Done with the repository's verification runner, capture evidence in docs/verification, and report pass/fail/blocked per it… |
| [`env-audit`](skills/env-audit/SKILL.md) | Audit environment variables and secrets across the example env file, every process that reads them, and the UI bundle; use when config drifts, before… |
| [`feature-summary`](skills/feature-summary/SKILL.md) | Create comprehensive user-facing feature documentation that describes current and future capabilities, business value, technical implementation and r… |
| [`github-create-issue`](skills/github-create-issue/SKILL.md) | Create GitHub issues with intelligent template matching and tool selection. |
| [`github-create-label`](skills/github-create-label/SKILL.md) | Create GitHub issue labels using intelligent tool selection. |
| [`github-issue-form-templates`](skills/github-issue-form-templates/SKILL.md) | Create and manage GitHub issue form templates using YAML syntax. |
| [`github-pr-comments`](skills/github-pr-comments/SKILL.md) | Analyze and manage GitHub pull request comments with automated categorization, severity assessment, and intelligent response handling. |
| [`github-pull-request`](skills/github-pull-request/SKILL.md) | Create pull requests on GitHub using GitHub MCP, GitHub CLI (gh), or the GitHub REST API. |
| [`hygiene`](skills/hygiene/SKILL.md) | Use when auditing the working tree for stray files, backups, logs, session exports, large artifacts and ignored build output; run before a handoff or… |
| [`implement`](skills/implement/SKILL.md) | Implement a change from an accepted spec or backlog item by reading the contract, making the smallest edit, running focused checks, and self-reviewin… |
| [`interview`](skills/interview/SKILL.md) | Ask the user for decisions and missing facts as a structured interview instead of guessing; use whenever a task is blocked on a preference, scope cal… |
| [`markdown-crossref-validator`](skills/markdown-crossref-validator/SKILL.md) | Use this skill when validating markdown links, anchors and file references so they point to existing sections, headings or files. |
| [`mcp-builder`](skills/mcp-builder/SKILL.md) | Guide for creating high-quality MCP (Model Context Protocol) servers that enable LLMs to interact with external services through well-designed tools. |
| [`mutation`](skills/mutation/SKILL.md) | Measure whether the suites would notice a wrong implementation by mutating a module and re-running the suite that should catch it, on demand rather t… |
| [`okf-generator`](skills/okf-generator/SKILL.md) | Use when generating or validating Open Knowledge Format (OKF v0.2) markdown documents with YAML frontmatter, following the Google Cloud knowledge-cat… |
| [`parallel`](skills/parallel/SKILL.md) | Run independent file-changing tasks in parallel by giving each subagent its own git worktree and branch, with a controller that owns plans, questions… |
| [`quality`](skills/quality/SKILL.md) | Use when keeping a change minimal, clean and extendable — the smallest complete diff, one seam per feature, private-by-default exports and capability… |
| [`readme-updater`](skills/readme-updater/SKILL.md) | Use this skill when you need to keep a repository's README.md file updated with project metadata, installation instructions, usage examples, and more. |
| [`release`](skills/release/SKILL.md) | Cut a release by choosing a semver bump, syncing versions across every manifest and lockfile, updating CHANGELOG.md, and running preflight checks; us… |
| [`reusable-commands`](skills/reusable-commands/SKILL.md) | Create reusable commands for OpenCode or GitHub Copilot. |
| [`security`](skills/security/SKILL.md) | Use when reviewing a product's security surface before release or when adding an endpoint, permission, env var or OS action; covers authentication, C… |
| [`skill-validator`](skills/skill-validator/SKILL.md) | Use this skill when validating an agent skill for correctness, readability, workflow clarity, security and declared dependencies, and when checking t… |
| [`spec`](skills/spec/SKILL.md) | Author and audit specs in docs/specs; use when drafting a new spec, promoting a backlog item, checking a spec against runtime code and contracts, or… |
| [`system-prompt-validator`](skills/system-prompt-validator/SKILL.md) | Validate agent system prompts (such as agents.md) for being objective-driven, clear, readable, free of duplicated intentions, without missing or brok… |
| [`test`](skills/test/SKILL.md) | Add or extend the repository's verification harness and wire new suites into its runner; use when a spec's Definition of Done needs a command, a capa… |
| [`ui-mockup`](skills/ui-mockup/SKILL.md) | Turn a spec, backlog item or UI request into a reviewable mockup at the cheapest useful fidelity — flow, screen or motion — using the repository's ow… |
| [`ui-verify`](skills/ui-verify/SKILL.md) | Derive and run UI verification for a mockup or implemented screen — states, breakpoints, accessibility, motion and visual regressions — across web, i… |
| [`vcs`](skills/vcs/SKILL.md) | Initialize and use git safely by checking status, ignoring secrets and build output, committing in small logical units, and recovering without rewrit… |

<!-- END SKILLS -->

## How the catalogue fits together

Each skill owns one artifact or gate, and supporting skills hand work back to that
owner. The delivery lifecycle is `backlog` → `spec`/`adr` → `implement` →
`quality` → `test`/`dod` → `release`; `bug`, `debug`, `vcs` and `parallel` support
it, and `interview` resolves blocking decisions. The remaining skills cover general
planning, GitHub automation, documentation, validation and authoring.

Retired skills stay in `archive/` with a redirect and are never discovered:

| Retired | Redirect |
| --- | --- |
| `feature-breakdown` | `spec` |
| `feature-planning` | `spec` (`backlog` for sequencing) |
| `git-commit-workflow` | `vcs` |
| `git-worktrees-usage` | `parallel` |
| `semver-changelog` | `release` |
| `spec-writer` | `spec` |
| `bdd-tester` | `test` |
| `tdd-coder` | `implement` |
| `git-stack-reviewer` | `vcs` / `parallel` |
| `systematic-debugging` | `debug` |
| `knowledge-cli` | `okf-generator` |

## Validation

```sh
npm run validate          # plugin + skills manifest + README table
npm run readme:render     # regenerate the table above after catalogue changes
npm run readme:check      # fail if the table is stale
npm run check             # validate + readme check
```

The validator enforces the Agent Plugins 1.0.0 manifest shape, `mcp.json` shape,
name constraints, fixed `skills/` discovery, Agent Skills frontmatter, local
reference links, path containment, manifest/redirect consistency and the ban on
naming external products in skill files.

CI runs validation, Markdown lint and an advisory Agent Plugins 1.1.0 readiness
check.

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
