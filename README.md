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
├── scripts/
│   ├── validate-plugin.mjs
│   ├── validate-skills.mjs
│   ├── render-skills-table.mjs
│   └── sync-skills.mjs
├── skills-manifest.json
├── CHANGELOG.md
├── CONTRIBUTING.md
├── AGENTS.md
├── SDLC.md
└── LICENSE
```

## Skills

<!-- BEGIN SKILLS -->

| Skill | Purpose |
| --- | --- |
| [`accessibility-audit`](skills/accessibility-audit/SKILL.md) | Use when a product needs a conformance target, product-wide accessibility audit, release regression gate, or remediation plan across UI, CLI, docs, email, or installers |
| [`adr`](skills/adr/SKILL.md) | Use when choosing or maintaining a durable architecture decision in docs/decisions |
| [`agent-evals`](skills/agent-evals/SKILL.md) | Use when a prompt, agent, skill, command, or MCP tool needs behavioral evaluation and regression gates |
| [`agent-observability`](skills/agent-observability/SKILL.md) | Use when agent, subagent, tool-call, approval, or skill runs need traces/audit records, replay, redaction/retention, or operational metrics |
| [`ai-safety`](skills/ai-safety/SKILL.md) | Use when a model-facing or agent feature needs adversarial evaluation and safety controls |
| [`api-contract`](skills/api-contract/SKILL.md) | Use when a synchronous API (REST, GraphQL, gRPC, JSON Schema) needs design review, a machine-readable schema source of truth, lint/breaking-change diff, or codegen-drift checks |
| [`api-lifecycle`](skills/api-lifecycle/SKILL.md) | Use when API/event/CLI/SDK surfaces need versioning policy, consumer inventory, support windows, deprecation/sunset notices, migration guides, or removal gates |
| [`approval-policy`](skills/approval-policy/SKILL.md) | Use when human-in-the-loop approvals, risk-based approval matrix, approval expiry/single-use, separation of duties, audit records, escalation/timeouts, or unattended-run fallback need policy |
| [`architecture`](skills/architecture/SKILL.md) | Use when a system needs a current-state map or a target architecture baseline before spec, migration, or implementation |
| [`backlog`](skills/backlog/SKILL.md) | Use when capturing, triaging, prioritizing, or promoting work items and tracking milestones in docs/BACKLOG.md |
| [`bug`](skills/bug/SKILL.md) | Use when capturing a product defect in docs/bugs with redacted diagnostics and a linked backlog item, or updating a report through review and close |
| [`ci-cd-pipeline`](skills/ci-cd-pipeline/SKILL.md) | Use when CI/CD pipeline definitions need design, hardening, or review |
| [`compatibility`](skills/compatibility/SKILL.md) | Use when supported browsers, OS versions, devices, runtimes, SDKs, locales, or support windows need a maintained compatibility matrix |
| [`container-workload`](skills/container-workload/SKILL.md) | Use when a production container or orchestrator workload definition needs review |
| [`context-memory`](skills/context-memory/SKILL.md) | Use when an agent or multi-agent workflow needs durable context/memory governance |
| [`contract-test`](skills/contract-test/SKILL.md) | Use when producers and consumers, API/event schemas, or multiple services need compatibility verification |
| [`contributor-onboarding`](skills/contributor-onboarding/SKILL.md) | Use when a new contributor needs a verifiable onboarding path |
| [`cost-limits`](skills/cost-limits/SKILL.md) | Use when agent or automation runs need token/spend/time/tool-call budgets, model routing/fallback, rate-limit/retry handling, runaway-loop detection, budget-exhaustion behavior, or spend approvals |
| [`cost-review`](skills/cost-review/SKILL.md) | Use when an architecture, cloud, CI, data, or capacity change needs cost impact review or budget governance |
| [`custom-agent-creator`](skills/custom-agent-creator/SKILL.md) | Use when creating a custom agent for VS Code Copilot or OpenCode |
| [`data-contract`](skills/data-contract/SKILL.md) | Use when data pipelines, analytics transforms, metrics, reports, or downstream consumers need a data contract |
| [`data-operations`](skills/data-operations/SKILL.md) | Use when database or data-store provisioning, backup/retention, restore drills, point-in-time recovery, replication/failover, or disaster recovery objectives need planning and evidence |
| [`dataset-governance`](skills/dataset-governance/SKILL.md) | Use when a dataset, training/eval corpus, analytics table, or example/test dataset needs ownership, provenance, licensing, PII classification, retention/access, split hygiene, or contamination checks |
| [`debug`](skills/debug/SKILL.md) | Use when a failure needs reproduction and isolation across process boundaries |
| [`decision-facilitation`](skills/decision-facilitation/SKILL.md) | Use when multiple stakeholders disagree or a non-architecture decision needs structured facilitation |
| [`deps`](skills/deps/SKILL.md) | Use when adding, removing, upgrading, pruning, or auditing dependencies across manifests and lockfiles |
| [`devcontainer-config`](skills/devcontainer-config/SKILL.md) | Use when creating, editing, troubleshooting, or validating a devcontainer.json configuration |
| [`docs-audit`](skills/docs-audit/SKILL.md) | Use when auditing a repository's docs and skills for drift across README tables, CHANGELOG, spec shape and status, ADR index, backlog links, generated feature/knowledge docs and skill commands; runs before a release or handoff as a read-only consistency gate. |
| [`dod`](skills/dod/SKILL.md) | Use when verifying a spec, a spec-less backlog item or bug fix, or a release target with the repository's verification runner |
| [`env-audit`](skills/env-audit/SKILL.md) | Use when auditing environment variables and secrets across .env.example, every process that reads them, and the UI bundle |
| [`event-contract`](skills/event-contract/SKILL.md) | Use when an event, message, stream, webhook, or async integration needs a contract review |
| [`experiment-eval`](skills/experiment-eval/SKILL.md) | Use when an offline/model/AI or statistical evaluation needs design and evidence |
| [`feature-summary`](skills/feature-summary/SKILL.md) | Use when preparing a user-facing summary or catalogue for a completed feature |
| [`github-create-issue`](skills/github-create-issue/SKILL.md) | Use when creating a new GitHub issue, optionally with labels, assignees, milestones, or project assignment |
| [`github-create-label`](skills/github-create-label/SKILL.md) | Use when creating GitHub issue labels in a repository (name, description, color) |
| [`github-issue-form-templates`](skills/github-issue-form-templates/SKILL.md) | Use when creating or managing GitHub issue form templates in YAML under .github/ISSUE_TEMPLATE |
| [`github-pr-comments`](skills/github-pr-comments/SKILL.md) | Use when analyzing, triaging, or responding to GitHub pull request comments |
| [`github-pull-request`](skills/github-pull-request/SKILL.md) | Use when the user wants to submit changes as a GitHub pull request |
| [`hygiene`](skills/hygiene/SKILL.md) | Use when auditing the working tree for stray files, backups, logs, session exports, large artifacts and ignored build output; run before a handoff or release, or when the repo feels cluttered. |
| [`i18n`](skills/i18n/SKILL.md) | Use when a product needs a locale contract, localization readiness, RTL/bidi support, translation QA, or localized formatting |
| [`iac-change`](skills/iac-change/SKILL.md) | Use when declarative infrastructure code, cloud resources, state, networking, IAM, or environment topology needs review or change planning |
| [`implement`](skills/implement/SKILL.md) | Use when building an accepted spec or backlog item |
| [`incident`](skills/incident/SKILL.md) | Use when a production incident is active or when a symptom runbook or blameless postmortem is needed |
| [`interview`](skills/interview/SKILL.md) | Use whenever a task is blocked on a preference, scope call, approval, or value only the user can supply, or when a backlog, spec, ADR, design, or implementation choice has more than one defensible answer |
| [`iteration-planning`](skills/iteration-planning/SKILL.md) | Use when a team needs time-boxed iteration/cycle planning with capacity, selected backlog items, range estimates, risks, carry-over, and a closing retrospective |
| [`markdown-crossref-validator`](skills/markdown-crossref-validator/SKILL.md) | Use when validating markdown links, anchors, and file references so they point to existing sections, headings, or files. It is a link checker, not a repository docs-consistency owner; run the host repo's docs audit for that. |
| [`mcp-builder`](skills/mcp-builder/SKILL.md) | Use when building an MCP (Model Context Protocol) server that lets LLMs interact with external APIs or services through well-designed tools |
| [`mcp-trust-review`](skills/mcp-trust-review/SKILL.md) | Use when an MCP server or tool integration is added, upgraded, or reviewed for trust |
| [`metrics-experiments`](skills/metrics-experiments/SKILL.md) | Use when a product capability needs success-metric definitions, online product A/B experiment design, instrument mapping, or a post-launch outcome review |
| [`migration`](skills/migration/SKILL.md) | Use when data, schema, state, service boundaries, or runtime/framework changes need a phased migration |
| [`model-ops`](skills/model-ops/SKILL.md) | Use when a model, prompt, agent configuration, or AI feature needs versioned lifecycle operations |
| [`mutation`](skills/mutation/SKILL.md) | Use when the user asks how good the tests are, after refactoring a core module, before trusting a green suite, or when a DoD passes but the behaviour still feels unproven |
| [`observability`](skills/observability/SKILL.md) | Use when a service or feature needs measurable health before or after release |
| [`okf-generator`](skills/okf-generator/SKILL.md) | Use when generating or validating Open Knowledge Format (OKF v0.2) markdown documents with YAML frontmatter following the OKF specification. |
| [`parallel`](skills/parallel/SKILL.md) | Use when two or more tasks edit separate areas at once, when work spans independent specs or backlog items, or when integrating finished subagent branches |
| [`performance`](skills/performance/SKILL.md) | Use when a system or feature needs runtime performance budgets, benchmark evidence, load/soak/capacity validation, or performance regression gates |
| [`portability`](skills/portability/SKILL.md) | Use when skills, agents, commands, MCP configs, or prompts must work across clients with different capabilities |
| [`privacy`](skills/privacy/SKILL.md) | Use when a product or change handles personal data, telemetry, cookies, user content, or location/device information and needs a privacy impact review |
| [`product-discovery`](skills/product-discovery/SKILL.md) | Use when an idea or opportunity needs validation before it enters docs/BACKLOG.md |
| [`project-bootstrap`](skills/project-bootstrap/SKILL.md) | Use when a new repository or host project needs delivery scaffolding before lifecycle skills can run |
| [`public-sdk`](skills/public-sdk/SKILL.md) | Use when a product exposes a public SDK/client library across one or more languages |
| [`quality`](skills/quality/SKILL.md) | Use when keeping a change minimal, clean and extendable |
| [`readme-updater`](skills/readme-updater/SKILL.md) | Use when a repository's README.md needs updating with project metadata, installation instructions, usage examples, or generated sections |
| [`release`](skills/release/SKILL.md) | Use when preparing, versioning, or documenting a release |
| [`reliability`](skills/reliability/SKILL.md) | Use when a service or feature needs failure-mode analysis and resilience design |
| [`reusable-commands`](skills/reusable-commands/SKILL.md) | Use when a user wants to automate a repetitive prompt or task by creating a custom slash command or prompt file for OpenCode or GitHub Copilot |
| [`reversibility`](skills/reversibility/SKILL.md) | Use when an action deletes, overwrites, force-pushes, migrates state, rotates a credential, publishes, tags or deploys |
| [`review`](skills/review/SKILL.md) | Use when a diff, branch, or pull request needs first-party correctness and contract review before quality or dod |
| [`review-closure`](skills/review-closure/SKILL.md) | Use when a review-state backlog item or feature needs closure based on real end-to-end behavior |
| [`rfc`](skills/rfc/SKILL.md) | Use when a significant design proposal needs structured review before a spec/ADR hardens |
| [`rollout`](skills/rollout/SKILL.md) | Use when an approved release must be published or deployed, or a production change needs progressive delivery and rollback |
| [`security`](skills/security/SKILL.md) | Use when reviewing a product's security surface before release or when adding an endpoint, permission, env var or OS action; covers authentication, CORS, CSP, permission scopes, secret exposure and approval bounds. Use for threat review, not general code review. |
| [`skill-authoring`](skills/skill-authoring/SKILL.md) | Use when creating, splitting, merging, versioning, publishing, syncing, deprecating, or retiring a skill or portable package |
| [`skill-validator`](skills/skill-validator/SKILL.md) | Use when validating an agent skill for correctness, readability, workflow clarity, security and declared dependencies, or when checking that it loads independently without undeclared cross-skill assumptions. |
| [`spec`](skills/spec/SKILL.md) | Use when authoring or auditing specs in docs/specs |
| [`stakeholder-comms`](skills/stakeholder-comms/SKILL.md) | Use when a project, incident, release, or decision needs audience-appropriate status updates, executive briefs, decision announcements, or launch notes |
| [`supply-chain`](skills/supply-chain/SKILL.md) | Use when a release, dependency change, container image, or build pipeline needs supply-chain assurance |
| [`system-prompt-validator`](skills/system-prompt-validator/SKILL.md) | Use when validating or reviewing agent system prompt files such as AGENTS.md |
| [`tech-debt-portfolio`](skills/tech-debt-portfolio/SKILL.md) | Use when technical debt, modernization candidates, outdated dependencies, missing tests, or risky seams need a managed register rather than per-change leftovers |
| [`test`](skills/test/SKILL.md) | Use when a spec's Definition of Done needs a command, a capability is added, or a bug needs a regression check; owns the repository verification harness, assertions, suite registry, and red-check protocol. |
| [`threat-model`](skills/threat-model/SKILL.md) | Use when a feature, trust boundary, endpoint, permission, data store, or external integration needs design-time threat analysis |
| [`tool-policy`](skills/tool-policy/SKILL.md) | Use when agents or subagents need least-privilege tool/sandbox policy |
| [`ui-mockup`](skills/ui-mockup/SKILL.md) | Use when a screen, navigation flow, state set, transition or interaction needs a decision before implementation |
| [`ui-reverse-mockup`](skills/ui-reverse-mockup/SKILL.md) | Use when an existing app has no design artifact or an update needs a baseline review |
| [`ui-verify`](skills/ui-verify/SKILL.md) | Use when a UI change needs evidence, a visual or accessibility check fails, or a Definition of Done line names a screen |
| [`user-docs`](skills/user-docs/SKILL.md) | Use when end users need task-oriented documentation |
| [`user-research`](skills/user-research/SKILL.md) | Use when planning or synthesizing user research |
| [`vcs`](skills/vcs/SKILL.md) | Use when the checkout has no git repository, before a large refactor or handoff, or when preparing a commit |

<!-- END SKILLS -->

## How the catalogue fits together

Each skill owns one artifact or gate, and supporting skills hand work back to that
owner. The delivery lifecycle runs from `product-discovery`/`user-research` and
`backlog` through `architecture` → `adr` → `spec` → `implement`/`test` →
`review` → `quality` → `dod` → `release` → `rollout` → `observability`/
`incident`; `migration`, `bug`, `debug`, `vcs`, `parallel`, `reversibility`,
`security`, `deps`, `docs-audit` and `interview` support it. Phase 2 domain
skills cover security/privacy (`threat-model`, `privacy`), NFR/docs
(`performance`, `accessibility-audit`, `i18n`, `compatibility`, `user-docs`),
API/contracts (`api-contract`, `api-lifecycle`, `event-contract`,
`contract-test`), infrastructure (`project-bootstrap`, `ci-cd-pipeline`,
`iac-change`, `container-workload`, `cost-review`, `data-operations`),
data/AI (`data-contract`, `dataset-governance`, `experiment-eval`,
`ai-safety`), and product/team (`rfc`, `metrics-experiments`,
`tech-debt-portfolio`), follow-ons `supply-chain`, `public-sdk`, `model-ops`,
and `reliability`, and Phase 3 agent/collaboration skills `skill-authoring`,
`agent-evals`, `mcp-trust-review`, `tool-policy`, `approval-policy`,
`context-memory`, `agent-observability`, `cost-limits`, `portability`,
`iteration-planning`, `contributor-onboarding`, `stakeholder-comms`, and
`decision-facilitation`. `review-closure` gates closure of review-state work on
at least five distinct real-service end-to-end cases with no mocked services or
connections, no detected bugs, and the feature expectation and use case met;
pull requests are not required. The remaining skills cover GitHub automation,
documentation, validation and authoring. See [SDLC.md](SDLC.md) for the full
collaboration map, ownership handoffs and composition recipes.

Retired skill IDs are removed from the package; [`CHANGELOG.md`](CHANGELOG.md)
records the removal.

## Validation

```sh
npm run validate          # plugin + skills manifest + trigger/description lint
npm run readme:render     # regenerate the table above after catalogue changes
npm run readme:check      # fail if the table is stale
npm run validation:tools  # skill-local fixture/checker self-tests
npm run check             # validate + readme check + validation tools
```

The validator enforces the Agent Plugins 1.0.0 manifest shape, `mcp.json` shape,
name constraints, fixed `skills/` discovery, Agent Skills frontmatter, local
reference links, path containment, manifest consistency, trigger-first compact
descriptions and the ban on naming external products in skill files. The README
skills table renders the trigger-first summary before each em dash.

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
precedence rules and validation. See [CHANGELOG.md](CHANGELOG.md) for the change
history and `skills-manifest.json` for source commits.

## License

MIT — see [LICENSE](LICENSE).
