---
name: knowledge-cli
description: Use when operating a knowledge workspace — create workspaces, add and remove bundles, ingest, sync, export and maintain embeddings — and route read-only search and retrieval to the knowledge MCP server.
compatibility: Requires knowledge-cli >= 0.8.0 with kb.contract/v1.
metadata:
  version: "0.8.0"
---

# Knowledge CLI

Use this skill when the user wants to add knowledge to the CLI, connect an agent to a knowledge workspace,
or maintain a knowledge index.

## Core rule

**Reads go to MCP. Writes and lifecycle go to the CLI.**

- Use MCP tools for `kb_search`, `kb_explain`, `kb_relate`, `kb_audit`, `kb_list`,
  `kb_show`, `kb_backlinks`, `kb_path`, and resources.
- Use the CLI for `workspace`, `source`, `ingest`, `rebuild`, `sync`, `export`, `embeddings`,
  `config`, `codecs` and `extensions`.
- Never try to add a bundle through an MCP tool. MCP is read-only.

If no knowledge MCP server is connected, use the CLI for reads too, with an explicit bundle path and
`--source` flags.

## Workflow: start a workspace

```sh
kb workspace init ~/kb-workspace
kb source add notes ~/notes --workspace ~/kb-workspace
kb source add docs ~/project/docs --workspace ~/kb-workspace
kb source list --workspace ~/kb-workspace
```

Continue with [references/workspace.md](references/workspace.md) for the manifest schema, aliases,
statuses and source removal.

## Workflow: add a bundle while the agent is running

```sh
kb source add research ~/research --workspace ~/kb-workspace
```

If `kb mcp --workspace ~/kb-workspace --watch` is running, it re-reads the manifest and indexes
the new source without a restart. Check progress with `kb source list`.

If the source is `indexing` or `degraded`, continue with
[references/ingest-sync.md](references/ingest-sync.md).

## Workflow: re-index the workspace

```sh
kb ingest --workspace ~/kb-workspace --json
kb sync --workspace ~/kb-workspace --json
kb rebuild --workspace ~/kb-workspace --json
```

Ingestion is permissive by default. Use `--strict` when invalid documents must fail the command.
Continue with [references/ingest-sync.md](references/ingest-sync.md).

## Workflow: query the workspace

Prefer MCP. Start with `kb_sources`, then use `kb_list` or `kb_search` to find a concept
before reading it. `kb://bundle/index` is not a concept catalog. Then scope a tool call:

```json
{"name": "kb_search", "arguments": {"query": "token rotation", "source": "notes", "mode": "hybrid"}}
```

CLI reads require an explicit bundle path; use MCP when a workspace is already served. Continue with
[references/query.md](references/query.md).

## Workflow: export or maintain

```sh
kb export ~/notes --out ~/backup --format raw --yes --json
kb embeddings audit --db ~/.kb/index.db --json
```

Continue with [references/export-maintenance.md](references/export-maintenance.md). Raw export writes
plaintext; encrypted export requires `--format encrypted --key-id <id>`. Confirm with the user before
writing either.

## Safety checklist

- Confirm before `kb source remove --prune`; it deletes the source's index rows.
- Confirm before raw or encrypted export; both write files outside the bundle.
- Use `--json` and inspect `ok`, `errors` and `warnings` before continuing.
- Do not invent flags. If a command is missing, check `kb help <command>`.
- Do not put API keys or tokens in commands, manifests or skill files.

## Failure recovery

| Code or status | Action |
| --- | --- |
| `WORKSPACE_NOT_FOUND` | Run `kb workspace init` or pass `--workspace` |
| `WORKSPACE_INVALID` | Fix duplicate aliases/paths or the manifest version |
| `SOURCE_NOT_FOUND` | Run `kb source list` and use an existing alias |
| `INDEX_LOCKED` | Another writer holds the index; wait for it to finish |
| `degraded` | Read the ingest report and re-run with the right mode |
| Empty keyword results | Documents need `type` and `keywords`; check the frontmatter |

Continue with [references/troubleshooting.md](references/troubleshooting.md).

## References

| File | Contents |
| --- | --- |
| [references/workspace.md](references/workspace.md) | Manifest, aliases, source commands, statuses |
| [references/ingest-sync.md](references/ingest-sync.md) | Ingest, rebuild, sync, watch, modes, reports |
| [references/query.md](references/query.md) | CLI reads, MCP mapping, source targeting |
| [references/export-maintenance.md](references/export-maintenance.md) | Export, embeddings, config, extensions |
| [references/troubleshooting.md](references/troubleshooting.md) | Error codes and recovery |
