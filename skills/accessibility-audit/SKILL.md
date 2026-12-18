---
name: accessibility-audit
description: Use when a product needs a conformance target, product-wide accessibility audit, release regression gate, or remediation plan across UI, CLI, docs, email, or installers — owns docs/accessibility conformance reports, assistive-technology matrices, evidence, gaps, and remediation tracking; delegates per-screen checks to ui-verify.
metadata:
  version: "1.0.0"
  requires: "AGENTS.md"
---

# Accessibility audit

`ui-verify` checks each changed screen against its states and accessibility
annotations. This skill owns the product-wide WCAG conformance target, audit
scope, assistive-technology evidence, known gaps, and remediation tracking under
`docs/accessibility/`. It delegates per-screen implementation checks to
`ui-verify` and never weakens a check.

Read `AGENTS.md`, `docs/design/index.md`, relevant `docs/specs/`,
`docs/compatibility/`, and `docs/research/` notes if present. Run commands
from the repository root.

Create the owned output directory if it is absent before writing the first record. Link the evidence or verification record for any terminal status (`Verified`, `Reviewed`, `Approved`, `Complete`, `Accepted`, etc.); without evidence, keep the record `Draft` or `Blocked`.

## Artifact

Create `docs/accessibility/NNN-slug.md` with the next monotonic three-digit
number, never reused or overwritten.

```markdown
# Accessibility audit NNN: <Product or release scope>

## Status
Draft — YYYY-MM-DD (or Audit complete — YYYY-MM-DD / Superseded by NNN)

## Conformance target and scope
- Standard/level: <for example WCAG 2.2 AA; target owner/date>
- Surfaces: <UI, CLI, docs, email, installer, store listing>
- Environments/assistive tech: <platform, screen reader, keyboard, zoom, contrast, motor input>

## Evidence
| Surface / screen | State / flow | Check | Result (pass/fail/blocked) | Evidence path | Owner |
| --- | --- | --- | --- | --- | --- |

## Known gaps and remediation
| Gap | Severity / gate | Affected users | Owner | Fix/backlog link | Target |
| --- | --- | --- | --- | --- | --- |

## Regression gate
<How releases re-check untouched screens and existing conformance; link ui-verify/test commands.>

## Methods and limits
<Automated vs manual checks, assistive-tech sessions, sample limits, unverified areas.>
```

## Workflow

1. **Set target and scope.** Confirm the conformance standard/level and every
   user-facing surface, including CLI output, error messages, docs, email,
   installers, and third-party embeds. Do not claim a level the product has not
   tested.
2. **Inventory existing decisions.** Read design-index rows, mockup
   accessibility annotations, `ui-verify` check matrices, known issues, and
   compatibility rows. Mark missing annotations as remediation work.
3. **Plan evidence.** For each surface/state/flow choose automated checks,
   manual keyboard/screen-reader/contrast/zoom/forced-color checks, or
   assistive-technology sessions. Record target platform and assistive tech;
   never simulate a screen-reader result from code review.
4. **Delegate screen checks.** Hand changed-screen state/annotation checks to
   `ui-verify` and reuse its matrix/report evidence; audit untouched screens and
   non-UI surfaces directly or through their owners. Do not create a competing
   per-screen runner.
5. **Record findings and remediation.** Rate gaps `FAIL` (blocks conformance
   claim or critical task), `warn` (tracked gap), or `info` (improvement). Name
   affected users, owner, fix/backlog link, and target; route code fixes to
   `implement`, design annotation gaps to `ui-mockup`/`ui-verify`, docs to
   `user-docs`, and test coverage gaps to `test`.
6. **Make it a release gate.** Define which checks run every release on changed
   and untouched high-use screens; hand commands to `release` preflight and
   `dod`. A known `FAIL` gap requires an explicit waiver owner/date or blocks the
   conformance claim.
7. **Re-audit after remediation.** Supersede or append evidence; never edit old
   audit records.

## Guardrails

- Do not weaken, skip, or remove an accessibility check to get a pass; a waived
  gap needs a named owner, rationale, and date.
- Do not claim WCAG conformance from automated checks alone, or from a single
  screen/theme/locale; record manual and assistive-tech evidence or mark blocked.
- Do not include personal data, real user screen content, or secrets in audit
  evidence; use synthetic fixtures.
- Do not edit application source, `docs/design/`, `docs/specs/`, or verification
  records from this skill; route fixes to their owners.
- Do not ignore docs, CLI, error states, or installers when they are user-facing.

## Related skills

- `ui-verify` owns per-screen check matrices and platform accessibility checks;
  `ui-mockup` owns accessibility annotations and design decisions.
- `ui-verify`, `test`, and `dod` provide commands/evidence; `release` consumes
  the conformance gate; `implement` applies fixes; `backlog` tracks remediation.
