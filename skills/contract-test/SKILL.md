---
name: contract-test
description: Use when producers and consumers, API/event schemas, or multiple services need compatibility verification — owns docs/contract-tests consumer expectations, provider verification, cross-version producer/consumer matrix, schema/round-trip checks, and multi-service/external integration harness plans; wires suites through test.
metadata:
  version: "1.0.0"
  requires: "AGENTS.md"
---

# Contract testing

Unit tests prove one service; contract tests prove that providers and consumers
still agree across versions. This skill owns `docs/contract-tests/NNN-slug.md` —
consumer expectations, provider verification, cross-version matrices, and
integration harness plans. It does not own the runner (`test`), implementation
(`implement`), or contract design (`api-contract`/`event-contract`).

Read `AGENTS.md`, `docs/api/`, `docs/events/`, relevant `docs/specs/`,
`docs/architecture/`, and `docs/ci/` if present. Run from repo root.

Create the owned output directory if it is absent before writing the first record. Link the evidence or verification record for any terminal status (`Verified`, `Reviewed`, `Approved`, `Complete`, `Accepted`, etc.); without evidence, keep the record `Draft` or `Blocked`.

## Artifact

Create `docs/contract-tests/NNN-slug.md` with the next monotonic three-digit
number, never reused or overwritten.

```markdown
# Contract test plan NNN: <Provider/consumer or integration>

## Status
Draft — YYYY-MM-DD (or Verified — YYYY-MM-DD / Blocked — reason)

## Scope and owners
<Contracts, provider(s), consumer(s), versions, repo boundaries, owners.>

## Expectations and provider checks
| Contract / schema | Consumer expectation | Provider verification | Version matrix | Environment | Owner |
| --- | --- | --- | --- | --- | --- |

## Multi-service / external integration
<Service composition or virtualization, ephemeral dependencies/sandboxes, network-failure/timeout/retry cases, test-data isolation, teardown.>

## Evidence
| Suite / command | Result | Evidence path | Duration / environment | Owner |
| --- | --- | --- | --- | --- |

## Gaps and open questions
<Unverified consumers, sandbox limitations, blocked environments, owner.>
```

## Workflow

1. **Map contracts and consumers.** Read API/event contracts, specs, architecture,
   and service boundaries. List provider/consumer pairs, repo boundaries,
   versions, and owners; mark unknown consumers.
2. **Define consumer expectations.** For synchronous APIs, capture request/
   response/error/status expectations; for events, capture schema, envelope,
   ordering/delivery/idempotency/replay expectations. Keep expectations linked to
   the canonical schema; do not fork a second contract.
3. **Plan provider verification.** Specify how each provider is verified against
   consumer expectations across the version matrix (current/N-1/coexistence
   window). Use the existing test harness and runner; hand suite wiring to
   `test` and red-first evidence to `implement`.
4. **Plan multi-service/external integration.** Name service composition,
   ephemeral dependencies, sandbox/service virtualization, fixture/data
   isolation, timeouts/retries/partial-failure cases, and teardown. Prefer the
   repo's existing stub upstream; do not add a second fake. Network/live checks
   are gated and require consent.
5. **Wire and run evidence.** Add suites through `test`; run against unmodified
   tree when proving a missing guarantee, then after change. Record commands,
   versions, environment, results, and blocked causes for `dod`.
6. **Handle failures and wire CI.** Route provider defects to `implement`,
   contract drift to `api-contract`/`event-contract`/`spec`, lifecycle/
   deprecation to `api-lifecycle`, and test-harness gaps to `test`. Hand the
   required suite/check IDs to `ci-cd-pipeline` so the matrix is actually
   enforced in CI.
7. **Verify and supersede.** Mark `Verified` only with recorded passing matrix
   rows; mark `Blocked` for missing sandbox/version/consent. Re-run after contract
   or version changes and supersede stale plans.

## Guardrails

- Do not point contract/integration tests at production systems or real customer
  data; use isolated environments, sandboxes, and synthetic fixtures.
- Do not introduce a second fake upstream or a second suite registry; reuse the
  existing harness and `test`'s runner contract.
- Do not include secrets/tokens in fixtures or logs; redact before recording.
- Do not treat a single happy-path call as contract coverage; include errors,
  timeouts, retries, malformed payloads, and version compatibility where relevant.
- Do not edit `docs/api/`, `docs/events/`, `docs/specs/`, or verification records
  from this skill; route changes to their owners.

## Related skills

- `api-contract` and `event-contract` own the schemas; `spec`/`adr` own contract
  facts and durable choices.
- `test` owns the runner/harness; `implement` fixes providers/consumers; `dod`
  records verification evidence; `ci-cd-pipeline` runs the suites in CI.
- `api-lifecycle` supplies support windows/version matrices; `migration` supplies
  coexistence phases.
