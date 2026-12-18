---
name: data-contract
description: Use when data pipelines, analytics transforms, metrics, reports, or downstream consumers need a data contract — owns docs/data-contracts schema/semantic definitions, metric definitions/dimensions, data-quality assertions, freshness/SLA, lineage, and reconciliation checks; hands tests to test/dod and governance to dataset-governance.
metadata:
  version: "1.0.0"
  requires: "AGENTS.md"
---

# Data contract

Application features have API contracts; data pipelines and metrics need the
same protection against silent schema/semantic drift. This skill owns
`docs/data-contracts/NNN-slug.md` — dataset, pipeline, and metric contracts,
quality expectations, freshness/SLA, and lineage. It does not implement
transforms (`implement`), run production pipelines, or own dataset privacy/
governance (`dataset-governance`/`privacy`).

Read `AGENTS.md`, relevant `docs/specs/`, `docs/architecture/`,
`docs/observability/`, and existing data-contract records. Run from repo root.

Create the owned output directory if it is absent before writing the first record. Link the evidence or verification record for any terminal status (`Verified`, `Reviewed`, `Approved`, `Complete`, `Accepted`, etc.); without evidence, keep the record `Draft` or `Blocked`.

## Artifact

Create `docs/data-contracts/NNN-slug.md` with the next monotonic three-digit
number, never reused or overwritten.

```markdown
# Data contract NNN: <Dataset / pipeline / metric>

## Status
Draft — YYYY-MM-DD (or Accepted — YYYY-MM-DD / Superseded by NNN)

## Scope and owners
<Producer, consumers, source tables/events, cadence, owner, environment.>

## Schema and semantics
| Field | Type / required | Meaning / unit | Allowed values / null policy | Sensitive? | Owner |
| --- | --- | --- | --- | --- | --- |

## Metric definitions
| Metric | Formula / filters | Grain / dimensions | Time window | Expected range / reconciliation | Owner |
| --- | --- | --- | --- | --- | --- |

## Quality assertions
<Row counts/nulls/uniqueness/enums/referential integrity, duplicate/backfill handling, late-arriving data, freshness/SLA, alert threshold and owner.>

## Lineage and change policy
<Upstream/downstream lineage, schema-evolution/version rule, backfill/replay behavior, deprecation/owner notice.>

## Evidence and open questions
<Validation commands/evidence, unknown consumers, owner/date.>
```

## Workflow

1. **Identify contract boundaries.** Read specs, architecture, events, and
   existing pipelines/reports. List producer(s), consumers, source tables/events,
   cadence, and owners; mark unknown consumers as cutover/removal blockers.
2. **Define schema and semantics.** For each field specify type, required/
   nullable/default, meaning, unit, allowed values, sensitive classification,
   and owner. Distinguish raw/source fields from derived metrics.
3. **Define metrics precisely.** Include formula, filters/exclusions, grain/
   dimensions, time window/timezone, expected ranges, and reconciliation source.
   Link business definitions to `spec`/`product-discovery` metrics rather than
   creating a competing definition.
4. **Add quality assertions and SLAs.** Specify row count, null/uniqueness/
   enum/referential checks, duplicate/backfill handling, late-arrival tolerance,
   freshness SLA, and alert threshold/owner. Hand assertions to `test`/`dod` and
   freshness/alert signals to `observability`.
5. **Document lineage and change policy.** Record upstream/downstream lineage,
   schema-evolution/version rule, backfill/replay behavior, and deprecation/
   owner-notice window. Hand lifecycle/deprecation to `api-lifecycle`/`migration`
   when relevant.
6. **Check privacy and governance.** Mark personal/sensitive fields; hand
   classification/retention/consent/access to `dataset-governance`/`privacy`;
   ensure examples use synthetic aggregates, not raw personal data.
7. **Validate and accept.** Run schema/quality/reconciliation checks where the
   repo has tooling; record evidence or `blocked`. Mark `Accepted` after owner
   review; breaking changes require a new/superseding contract and migration plan.

## Guardrails

- Do not define a metric differently from its product/spec owner without an
  explicit decision and owner sign-off.
- Do not embed real personal data, secrets, or production extracts in the
  contract; use types, units, counts, and synthetic examples.
- Do not ignore null/default/unit/late-arriving/backfill semantics or unknown
  consumers; mark them explicitly.
- Do not run production transforms/backfills from this skill; hand execution to
  `migration`/`rollout` with `reversibility` when stateful.
- Do not edit `docs/specs/`, `docs/events/`, `docs/api/`, or verification records
  from this skill.

## Related skills

- `dataset-governance`/`privacy` own classification, provenance, access, and
  retention; `architecture` supplies data flow/lineage context.
- `test`/`dod` own assertions/evidence; `observability` owns freshness/alert
  signals; `implement` changes pipelines/models.
- `migration` owns backfill/cutover; `api-lifecycle` owns deprecation windows;
  `experiment-eval` consumes datasets for experiments/evals.
