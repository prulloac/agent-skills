---
name: tool-policy
description: Use when agents or subagents need least-privilege tool/sandbox policy — owns docs/tool-policy per-agent capability matrix, allow/ask/deny rules, filesystem/network egress bounds, subagent boundaries, permission test cases, and drift checks against client configs; hands config changes to custom-agent-creator/implement and adversarial controls to security/mcp-trust-review.
metadata:
  version: "1.0.0"
  requires: "AGENTS.md"
---

# Agent tool and sandbox policy

`custom-agent-creator` creates agent configs; `security` owns product exposure;
this skill owns the least-privilege policy for what an agent/subagent may call or
reach, under `docs/tool-policy/NNN-slug.md`. It defines requirements and tests;
config edits belong to `custom-agent-creator`/`implement`, and approval bounds
to `approval-policy`.

Create the owned docs directory if absent. Link evidence for terminal status or
keep `Draft`/`Blocked`. Read `AGENTS.md`, client agent/command configs,
`docs/threat-models/`, `docs/mcp-trust/`, and existing policy records.

## Artifact

Create `docs/tool-policy/NNN-slug.md` with the next monotonic three-digit number,
never reused or overwritten.

```markdown
# Tool policy NNN: <Agent / role / repo>

## Status
Draft — YYYY-MM-DD (or Approved — YYYY-MM-DD / Blocked — reason / Superseded)

## Scope and roles
<Agents/subagents/roles, owner, environment, tasks in scope, client configs checked.>

## Capability matrix
| Role | Tool/capability | Access (allow/ask/deny) | Filesystem scope | Network/egress | Secrets/data limits | Approval bound | Owner |
| --- | --- | --- | --- | --- | --- | --- | --- |

## Subagent and delegation boundaries
<Depth/concurrency, which subagents may be invoked, inheritable tools, worktree/workspace isolation, shared-state limits.>

## Enforcement and drift checks
<Config paths, permission tests/negative cases, drift check command/cadence, owner, current status.>

## Verification and exceptions
<Test cases/results, denied-attempt audit handoff to agent-observability, temporary exception table: owner, reason, approver/approval ref, compensating control, status/expired/revoked, review date, revocation path. Deny-by-default egress to cloud metadata/private/link-local ranges unless explicitly approved.>
```

## Workflow

1. **Map roles and tasks.** Identify agents/subagents, their job, environment,
   client configs, and required tools. Start from least privilege: read-only
   first, read-write only when the task requires, destructive/publish/secret
   actions separate and approval-bound.
2. **Build the capability matrix.** For each role/tool record allow/ask/deny,
   filesystem scope (workspace paths only), network/egress limits, secret/data
   restrictions, approval bound, and owner. Deny broad shell/filesystem/egress/
   destructive defaults unless justified.
3. **Set subagent boundaries.** Define invocation depth/concurrency, which
   subagents can be called, whether tools are inherited, worktree/workspace
   isolation, and shared-state restrictions; coordinate `parallel` topology.
4. **Define enforcement and tests.** Record config paths/change owners and
   negative/positive permission tests (denied tool, path escape, egress attempt,
   secret access, subagent escalation, metadata/private-range egress denial). Hand
   config edits to `custom-agent-creator`/`implement` (including `mcp.json`/client
   MCP enablement after `mcp-trust-review` approval), MCP/tool trust to
   `mcp-trust-review`, approval bounds to `approval-policy`, and denied-attempt
   audit to `agent-observability`.
5. **Verify and drift-check.** Run permission tests where the client supports
   them and compare actual config with the policy at the recorded cadence; drift
   is `FAIL`/blocked until fixed. Record evidence or `Blocked`.
6. **Exceptions and revocation.** Any temporary broad permission requires named
   owner, reason, expiry, and compensating control; record and revoke/review by
   expiry. Never silently loosen policy to fix a task.
7. **Supersede on change.** New tools/agents/subagents/MCP servers require policy
   review and a new/superseding record.

## Permission test fixtures

`assets/permission-test-cases.json` covers allow, deny, path escape, secret
path, metadata/private-range egress, unlisted egress, ask confirmation, subagent
depth, and unknown-tool cases. Run them against the declarative policy model:

```sh
node <skill-dir>/scripts/check_permission_policy.cjs --cases <skill-dir>/assets/permission-test-cases.json
```

All fixtures must agree with the documented decision; a mirrored policy change
needs new fixtures before the matrix is approved.

## Report and gate

Report a status/verdict plus every finding with the shared audit fields:
**finding, gate (`FAIL`/`warn`/`info`/`blocked`), severity (`critical`/`high`/
`medium`/`low` when applicable), evidence (`file:line`), owner/next skill,
proposed fix, skipped risk**. Never upgrade a warning to a pass, hide a skipped
gate, or claim enforcement without fixture/drift evidence; missing config or
evidence is `Blocked`.

## Guardrails

- Do not grant broad shell/filesystem/network/destructive capabilities by
  default; deny secrets, credentials, home-directory, or cross-workspace access
  unless explicitly justified/approved.
- Do not run network egress, exploit, or destructive permission tests against
  real systems; use sandbox/mock/approved fixtures.
- Do not paste secrets, tokens, personal data, or client credentials into the
  matrix/tests.
- Do not edit agent/command configs, MCP configs, or client packaging from this
  skill; route changes to their owners.
- Do not let a temporary exception lack owner/expiry, and do not claim enforcement
  from a policy document without a drift check/evidence.

## Related skills

- `custom-agent-creator`/`reusable-commands` author client configs; `implement`
  applies config changes; `portability` validates cross-client capability.
- `mcp-trust-review` reviews MCP/tool trust; `approval-policy` defines human
  approval bounds; `security`/`threat-model` own exposure/abuse cases.
- `parallel` owns subagent/worktree topology; `agent-observability` audits tool
  calls; `reversibility`/`incident` handle revocation/exposure.

## Worked example

See [references/example.md](references/example.md) for a filled example record.
