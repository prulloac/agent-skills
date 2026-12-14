---
name: deps
description: Manage Navi's npm and Cargo dependencies by adding or removing packages, finding unused or duplicate versions, aligning lockfiles, and re-running the suites; use when upgrading, pruning, adding a package, or before a release.
metadata:
  source: navi
  version: "1.0.0"
  pack: navi
  applies_to: navi
  requires: "scripts/audit-deps.mjs"
---

# Dependencies

Navi spans four dependency surfaces: the root workspace, `runtime`,
`packages/shared`, and `src-tauri`. Version drift or an unused crate is easy to
miss because nothing imports it.

Run `npm run audit:deps` from the repository root.

## Surfaces

| Surface | File |
| --- | --- |
| Root workspace | `package.json`, `package-lock.json` |
| Sidecar | `runtime/package.json` |
| Shared contracts | `packages/shared/package.json` |
| Rust shell | `src-tauri/Cargo.toml`, `src-tauri/Cargo.lock` |

## Workflow

1. Run the audit. Separate findings into missing, invalid, extraneous, unused,
   and duplicate.
2. **Add** a dependency only when the standard library or an existing package
   cannot do the job. Prefer the smaller package; check that it supports the
   Node or Rust version in `engines` / `rust-version`.
3. **Remove** a dependency only after confirming no import remains. Use the
   package manager, not a hand edit:
   - `npm uninstall <pkg> -w <workspace>`
   - `cargo remove <crate>` in `src-tauri/` when available
4. **Upgrade** one ecosystem at a time. Do not combine an npm bump and a Cargo
   bump in one change. Major bumps need explicit approval.
5. Let npm and cargo write the lockfiles. Never hand-edit a lockfile.
6. Re-run `npm run typecheck`, the affected suites, and `npm run build` when the
   dependency reaches the webview or the Rust shell.
7. Record a user-visible change in `CHANGELOG.md` through the `release` skill.

## Known exceptions

- `xcap`, `enigo`, `image`, and `base64` are staged for Spec 03 and may look
  unused until the OS bridge lands. Do not remove them.
- `@tauri-apps/plugin-global-shortcut` may be used from Rust rather than `src/`;
  confirm before removing a Tauri plugin package.
- `serde_json` and `tokio` can be pulled in indirectly by Tauri macros. Treat
  "not referenced in src-tauri/src" as a question, not a verdict.
- `@navi/shared` is a workspace package; its version is `*` by design.

## Guardrails

- Do not use `--force`, `--legacy-peer-deps`, or `cargo update --precise`
  without explaining why and getting approval.
- Do not run `npm audit fix --force` or an unattended upgrade loop.
- Do not add a package that duplicates an existing one for a small convenience.
- Do not change `engines.node` or `rust-version` without checking the CI and
  developer machines.
- Do not treat an empty `npm ls` as a clean bill of health; it does not cover
  Rust or runtime behavior.
- A dependency change that alters a contract belongs in an ADR first.
