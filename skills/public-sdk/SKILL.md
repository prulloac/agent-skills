---
name: public-sdk
description: Use when a product exposes a public SDK/client library across one or more languages — owns docs/sdks SDK surface design, generated-client policy, versioning/compatibility, auth/retry/pagination config, examples/developer docs, and support/deprecation matrix; hands contract changes to api-contract/api-lifecycle and release mechanics to release.
metadata:
  version: "1.0.0"
  requires: "AGENTS.md"
---

# Public SDK lifecycle

An API plus generated clients is still a product surface. This skill owns
`docs/sdks/NNN-slug.md` — SDK surface design, generation/versioning policy,
compatibility, examples, and support matrix. It does not edit API schemas
(`api-contract`), define API lifecycle/sunset (`api-lifecycle`), or publish
packages (`release`/`rollout`).

Create the owned docs directory if absent. Read `AGENTS.md`, `docs/api/`,
`docs/api-lifecycle/`, `docs/architecture/`, and existing `docs/sdks/` if present.

## Artifact

Create `docs/sdks/NNN-slug.md` with the next monotonic three-digit number,
never reused or overwritten.

```markdown
# SDK contract NNN: <SDK / language / surface>

## Status
Draft — YYYY-MM-DD (or Accepted — YYYY-MM-DD / Released — YYYY-MM-DD / Deprecated — YYYY-MM-DD / Superseded)

## Scope and owners
<Languages/runtimes, target users, API version(s), package/registry owner, source/generated policy, release owner.>

## Surface design
<Clients/resources/methods, auth config, retry/backoff/timeout, pagination/streaming, errors, idempotency, hooks/telemetry, language-idiomatic conventions.>

## Generation and source of truth
<Generated vs hand-written boundary, generator/tool version, codegen diff/check, formatting/lint, reproducibility.>

## Versioning and compatibility
<SDK semver policy, supported API version window, breaking-change rules, minimum runtime support, deprecation/migration path, support matrix.>

## Examples and developer docs
<Runnable examples, docs snippets, auth/config error guidance, localization/user-docs links; example verification command.>

## Evidence
| Check | Command / evidence | Result | Owner |
| --- | --- | --- | --- |
| Generated client in sync | | | |
| Examples compile/run | | | |
| Compatibility matrix verified | | | |

## Open questions
- [ ] <Question and owner.>
```

## Workflow

1. **Identify SDK surface and policy.** Read API contracts, API lifecycle
   records, architecture, and release policy. List supported language/runtime
   targets, API versions, package/registry ownership, and generated vs
   hand-written boundaries; do not invent supported runtimes.
2. **Design the developer surface.** Specify idiomatic clients/resources,
   authentication configuration, retry/backoff/timeout defaults, pagination/
   streaming, error taxonomy, idempotency, hooks/telemetry, and configuration
   precedence. Keep the SDK thin: no business logic that belongs in the service.
3. **Make generation reproducible.** Record generator/tool version, source
   schema, generated/hand-written boundary, regeneration command, formatting/lint,
   and codegen drift check. Hand schema changes to `api-contract`; do not edit
   generated output by hand.
4. **Define versioning and compatibility.** Set SDK semver rules, supported
   API-version window, minimum runtime support, breaking-change policy, and
   deprecation/migration path with `api-lifecycle`/`compatibility`; hand release
   note/migration notes to `release`/`user-docs`.
5. **Write and verify examples.** Provide runnable synthetic examples for
   install, auth/config, core call, pagination/errors, and upgrade/migration;
   record the command/check that verifies snippet freshness. Hand docs generation
   to `user-docs`/`api-contract` as appropriate.
6. **Verify and release.** Run generation drift, compile/type/examples, and
   compatibility checks through `test`/`contract-test`; hand package version/
   changelog/publish to `release`/`rollout` with `reversibility` approval. Do not
   publish from this skill.
7. **Support and supersede.** Maintain the support/deprecation matrix; route
   consumer feedback/defects to `bug`/`review`; record evidence links before
   `Released`/`Verified` status and supersede stale SDK records.

## Guardrails

- Do not invent supported languages/runtimes, API versions, or support windows;
  link the compatibility/API-lifecycle records.
- Do not hand-edit generated clients or maintain two client sources; update the
  schema/generator and regenerate.
- Do not put secrets/tokens or real user data in examples; use synthetic
  credentials/placeholders and redirect readers to secret owners.
- Do not publish packages or bump release manifests from this skill; hand to
  `release`/`rollout`/`reversibility`.
- Do not include breaking SDK changes without versioning, migration guidance,
  and consumer notice; mark unverified checks `blocked`.

## Related skills

- `api-contract` owns schemas; `api-lifecycle` owns API version/sunset;
  `contract-test` owns compatibility tests; `compatibility` owns runtime rows.
- `release`/`rollout` own package publishing/versioning/withdrawal;
  `user-docs`/`readme-updater` own developer-facing docs/examples.
- `security`/`supply-chain` review credentials, signing, and package provenance.
