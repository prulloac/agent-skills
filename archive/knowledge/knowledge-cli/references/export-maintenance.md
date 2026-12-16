# Export and Maintenance

## Export

```sh
kb export <bundle> --out <dir> --format raw --yes --json
kb export <bundle> --out <dir> --format encrypted --key-id <id> --json
```

- `raw` writes plaintext document bodies.
- `encrypted` requires `--key-id`; use `--provider <name>` for an external crypto provider.
- `--force` is required for a non-empty target.
- `--dry-run` reports counts without writing.
- `--no-input` fails instead of prompting.

Always confirm with the user before exporting. Never print decrypted or exported bodies into the
conversation.

## Embeddings

```sh
kb embeddings list <bundle> --db <file> --json
kb embeddings rebuild <bundle> --model <model> --with-embedder ai --db <file> --json
kb embeddings drop <bundle> --model <model> --db <file> --json
kb embeddings drop <bundle> --model <model> --keep-source --db <file> --json
```

- `list` shows spaces and dimensions.
- `rebuild` re-embeds with a model and embedder.
- `drop` removes the space; `--keep-source` removes only the `vec0` index.
- `kb audit` reports `EMBEDDING_STALE` and `EMBEDDING_INDEX_MISMATCH`.

Embeddings are workspace-wide in practice: run the command once per bundle with the same database
when a workspace has several sources.

## Configuration

```sh
kb config show --json
kb config path
kb config init
```

Use configuration for machine paths and defaults. Use `workspace.yaml` for source topology.

## Codecs and extensions

```sh
kb codecs list [<bundle>] --json
kb extensions list [<bundle>] --json
```

`kb-codec-<name>` extensions provide non-zstd codecs. `kb-<name>` extensions provide
enrichment, reranking, crypto and image support. Do not install extensions without the user's
consent.

## Audit before and after maintenance

```sh
kb audit <bundle> --source <alias>=<path> --fail-on warning --json
```

Use the report to find missing keywords, broken links, stale embeddings and missing codecs.
