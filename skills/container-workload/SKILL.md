---
name: container-workload
description: Use when a production container or orchestrator workload definition needs review — owns docs/workloads image digest pinning, non-root/security context, resource requests/limits, liveness/readiness/startup probes, network/config/secret mounts, autoscaling, and rollout settings; distinct from local devcontainer configuration.
metadata:
  version: "1.0.0"
  requires: "AGENTS.md"
---

# Container workload configuration

`devcontainer-config` configures local development containers. This skill owns
production container/orchestrator workload definitions and review under
`docs/workloads/NNN-slug.md` — image pinning, runtime security, probes,
resources, scaling, and safe rollout settings. It does not build images,
provision clusters, or deploy workloads. `implement` authors app workload
manifest diffs; `iac-change` owns infrastructure modules; this skill reviews
them and `rollout`/`iac-change` execute only after approval and `reversibility`.

Read `AGENTS.md`, relevant `docs/architecture/`, `docs/observability/`,
`docs/rollouts/`, and existing workload manifests. Run from repo root.

Create the owned output directory if it is absent before writing the first record. Link the evidence or verification record for any terminal status (`Verified`, `Reviewed`, `Approved`, `Complete`, `Accepted`, etc.); without evidence, keep the record `Draft` or `Blocked`.

## Artifact

Create `docs/workloads/NNN-slug.md` with the next monotonic three-digit number,
never reused or overwritten.

```markdown
# Workload review NNN: <Service / job>

## Status
Draft — YYYY-MM-DD (or Reviewed — YYYY-MM-DD / Superseded by NNN)

## Workload identity and placement
<Service/job, namespace/environment, image reference + digest, service account, owner.>

## Runtime security
<Non-root user/read-only filesystem, capabilities, seccomp/security context, network policy, secret/config mounts (names only), ingress exposure.>

## Resources and scaling
| Container / process | Requests | Limits | Replicas / autoscaling | Disruption budget | Owner |
| --- | --- | --- | --- | --- | --- |

## Health and lifecycle
<Readiness/liveness/startup probes, graceful shutdown/drain, startup timeout, migration/job ordering, rollout strategy/rollback.>

## Evidence and checks
<Manifest lint/validation, policy check, snapshot/diff, load/capacity evidence owner.>
```

## Workflow

1. **Identify workload contract.** Read architecture, specs, observability
   signals, and rollout plan. Confirm service/job purpose, environment, owner,
   and base image/digest; mark unknowns.
2. **Pin and minimize the image.** Require an immutable image digest for
   production, minimal base image, non-root user, read-only filesystem where
   possible, no privileged mode, no unnecessary capabilities, and no secrets in
   image layers/env/literals. Hand image/toolchain pinning and scanning to
   `deps`/`security`.
3. **Constrain exposure and mounts.** Define network policies/ingress exposure,
   service account permissions, and config/secret mounts by reference (never
   literal values). Route IAM/runtime security review to `security`, cloud/IaC
   to `iac-change`.
4. **Set resources, scaling, and disruption.** Define CPU/memory requests and
   limits, replica/autoscaling bounds, disruption budget, and queue/backpressure
   expectations with `performance`/`cost-review`; do not guess capacity without
   owner input.
5. **Define probes and graceful lifecycle.** Add readiness/liveness/startup
   probes for the real signal, graceful shutdown/drain, startup timeout, and
   job/migration ordering. Hand health signals to `observability`, migration
   ordering to `migration`, rollout/rollback strategy to `rollout`.
6. **Validate manifests.** Run the repo's manifest lint/policy/validation
   commands; record checks or `blocked` (missing tool/cluster). Hand pipeline
   enforcement to `ci-cd-pipeline`.
7. **Verify and supersede.** Review changes with plan/diff evidence where
   available; this skill never applies or deploys. Record observed execution
   evidence from the owner and supersede records when workload settings change.

## Guardrails

- Do not run privileged containers, add broad capabilities, mount host paths/
  secrets, or grant broad service-account permissions without explicit
  `security` review and approval.
- Do not use mutable image tags for production or literal secrets in env/
  manifests; pin by digest and reference secrets by name.
- Do not omit probes/graceful shutdown or set unbounded resources/autoscaling
  without an owner and capacity evidence.
- Never apply or deploy from this skill; actual execution is only `rollout`/
  `iac-change` after approval and a `reversibility` gate. Do not edit
  application source, manifests, cluster state, `docs/specs/`, or verification
  records here.
- Do not treat local `devcontainer-config` settings as production hardening.

## Related skills

- `iac-change` owns cluster/cloud resources; `devcontainer-config` is local dev;
  `rollout` owns deployment execution/rollback.
- `performance`/`cost-review` own capacity and spend; `observability` owns
  probes/signals; `security`/`deps` own runtime/image/supply-chain review.
- `ci-cd-pipeline` enforces manifest checks; `migration` orders jobs/schema changes.
