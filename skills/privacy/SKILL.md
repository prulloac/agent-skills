---
name: privacy
description: Use when a product or change handles personal data, telemetry, cookies, user content, or location/device information and needs a privacy impact review — owns docs/privacy data inventory/classification, lawful basis/consent, minimization, retention/deletion, processors/transfers, subject rights, and breach-notification inputs.
metadata:
  version: "1.0.0"
  requires: "AGENTS.md"
---

# Privacy

Privacy is a product constraint, not a policy paragraph written after launch.
This skill owns `docs/privacy/NNN-slug.md` — privacy impact assessments (PIA/
DPIA-style), data inventories, retention/deletion rules, and privacy evidence.
It does not give legal advice; unresolved legal/compliance obligations are
recorded as open questions with a named owner.

Read `AGENTS.md`, relevant `docs/architecture/`, `docs/specs/`, `docs/design/`,
and `docs/research/` (for participant data handling) before writing.

Create the owned output directory if it is absent before writing the first record. Link the evidence or verification record for any terminal status (`Verified`, `Reviewed`, `Approved`, `Complete`, `Accepted`, etc.); without evidence, keep the record `Draft` or `Blocked`.

## Artifact

Create `docs/privacy/NNN-slug.md` with the next monotonic three-digit number,
never reused or overwritten.

```markdown
# Privacy review NNN: <Feature or system>

## Status
Draft — YYYY-MM-DD (or Reviewed — YYYY-MM-DD / Superseded by NNN)

## Scope and data inventory
| Data element | Category / sensitivity | Source | Purpose | Storage / recipient | Retention | Owner |
| --- | --- | --- | --- | --- | --- | --- |

## Necessity and minimization
<Why each element is needed; what can be avoided, aggregated, redacted, or made local.>

## Lawful basis and consent
<Basis/consent state, notice copy, withdrawal path, age/region constraints; legal owner for open questions.>

## Sharing and transfers
<Processors, third parties, regions/cross-border transfers, data-processing terms, telemetry destinations.>

## Retention, deletion, and rights
- Retention/deletion schedule and job/purge owner:
- Access/correction/export/deletion request path and verification:
- Backups, logs, caches, derived stores, and report/checkpoint expiry:

## Risks and controls
| Risk | Gate | Evidence | Control / owner | Verification |
| --- | --- | --- | --- | --- |

## Breach notification inputs
<What counts as a breach, who decides, notification obligation/deadline/owner, evidence preservation, and link to the incident record.>

## Open questions
- [ ] <Question, legal/compliance owner, needed-by date.>
```

## Workflow

1. **Map data flows.** Read architecture/spec/design and list every personal or
   sensitive data element (including screenshots, input capture, telemetry,
   cookies, logs, analytics, research notes, and model inputs/outputs). Mark
   unknowns; do not assume a field is anonymous.
2. **Classify and minimize.** Label category/sensitivity and purpose. For each
   element ask whether it can be omitted, aggregated, localized, redacted,
   hashed, or given a shorter retention period. Record the owner for each.
3. **Check basis and notice.** Identify the lawful basis/consent and the
   user-facing notice/withdrawal path; mark legal questions for the legal/
   compliance owner. Do not invent consent or legal approval.
4. **Set retention and rights.** Specify retention/deletion schedules and who
   runs/verifies purge jobs; cover backups, logs, caches, derived stores,
   research notes, verification/bug reports, and rollback checkpoints. Define
   how access/correction/export/erasure requests are handled and verified.
5. **Review sharing and telemetry.** Name processors, third parties, regions,
   transfer mechanisms, and what leaves the device/product. Prefer local
   processing and minimized telemetry; route instrumentation to `observability`
   and `spec`.
6. **Assess risks and breach inputs.** Rate risks using the shared gate
   (`FAIL`/`warn`/`info`), link controls and verification, and define
   breach-notification inputs for `incident` and `security`.
7. **Hand off and verify.** Privacy requirements → `spec`/`implement`; negative
   tests (PII in logs/output, retention purge, deletion propagation) →
   `test`/`dod`; data exposure → `security`; research handling → `user-research`;
   retention/purge execution → `data-operations` + `reversibility` (repo
   artifacts only → `hygiene`); incident obligations → `incident`; user
   notice/migration docs → `user-docs`.
8. **Re-review on change.** New data collection, telemetry, third-party
   integration, model input, or retention change requires a privacy review
   update/supersession before release.

## Guardrails

- Do not give definitive legal advice or invent a lawful basis, consent,
  retention period, or notification deadline; mark the open question and owner.
- Do not include real personal data, secrets, or raw user content in the
  review artifact; use categories, counts, and synthetic examples.
- Do not treat "aggregated" or "anonymous" as proof without checking
  re-identification risk.
- Do not edit application source, `docs/specs/`, `docs/decisions/`,
  `docs/BACKLOG.md`, `docs/observability/`, or verification records.
- Do not ignore non-UI surfaces: logs, analytics, crash reports, email, support
  exports, research notes, backups, and model prompts/outputs are in scope.

## Related skills

- `architecture` and `spec` supply data flows and contract obligations;
  `threat-model` supplies abuse cases and security controls.
- `security` owns exposure/secret controls; `incident` owns breach response;
  `observability` owns telemetry/redaction implementation constraints.
- `user-research` and `bug` must redact participant/defect data; `release`
  consumes privacy evidence when a data-handling surface changes.

## Related Phase 3 handoffs

- Memory/context retention/redaction and derived summaries/embeddings → `context-memory`; agent-run audit retention/redaction → `agent-observability`; dataset/agent eval data handling → `dataset-governance`/`agent-evals`.
