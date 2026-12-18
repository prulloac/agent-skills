---
name: api-lifecycle
description: Use when API/event/CLI/SDK surfaces need versioning policy, consumer inventory, support windows, deprecation/sunset notices, migration guides, or removal gates — owns docs/api-lifecycle lifecycle records, links change notes to release, and verifies consumer migration before removal.
metadata:
  version: "1.0.0"
  requires: "AGENTS.md"
---

# API lifecycle

Adding a feature is not the end of a contract; removing it safely is a lifecycle.
This skill owns `docs/api-lifecycle/NNN-slug.md` — versioning strategy, consumer
inventory, support-window/deprecation/sunset records, migration guides, and
removal-gate evidence. It does not edit API schemas (`api-contract`), release
notes/changelog (`release`), or user guides (`user-docs`).

Read `AGENTS.md`, `docs/api/`, `docs/events/`, `docs/specs/`, `docs/decisions/`,
`docs/compatibility/`, and existing lifecycle records. Run from repo root.

Create the owned output directory if it is absent before writing the first record. Link the evidence or verification record for any terminal status (`Verified`, `Reviewed`, `Approved`, `Complete`, `Accepted`, etc.); without evidence, keep the record `Draft` or `Blocked`.

## Artifact

Create `docs/api-lifecycle/NNN-slug.md` with the next monotonic three-digit
number, never reused or overwritten.

```markdown
# API lifecycle NNN: <Surface / operation / event / SDK>

## Status
Planned — YYYY-MM-DD (or Deprecated — YYYY-MM-DD / Sunset — YYYY-MM-DD / Superseded)

## Surface and versioning policy
<Protocol/artifact, current version, versioning scheme (URI/header/media/field/SDK), owner.>

## Consumer inventory
| Consumer / client | Version / contact owner | Usage / last seen | Migration owner | Status |
| --- | --- | --- | --- | --- |

## Support window and timeline
| Milestone | Date / trigger | Notice channel | Owner | Evidence |
| --- | --- | --- | --- | --- |
| Deprecation announced | | | | |
| Migration guide published | | | | |
| Removal / sunset | | | | |

## Deprecation and migration
<Warning headers/telemetry/aliases/shim, migration steps, replacement path, breaking-change note, user-doc link.>

## Removal gate
- [ ] Consumer inventory reviewed and owner sign-off recorded (owner/date/ref):
- [ ] Support window/notice obligations satisfied (notice-delivery evidence link):
- [ ] Replacement/migration path documented and tested (link):
- [ ] Removal approval owner/date/link:
- [ ] Removal change/cleanup scheduled through backlog/spec:
```

## Workflow

1. **Identify the surface and policy.** Read the API/event/spec/ADR and record
   the versioning scheme, current version, owner, and compatibility contract. If
   no versioning policy exists, hand the durable choice to `adr` and contract
   change to `spec`/`api-contract`.
2. **Inventory consumers.** List known clients, services, SDKs, integrations,
   events, reports, and internal callers from code, telemetry/release records,
   docs, and owner input. Mark unknown consumers; do not claim removal is safe
   with an uninventoried consumer.
3. **Define the support window and notice plan.** Set support/end-of-support
   dates or triggers with the product/release owner; do not invent dates. Name
   notice channels (deprecation headers/fields, docs, release notes, direct
   owner notice), migration owner, and escalation path.
4. **Publish migration guidance.** Link the replacement contract and steps;
   hand user-facing guide content to `user-docs`, release-note/migration link to
   `release`, and compatibility rows to `compatibility`. Provide compatibility
   shims/aliases through `migration`/`implement` when a window overlaps versions.
5. **Track deprecation evidence.** Record warning telemetry/usage counts,
   migration progress, and consumer sign-offs. Coordinate sunset execution with
   `migration`/`rollout` and `reversibility` if removal is destructive.
6. **Gate removal.** Require consumer review, notice obligations satisfied,
   replacement documented/tested, and a backlog/spec change for cleanup. Do not
   remove a surface while unresolved consumers lack a waived owner/date.
7. **Supersede records.** Keep old lifecycle records; write a new record or
   advance status with dated evidence rather than erasing history.

## Guardrails

- Do not invent support-window dates, consumer sign-offs, or notice delivery;
  mark unknown consumers and owners explicitly.
- Do not remove or break an API/event/config/SDK surface without a deprecation
  record, migration path, and owner approval.
- Do not treat an internal-only surface as automatically safe; check external/
  published consumers and docs.
- Do not paste secrets, personal data, or customer identifiers into consumer
  inventory; use synthetic IDs/owners.
- Do not edit `docs/api/`, `docs/events/`, `docs/specs/`, `CHANGELOG.md`, or
  verification records from this skill.

## Related skills

- `api-contract`/`event-contract` own schemas; `spec`/`adr` own contract facts
  and durable choices; `migration` owns phased compatibility/shims.
- `release` consumes notice/migration links; `user-docs` publishes guides;
  `compatibility` records support rows; `rollout` executes removal deployment.
