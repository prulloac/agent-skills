# Query Reference

Use MCP when it is connected. Use CLI reads only when MCP is unavailable or the workspace is not
being served.

## MCP first

Start with `kb_sources`, then `kb_list` or `kb_search` to find a concept. Do not treat
`kb://bundle/index` as a concept catalog: it contains root `index.md` entries and is rejected in
workspace mode.

| Need | MCP tool |
| --- | --- |
| Discover sources | `kb_sources` |
| Search | `kb_search` |
| Explain a result | `kb_explain` |
| Read one concept | `kb_show` |
| List concepts | `kb_list` |
| Graph neighborhood | `kb_relate` |
| Incoming links | `kb_backlinks` |
| Shortest path | `kb_path` |
| Conformance report | `kb_audit` |
| Operations contract | `kb_contract` |

Call `kb_sources` first and use the returned aliases. Scope a call with `source`:

```json
{"name": "kb_search", "arguments": {"query": "token rotation", "source": "notes", "mode": "hybrid"}}
```

An unqualified target that exists in more than one source fails with `INVALID_REQUEST`. Qualify it
as `alias:id`.

## MCP resources

```text
kb://workspace/sources
kb://workspace/concepts
kb://workspace/stats
kb://source/<alias>/concept/<id>
kb://source/<alias>/bundle/index
kb://source/<alias>/bundle/stats
kb://blob/<id>
```

Use `kb://workspace/concepts` for discovery when a concept ID is unknown.

`kb_show` returns blob metadata and a URI; read the bytes through the blob resource.

## CLI reads

CLI reads take an explicit bundle path. Add `--source` for multiple roots:

```sh
kb search ~/notes --source docs=~/docs "token rotation" --mode hybrid --json
kb show ~/notes --source docs=~/docs docs:runbook --json
kb list ~/notes --source docs=~/docs --type Note --json
kb audit ~/notes --source docs=~/docs --json
```

There is no `kb search --workspace` shortcut. To query a workspace from the CLI, pass the manifest
sources explicitly or use MCP.

## Search modes

| Mode | Available |
| --- | --- |
| `keyword`, `fuzzy`, `hybrid`, `bm25` | CLI and MCP |
| `semantic` | CLI only; MCP does not expose it yet |

Semantic search needs an embedding-ready index:

```sh
kb search <bundle> "concept" --mode semantic --embedder ai --json
```

## Output

- CLI with `--json` returns one `kb.cli/v1` envelope.
- CLI without `--json` returns human output.
- MCP returns the same operation result payloads through `tools/call`, plus resources.

Read `ok`, `error.code` and the result dimensions before deciding what to tell the user.
