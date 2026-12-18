---
name: iac-change
description: Use when declarative infrastructure code, cloud resources, state, networking, IAM, or environment topology needs review or change planning — owns docs/iac plans, plan/diff evidence, destructive replace/delete flags, remote state locking/backup, workspace isolation, drift detection, and environment approvals; treats state as secret-bearing.
metadata:
  version: "1.0.0"
  requires: "AGENTS.md"
---

# Infrastructure as code changes

Infrastructure changes can delete data, widen access, or break an environment
faster than application deploys. This skill owns `docs/iac/NNN-slug.md` —
declarative infrastructure change plans and evidence. It is plan/review-only:
execution is performed only by `rollout`/`ci-cd-pipeline` under explicit
per-environment approval and a `reversibility` gate, never by this skill.
`iac-change` authors/review infrastructure module diffs; app workload manifest
diffs belong to `implement` and are reviewed with `container-workload`.

Read `AGENTS.md`, relevant `docs/architecture/`, `docs/decisions/`, and
`docs/ci/` if present. Run commands from the repository root.

Create the owned output directory if it is absent before writing the first record. Link the evidence or verification record for any terminal status (`Verified`, `Reviewed`, `Approved`, `Complete`, `Accepted`, etc.); without evidence, keep the record `Draft` or `Blocked`.

## Artifact

Create `docs/iac/NNN-slug.md` with the next monotonic three-digit number, never
reused or overwritten.

```markdown
# IaC change NNN: <Stack or environment change>

## Status
Planned — YYYY-MM-DD (or Approved — YYYY-MM-DD / Applied — YYYY-MM-DD / Rolled back — YYYY-MM-DD / Superseded)

## Scope and ownership
<Accounts/projects, environments, regions, state backend, workspace, owner, tool version.>

## Planned changes
| Resource | Action (create/update/replace/delete) | Risk / blast radius | Data/access impact | Owner |
| --- | --- | --- | --- | --- |

## State and drift
<Remote state locking/backup, workspace isolation, plan artifact/digest, drift status, no state secrets in repo.>

## Approvals and execution gate
<Environment approver, reversibility record/gate, maintenance window, change freeze, rollback/restore plan.>

## Execution approval log
| Action / exact command | Target / environment | Approver + ref/time | Plan digest | Scope / expiry | Outcome |
| --- | --- | --- | --- | --- | --- |

## Verification
- [ ] Plan reviewed and destructive actions explicitly approved:
- [ ] Post-apply smoke/drift/health check evidence (recorded by execution owner):
- [ ] State/secret-bearing artifacts excluded from commits:
```

## Workflow

1. **Map the target.** Read architecture, environment topology, cloud/account
   boundaries, IAM/networking/data stores, and existing IaC modules. Confirm
   tool/version and state/workspace ownership; mark unknowns.
2. **Render and review the plan.** Run the repository's declared plan step in a
   safe, non-production context where possible; capture resource actions,
   replace/delete counts, diffs, and resource identity. Record state locking,
   remote state backup, workspace isolation, and drift status.
3. **Flag destructive/high-risk changes.** Any replace/delete, data-store
   change, public network exposure, IAM widening, or state move is high risk.
   Require explicit environment approval, a fresh `reversibility` gate for
   stateful/destructive actions, and a rollback/restore plan. Do not apply
   unplanned changes discovered after plan review.
4. **Protect state and secrets.** Treat state files, plan artifacts, kubeconfig/
   cluster credentials, provider caches, and generated credentials as
   secret-bearing; ensure they are ignored/redacted and never committed. Hand
   `.gitignore`/hygiene gaps to `hygiene`/`vcs`, secret/config review to
   `security`/`env-audit`.
5. **Prepare the execution handoff.** Do not run apply/destroy from this skill.
   Hand the exact plan artifact/digest, target environment, per-action approval
   requirement, and `reversibility` gate to `rollout`/`ci-cd-pipeline`; record
   the execution approval log (action, target, approver, ref/time, scope/expiry)
   and observed outcome. Prefer staged environment promotion (dev → staging →
   production) with independent approval per environment.
6. **Verify and close.** After the execution owner runs it, record
   post-apply smoke/drift/health checks; confirm actual resources match the
   approved plan and no unexpected diff remains. On failure, invoke the
   rollback/restore plan through `reversibility`; notify `incident` for active
   impact.
7. **Hand off.** Network/IAM/security changes → `security`; cost/region/capacity
   changes → `cost-review`; pipeline/policy → `ci-cd-pipeline`; health signals →
   `observability`; environment contract changes → `spec`/`adr`/`release`.
8. **Supersede stale plans.** A changed plan/state/workspace needs a new record;
   do not apply an old plan after drift.

## Guardrails

- Never commit state files, plan artifacts containing secrets, kubeconfig,
  provider credentials, or literal secret values.
- Never run apply/destroy from this skill; execution belongs to `rollout`/
  `ci-cd-pipeline` under explicit per-environment approval, a fresh plan digest,
  and an approved `reversibility` gate.
- Do not ignore destructive replace/delete actions because the plan summary is
  small; inspect resource-level actions.
- Do not share one workspace/state lock across unrelated environments/owners.
- Do not edit application source, `docs/specs/`, `docs/verification/`, or
  `docs/rollouts/` from this skill.

## Related skills

- `architecture` supplies topology/environment boundaries; `adr`/`spec` own
  durable platform choices and contract facts.
- `reversibility` gates destructive/stateful actions; `rollout` owns application
  deployment; `security`/`env-audit` review access/secrets/config exposure.
- `ci-cd-pipeline` runs plans/applies with approvals; `cost-review` reviews
  spend; `observability` verifies health; `incident` handles active failures.
