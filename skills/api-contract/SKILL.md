---
name: api-contract
description: Use when a synchronous API (REST, GraphQL, gRPC, JSON Schema) needs design review, a machine-readable schema source of truth, lint/breaking-change diff, or codegen-drift checks — owns docs/api contracts including errors, pagination, idempotency, concurrency, nullability, defaults, enums, and auth-shape references; hands lifecycle/deprecation to api-lifecycle and tests to contract-test.
metadata:
  version: "1.0.0"
  requires: "AGENTS.md"
---

# API contract

`spec` records the contract facts a feature touches; this skill owns the
machine-readable API contract and its design review under `docs/api/`. It does
not implement handlers (`implement`), test clients (`contract-test`), or version/
sunset policy (`api-lifecycle`), and it does not replace `security` threat review.

Read `AGENTS.md`, relevant `docs/specs/`, `docs/decisions/`, `docs/architecture/`,
and existing `docs/api/`/`docs/events/` records. Run commands from the root.

Create the owned output directory if it is absent before writing the first record. Link the evidence or verification record for any terminal status (`Verified`, `Reviewed`, `Approved`, `Complete`, `Accepted`, etc.); without evidence, keep the record `Draft` or `Blocked`.

## Artifact

Create `docs/api/NNN-slug.md` with the next monotonic three-digit number, never
reused or overwritten; link the machine-readable schema path when one exists.

```markdown
# API contract NNN: <API or surface>

## Status
Draft — YYYY-MM-DD (or Accepted — YYYY-MM-DD / Superseded by NNN)

## Surface and sources of truth
<Protocol/style, base path/version, schema path, codegen owner, existing consumers.>

## Operations / types
| Operation / type | Request | Response / errors | Auth / scopes | Idempotency / concurrency | Pagination / limits | Compatibility notes |
| --- | --- | --- | --- | --- | --- | --- |

## Cross-cutting rules
<Error model, nullability/defaults/enums, filtering/sorting, long-running operations, rate limits, deprecation metadata.>

## Security and privacy references
<threat-model/security/privacy owner paths; authz/object-level access, redaction, excessive data exposure notes.>

## Evidence
| Check | Command / tool | Result | Owner |
| --- | --- | --- | --- |

## Open questions
- [ ] <Question and owner.>
```

## Workflow

1. **Identify the source of truth.** Choose the schema/IDL file or accepted
   contract artifact, its owner, and which generated clients/docs derive from
   it. If code and schema disagree, report drift; do not hand-edit both.
2. **Review design before implementation.** Check naming, resource/operation
   semantics, error model, status codes, pagination, filtering, sorting,
   idempotency, concurrency control, long-running operations, nullability,
   defaults, enums, and versioning metadata. Link `spec` for feature contract
   facts and `adr` for durable protocol choices.
3. **Check security/privacy shape.** Confirm auth schemes/scopes, rate limits,
   input/output validation, object-level access (IDOR/BOLA), mass assignment,
   excessive data exposure, SSRF/replay, and redaction are referenced from
   `threat-model`/`security`/`privacy`; hand controls to `spec`/`implement`/`test`.
4. **Add schema checks.** Use repository tools for schema lint, breaking-change
   diff, generated-code drift, and example validation; hand checks to
   `contract-test`/`test`, and record evidence. Do not add a new tool/dependency
   without `deps`.
5. **Keep docs/examples aligned.** Link generated/API docs and examples to
   `user-docs` where appropriate; examples must be synthetic and current.
6. **Hand off.** Feature contract values → `spec`; versioning/support windows/
   deprecation/sunset → `api-lifecycle`; consumer/provider tests → `contract-test`;
   generated code/handlers → `implement`; SDK packaging/versioning → `release`
   (with `api-lifecycle`); release notes/migration links → `release`.
7. **Accept or supersede.** Mark `Accepted` after review and owner confirmation;
   any breaking change requires a new/updated contract and lifecycle record, not
   silent edits to an accepted one.

## Guardrails

- Do not hand-edit generated clients, server stubs, or schema output without the
  generator; do not maintain two conflicting schema sources.
- Do not make a breaking change without a compatibility declaration, versioning
  decision, and deprecation/migration path.
- Do not invent auth/security approval or mark a schema secure; link the threat
  review and negative tests.
- Do not include secrets, real tokens, personal data, or production payloads in
  examples/fixtures.
- Do not edit `docs/specs/`, `docs/decisions/`, `docs/BACKLOG.md`, or
  verification records from this skill.

## Related skills

- `architecture` and `adr` own boundaries/durable choices; `spec` owns feature
  contract facts; `implement` owns handlers/generated code changes.
- `api-lifecycle` owns versioning/deprecation; `event-contract` owns async
  events; `contract-test` owns compatibility/contract tests.
- `security`, `threat-model`, and `privacy` supply auth/exposure/data obligations.
