---
name: compatibility
description: Use when supported browsers, OS versions, devices, runtimes, SDKs, locales, or support windows need a maintained compatibility matrix — owns docs/compatibility supported-environment matrix, minimum versions, support/deprecation dates, known limitations, and last-tested evidence; drives test/ui-verify target matrices and release/docs claims.
metadata:
  version: "1.0.0"
  requires: "AGENTS.md"
---

# Compatibility

Scattered “supported platforms” prose drifts from what is tested. This skill
owns `docs/compatibility/NNN-slug.md` — the supported-environment matrix and its
support policy. It does not implement compatibility fixes; it defines the target
set and evidence owners consume.

Read `AGENTS.md`, `README.md`, `docs/specs/`, `docs/design/index.md`, and
existing compatibility/release records before writing.

Create the owned output directory if it is absent before writing the first record. Link the evidence or verification record for any terminal status (`Verified`, `Reviewed`, `Approved`, `Complete`, `Accepted`, etc.); without evidence, keep the record `Draft` or `Blocked`.

## Artifact

Create `docs/compatibility/NNN-slug.md` with the next monotonic three-digit
number, never reused or overwritten; or supersede an earlier matrix record when
the support window changes.

```markdown
# Compatibility matrix NNN: <Product or package>

## Status
Draft — YYYY-MM-DD (or Active — YYYY-MM-DD / Superseded by NNN)

## Support policy
<Supported vs best-effort vs unsupported; minimum versions; support window; deprecation/notice rule; owner.>

## Matrix
| Surface | Versions / environments | Support level | Minimum / end-of-support | Last tested | Evidence / owner |
| --- | --- | --- | --- | --- | --- |

## Linked owner matrices
<Link `i18n` for locale/RTL/fallback rows, `accessibility-audit` for assistive-tech/conformance rows, and `api-lifecycle` for API/event support windows. This matrix owns only platform/runtime/browser/OS/device rows and rejects conflicting duplicates.>

## Known limitations
<Untested combinations, hardware/OS caveats, workarounds, owner.>

## Claims to check
<README/user-docs/release support claims that must match this matrix.>

## Open questions
- [ ] <Owner and decision date.>
```

## Workflow

1. **Inventory claims and current targets.** Collect supported browsers/OS/
   devices/runtimes/SDKs/managed versions from `AGENTS.md`, README, manifests,
   CI, design/verify matrices, and release notes. Mark contradictions as
   findings; do not silently pick one.
2. **Define support policy.** Distinguish supported, best-effort, and
   unsupported; set minimum versions and support windows; state the deprecation/
   notice rule and owner. Do not invent end-of-support dates without the
   product/release owner.
3. **Build the matrix.** For each surface/version record support level,
   minimum/end-of-support, last-tested date, and evidence/owner. Keep device/OS
   rows concrete enough for `ui-verify` and `test` to select targets.
4. **Drive test and verification matrices.** Hand `ui-verify` target platforms,
   browser/OS/device rows, and viewport/theme/text-scale combinations; hand
   `test` compatibility suite rows. Record where automation is impractical as
   manual observation/blocked, not as covered.
5. **Link locale and accessibility environments.** Coordinate supported locales/
   RTL with `i18n` and assistive-tech/OS combinations with
   `accessibility-audit`; avoid conflicting lists.
6. **Keep claims honest.** Hand README/user-doc claims to `readme-updater`/
   `user-docs` and support-window/deprecation notes to `release`/`api-lifecycle`;
   `docs-audit` checks claims against the matrix. Update
   `Last tested` after evidence, and supersede the matrix record on policy
   changes.
7. **Review before release.** `release` preflight should cite the matrix when a
   surface, runtime, or support window changes; unsupported/untested combinations
   are `warn`/blocked per policy.

## Guardrails

- Do not claim a platform/version/locale is supported without listed evidence
  or an explicit best-effort/untested label.
- Do not leave platform support as prose in README or a design doc that
  contradicts this matrix; route claims to their owners.
- Do not invent version numbers, end-of-support dates, or vendor commitments.
- Do not edit application source, `docs/specs/`, `docs/design/`, or verification
  records from this skill.
- Do not treat one device/browser/viewport row as coverage of the whole row set.

## Related skills

- `test` and `ui-verify` consume target rows; `dod` records evidence.
- `i18n` and `accessibility-audit` own locale/RTL and assistive-tech matrices;
  `release`/`api-lifecycle` own support windows/deprecation notices.
- `readme-updater`, `user-docs`, and `docs-audit` keep public claims aligned.

## Related Phase 3 handoffs

- Cross-client capability/degraded-mode/smoke tests → `portability`; supported-environment matrix remains here; agent/skill package inspection → `skill-authoring`.
