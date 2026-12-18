---
name: i18n
description: Use when a product needs a locale contract, localization readiness, RTL/bidi support, translation QA, or localized formatting — owns docs/i18n supported locales/fallback, string/extraction audit, plural/gender/date/number formatting, pseudo-localization, translation completeness, and localized text checks; hands checks to test/ui-verify and docs to user-docs.
metadata:
  version: "1.0.0"
  requires: "AGENTS.md"
---

# Internationalization and localization

This skill owns `docs/i18n/NNN-slug.md` — the locale contract and localization
readiness evidence. It does not translate content by itself or edit UI code;
it defines what must be localizable and how readiness is verified.

Read `AGENTS.md`, relevant `docs/specs/`, `docs/design/index.md`, and
`docs/compatibility/` if present. Run commands from the repository root.

Create the owned output directory if it is absent before writing the first record. Link the evidence or verification record for any terminal status (`Verified`, `Reviewed`, `Approved`, `Complete`, `Accepted`, etc.); without evidence, keep the record `Draft` or `Blocked`.

## Artifact

Create `docs/i18n/NNN-slug.md` with the next monotonic three-digit number,
never reused or overwritten.

```markdown
# Localization contract NNN: <Product or capability>

## Status
Draft — YYYY-MM-DD (or Verified — YYYY-MM-DD / Blocked — reason)

## Locales and fallback
| Locale | Status (supported/pilot/planned) | Fallback chain | Owner |
| --- | --- | --- | --- |

## Source strings and extraction
<Message catalog path/format, source of truth, extraction command, hardcoded-string findings.>

## Formatting and grammar
<Plural/gender/ICU rules, dates/times/timezones, numbers, currency, units, collation/sorting, name/address formats.>

## Layout, RTL, and bidi
<Pseudo-localization/expansion checks, mirrored layout/assets/gestures/motion, bidirectional text, font fallback/CJK wrapping.>

## Translation completeness and QA
<Completeness threshold, placeholder/plural QA, missing/extra key checks, review owner, screenshots/context, pseudo-locale suite.>

## Evidence
| Check | Command / method | Result | Owner |
| --- | --- | --- | --- |

## Open questions
- [ ] <Locale/region/legal or product question and owner.>
```

## Workflow

1. **Define supported locales and fallback.** Confirm each locale's status,
   fallback chain, and owner with the user/product owner; do not invent a
   translation or locale commitment. Record locale-specific legal/format needs
   as open questions.
2. **Audit string extraction.** Identify message catalog/source of truth,
   extraction/refresh command, hardcoded strings, concatenated sentences, string
   keys used as logic, and strings in errors/CLI/emails/notifications/docs.
   Hand catalog/config changes to `implement`/`spec` and format/contract facts to
   `spec`.
3. **Specify formatting rules.** Cover plurals/gender/ICU messages, dates/times/
   timezones, numbers/currency/units, collation/sorting, addresses/names, and
   locale-aware comparison. Require locale-aware APIs instead of manual string
   formatting.
4. **Plan layout and RTL.** Use pseudo-localization/expansion for length and
   truncation; define RTL/bidi handling, mirrored assets/gestures/motion, font
   fallback, and CJK wrapping. Hand design annotation updates to `ui-mockup`;
   hand checks to `ui-verify`.
5. **Add readiness checks.** Through `test`/`ui-verify`, add missing-key/extra-
   key/placeholder/plural checks, pseudo-locale rows, RTL entries per screen,
   and formatting tests. Define the completeness threshold and review owner;
   missing translations are `warn`/blocked by the stated release threshold, not
   silently passed.
6. **Coordinate content.** Hand localized user guides/help/store copy to
   `user-docs`; hand localized release/migration notes to `release`/`user-docs`.
   Keep technical `CHANGELOG.md` entries in the repo language.
7. **Verify and supersede.** Mark `Verified` only with recorded checks; mark
   `Blocked` for missing locale QA/tooling. Re-audit after new strings/locales.

## Guardrails

- Do not machine-translate production content and present it as reviewed; mark
  unreviewed copy clearly and require a translation review owner.
- Do not invent locale support, fallback chains, translation completeness, or
  regional/legal requirements; mark open questions.
- Do not concatenate translated fragments, use display strings as logic keys,
  or format dates/numbers/currency manually where locale-aware APIs exist.
- Do not ignore RTL/bidi, font fallback, plurals/gender, or string expansion
  when claiming localization readiness.
- Do not edit application source, `docs/design/`, `docs/specs/`, or verification
  records from this skill; route changes to owners.

## Related skills

- `spec` records locale/fallback and formatting contract facts;
  `implement` externalizes strings and applies locale-aware APIs.
- `ui-mockup`/`ui-verify` own design annotations and per-screen locale/RTL
  checks; `test`/`dod` own the suite and evidence.
- `compatibility` records supported locales/environments; `user-docs` localizes
  user-facing guides; `release`/`docs-audit` check release claims.
