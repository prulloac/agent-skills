---
name: event-contract
description: Use when an event, message, stream, webhook, or async integration needs a contract review — owns docs/events schemas/envelopes/versioning, ordering/partition keys, delivery guarantees/idempotency, retries/dead-letter/replay, outbox-inbox/saga patterns, and consumer compatibility; hands schema/tests to contract-test and lifecycle to api-lifecycle.
metadata:
  version: "1.0.0"
  requires: "AGENTS.md"
---

# Event contract

Async contracts fail differently from request/response APIs: ordering, duplicate
delivery, replay, and schema evolution matter. This skill owns `docs/events/` —
event/message/stream contracts and consumer compatibility. It does not implement
producers/consumers (`implement`), run multi-service tests (`contract-test`), or
own version support/removal (`api-lifecycle`).

Read `AGENTS.md`, relevant `docs/specs/`, `docs/architecture/`, `docs/decisions/`,
and `docs/api/`/`docs/events/` records. Run from repo root.

Create the owned output directory if it is absent before writing the first record. Link the evidence or verification record for any terminal status (`Verified`, `Reviewed`, `Approved`, `Complete`, `Accepted`, etc.); without evidence, keep the record `Draft` or `Blocked`.

## Artifact

Create `docs/events/NNN-slug.md` with the next monotonic three-digit number,
never reused or overwritten.

```markdown
# Event contract NNN: <Event / stream / topic family>

## Status
Draft — YYYY-MM-DD (or Accepted — YYYY-MM-DD / Superseded by NNN)

## Scope and source of truth
<Producer(s), consumers, schema/envelope path, transport/topic/stream owner, environment, auth/ACL, headers/max-size/retention, DLQ and schema-registry owner.>

## Envelope and payload
| Field | Type / required | Meaning | Compatibility / default | Sensitive data? |
| --- | --- | --- | --- | --- |

## Delivery semantics
<Ordering/partition key, at-least/at-most/exactly-once, idempotency key, retry/backoff, dead-letter, replay, duplicate handling, timeout.>

## Schema evolution and compatibility
<Versioning field/envelope, additive/breaking rules, consumer tolerance, upcaster/dual-publish window.>

## Patterns and failure handling
<Outbox/inbox, saga/compensation, poison-message handling, monitoring/alert signal owner.>

## Consumer matrix and tests
| Consumer | Version | Schema / round-trip / replay check | Owner |
| --- | --- | --- | --- |

## Evidence and open questions
<Validation commands/evidence; unknowns and owners.>
```

## Workflow

1. **Name the contract and source of truth.** Record envelope/schema path,
   producer/consumer owners, transport/stream, environment, and the canonical
   event names/order. Link `spec` contract facts and `adr` for durable
   transport/ordering choices.
2. **Design the envelope/payload.** Specify field names, types, required/
   optional/nullable/default semantics, identifiers, timestamps, correlation/
   causation keys, schema version, and sensitive-data classification. Avoid
   secrets/personal data in payloads; route privacy obligations to `privacy`.
3. **Make delivery semantics explicit.** Document ordering/partition key,
   delivery guarantee, idempotency/deduplication, retry/backoff, dead-letter/
   poison handling, replay, timeout, and partial-failure behavior. State which
   patterns (outbox/inbox, saga/compensation) the system uses or does not use.
4. **Define evolution rules.** Specify how additive/breaking changes work,
   version envelope/field, dual-publish/upcast/consumer-tolerance window, and how
   old/new producers/consumers coexist. Hand lifecycle/deprecation to
   `api-lifecycle`.
5. **Plan consumer/matrix tests.** Hand schema validation, round-trip, replay,
   duplicate/idempotency, ordering, and old/new compatibility checks to
   `contract-test`/`test`; list consumers and versions; unknown consumers block
   destructive changes.
6. **Hand off.** Event contract values → `spec`; durable pattern choice → `adr`;
   producer/consumer changes → `implement`; observability signals for lag/DLQ/
   replay → `observability`; lifecycle/deprecation → `api-lifecycle`.
7. **Accept or supersede.** Mark `Accepted` after owner review; breaking changes
   need a new/superseding contract and compatibility window, never silent edits.

## Guardrails

- Do not claim exactly-once delivery or ordering guarantees without recording
   the mechanism and test evidence; mark the assumption.
- Do not leave poison-message/retry/replay behavior unspecified for a new event;
   an unbounded retry loop is a defect.
- Do not include secrets, tokens, personal data, or production payloads in
  examples/fixtures; use synthetic data.
- Do not hand-edit generated schema artifacts; do not edit `docs/specs/`,
   `docs/decisions/`, or verification records from this skill.
- Do not remove a producer/consumer/field without `api-lifecycle` and consumer
   inventory sign-off.

## Related skills

- `api-contract` owns synchronous API contracts; `spec`/`adr` own feature facts
  and durable choices; `implement` owns producers/consumers.
- `contract-test` owns schema/round-trip/replay/compatibility tests; `test`/`dod`
  own the harness/evidence.
- `api-lifecycle` owns version support/deprecation; `observability` watches lag,
  dead-letter queues, and failures; `migration` handles coexistence phases.
