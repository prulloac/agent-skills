---
name: portability
description: Use when skills, agents, commands, MCP configs, or prompts must work across clients with different capabilities — owns docs/portability client capability matrix, tool/permission/format translation, degraded-mode behavior, packaging/sync validation, cross-client smoke tests, and migration notes; hands skill/package authoring to skill-authoring and client config changes to custom-agent-creator/reusable-commands.
metadata:
  version: "1.0.0"
  requires: "AGENTS.md"
---

# Cross-client portability

A skill or agent package that works in one client can silently degrade in
another. This skill owns `docs/portability/NNN-slug.md` — client capability
matrix, format/permission translation, degraded-mode rules, sync/packaging
checks, smoke tests, and migration notes. It does not author skills
(`skill-authoring`) or edit client configs (`custom-agent-creator`/
`reusable-commands`) directly.

Create the owned docs directory if absent. Link evidence for terminal status or
keep `Draft`/`Blocked`. Read `AGENTS.md`, `plugin.json`, `mcp.json`,
`skills-manifest.json`, and existing portability records.

## Artifact

Create `docs/portability/NNN-slug.md` with the next monotonic three-digit number,
never reused or overwritten.

```markdown
# Portability contract NNN: <Package / skill / agent>

## Status
Draft — YYYY-MM-DD (or Verified — YYYY-MM-DD / Blocked — reason / Superseded)

## Clients and support levels
| Client / version | Support level (full/degraded/unsupported) | Detection/notes | Owner |
| --- | --- | --- | --- |

## Capability matrix
| Capability / feature | Client A | Client B | Translation / fallback | Degraded behavior |
| --- | --- | --- | --- | --- |
| Tool/permission model | | | | |
| Question/HITL tool | | | | |
| Worktree/parallel execution | | | | |
| MCP/tool config | | | | |
| Slash commands/agents | | | | |
| Hooks/packaging/sync | | | | |

## Packaging and sync checks
<Portable file paths, manifest/format schema, sync target, generated files, validation commands, version pinning; live-profile sync requires approval + reversibility/backup; per-client last-tested date/harness/version. `skill-authoring` owns lifecycle content, this skill owns packaging/sync validation, `release`/`rollout` own external publish execution.>

## Cross-client smoke tests
| Scenario | Client/version | Expected observable behavior | Result | Evidence |
| --- | --- | --- | --- | --- |

## Migration / degraded-mode notes
<What changes when a client lacks a capability, user-visible warning, fallback path, deprecation/migration note.>
```

## Workflow

1. **Identify target clients and versions.** List clients/versions supported,
   support levels, owner, and how they are detected/tested. Confirm with
   `compatibility`/platform docs; do not invent client support.
2. **Map capabilities.** Compare tool/permission model, question/HITL behavior,
   worktree/parallel execution, MCP/tool config, slash commands/custom agents,
   hooks, packaging/sync, memory/context features. Record translation/fallback
   and degraded-mode behavior per client.
3. **Validate packaging and sync.** Check portable paths, manifest/format schema,
   generated files, sync target, validation commands, and version pinning.
   Hand packaging/sync changes to `skill-authoring`/`custom-agent-creator`/
   `reusable-commands`; do not hand-edit generated client output.
4. **Plan cross-client smoke tests.** For each supported client run a safe
   smoke scenario (load skill, invoke trigger, tool permission, approval prompt,
   MCP/config if applicable) and record result/evidence; missing client/harness
   is `Blocked`, not assumed.
5. **Define degraded mode.** For missing capabilities (no question tool, no
   worktrees, no MCP, limited permissions) state the user-visible warning and
   safe fallback; never silently bypass approval or safety gates, and never
   downgrade an `ask`/`deny` permission to `allow`. Sync into a live profile
   requires explicit approval and a `reversibility` backup/checkpoint.
6. **Hand off fixes.** Client-specific adapter/config → `custom-agent-creator`/
   `reusable-commands`/`implement`; capability support claims → `compatibility`/
   `readme-updater`/`user-docs`; tool/permission policy → `tool-policy`;
   approval fallback → `approval-policy`; MCP trust → `mcp-trust-review`.
7. **Verify and supersede.** Mark `Verified` only with recorded smoke results
   across claimed clients; record unsupported/degraded gaps and supersede on
   client/version/schema changes.

## Smoke matrix validation

`assets/smoke-matrix.example.json` shows the portable capability/smoke matrix
shape. Validate a matrix against the consumer layout and test date:

```sh
node <skill-dir>/scripts/check_portability_matrix.cjs \
  --matrix <skill-dir>/assets/smoke-matrix.example.json --consumer <repo> --today YYYY-MM-DD
```

Full-support rows need complete smoke passes and enabled capabilities; degraded
rows need explicit fallback notes; every row must preserve `ask`/`deny` without
downgrade and carry dated evidence.

## Report and gate

Report a status/verdict plus every finding with the shared audit fields:
**finding, gate (`FAIL`/`warn`/`info`/`blocked`), severity (`critical`/`high`/
`medium`/`low` when applicable), evidence (`file:line`), owner/next skill,
proposed fix, skipped risk**. Never upgrade a warning to a pass, hide a skipped
gate, or mark `Verified` without recorded smoke results; missing client/harness
is `Blocked`.

## Guardrails

- Do not claim a client/version is supported without a recorded smoke test or
  explicit degraded-mode label.
- Do not silently drop safety/approval gates, tool restrictions, or question/
  HITL behavior because a client lacks a feature; degrade safely and report.
- Do not store tokens/credentials/client-private data in the record or smoke
  evidence; redact and use synthetic inputs.
- Do not edit client-specific configs or generated package files from this
  skill; hand to their owners.
- Do not hardcode one client's format as the portable contract; keep adapters in
  references/owner skills.

## Related skills

- `skill-authoring` owns package/skill lifecycle; `custom-agent-creator`/
  `reusable-commands` author client configs; `skill-validator` validates skills.
- `compatibility` owns supported-environment claims; `tool-policy`/
  `approval-policy` own capability/approval matrices; `mcp-trust-review` owns
  MCP trust.
- `readme-updater`/`user-docs`/`docs-audit` keep public portability claims
  aligned; `release`/`rollout` ship client-facing package changes.

## Worked example

See [references/example.md](references/example.md) for a filled example record.
