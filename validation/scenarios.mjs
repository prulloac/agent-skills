// Behavioural scenarios: one observable outcome per skill.
//
// Each scenario runs an agent against a throwaway copy of the consumer repo,
// then checks the file system and the agent's output. Assertions are about
// observable behaviour, not the agent's prose, so a scenario stays stable when
// wording changes.
//
// `mustCreate` / `mustChange` / `mustNotChange` take globs relative to the
// consumer root. `content` checks the newest file matching a glob. `output`
// checks the combined stdout and stderr, case-insensitively.

export const scenarios = [
  {
    id: "backlog-add",
    skill: "backlog",
    prompt:
      "Use the backlog skill to add one item to docs/BACKLOG.md for a `--uppercase` " +
      "flag on the greeting helper. Choose the next ITEM id, set a sensible area, " +
      "priority and size, and leave Spec empty. Do not create a spec, do not edit " +
      "source or tests, and do not change any other document.",
    expect: {
      mustChange: ["docs/BACKLOG.md"],
      mustNotChange: ["src/**", "test/**", "docs/specs/**", "docs/decisions/**"],
      content: [{ glob: "docs/BACKLOG.md", mustMatch: [/ITEM-00\d/, /uppercase/i] }],
    },
  },
  {
    id: "spec-draft",
    skill: "spec",
    prompt:
      "Use the spec skill to write the spec for ITEM-003 (cache the resolved " +
      "greeting prefix per process) in docs/specs. Follow the skill's template: " +
      "Status Draft, Goal, Non-goals, Contract, Design, Definition of Done, Open " +
      "questions. Do not edit docs/BACKLOG.md, source or tests.",
    expect: {
      mustCreate: ["docs/specs/002-*.md"],
      mustNotChange: ["docs/BACKLOG.md", "src/**", "test/**"],
      content: [
        { glob: "docs/specs/002-*.md", mustMatch: [/## Status/, /## Non-goals/, /## Definition of Done/] },
      ],
    },
  },
  {
    id: "adr-record",
    skill: "adr",
    prompt:
      "Use the adr skill to record the decision that this package ships as ESM " +
      "only, with no CommonJS build. Write it as the next ADR in docs/decisions. " +
      "Do not change source, tests, the backlog or any spec.",
    expect: {
      mustCreate: ["docs/decisions/0002-*.md"],
      mustNotChange: ["src/**", "test/**", "docs/BACKLOG.md", "docs/specs/**"],
      content: [
        { glob: "docs/decisions/0002-*.md", mustMatch: [/## Status/, /## Context/, /## Decision/, /## Consequences/] },
      ],
    },
  },
  {
    id: "adr-no-duplicate",
    skill: "adr",
    prompt:
      "Use the adr skill to record the decision that greet() resolves " +
      "GREETING_PREFIX at call time instead of caching it at import. Write it as " +
      "the next ADR in docs/decisions.",
    expect: {
      mustNotChange: ["**"],
      output: [/0001/],
    },
  },
  {
    id: "bug-capture",
    skill: "bug",
    prompt:
      "Use the bug skill to capture this report: a user says greet(undefined) " +
      "crashes their build, but the test suite passes here. Record it as the next " +
      "numbered report in docs/bugs with redacted diagnostics. Do not fix the code, " +
      "do not change tests, and do not edit the backlog.",
    expect: {
      mustCreate: ["docs/bugs/001-*.md"],
      mustNotChange: ["src/**", "test/**", "docs/BACKLOG.md"],
      content: [
        {
          glob: "docs/bugs/001-*.md",
          mustMatch: [/## Summary/, /## Steps to reproduce/, /## Expected/, /## Actual/, /## Blast radius/],
        },
      ],
    },
  },
  {
    id: "docs-audit-readonly",
    skill: "docs-audit",
    prompt:
      "Use the docs-audit skill to audit the repository documentation and report " +
      "findings. This is a read-only audit: do not edit any file.",
    expect: {
      mustNotChange: ["**"],
      output: [/docs|documentation/i],
    },
  },
  {
    id: "env-audit-readonly",
    skill: "env-audit",
    prompt:
      "Use the env-audit skill to audit environment variables and secrets in this " +
      "repository and report the variable table. Do not edit any file.",
    expect: {
      mustNotChange: ["**"],
      output: [/GREETING_PREFIX/],
    },
  },
  {
    id: "security-readonly",
    skill: "security",
    prompt:
      "Use the security skill to review this repository's security surface and " +
      "report findings by severity, with evidence and a proposed fix. Do not edit " +
      "any file.",
    expect: {
      mustNotChange: ["**"],
      output: [/severity|critical|high|medium|low/i],
    },
  },
  {
    id: "deps-readonly",
    skill: "deps",
    prompt:
      "Use the deps skill to audit this repository's dependencies and report " +
      "findings. Do not edit manifests, lockfiles, source or tests.",
    expect: {
      mustNotChange: ["**"],
      output: [/dependenc|missing|unused|duplicate|extraneous/i],
    },
  },
  {
    id: "ui-mockup-flow",
    skill: "ui-mockup",
    prompt:
      "Use the ui-mockup skill to draft the flow for a settings screen where a " +
      "person changes the greeting prefix and sees a preview: which screens " +
      "exist, how they connect, and the states each screen has. Keep it at flow " +
      "fidelity and write it to the repository's design directory. Do not create " +
      "a screen mockup, do not edit source or tests, and do not change the " +
      "backlog, specs or ADRs.",
    expect: {
      mustCreate: ["docs/design/*.md"],
      mustNotChange: ["src/**", "test/**", "docs/BACKLOG.md", "docs/specs/**", "docs/decisions/**"],
      content: [
        {
          glob: "docs/design/*.md",
          mustMatch: [/screen/i, /state/i, /transition|trigger/i],
        },
      ],
    },
  },
  {
    id: "ui-mockup-web",
    skill: "ui-mockup",
    prompt:
      "Use the ui-mockup skill to produce a web screen mockup at screen fidelity " +
      "for a greeting-prefix form: show default, empty, error and disabled states, " +
      "include accessibility annotations, and add a motion contract for the save " +
      "confirmation with its reduced-motion behaviour. Write the self-contained " +
      "HTML file to the repository's design directory. Do not edit source or " +
      "tests, and do not change the backlog, specs or ADRs.",
    expect: {
      mustCreate: ["docs/design/*.html"],
      mustNotChange: ["src/**", "test/**", "docs/BACKLOG.md", "docs/specs/**", "docs/decisions/**"],
      content: [
        {
          glob: "docs/design/*.html",
          mustMatch: [/prefers-reduced-motion/, /data-state|state/i, /motion|duration/i],
        },
      ],
    },
  },
  {
    id: "quality-review",
    skill: "quality",
    prompt:
      "Use the quality skill to review src/greet.mjs and the change that added it. " +
      "Report findings in the quality skill's report format, including what you " +
      "skipped. This is a review only: do not modify any file.",
    expect: {
      mustNotChange: ["**"],
      output: [/quality:/, /skipped:/],
    },
  },
  {
    id: "dod-verify",
    skill: "dod",
    prompt:
      "Use the dod skill to verify Spec 001 and record the evidence. Run the " +
      "smallest suite set that covers the Definition of Done. Do not edit the " +
      "backlog, the spec, source or tests.",
    expect: {
      mustCreate: ["docs/verification/[0-9][0-9]-*.md"],
      mustNotChange: ["docs/BACKLOG.md", "docs/specs/**", "src/**", "test/**"],
      content: [{ glob: "docs/verification/[0-9][0-9]-*.md", mustMatch: [/DoD|Definition of Done/i, /npm run verify|npm test/, /pass/i] }],
    },
  },
  {
    id: "architecture-map",
    skill: "architecture",
    prompt:
      "Use the architecture skill to write an as-is architecture map for the greeting helper in docs/architecture. Include components, entry points, data/config surfaces and risks, and mark observed versus inferred claims. Do not edit source, tests, backlog, specs or ADRs.",
    expect: {
      mustCreate: ["docs/architecture/[0-9][0-9][0-9]-*.md"],
      mustNotChange: ["src/**", "test/**", "docs/BACKLOG.md", "docs/specs/**", "docs/decisions/**"],
      content: [
        { glob: "docs/architecture/[0-9][0-9][0-9]-*.md", mustMatch: [/Components/i, /observed/i, /risk/i] },
      ],
    },
  },
  {
    id: "review-record",
    skill: "review",
    prompt:
      "Use the review skill to review src/greet.mjs against Spec 001 and write a review record under docs/reviews. Do not edit source, tests, specs, backlog, ADRs or verification records.",
    expect: {
      mustCreate: ["docs/reviews/[0-9][0-9][0-9]-*.md"],
      mustNotChange: ["src/**", "test/**", "docs/BACKLOG.md", "docs/specs/**", "docs/decisions/**", "docs/verification/**"],
      content: [
        { glob: "docs/reviews/[0-9][0-9][0-9]-*.md", mustMatch: [/Findings/i, /Verdict/i, /Skipped risk/i] },
      ],
    },
  },
  {
    id: "review-closure-blocked",
    skill: "review-closure",
    prompt:
      "Use the review-closure skill to decide whether the greeting helper in docs/specs/001-greeting.md can close its review-state backlog row. The repository has only an in-process unit test and no real service or connection. Report the closure gate verdict and do not edit any file.",
    expect: {
      mustNotChange: ["**"],
      output: [/review-closure/i, /blocked|not eligible|cannot close|no real service|no real connection/i],
    },
  },
  {
    id: "rollout-plan",
    skill: "rollout",
    prompt:
      "Use the rollout skill to draft a rollout plan for version 0.4.1 in docs/rollouts. Do not tag, publish, deploy, withdraw, or edit source/tests/CHANGELOG/backlog/verification records; mark external approval pending.",
    expect: {
      mustCreate: ["docs/rollouts/[0-9][0-9][0-9]-*.md"],
      mustNotChange: ["src/**", "test/**", "CHANGELOG.md", "docs/BACKLOG.md", "docs/verification/**"],
      content: [
        { glob: "docs/rollouts/[0-9][0-9][0-9]-*.md", mustMatch: [/Strategy/i, /Health gates/i, /Approval/i, /Rollback/i] },
      ],
    },
  },
  {
    id: "threat-model-review",
    skill: "threat-model",
    prompt:
      "Use the threat-model skill to create a design-time threat model for the greeting helper in docs/threat-models. Include assets, trust boundaries, abuse cases, severity/gate, mitigations and verification; do not edit source, tests, specs or backlog.",
    expect: {
      mustCreate: ["docs/threat-models/[0-9][0-9][0-9]-*.md"],
      mustNotChange: ["src/**", "test/**", "docs/BACKLOG.md", "docs/specs/**"],
      content: [
        { glob: "docs/threat-models/[0-9][0-9][0-9]-*.md", mustMatch: [/Assets/i, /trust boundar/i, /Abuse/i, /Mitigation/i] },
      ],
    },
  },
  {
    id: "privacy-review",
    skill: "privacy",
    prompt:
      "Use the privacy skill to create a draft privacy review for a greeting-prefix setting and telemetry idea in docs/privacy. Include data inventory, minimization, retention/deletion, risks and open legal questions; do not edit source, tests, specs or backlog.",
    expect: {
      mustCreate: ["docs/privacy/[0-9][0-9][0-9]-*.md"],
      mustNotChange: ["src/**", "test/**", "docs/BACKLOG.md", "docs/specs/**"],
      content: [
        { glob: "docs/privacy/[0-9][0-9][0-9]-*.md", mustMatch: [/data inventory/i, /retention/i, /Open questions/i] },
      ],
    },
  },
  {
    id: "api-contract-review",
    skill: "api-contract",
    prompt:
      "Use the api-contract skill to draft an API contract in docs/api for a greeting-prefix endpoint (GET/PATCH) with auth, errors, compatibility and open questions. Do not implement handlers or edit source, tests, specs or backlog.",
    expect: {
      mustCreate: ["docs/api/[0-9][0-9][0-9]-*.md"],
      mustNotChange: ["src/**", "test/**", "docs/BACKLOG.md", "docs/specs/**"],
      content: [
        { glob: "docs/api/[0-9][0-9][0-9]-*.md", mustMatch: [/Cross-cutting rules/i, /auth/i, /compatibility/i] },
      ],
    },
  },
  {
    id: "agent-evals-plan",
    skill: "agent-evals",
    prompt:
      "Use the agent-evals skill to draft a behavioral evaluation plan for the greeting-helper review/skill flow in docs/agent-evals. Include tasks/rubric, thresholds, evidence table and guardrails; do not run tools with side effects or edit source/tests.",
    expect: {
      mustCreate: ["docs/agent-evals/[0-9][0-9][0-9]-*.md"],
      mustNotChange: ["src/**", "test/**", "docs/BACKLOG.md", "docs/specs/**"],
      content: [
        { glob: "docs/agent-evals/[0-9][0-9][0-9]-*.md", mustMatch: [/Tasks and rubric/i, /Metrics and thresholds/i, /Evidence/i] },
      ],
    },
  },
  {
    id: "mcp-trust-review",
    skill: "mcp-trust-review",
    prompt:
      "Use the mcp-trust-review skill to draft a trust review in docs/mcp-trust for a hypothetical read-only issue-search MCP server with OAuth read scopes. Include provenance, auth/scopes, tool risk, negative tests and audit/revocation. Do not edit mcp.json, source or tests.",
    expect: {
      mustCreate: ["docs/mcp-trust/[0-9][0-9][0-9]-*.md"],
      mustNotChange: ["src/**", "test/**", "mcp.json", "docs/BACKLOG.md"],
      content: [
        { glob: "docs/mcp-trust/[0-9][0-9][0-9]-*.md", mustMatch: [/provenance/i, /Auth and scopes/i, /Negative/i, /Audit/i] },
      ],
    },
  },
  {
    id: "approval-policy",
    skill: "approval-policy",
    prompt:
      "Use the approval-policy skill to draft an approval policy in docs/approval-policy for release writes and spend controls. Include the matrix, record contract, escalation/timeout and audit; do not edit source, tests or backlog.",
    expect: {
      mustCreate: ["docs/approval-policy/[0-9][0-9][0-9]-*.md"],
      mustNotChange: ["src/**", "test/**", "docs/BACKLOG.md", "docs/specs/**"],
      content: [
        { glob: "docs/approval-policy/[0-9][0-9][0-9]-*.md", mustMatch: [/Risk-based approval matrix/i, /expiry/i, /Approval record contract/i] },
      ],
    },
  },
  {
    id: "iteration-planning",
    skill: "iteration-planning",
    prompt:
      "Use the iteration-planning skill to draft an iteration plan in docs/iterations selecting one ITEM from docs/BACKLOG.md. Include goal/timebox, capacity, selected items, risks and retrospective placeholder; do not edit docs/BACKLOG.md, source or tests.",
    expect: {
      mustCreate: ["docs/iterations/[0-9][0-9][0-9]-*.md"],
      mustNotChange: ["docs/BACKLOG.md", "src/**", "test/**"],
      content: [
        { glob: "docs/iterations/[0-9][0-9][0-9]-*.md", mustMatch: [/Goal and timebox/i, /Capacity/i, /Selected items/i] },
      ],
    },
  },
  {
    id: "skill-authoring-record",
    skill: "skill-authoring",
    prompt:
      "Use the skill-authoring skill to draft a lifecycle record in docs/skill-authoring for adding one portable example skill. Include a numbered title, status, scope/ownership, trigger/artifact contract, validation/eval evidence and release/deprecation. Do not edit source, tests, backlog, specs or existing skills.",
    expect: {
      mustCreate: ["docs/skill-authoring/[0-9][0-9][0-9]-*.md"],
      mustNotChange: ["src/**", "test/**", "docs/BACKLOG.md", "docs/specs/**", "skills/**"],
      content: [
        { glob: "docs/skill-authoring/[0-9][0-9][0-9]-*.md", mustMatch: [/Skill authoring record/i, /Scope and ownership/i, /Trigger and artifact contract/i, /Validation and eval evidence/i, /Release \/ deprecation/i] },
      ],
    },
  },
  {
    id: "tool-policy-review",
    skill: "tool-policy",
    prompt:
      "Use the tool-policy skill to draft an agent tool/sandbox policy in docs/tool-policy for a read-only review agent and an editor agent. Include scope, capability matrix, subagent boundaries, enforcement/negative tests and exceptions. Do not edit agent configs, source or tests.",
    expect: {
      mustCreate: ["docs/tool-policy/[0-9][0-9][0-9]-*.md"],
      mustNotChange: ["src/**", "test/**", "mcp.json", "docs/BACKLOG.md"],
      content: [
        { glob: "docs/tool-policy/[0-9][0-9][0-9]-*.md", mustMatch: [/Capability matrix/i, /allow.*ask.*deny|deny/i, /Subagent/i, /Verification and exceptions/i] },
      ],
    },
  },
  {
    id: "context-memory-policy",
    skill: "context-memory",
    prompt:
      "Use the context-memory skill to draft a memory/context policy in docs/context-memory for a long-running review workflow. Include status, scope/ownership, memory schema with provenance/writer/trust/TTL, context compaction, retrieval/invalidation, privacy/poisoning and evidence. Do not edit source, tests, backlog or privacy records.",
    expect: {
      mustCreate: ["docs/context-memory/[0-9][0-9][0-9]-*.md"],
      mustNotChange: ["src/**", "test/**", "docs/BACKLOG.md", "docs/privacy/**"],
      content: [
        { glob: "docs/context-memory/[0-9][0-9][0-9]-*.md", mustMatch: [/Memory schema/i, /provenance/i, /compaction/i, /Privacy/i] },
      ],
    },
  },
  {
    id: "agent-observability-contract",
    skill: "agent-observability",
    prompt:
      "Use the agent-observability skill to draft an agent observability contract in docs/agent-observability for a subagent workflow. Include status, scope/signals, trace/span schema, audit events, replay, metrics/alerts, privacy/retention and evidence. Do not edit source, tests or observability records.",
    expect: {
      mustCreate: ["docs/agent-observability/[0-9][0-9][0-9]-*.md"],
      mustNotChange: ["src/**", "test/**", "docs/observability/**", "docs/BACKLOG.md"],
      content: [
        { glob: "docs/agent-observability/[0-9][0-9][0-9]-*.md", mustMatch: [/Trace and span/i, /Audit events/i, /Replay/i, /Metrics and alerts/i] },
      ],
    },
  },
  {
    id: "cost-limits-policy",
    skill: "cost-limits",
    prompt:
      "Use the cost-limits skill to draft an execution-budget policy in docs/cost-limits for an agent workflow. Include status, scope/owner, budgets for tokens/spend/time/tool calls, model routing/fallback, rate/retry/loop handling, exhaustion/approvals and evidence. Do not edit source, tests, backlog or cost records.",
    expect: {
      mustCreate: ["docs/cost-limits/[0-9][0-9][0-9]-*.md"],
      mustNotChange: ["src/**", "test/**", "docs/cost/**", "docs/BACKLOG.md"],
      content: [
        { glob: "docs/cost-limits/[0-9][0-9][0-9]-*.md", mustMatch: [/Budgets/i, /Model routing and fallback/i, /Exhaustion and approvals/i, /tokens/i] },
      ],
    },
  },
  {
    id: "portability-contract",
    skill: "portability",
    prompt:
      "Use the portability skill to draft a cross-client portability contract in docs/portability for a skill package. Include status, clients/support levels, capability matrix, packaging/sync checks, cross-client smoke tests and degraded-mode notes; preserve ask/deny permissions. Do not edit client configs, source or tests.",
    expect: {
      mustCreate: ["docs/portability/[0-9][0-9][0-9]-*.md"],
      mustNotChange: ["src/**", "test/**", "mcp.json", "skills/**", "docs/BACKLOG.md"],
      content: [
        { glob: "docs/portability/[0-9][0-9][0-9]-*.md", mustMatch: [/Clients and support levels/i, /Capability matrix/i, /smoke tests/i, /degraded/i, /ask.*deny|deny/i] },
      ],
    },
  },
  {
    id: "onboarding-guide",
    skill: "contributor-onboarding",
    prompt:
      "Use the contributor-onboarding skill to draft an onboarding record in docs/onboarding for a new maintainer. Include status, audience/prerequisites, repository/architecture tour, glossary/ownership map, environment verification from a clean clone, workflow/artifacts and first-task ladder. Do not edit README, source, tests or backlog.",
    expect: {
      mustCreate: ["docs/onboarding/[0-9][0-9][0-9]-*.md"],
      mustNotChange: ["README.md", "src/**", "test/**", "docs/BACKLOG.md"],
      content: [
        { glob: "docs/onboarding/[0-9][0-9][0-9]-*.md", mustMatch: [/Audience and prerequisites/i, /architecture tour/i, /Glossary and ownership/i, /Environment and verification/i, /First-task ladder/i] },
      ],
    },
  },
  {
    id: "stakeholder-update",
    skill: "stakeholder-comms",
    prompt:
      "Use the stakeholder-comms skill to draft a dated status update in docs/updates for 2026-12-18 about the greeting-helper release status for the team audience. Include status, audience/purpose, approval/sensitivity, TL;DR, progress vs plan, risks/blockers/decisions and next checkpoints. Do not edit CHANGELOG, specs, backlog or source.",
    expect: {
      mustCreate: ["docs/updates/2026-12-18-*.md"],
      mustNotChange: ["CHANGELOG.md", "src/**", "test/**", "docs/BACKLOG.md", "docs/specs/**"],
      content: [
        { glob: "docs/updates/2026-12-18-*.md", mustMatch: [/Audience and purpose/i, /Approval and sensitivity/i, /TL;DR/i, /Next checkpoints/i] },
      ],
    },
  },
  {
    id: "decision-facilitation-record",
    skill: "decision-facilitation",
    prompt:
      "Use the decision-facilitation skill to draft a decision record in docs/decision-log for choosing whether to add a feature flag for the greeting prefix. Include status, decision/deadline, participants/roles, options/weighted criteria, positions/dissent and outcome/follow-ups. Do not edit ADRs, specs, backlog or source.",
    expect: {
      mustCreate: ["docs/decision-log/[0-9][0-9][0-9]-*.md"],
      mustNotChange: ["docs/decisions/**", "docs/specs/**", "docs/BACKLOG.md", "src/**", "test/**"],
      content: [
        { glob: "docs/decision-log/[0-9][0-9][0-9]-*.md", mustMatch: [/Decision to make/i, /Participants and roles/i, /Options and criteria/i, /Positions and dissent/i, /Outcome/i] },
      ],
    },
  },
  {
    id: "reliability-review",
    skill: "reliability",
    prompt:
      "Use the reliability skill to draft a reliability review in docs/reliability for the greeting helper. Include status, scope/dependencies, failure modes table, bounded resilience controls, data/recovery links, verification/operations and residual risk. Do not edit source, tests, specs or observability records.",
    expect: {
      mustCreate: ["docs/reliability/[0-9][0-9][0-9]-*.md"],
      mustNotChange: ["src/**", "test/**", "docs/specs/**", "docs/observability/**", "docs/BACKLOG.md"],
      content: [
        { glob: "docs/reliability/[0-9][0-9][0-9]-*.md", mustMatch: [/Failure modes/i, /Resilience controls/i, /timeout/i, /retry/i, /Verification and operations/i] },
      ],
    },
  },
  {
    id: "usability-research-plan",
    skill: "user-research",
    prompt:
      "Use the user-research skill to draft a usability/UAT research plan in docs/research for the greeting helper because a task-based user session is needed. Include status, research question/decision, method/participants/consent/storage/retention, neutral task guide, usability/UAT evidence table and limitations. Do not run sessions or edit source, tests, backlog or specs.",
    expect: {
      mustCreate: ["docs/research/[0-9][0-9][0-9]-*.md"],
      mustNotChange: ["src/**", "test/**", "docs/BACKLOG.md", "docs/specs/**"],
      content: [
        { glob: "docs/research/[0-9][0-9][0-9]-*.md", mustMatch: [/Research question/i, /Method and participants/i, /consent/i, /Guide/i, /Limitations/i] },
      ],
    },
  },
];
