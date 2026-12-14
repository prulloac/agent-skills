---
name: implement
description: Implement a Navi change from an accepted spec or backlog item by reading the contract, making the smallest edit, running focused checks, and self-reviewing before handoff; use when starting or finishing code work, or when a backlog item in Now or Next needs to be built.
metadata:
  source: navi
  version: "1.0.0"
  pack: navi
  applies_to: navi
  requires: "package.json, scripts/run-dod.mjs"
---

# Implement

The chain is `backlog` → `spec` → **implement** → `dod`. This skill owns the
source change between an accepted contract and verified evidence. It does not
close backlog rows or edit specs.

Run commands from the repository root. Read `AGENTS.md` first when it exists.

## Before editing

1. Read the backlog row and its spec. If the spec is `Draft`, ask before
   building; if it is missing, use the `backlog` skill to promote the item.
2. Read the ADRs linked from the spec's Design section.
3. Confirm the row is in `Now` or `Next`, its dependencies are `Done`, and the
   spec's contract facts are current: ports, paths, SSE names, shared types.
4. Read the code you will touch, plus its callers and its tests. Do not plan
   from the spec alone.

If the spec and code disagree, stop and use the `spec` skill to report the
drift. Do not silently implement one interpretation.

## Workflow

1. **Restate the contract.** One sentence for the goal, one for the non-goals,
   then the contract facts that must not change. If any fact is unknown, ask.
2. **Map the touchpoints.** List the surfaces the change crosses:
   `packages/shared` (types), `runtime` (sidecar), `src` (webview), `src-tauri`
   (Rust/IPC), `scripts` (verification), and `docs` (spec/backlog/ADR).
3. **Plan the smallest change.** Name the files, the symbols, and the checks.
   Prefer extending an existing seam over adding a parallel one.
4. **Write the check first.** For every DoD line that describes behaviour that
   does not exist yet, add its assertion to the owning suite and run that suite
   **before** editing the source. It must fail for the intended reason — the
   route is absent, the field is missing, the value is wrong — not because the
   suite is broken. Keep the command and the first failing line; the `test`
   skill lists the valid and invalid failure signatures.
   A check that passes before the change is guarding existing behaviour, not
   proving new behaviour. Say which one it is.
5. **Edit in small steps.** One logical change per step. Keep existing style,
   error shapes, and naming. Do not rename public contracts opportunistically.
6. **Run focused checks** before the broad ones, and re-run the checks that were
   red in step 4 — they must now pass for the same reason they failed:
   - `npm run typecheck` for any TypeScript change
   - the narrow suite named by the spec's DoD (for example `npm run test:router`
     or `test:sidecar`); list suites with `node scripts/run-dod.mjs --list`
   - `npm run test:backlog` when a backlog row changed
   - `npm run audit:quality` for structure: size, dead exports, seam fan-out
   - `node scripts/run-dod.mjs --spec NN --dry-run` to see the full plan
7. **Self-review the diff.** Run the `quality` skill's review pass: scope, one
   job per module, exports, duplication, names, test shape and residue. Check
   auth, abort handling, SSE order, env names, error messages and redaction.
   Remove debug logs and stray files.
8. **Report and hand off.** List the files changed, each check with its result,
   the red evidence for every new DoD line (command plus the failure it produced
   before the change), residual risk, and which spec/backlog updates are still
   owed. Hand evidence to `dod`; `backlog` and `spec` make the status changes.

## Surface checklist

| Surface | Before you call it done |
| --- | --- |
| `packages/shared` | types compile in every workspace; no dependency added |
| `runtime` | `/health` still open; `/api/*` still bearer-guarded; abort still cancels |
| `src` | token/ports come from Tauri IPC; no secret in the bundle; Escape still cancels |
| `src-tauri` | command registered in `generate_handler!`; capability granted; no new broad ACL |
| `scripts` | check is deterministic; wired into `run-dod` and `package.json` |
| `docs` | spec/backlog links updated only through their skills |

## Guardrails

- Do not edit `docs/BACKLOG.md`, `docs/specs/`, `docs/decisions/`, or
  `docs/verification/` from this skill; those have owners.
- Do not weaken, skip, or rewrite a check to make a change pass. Fix the cause
  or report it as `blocked`.
- Do not write the check after the implementation and call it evidence. Run it
  red first; a check with no red run proves the code runs, not that it is right.
- Do not add a dependency without the `deps` skill. Do not change a port, env
  name, SSE event, or shared type without an accepted ADR.
- Do not change more than one concern in a pass. If the diff grows past the
  spec, split the work and record it in the backlog.
- Ask before network, UI, or release-build runs; they are gated in `dod`.
- Never print `.env` values or bearer tokens. Redact before reporting.


## Additional references

- [references/weave-profile.md](references/weave-profile.md) — Weave Go TDD layers, dependency direction and verification gates.
