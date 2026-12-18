# Example environment audit

| Variable | Documented | Set in example | Read by | Default surfaces agree | Exposure | Finding | Gate | Evidence | Owner/next skill | Proposed fix | Skipped risk |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `GREETING_PREFIX` | yes | yes | service entry module | yes | server-side only | no drift | info | `.env.example` | env-audit | none | UI bundle has no prefix reader |

## Notes

- Redaction: values are not copied; only variable names and comparison results are shown.
- Batch concern: no secret-like variable is exposed to the client bundle.
- Owner: env-audit; skipped risk: the UI build was reviewed by static read, not executed.
