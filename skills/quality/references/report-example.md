# Example quality report

```text
quality: fixed
  finding    FAIL exported helper in src/<module>:14 has no external caller — src/<module>:14 — owner quality — fix made the helper private in this change
  gate       repository quality gate — exit 0, 0 errors, 0 warnings
  tests      capability suite — pass
  red        docs/verification/red/README.md
skipped: device-only rendering check because this change has no rendered surface; risk: visual regression is left to ui-verify when a UI change lands.
```
