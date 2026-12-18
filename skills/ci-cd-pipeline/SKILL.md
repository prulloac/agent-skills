---
name: ci-cd-pipeline
description: Use when CI/CD pipeline definitions need design, hardening, or review — owns docs/ci triggers, concurrency, least-privilege permissions, required checks, caching, artifact handoff, environment approvals, runner trust, and federated cloud auth; calls the repository verification runner instead of duplicating suites.
metadata:
  version: "1.0.0"
  requires: "AGENTS.md"
---

# CI/CD pipeline

A pipeline is executable policy: who runs what, with which permissions, on which
events, and what blocks a merge or release. This skill owns `docs/ci/NNN-slug.md`
— CI/CD pipeline designs and hardening evidence. It does not own test suites
(`test`), release versioning (`release`), deployment execution (`rollout`), or
infrastructure resources (`iac-change`).

Read `AGENTS.md`, `docs/verification/`, `docs/specs/`, and existing CI config.
Run commands from the repository root.

Create the owned output directory if it is absent before writing the first record. Link the evidence or verification record for any terminal status (`Verified`, `Reviewed`, `Approved`, `Complete`, `Accepted`, etc.); without evidence, keep the record `Draft` or `Blocked`.

## Artifact

Create `docs/ci/NNN-slug.md` with the next monotonic three-digit number, never
reused or overwritten.

```markdown
# CI/CD pipeline NNN: <Repository or workflow family>

## Status
Draft — YYYY-MM-DD (or Active — YYYY-MM-DD / Superseded by NNN)

## Trigger and concurrency
- Workflow path / last reviewed commit:
- Events/branches/tags, path filters, draft/merge behavior, `pull_request_target`/untrusted PR policy:
- Concurrency group/cancel policy, consent needed before credentialed/network runs:

## Jobs and required checks
| Job | Trigger | Command / runner | Required check name | Timeout | Cache/artifact | Owner |
| --- | --- | --- | --- | --- | --- | --- |

- Third-party actions/plugins pinned by digest/SHA:
- Self-hosted runner exposure/trust:
- OIDC/cloud identity claim scope, workflow token permissions, protected environments/approvers:

## Permissions and trust
<Workflow token permissions, environment approvals, runner trust, federated/cloud auth, secret references (names only), untrusted PR policy.>

## Environment approvals and deployment handoff
<Protected environments, approvers, artifact promotion, handoff to rollout; no deployment unless approved.>

## Evidence and failure handling
<Status checks, retries/flaky policy, logs/redaction, branch protection mapping, rollback of bad config.>
```

## Workflow

1. **Inventory required gates.** Read `AGENTS.md`, the verification runner's
   suite registry, release preflight, and branch protection intent. Map each
   required check to an existing runner command; do not duplicate suite lists in
   pipeline YAML.
2. **Design triggers and concurrency.** Specify push/pull-request/tag/manual
   triggers, path filters, draft behavior, concurrency group and cancellation,
   and timeouts. Avoid duplicate runs or unbounded fan-out.
3. **Harden permissions and triggers.** Default to read-only token permissions;
   grant the minimum per job/environment. Pin third-party actions/plugins by
   digest/SHA. Treat `pull_request_target` and untrusted PR title/body/head code
   as injection boundaries; never run untrusted code with secrets/write tokens.
   Use protected environments and named approvals for deploys/publishes; scope
   OIDC/cloud claims to repository/environment; restrict self-hosted runners on
   public repos. Prefer short-lived federated identity over long-lived keys.
   Never echo secrets or expose them to untrusted PRs; ask before triggering
   credentialed or network workflow runs.
4. **Plan caching and artifacts.** Cache dependency/tool directories with
   invalidation keys; hand artifact identity/digest between jobs; avoid caching
   secrets or untrusted build outputs. Ask before network/install jobs.
5. **Define check and failure policy.** Mark required status checks, explain
   retry/flaky policy (do not silently retry to hide fails), redact logs, and
   bound timeout/retention. A skipped or blocked gate is visible, not green.
6. **Hand off.** Required test commands → `test`/`dod`; release/publish jobs →
   `release`/`rollout`; infrastructure/identity → `iac-change`/`security`;
   environment/config → `env-audit`; dependency/toolchain caching → `deps`;
   cost/runner spend → `cost-review`.
7. **Verify and review.** Lint/validate the pipeline config where the repo has
   tooling; record evidence or `blocked` (no runner/credential). Test a safe
   branch/PR path; request `security` review for permission or trust-boundary
   changes. Supersede the record when workflow behavior changes.

## Guardrails

- Do not grant broad/write-all workflow permissions, store long-lived cloud
  keys, or expose secrets to fork/untrusted pull-request jobs.
- Do not deploy, publish, or tag from CI without the protected-environment/
  approval policy and the `release`/`rollout`/`reversibility` handoff.
- Do not duplicate suite definitions outside the runner registry; do not use
  silent retries to mask flakiness.
- Do not place secrets, tokens, personal data, or unredacted logs in workflow
  files, artifacts, or evidence; use secret references and redaction.
- Do not edit application source, `docs/specs/`, `docs/verification/`, or
  `docs/rollouts/` from this skill.

## Related skills

- `test`/`dod` own suites and evidence; `quality` owns the baseline; `release`/
  `rollout` own versioning/publishing/deploy approval.
- `iac-change` owns infrastructure resources and cloud identity; `security`
  reviews permissions/trust; `env-audit` reviews env/config surfaces.
- `deps` owns lockfiles/toolchains; `cost-review` tracks runner/infrastructure
  spend; `devcontainer-config` is local dev only.
