---
name: dod
description: Run a spec's Definition of Done with the Dod runner, capture evidence in docs/verification, and report pass/fail/blocked per item; use when closing a backlog item, verifying a spec, or reviewing work before a release.
metadata:
  source: navi
  version: "1.0.0"
  pack: navi
  applies_to: navi
  requires: "docs/verification, scripts/run-dod.mjs"
---

# Definition of Done

A spec is not done because the code exists. It is done when every DoD line has
evidence. This skill runs the checks, writes the evidence record, and reports
what still blocks closure. It never edits the backlog.

## Evidence record

`node scripts/run-dod.mjs` writes `docs/verification/NN-<timestamp>.md` with the
commands, exit codes, durations, environment, and redacted output. One report
per run; never overwrite an earlier one.

Start with:

```powershell
node scripts/run-dod.mjs --spec 03 backlog env
```

Add `--dry-run` to see the plan, `--out` to choose a path, and the gates below
to permit intrusive checks. Use the direct `node` form for flags; `npm run`
consumes some of them.

## Suites

The table below was generated from Navi's `scripts/run-dod.mjs` `SUITES` registry
on 2026-12-14 (56 suites). Regenerate it when the registry changes.

| Suite | Covers | Gate |
| --- | --- | --- |
| `typecheck` | TypeScript across all workspaces | — |
| `sidecar` | Spec 00: health, auth, SSE order | — |
| `router` | Spec 02: routing, reasoning, vision, abort | — |
| `prompt` | Spec 23: prompt assembly, profile bounds, viewer | — |
| `models` | Spec 22: model discovery, default selection, provider/model ids | — |
| `ollama-pull` | Spec 51: Ollama provider id, native status, library search, tags and pull | — |
| `tools` | Spec 05: tool schemas, HITL pause/resume, step cap | — |
| `sandbox` | Spec 25: workspace, script, browser and allowlist tools | — |
| `cards` | Spec 25: per-tool approval and result cards | — |
| `sessions` | Spec 06: SQLite persistence | — |
| `pi-runtime` | Spec 27: in-process pi host, prompt ownership, stream mapping, abort | — |
| `pi-providers` | Spec 28: provider catalogue, explicit model resolution, no built-in fallback | — |
| `provider-keys` | Spec 35: hosted providers, one vault, model discovery, probe and removal | — |
| `cache` | Spec 37: exact cache staging, commit, hit, bypass, namespaces and stats | — |
| `hooks` | Spec 43: hook trust, matching, decisions and enablement | — |
| `declarative-tools` | Spec 47: manifest load, validation, host pinning and HTTP execution | — |
| `error-report` | Spec 44: report write, redaction, listing, keep and retention | — |
| `skills` | Spec 34: discovery, advertisement, expansion and enablement | — |
| `installer-switches` | Bug 008: installer switches survive npm and reach PowerShell | — |
| `interactive` | Spec 38: ask_user, plan, background tasks and file mutations | — |
| `desktop` | Spec 39: window tools, desktop lease, revoke and wait bounds | — |
| `chrome` | Spec 40: Chrome grant, navigation, DOM refs, screenshot and end | — |
| `user-tools` | Spec 33: scaffold, registration, generated server, reload and removal | — |
| `bug-report` | Spec 50: local Markdown report, redaction, error summaries and route | — |
| `pi-sessions` | Spec 29: one host per Navi session, isolation, release and failure | — |
| `pi-tools` | Spec 30: registry as gated host tools, wire advertisement | — |
| `agents` | Spec 31: fairy roster, allowlists, delegation, attribution | — |
| `ollama-setup` | Spec 42: missing-Ollama prompt decision, window contract, wiring | — |
| `pet` | Spec 41: pet state priority, packed atlas and manifest | — |
| `pet-ui` | Spec 41: opt-in, window contract, input transparency, bar, drag, persistence | `--allow-ui` |
| `project` | Spec 24: project binding, AGENTS.md layer, sticky root | — |
| `secrets` | Spec 19: encrypted credential store, unlock, env override | — |
| `backends` | Spec 21: executable detection, auto-start, toggle, external servers | — |
| `mcp` | Spec 07: MCP connect (stdio + HTTP), gated/auto calls, cleanup | — |
| `overlay` | Spec 01 + 20: hotkey, append-only thread, history, queue, Escape | `--allow-ui` |
| `workspace` | Spec 20: workspace window, sidebar, transcript, composer, expand/collapse; Spec 51: Ollama library panel | `--allow-ui` |
| `snipper` | Spec 14: frozen capture, drag, pill, Escape cancel | `--allow-ui` |
| `commands-ui` | Spec 12: /mute control, /clear view and new session | `--allow-ui` |
| `tts` | Spec 10: list voices, speak, stop within 200 ms, missing voice | `--allow-ui` |
| `stt` | Spec 36: dictation contract, fixture transcript, cancel, gesture, missing binary | `--allow-ui` |
| `context` | Spec 11: title, selection, clipboard restore, dismiss, image skip | `--allow-ui` |
| `tray` | Spec 13: tray icon, toggle, mute, reload, quit | `--allow-ui` |
| `hitl` | Spec 04: approval gate, reticle, approve/reject | `--allow-ui` |
| `os-bridge` | Spec 03: screenshot, normalized click, bounds, type_text | `--allow-ui` |
| `rust` | Rust shell unit tests: TTS, context, snipper, OS bridge | — |
| `backlog` | docs/BACKLOG.md integrity | — |
| `release` | Version sync and changelog | — |
| `env` | Env and secret drift | — |
| `hygiene` | Working-tree cleanliness | — |
| `docs` | Docs, specs, ADRs and skill consistency | — |
| `security` | Token, CORS, CSP and ACL surface | — |
| `deps` | Dependency and lockfile drift | — |
| `quality` | Spec 53: dependency direction, file size, dead exports, change surface | — |
| `build` | Typecheck plus production UI build | `--allow-build` |
| `package` | Spec 09: bundled navi-runtime.exe health/auth/chat/DB | `--allow-build` |
| `installer` | Spec 09: silent install, launch, health, close, uninstall | `--allow-install` |

Groups: `quick` is the offline suite set defined in `GROUPS.quick`; `full` runs every suite.
Gated suites report `blocked` until their consent flag is passed.

## Verdicts

- **pass** — the command exited 0 and its observable result matches the spec.
- **fail** — non-zero exit, timeout, or the output contradicts the DoD.
- **blocked** — a precondition is missing (no desktop session, no model server,
  no OpenCode password, gate not granted). Blocked is never pass.
- **manual** — a person observed the result. Record what they saw and when.

Never infer a pass from reading code or from a previous run. Re-run after any
change.

## Workflow

1. Read the target spec's Definition of Done and the matching backlog row.
2. Choose the smallest suite set that covers the spec. Do not run `full` by
   default; `overlay`, `opencode`, and `build` need consent.
3. Run the suites:
   ```powershell
   node scripts/run-dod.mjs --spec NN sidecar router backlog
   ```
4. Open the report and replace the `## DoD mapping` placeholder. One row per
   DoD line, mapped to a suite or a manual check. For a new capability, quote
   the red evidence from the handoff — the command that failed before the
   change and its first failing assertion. A line with no red run is recorded as
   `pass — not seen red`, so the gap stays visible instead of reading as proof.
   Add a `- DoD verdict: X pass / Y blocked` line under the suite summary so the
   overall result is not confused with the suite pass count.
5. Run the manual checks the spec requires. For Spec 03, verify capture returns
   an image and a normalized click lands on the target under Windows display
   scaling. For Spec 04, verify the reticle aligns, Approve executes, Reject
   does not, and Escape cancels. Ask the user to confirm what they saw.
6. Report the verdict and the report path. If every line passes, say the
   backlog row is eligible for `Done`; hand the evidence to the `backlog` skill
   and the `spec` skill. Backlog closes the row, and the spec flips to
   `Implemented` with the verification link.
7. If an item fails, report the failing check and the first actionable error.
   Do not modify code or tests to make it pass; that is separate work.

## Gates and consent

- `overlay` takes `Alt+Space`, opens a window, and may interfere with the
  user's desktop. Ask before `--allow-ui`.
- `opencode` talks to a live server and may need `OPENCODE_PASSWORD` or
  `OPENCODE_AUTHORIZATION`. Ask before `--allow-network`.
- `build` is slow. Ask before `--allow-build`.
- `installer` installs and uninstalls the app in the current-user profile. Ask
  before `--allow-install`.
- Do not run checks that touch the network, the UI, or a release build in a
  loop or unattended.

## Guardrails

- Redact secrets. Never paste `.env` values or bearer tokens into a report; the
  runner already scrubs known secret values and `Bearer` strings.
- Do not edit or delete earlier reports; append a new run instead.
- Do not mark backlog rows `Done`, `In review`, or `Dropped` from this skill.
- A skipped or gated suite is `blocked`, not `pass`. Say so explicitly.
- If the spec's DoD is unfalsifiable, use the `spec` skill to fix the DoD
  before claiming verification.
- Manual checks require a human. Do not simulate them from code review.
