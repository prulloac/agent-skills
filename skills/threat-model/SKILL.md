---
name: threat-model
description: Use when a feature, trust boundary, endpoint, permission, data store, or external integration needs design-time threat analysis — owns docs/threat-models assets/actors/data flows/trust boundaries/abuse cases/risks/mitigations linked to spec and test evidence, and hands controls to security/spec/test/implement.
metadata:
  version: "1.0.0"
  requires: "AGENTS.md"
---

# Threat model

`security` reviews a product's security surface before release. This skill owns
the design-time threat model that tells implementation what to protect and what
abuse cases must fail safely. It owns `docs/threat-models/NNN-slug.md` and does
not edit code, specs, ADRs, or verification records.

Read `AGENTS.md`, relevant `docs/architecture/`, `docs/specs/`,
`docs/decisions/`, and `docs/privacy/` if present. Run commands from the
repository root.

Create the owned output directory if it is absent before writing the first record. Link the evidence or verification record for any terminal status (`Verified`, `Reviewed`, `Approved`, `Complete`, `Accepted`, etc.); without evidence, keep the record `Draft` or `Blocked`.

## Artifact

Create `docs/threat-models/NNN-slug.md` with the next monotonic three-digit
number, never reused or overwritten.

```markdown
# Threat model NNN: <Feature or system>

## Status
Draft — YYYY-MM-DD (or Reviewed — YYYY-MM-DD / Superseded by NNN)

## Scope and assumptions
<Components, data, environments, actors, trust boundaries; what is out of scope.>

## Assets and data
| Asset | Sensitivity | Owner | Where stored/transmitted |
| --- | --- | --- | --- |

## Data flows and trust boundaries
1. <Actor> → <Boundary> → <Component>: <data, auth, protocol>
   Boundary controls: <current or required>

## Abuse cases and threats
| ID | Abuse case / threat | Preconditions | Impact | Likelihood | Severity | Mitigation / control | Verification |
| --- | --- | --- | --- | --- | --- | --- | --- |

## Security requirements
- <Control or invariant with spec/DoD/backlog link.>

## Residual risk and open questions
<Accepted risk, owner, review date; questions and owners.>
```

## Workflow

1. **Anchor in the architecture.** Read the current/target architecture map,
   spec contract, ADRs, and any privacy review. Do not invent components,
   trust boundaries, data stores, or data sensitivity; mark unknowns.
2. **List assets and flows.** Identify credentials, personal data, screen/input
   capture, command execution, money/state changes, external integrations, and
   privileged operations. Map each flow across a trust boundary with its
   authentication/authorization and data.
3. **Enumerate abuse cases.** Use a structured lens (for example STRIDE-style
   spoofing, tampering, repudiation, disclosure, denial, privilege escalation)
   plus product-specific abuse: prompt/tool injection, confused deputy,
   object-level access (IDOR), SSRF, replay, path traversal, unsafe
   deserialization, secret leakage in logs/UI, and unbounded OS actions. This
   skill owns the boundary/control requirement and threat IDs; `ai-safety`
   elaborates model-behavioral guards/evals for the same threat IDs without
   duplicating ownership.
4. **Rate and gate.** For each risk record impact, likelihood, and threat
   severity (`critical`/`high`/`medium`/`low`). Map to the shared gate:
   `critical`/`high` → `FAIL`, `medium` → `warn`, `low` → `info`; a `FAIL`
   requirement must appear in the spec/DoD or have an explicit waiver owner.
5. **Specify controls and tests.** Name the concrete control (validation,
   authz check, least-privilege scope, redaction, rate limit, approval bound,
   isolation, safe default) and its verification: negative test, abuse-case
   check, manual security observation, or runtime evidence.
6. **Hand off.** Controls → `spec` and `implement`; test cases → `test`/`dod`;
   secure-surface review → `security`; dependency/tool concerns → `deps`;
   prompt/tool/MCP concerns → `ai-safety` and `security` (tool/MCP server build review via `mcp-builder`);
   privacy obligations → `privacy`; open design choices → `adr`.
7. **Re-review on boundary change.** A new endpoint, permission, secret,
   external integration, tool, data store, or agent capability requires a
   threat-model review before release; supersede or link a new record.

## Guardrails

- Do not perform penetration testing, network scans, or exploit execution from
  this skill; plan/coordinate those through `security` with explicit approval.
- Do not include secrets, tokens, real personal data, or unredacted logs in the
  model; use asset names and synthetic examples.
- Do not mark a risk `low` or accepted without a named owner and rationale; do
  not downgrade a `critical`/`high` requirement to meet a deadline.
- Do not edit application source, `docs/specs/`, `docs/decisions/`,
  `docs/BACKLOG.md`, or verification records; route changes to their owners.
- Do not assume a static config review proves runtime safety; link the test or
  observation that verifies each control where possible.

## Related skills

- `architecture` supplies components, data flows, and trust boundaries.
- `security` owns the pre-release surface audit and secret-exposure policy;
  `privacy` owns data-protection/PIA obligations.
- `spec` turns controls into contract/DoD lines; `test`/`dod` verify them;
  `review` checks security-boundary findings before merge.

## Related Phase 3 handoffs

- MCP server/tool trust review → `mcp-trust-review`; tool/sandbox policy → `tool-policy`; human approval bounds → `approval-policy`.
