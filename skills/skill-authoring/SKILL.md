---
name: skill-authoring
description: Use when creating, splitting, merging, versioning, publishing, syncing, deprecating, or retiring a skill or portable package — owns docs/skill-authoring lifecycle plans, ownership/trigger review, reference/asset budgets, eval regression evidence, version/changelog/publish/deprecation steps; client agent/command authoring belongs to custom-agent-creator/reusable-commands, cross-client sync validation to portability, validation to skill-validator, and release mechanics to release.
metadata:
  version: "1.0.0"
  requires: "AGENTS.md"
---

# Skill authoring lifecycle

`skill-validator` validates a skill snapshot; `release` owns repository release
mechanics. This skill owns the portable authoring lifecycle itself under
`docs/skill-authoring/NNN-slug.md` — create/split/merge/version/publish/sync/
deprecate/retire plans and evidence. It does not edit another skill's artifacts
without coordinating its owner or republish a package by itself.

Create the owned docs directory if absent. Link evidence/verification for any
terminal status (`Complete`, `Published`, `Retired`, etc.) or keep `Draft`/
`Blocked`. Read `AGENTS.md`, `CONTRIBUTING.md`, `plugin.json`,
`skills-manifest.json`, and existing `docs/skill-authoring/` records.

## Artifact

Create `docs/skill-authoring/NNN-slug.md` with the next monotonic three-digit
number, never reused or overwritten.

```markdown
# Skill authoring record NNN: <Skill / package change>

## Status
Draft — YYYY-MM-DD (or Reviewed — YYYY-MM-DD / Complete — YYYY-MM-DD / Published — YYYY-MM-DD / Deprecated — YYYY-MM-DD / Retired — YYYY-MM-DD / Blocked — reason)

## Scope and ownership
<Skill ID(s), create/split/merge/version/publish/sync/deprecate/retire action, primary owner, affected consumers.>

## Trigger and artifact contract
<Use-when description, not-for/boundary, owned artifact/gate, metadata.requires, related/handoff owners, overlap check.>

## Structure and budget
<SKILL.md + references/assets/scripts layout, progressive disclosure, token/description budget, portability/vendor checks.>

## Validation and eval evidence
<skill-validator static review, host repo validate/check, behavioral scenarios/evals, eval/regression links, known residual risk.>

## Release / deprecation
<Version bump/changelog/publish/sync steps owned by release, consumer migration, retirement/redirect/removal checklist, approval owner/date.>
```

## Workflow

1. **Check existing owners first.** Search the catalogue/SDLC for a skill that
   already owns the artifact/gate; prefer extending it over a duplicate. Record
   the overlap/boundary analysis and why create/split/merge is justified.
2. **Define trigger and artifact contract.** State `Use when` triggers, “not
   for” boundaries, owned artifact/gate, host `metadata.requires`, upstream/
   downstream handoffs, and how it composes with `interview`/`parallel`/etc.
3. **Design minimal structure.** Keep `SKILL.md` scannable; move detail to
   references/assets only when used; avoid duplicate rules, vendor leakage,
   unbounded token weight, or scripts the skill does not need.
4. **Validate and evaluate.** Run `skill-validator` (structure/security/evals)
   and host validation (the host validate/check command); add behavioral/eval
   scenarios for new observable behavior where the repo supports them. Record
   evidence or `Blocked`; do not claim validation from authoring review alone.
5. **Version and release through owners.** Hand version/changelog/publish
   mechanics to `release`/`rollout` and cross-client packaging/sync/smoke
   validation to `portability`; record approval, generated README/index updates,
   consumer migration, and deprecation/removal steps with `backlog`/`docs-audit`
   owners. Do not publish/commit from this skill.
6. **Merge/split carefully.** When merging/splitting, preserve unique value in
   the winner first, retire the old ID explicitly, update every reference/README/
   changelog, and record the decision (ADR if durable architecture/trade-off).
7. **Retire safely.** Announce deprecation, provide successor/migration path,
   update active references, remove only when consumers are migrated; keep history
   through version control/changelog. Supersede record rather than rewriting it.

## Record validation

Validate a lifecycle record before review or release:

```sh
node <skill-dir>/scripts/check_lifecycle_record.cjs --record <record.md>
```

The checker verifies the numbered title, allowed status, required sections, and
that terminal statuses carry real validation/eval evidence and release or
deprecation detail. See [references/example.md](references/example.md).

## Report and gate

Report a status/verdict plus every finding with the shared audit fields:
**finding, gate (`FAIL`/`warn`/`info`/`blocked`), severity (`critical`/`high`/
`medium`/`low` when applicable), evidence (`file:line`), owner/next skill,
proposed fix, skipped risk**. Never upgrade a warning to a pass, hide a skipped
gate, or mark a terminal lifecycle status without linked validator/eval/release
evidence; missing evidence is `Blocked`.

## Guardrails

- Do not create a competing owner for an existing artifact/gate; do not add a
  second skill for a trigger collision without an explicit ownership decision.
- Do not publish, commit, delete/retire a skill, or change client packaging
  without explicit approval and the owning release/vcs skill.
- Do not put secrets, credentials, private customer data, or vendor-specific
  paths in portable skill core text; keep client adapters in references.
- Do not claim a skill is validated/published from this plan alone; require
  linked validator/eval/release evidence.
- Do not leave retired IDs referenced by active files; update README, SDLC,
  commands, prompts, and cross-links.

## Related skills

- `skill-validator` owns static skill validation; `system-prompt-validator`
  reviews prompt bodies; `custom-agent-creator`/`reusable-commands` author client
  agents/commands; `mcp-builder`/`mcp-trust-review` handle MCP servers.
- `release`/`rollout` own version/publish/sync/withdrawal; `docs-audit`/
  `readme-updater` check README/index consistency; `markdown-crossref-validator`
  checks local links/anchors and OKF bundle-root links; `backlog`/`adr` own work
  and durable decisions; `agent-evals` supplies behavioral eval evidence.

## Worked example

See [references/example.md](references/example.md) for a filled example record.
