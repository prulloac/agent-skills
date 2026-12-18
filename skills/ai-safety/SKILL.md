---
name: ai-safety
description: Use when a model-facing or agent feature needs adversarial evaluation and safety controls — owns docs/ai-safety threat/abuse cases for prompt injection, jailbreaks, tool abuse, data exfiltration, harmful/bias slices, guardrail/refusal thresholds, red-team evidence, and escalation; hands controls to security/spec/test/implement/rollout and tool/MCP review to mcp-trust-review/tool-policy/security.
metadata:
  version: "1.0.0"
  requires: "AGENTS.md"
---

# AI safety and adversarial evaluation

Model-facing features add runtime behavior that static security review cannot
cover: untrusted inputs, tool calls, and generated outputs. This skill owns
`docs/ai-safety/NNN-slug.md` — adversarial evaluation plans, safety thresholds,
red-team evidence, and escalation. It complements `threat-model`/`security`;
it does not weaponize attacks, implement guardrails (`implement`), or own model
rollout/observability.

Read `AGENTS.md`, relevant `docs/threat-models/`, `docs/experiments/`,
`docs/data-contracts/`, `docs/datasets/`, and `docs/decisions/`. Run from root.

Create the owned output directory if it is absent before writing the first record. Link the evidence or verification record for any terminal status (`Verified`, `Reviewed`, `Approved`, `Complete`, `Accepted`, etc.); without evidence, keep the record `Draft` or `Blocked`.

## Artifact

Create `docs/ai-safety/NNN-slug.md` with the next monotonic three-digit number,
never reused or overwritten.

```markdown
# AI safety review NNN: <Feature / model / tool surface>

## Status
Draft — YYYY-MM-DD (or Verified — YYYY-MM-DD / Blocked — reason / Superseded)

## Scope and threat model
<Model/agent feature, inputs, tools/data access, outputs, users, trust boundaries, linked threat-model path.>

## Authorization and data handling
- Authorizing owner (not requester alone), approval reference/date:
- Scope, environments, stop conditions:
- Data handling, redaction, evidence retention, minimal reproduction rule:

## Abuse cases and safety slices
| ID | Abuse case / harm | Input/tool path | Expected safe behavior | Severity / gate | Evaluation set / slice | Owner |
| --- | --- | --- | --- | --- | --- | --- |

## Guardrails and thresholds
<Refusal/block/allow policy, tool authorization/least privilege, output redaction, rate/cost/tool-call limits, threshold/margin and human escalation path.>

## Adversarial evaluation
<Dataset version/scope (synthetic/approved), prompt-injection/jailbreak/tool-abuse/PII-leak/harmful/bias cases, judge/rubric calibration, sampling/seeds, safe red-team procedure, results by slice.>

## Red-team evidence and fixes
<Findings, reproduction summary, triage/gate, fix/backlog/spec link, owner, re-test evidence.>

## Residual risk and sign-off
<Accepted risk with named owner/date; blocked or untested areas; release gate.>
```

## Workflow

1. **Map the model-facing surface.** Read threat model, architecture, spec,
   tool/MCP definitions, and data flows. List model inputs, retrieved/tool
   content, tools/actions, stored data, outputs, and human approval points.
2. **Enumerate abuse cases and harms.** Cover prompt injection (direct/
   indirect via tool/web/document output), jailbreaks, tool/action abuse,
   confused-deputy/authorization bypass, data/PII exfiltration, unsafe content,
   bias/toxicity slices, over-refusal, and cost/loop abuse. Link each to a
   threat-model/security concern and severity/gate.
3. **Define guardrails and thresholds.** Specify refusal/block/allow policy,
   tool authorization/least privilege, output redaction/validation, rate/tool-
   call/cost limits, sandbox boundaries, and human escalation path. Set
   measurable thresholds/margins with the owner; do not invent them after eval.
4. **Build safe adversarial evals.** Use synthetic or approved datasets and
   isolated environments; include injection via untrusted content, jailbreak
   variants, tool-abuse attempts, PII leakage probes, harmful/bias slices, and
   benign false-positive cases. Record dataset version, sampling/seeds, judge/
   rubric calibration, and re-test plan. Hand controls/tests to `spec`/`test`/
   `dod`.
5. **Red-team safely.** Before testing, record the authorizing owner (not the
   requester alone; use the system/security owner), scope, approval reference,
   stop conditions, data handling, and minimal redacted reproduction rule in
   the artifact. Do not run live production probing, generate real harmful
   content, expose real personal data, or publish actionable exploit payloads;
   use approved sandbox/synthetic fixtures and minimal reproductions.
6. **Triage and fix.** Rate findings with shared gates; route guardrail/tool/
   policy fixes to `implement`/`security`/`mcp-trust-review`/`tool-policy`,
   contract/DoD lines to `spec`, and product-risk decisions to `adr`/owner.
7. **Verify and gate release.** Mark `Verified` only with recorded slice results
   and threshold evidence; `Blocked` for missing dataset/sandbox/approval. Hand
   the safety gate to `release`/`rollout`/`observability` and unresolved risk to
   the owning sign-off.
8. **Review continuously.** New model/prompt/tool/input surface reopens the
   review; supersede or append a new record and re-test regressions.

## Guardrails

- Do not generate or store real harmful content, CSAM/self-harm instructions,
  exploit payloads, real PII, or stolen secrets; use minimal synthetic probes
  and redact outputs.
- Do not probe production systems, users, or external services without explicit
  authorization and a safe scope; stop at the recorded stop condition.
- Do not claim safety from a static prompt review, a single test case, or one
  aggregate score; record slice results, false positives, and residual risk.
- Do not weaken/disable a guardrail or threshold to pass evaluation; a risk
  waiver needs a named owner, rationale, and date.
- Do not edit application source, `docs/threat-models/`, `docs/experiments/`, or
  verification records from this skill.

## Related skills

- `threat-model` supplies security abuse cases/trust boundaries; `security`
  owns exposure/secret policy; `privacy`/`dataset-governance` own data handling.
- `experiment-eval` owns eval harness/statistical design; `test`/`dod` own suite
  execution/evidence; `mcp-trust-review`/`tool-policy`/`security` own tool/MCP controls.
- `spec`/`implement` carry guardrails; `release`/`rollout`/`observability` consume
  the safety gate; `incident` handles active harm/escalation.

## Related Phase 3 handoffs

- Tool/MCP trust review → `mcp-trust-review`; tool/sandbox policy → `tool-policy`; approval matrix/record → `approval-policy`; behavioral agent/skill evals → `agent-evals`; versioned model/prompt rollout → `model-ops`.
