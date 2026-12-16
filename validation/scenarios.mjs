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
];
