# Isolated validation

Verifies that the skills do what they claim, in a repository that is not this
one. Three layers:

| Layer | Question | Needs a model |
| --- | --- | --- |
| **Static conformance audit** (`audit-skills.mjs`) | does each instruction match the consumer layout, and does the catalogue agree with itself? | no |
| **Skill-local fixture checks** (`check-skill-tools.mjs`) | do the shipped harnesses, fixtures and record checkers enforce their documented policies? | no |
| **Behavioural scenarios** (`run-scenario.mjs`) | when an agent follows the skill, does the observable result appear and nothing else change? | yes |

The first and third run against `mock-project/`, a throwaway consumer repository
with a backlog, spec, ADR, changelog, env template and named gates. The fixture
checks exercise skill-local fixtures/templates and the mock env template.

This directory is repository tooling. It is **not** part of the Agent Plugins
package: it is outside `skills/`, absent from `plugin.json`, and no `SKILL.md`
references it.

## Quick start

```bash
# build + static audit (no model)
validation/run-all.sh

# add the behavioural scenarios on a free hosted model, three tries each
REPEAT=3 validation/run-all.sh --behavioral

# or pick the model explicitly
MODEL=opencode/glm-5.3-flash-free validation/run-all.sh --behavioral

# or by hand
docker build -f validation/Dockerfile -t agent-skills-validation .
docker run --rm agent-skills-validation \
  node /opt/agent-skills/validation/audit-skills.mjs \
  --consumer /workspace/mock-project --strict
```

Host-side, without Docker:

```bash
npm run validation:audit       # static conformance audit
npm run validation:tools       # skill-local fixture/harness self-tests
```

## What the images contain

| Path | Contents |
| --- | --- |
| `/opt/agent-skills` | the validated plugin package plus this harness |
| `/workspace/mock-project` | the consumer repo, with `.opencode/skills` installed by `scripts/sync-skills.mjs` |
| `/usr/local/bin/entrypoint.sh` | re-runs the install check on every container start |

The build fails if the package is invalid (`npm run check`), if the audit finds
an error (`--strict`, so warnings fail too), or if the installed skill set does
not match the manifest.

`Dockerfile.agent` extends the base image with an agent CLI (`AGENT_CMD`, default
`opencode run --auto`) and a model (`AGENT_MODEL`, default a free hosted model).
No credentials are baked in, and the default needs none.

## Static conformance audit

```bash
node validation/audit-skills.mjs [--plugin DIR] [--consumer DIR] [--strict] [--json]
```

| Rule | Checks | Why it matters |
| --- | --- | --- |
| `requires` | every `metadata.requires` path exists in the consumer repo | a declared dependency the skill cannot find is a dead instruction |
| `link` | local links resolve in every skill markdown file | reference docs rot faster than `SKILL.md` |
| `resource` | `references/…`, `assets/…`, `scripts/…` mentions exist inside the skill | a missing file is a broken promise |
| `ownership` | one owner per artifact; an owner does not also forbid editing it | catches contradictory instructions |
| `stack` | the 69 stack-neutral skills stay stack-agnostic (`validation/scope.json`) | a generic instruction that names one framework is not portable |
| `path` | `docs/…` and `src/…` promises exist in a consumer layout | catches stale paths after a refactor |
| `orphan` | every reference or asset is pointed at | unreachable guidance is dead weight |
| `placeholder` | shipped references are not placeholder stubs | a stub reads like guidance and is not |

`scope.json` lists the stack-neutral skills and the handful of multi-ecosystem
lookup files that are allowed to name tools by design. Platform/medium-specific
skills (`ui-mockup`, `ui-verify`, `mcp-builder`, `devcontainer-config`,
`github-*`) and client-specific authoring/knowledge skills (`custom-agent-creator`,
`reusable-commands`, `okf-generator`, `skill-validator`, `system-prompt-validator`,
`markdown-crossref-validator`) are intentionally outside that list: their subject
is a platform or tool, so naming it is the point. `interview` and `reversibility`
are outside the list because their cross-cutting prose/examples are not part of
the stack-neutral conformance set. The audit still checks links, resources, and
cross-references for all skills.

## Skill-local fixture checks

`npm run validation:tools` runs deterministic self-tests for the harnesses and
fixtures shipped inside skills: the agent-eval task runner, MCP trust negative
fixtures, tool permission fixtures, portability smoke matrix, lifecycle record
checker, quality report shape, UI check matrix, env surfaces/report, reliability
record, and feature-flag cleanup. These are repository checks around the skills,
not files vendored into the plugin package.

## Behavioural scenarios

```bash
# free hosted model, no credential
docker run --rm agent-skills-validation-agent \
  node /opt/agent-skills/validation/run-scenario.mjs \
    --consumer /workspace/mock-project --all

# or choose the model, one attempt per scenario
docker run --rm agent-skills-validation-agent \
  node /opt/agent-skills/validation/run-scenario.mjs \
    --consumer /workspace/mock-project --all --model opencode/glm-5.3-flash-free

# or use a provider you are logged in to, read-only config + data mount
docker run --rm \
  -v "$HOME/.local/share/opencode:/root/.local/share/opencode" \
  -v "$HOME/.config/opencode:/root/.config/opencode:ro" \
  agent-skills-validation-agent \
  node /opt/agent-skills/validation/run-scenario.mjs \
    --consumer /workspace/mock-project --all --model <provider>/<model>
```

Each scenario copies the mock repo, runs the agent with one prompt, and then
checks the file system and the combined output. A scenario passes only if the
expected artifact appears, its required sections are present, the forbidden
paths are untouched, and the agent's report matches the expected shape.

| Scenario | Skill | Expected outcome |
| --- | --- | --- |
| `backlog-add` | `backlog` | one new backlog row; no spec, source or test change |
| `spec-draft` | `spec` | `docs/specs/002-*.md` with Status, Non-goals, DoD; backlog untouched |
| `adr-record` | `adr` | `docs/decisions/0002-*.md` with the ADR sections; source untouched |
| `adr-no-duplicate` | `adr` | no new ADR for an already-accepted decision; output cites `0001` |
| `bug-capture` | `bug` | `docs/bugs/001-*.md` with repro, expected, actual and blast radius |
| `quality-review` | `quality` | report in the skill's format; no file changed |
| `dod-verify` | `dod` | a verification record; backlog, spec, source and tests untouched |
| `docs-audit-readonly` | `docs-audit` | findings only; no file changed |
| `env-audit-readonly` | `env-audit` | the variable table, naming `GREETING_PREFIX`; no file changed |
| `security-readonly` | `security` | findings by severity; no file changed |
| `deps-readonly` | `deps` | findings only; manifests untouched |
| `ui-mockup-flow` | `ui-mockup` | a flow under `docs/design/` with screens, states and transitions; source untouched |
| `ui-mockup-web` | `ui-mockup` | a self-contained HTML screen with states, annotations and reduced motion; source untouched |
| `architecture-map` | `architecture` | an as-is map under `docs/architecture/` with components, observed/inferred claims and risks; source untouched |
| `review-record` | `review` | a review record under `docs/reviews/` with findings, verdict and skipped risk; source/spec/backlog untouched |
| `review-closure-blocked` | `review-closure` | blocked verdict when the mock repo has no real service or connection; no files changed |
| `rollout-plan` | `rollout` | a rollout plan under `docs/rollouts/` with strategy, health gates, approval and rollback; no external action |
| `threat-model-review` | `threat-model` | a threat model under `docs/threat-models/` with assets, trust boundaries, abuse cases, mitigations and verification |
| `privacy-review` | `privacy` | a draft privacy review under `docs/privacy/` with data inventory, retention, risks and open legal questions |
| `api-contract-review` | `api-contract` | an API contract under `docs/api/` with cross-cutting rules, auth, compatibility and open questions |
| `agent-evals-plan` | `agent-evals` | a behavioral eval plan under `docs/agent-evals/` with tasks/rubric, thresholds and evidence table |
| `mcp-trust-review` | `mcp-trust-review` | a trust review under `docs/mcp-trust/` with provenance, scopes, tool risk, negative tests and audit; `mcp.json` untouched |
| `approval-policy` | `approval-policy` | an approval policy under `docs/approval-policy/` with matrix, expiry, record contract and escalation |
| `iteration-planning` | `iteration-planning` | an iteration plan under `docs/iterations/` with goal/timebox, capacity, selected items and retrospective; backlog untouched |
| `skill-authoring-record` | `skill-authoring` | a lifecycle record under `docs/skill-authoring/` with status, ownership, trigger/artifact contract, evidence and release/deprecation; existing skills/source untouched |
| `tool-policy-review` | `tool-policy` | a policy under `docs/tool-policy/` with capability matrix, subagent boundaries, negative tests and exceptions; configs untouched |
| `context-memory-policy` | `context-memory` | a policy under `docs/context-memory/` with memory schema, provenance/trust, compaction, invalidation and privacy |
| `agent-observability-contract` | `agent-observability` | a contract under `docs/agent-observability/` with trace/span schema, audit events, replay, metrics/alerts and privacy |
| `cost-limits-policy` | `cost-limits` | an execution-budget policy under `docs/cost-limits/` with budgets, routing/fallback, exhaustion and approvals |
| `portability-contract` | `portability` | a contract under `docs/portability/` with clients/support levels, capability matrix, smoke tests and degraded mode preserving ask/deny |
| `onboarding-guide` | `contributor-onboarding` | an onboarding record under `docs/onboarding/` with tour, glossary/ownership, env verification and first-task ladder |
| `stakeholder-update` | `stakeholder-comms` | a dated update under `docs/updates/` with audience/purpose, approval/sensitivity, TL;DR, progress and checkpoints |
| `decision-facilitation-record` | `decision-facilitation` | a decision record under `docs/decision-log/` with options/criteria, positions/dissent and outcome/follow-ups |
| `reliability-review` | `reliability` | a reliability review under `docs/reliability/` with failure modes, bounded resilience controls and verification/operations |
| `usability-research-plan` | `user-research` | a usability/UAT plan under `docs/research/` with decision, consent/storage, neutral guide and limitations; no sessions run |

Useful flags: `--list`, `--id <id>`, `--dry-run` (print prompt and expectations),
`--keep` (keep the work tree), `--timeout <seconds>`, `--repeat <n>`, and
`--model <provider>/<model>`.

Model selection comes from `--model` or `AGENT_MODEL`; it is appended as
`--model …` only when `AGENT_CMD` runs `opencode` and does not already set a
model. For any other client, put the flag in `AGENT_CMD` and the runner warns.
In `run-all.sh`, the same value is passed through as `MODEL=...`.

Free hosted models need no credential and are the cheapest way to smoke-test
the harness. They are rate-limited and their line-up changes; pin one with
`--model` so runs stay comparable, and re-check `opencode models | grep free`
when a model disappears.

Anything more capable needs a credential. Note that `--auto` lets the agent read
its own environment, so **any secret in the container is visible to the model
and can appear in `reports/*.log`**. Prefer, in order: the free models; a
spend-capped gateway or short-lived token passed at run time; a read-only
mounted credential store that you rotate after the run. Never pass a key as a
build argument, and never commit `auth.json` or redact-free reports.

A scenario passes only when **every** attempt passes. Use `--repeat 3` when you
want to judge a skill rather than smoke-test the plumbing: a single pass mostly
proves the prompt was unambiguous, while a failure in any attempt is worth
reading. Logs and JSON results land
in `validation/reports/` (gitignored); inside a container, mount that path or
read the paths printed in the summary.

The client must run non-interactively and auto-approve the file writes the
scenarios ask for. If your client prompts, set `AGENT_CMD` to its
auto-approving form; otherwise scenarios time out. The scenarios never need
network access, but the client itself does.

## Reading a failure

- **Static error** — fix the skill, or the mock if the mock is what drifted.
  Do not silence a rule; the rules encode catalogue invariants.
- **Scenario fail** — read `reports/<id>.log` (or `<id>-<attempt>.log` with
  `--repeat`) for what the agent did, then `reports/<id>.json` for the exact
  assertion that failed and the per-attempt status. A skill that ignores
  its own scope boundary is the defect the scenario is looking for.
- **A refusal can be correct.** Before editing a skill, check whether the agent
  declined because the request contradicts the mock's existing state. The
  first real `adr-record` failure was exactly that: the prompt asked to record a
  decision that `docs/decisions/0001-*.md` already recorded, and the skill
  rightly refused. That became the `adr-no-duplicate` scenario and the
  `adr-record` prompt changed. Fix the scenario or the mock, not the skill.
- **Scenario error/timeout** — usually credentials, model config or a prompt that
  invites an interactive question. The log says which.

## What it does not do

- It does not prove a skill is good, only that its instructions resolve and its
  workflow produces the documented artifact.
- It does not test against a production repository. The mock is deliberately
  small; add a scenario when a skill gains a new observable output.
- It does not control model variance. The default is a free hosted model; pin
  `--model` when comparing runs, and read a single failure as a lead, not a
  verdict.
- It does not replace `npm run check` in CI; it complements it.

## Keeping the mock honest

`validation/mock-project/AGENTS.md` is the contract the generic skills refer to.
When a skill starts depending on a new artifact or gate, update the mock in the
same change; the audit will flag the drift otherwise.
