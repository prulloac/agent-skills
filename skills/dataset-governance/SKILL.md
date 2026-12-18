---
name: dataset-governance
description: Use when a dataset, training/eval corpus, analytics table, or example/test dataset needs ownership, provenance, licensing, PII classification, retention/access, split hygiene, or contamination checks — owns docs/datasets dataset cards and governance records; hands privacy/security obligations and data-contract schemas to their owners.
metadata:
  version: "1.0.0"
  requires: "AGENTS.md"
---

# Dataset governance

A dataset without provenance, license, classification, and split hygiene is a
liability. This skill owns `docs/datasets/NNN-slug.md` — dataset cards and
governance records. It does not store datasets in the repository, implement
pipelines (`implement`), or replace `privacy`/`security`/`data-contract` owners.

Read `AGENTS.md`, relevant `docs/data-contracts/`, `docs/privacy/`,
`docs/experiments/`, and `docs/architecture/` if present. Run from repo root.

Create the owned output directory if it is absent before writing the first record. Link the evidence or verification record for any terminal status (`Verified`, `Reviewed`, `Approved`, `Complete`, `Accepted`, etc.); without evidence, keep the record `Draft` or `Blocked`.

## Artifact

Create `docs/datasets/NNN-slug.md` with the next monotonic three-digit number,
never reused or overwritten.

```markdown
# Dataset card NNN: <Dataset>

## Status
Draft — YYYY-MM-DD (or Approved — YYYY-MM-DD / Deprecated — YYYY-MM-DD)

## Identity and ownership
<Name/version, owner, source, location (not raw contents), size/records, update cadence, contact role.>

## Provenance and lineage
<Collection/generation method, upstream sources, license/terms, processing/transformation lineage, data-contract link, known biases/gaps.>

## Classification and access
<Personal/sensitive categories, re-identification risk, consent/lawful basis owner, classification, storage region, access roles/approvals, encryption.>

## Retention and deletion
<Retention schedule, purge/deletion procedure and owner, backup/derived-copy handling, subject/withdrawal request path.>

## Splits and contamination
<Train/eval/test split policy, leakage/contamination checks, deduplication, version/hash, holdout owner and refresh rule.>

## Quality and limitations
<Schema/quality assertions, known label noise/bias, coverage gaps, synthetic vs real, reproducibility/run manifest inputs.>

## Review and approvals
<Privacy/security/legal owner sign-offs or open questions with dates.>
```

## Workflow

1. **Identify ownership and source.** Record dataset name/version, owner,
   collection/generation method, upstream sources, license/terms, size, cadence,
   and location by reference. Do not copy raw dataset contents into the repo.
2. **Document provenance and lineage.** Trace transformations, processing
   scripts/pipelines, data-contract links, and known biases/gaps. Mark sources
   with unclear terms/license as blocked until reviewed by the owner.
3. **Classify personal/sensitive data.** Work with `privacy`/`security` to mark
   categories, re-identification risk, consent/lawful basis, storage region,
   access roles, and approval path. Do not call data anonymous without checking
   linkage/re-identification risk.
4. **Set retention, access, and deletion.** Define retention schedule, purge/
   deletion procedure and owner, backup/derived-copy handling, and subject/
   withdrawal request path. Hand deletion/verification checks to `test`/`dod` and
   operational restores/backups to `data-operations`.
5. **Define split and contamination controls.** Specify train/eval/test splits,
   deduplication/leakage checks, contamination detection, version/hash, holdout
   ownership, and refresh rule. Hand checks to `experiment-eval`/`test`.
6. **Record quality and limitations.** Link schema/quality assertions
   (`data-contract`), known label noise/bias, coverage gaps, synthetic vs real
   data, and reproducibility inputs (version/hash, run manifest).
7. **Review and hand off.** Privacy/security/legal sign-offs or open questions
   must be recorded with owner/date. Hand schema/quality contracts to
   `data-contract`; eval/experiment use to `experiment-eval`; retention/jobs to
   `data-operations`; model/prompt/eval use to `experiment-eval`/`ai-safety` and deployment/monitoring to `rollout`/`observability`.
8. **Deprecate safely.** Mark `Deprecated` with owner, replacement, retention/
   deletion date, and downstream consumer notice; never silently delete.

## Guardrails

- Do not store raw personal data, secrets, licensed-restricted data, or
  production extracts in the repository, examples, or fixtures; use synthetic or
  approved references.
- Do not claim a license/consent/lawful basis or "anonymous" status without an
  owner sign-off; mark open questions and block restricted use.
- Do not ignore contamination/leakage between train, eval, and test sets or hide
  known bias/label noise.
- Do not edit application source, `docs/data-contracts/`, `docs/privacy/`,
  `docs/experiments/`, or verification records from this skill.
- Do not delete/rewrite dataset records silently; supersede/deprecate with owner
  and downstream notice.

## Related skills

- `privacy` and `security` own classification/consent/access controls;
  `data-contract` owns schema/metric/quality assertions.
- `experiment-eval` consumes eval/holdout splits and contamination checks;
  `data-operations` owns storage/backup/restore/retention jobs.
- `architecture` supplies lineage context; `spec` records data obligations;
  `experiment-eval`/`ai-safety` consume dataset cards; `privacy`/`security`
  own classification, consent, access, and retention obligations (the card
  links those records rather than duplicating them).
