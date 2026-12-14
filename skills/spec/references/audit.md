# Spec audit checklist

Run top to bottom. Report each finding with severity, evidence, and a proposed
fix; do not edit unless asked.

1. **Identity** — filename is `NN-slug.md`, H1 is `# Spec NN: <Title>`, and the
   numbers agree.
2. **Status** — `## Status` exists and is `Draft`, `Accepted`, `Implemented`, or
   `Superseded by Spec NN`.
3. **Shape** — Goal, Non-goals, Contract (when cross-process), Definition of
   Done, and Open questions are present.
4. **Paths** — every referenced path exists, or is labeled planned and linked to
   a backlog ID.
5. **Ports** — `43210` sidecar, `43211` Rust bridge, `1420` Vite
   OpenCode, `11434` Ollama. Any other value states why.
6. **Env** — every variable is in `.env.example` or is internal (Tauri
   toolchain, `NAVI_SIDECAR_BIN`, `VERIFY_*`).
7. **SSE** — names match `packages/shared/src/index.ts`; order is `reasoning` →
   `token` → (`tool_request` / `tool_result`) → `done`; `error` may appear.
8. **Auth** — `/health` is open; every `/api/*` route requires a bearer token.
9. **DoD** — each line is a command or an observable result. Reject "works
   correctly", "robust", "as expected", and other unfalsifiable wording.
10. **Decisions** — no contradiction with an accepted record in
    `docs/decisions/`; relevant ADRs are linked.
11. **Duplication** — the spec does not restate the backlog; it links to it.
12. **Status credibility** — `Implemented` only with verification evidence;
    otherwise `Draft`, `Accepted`, or `In review`.

## Severity

- **blocker** — another agent would implement the wrong contract.
- **drift** — the spec and the code disagree.
- **gap** — missing non-goal, DoD item, or open question.
- **style** — numbering, headings, or links.

## Common drift in this repo

- `sidecar/` paths where the code lives in `runtime/`.
- Older SSE names or a different event order.
- Ports other than `43210` / `43211`.
- Env aliases (`OLLAMA_BASE_URL`, `LOCAL_SUPPORTS_VISION`) presented as the
  canonical names.
- DoD items that predate the verification scripts and cannot be run.
