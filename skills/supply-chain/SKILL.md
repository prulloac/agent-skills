---
name: supply-chain
description: Use when a release, dependency change, container image, or build pipeline needs supply-chain assurance — owns docs/supply-chain SBOM, signing/provenance/attestation, dependency trust, disclosure and audit-evidence records; hands enforcement to deps/security/ci-cd-pipeline/release.
metadata:
  version: "1.0.0"
  requires: "AGENTS.md"
---

# Supply-chain assurance

`deps` owns dependency declarations and vulnerability/license triage; `security`
owns exposure review; `release` owns readiness. This skill owns the assurance
artifact `docs/supply-chain/NNN-slug.md` — SBOM/provenance, artifact signing,
dependency trust, disclosure workflow, and audit evidence. It does not replace
those owners or apply dependency upgrades itself.

Create the owned docs directory if absent. Read `AGENTS.md`,
`docs/architecture/`, `docs/ci/`, release preflight evidence, and
existing `docs/supply-chain/` records if present. Run from repo root.

## Artifact

Create `docs/supply-chain/NNN-slug.md` with the next monotonic three-digit number,
never reused or overwritten.

```markdown
# Supply-chain record NNN: <Release / artifact / dependency surface>

## Status
Draft — YYYY-MM-DD (or Verified — YYYY-MM-DD / Blocked — reason / Superseded)

## Scope and owners
<Artifacts/images/packages/builds, owners, version/digest, environments, evidence links.>

## SBOM and provenance
<SBOM path/format/version and generation command; provenance/attestation/signing identity; build runner/trust; base-image/toolchain pinning.>

## Dependency trust
<New or changed dependencies, source/provenance, install scripts, maintainer/typosquatting risk, integrity/lockfile status, vulnerability/license triage links.>

## Verification and evidence
| Control | Evidence / command | Result | Owner |
| --- | --- | --- | --- |
| SBOM generated/verified | | | |
| Artifact signed/verified | | | |
| Vulnerability triage current | | | |
| License/attestation review | | | |

## Disclosure and audit evidence
<Private vulnerability-report channel/owner/SLA, coordinated disclosure record, approval/evidence retention link, waiver owner/date.>

## Residual risk and open questions
<Unresolved trust gaps, missing signatures, unverified dependencies, owners/dates.>
```

## Workflow

1. **Set scope and owners.** Identify artifacts, images, packages, build
   pipelines, dependency surfaces, and releases in scope; record owners,
   versions/digests, and relevant architecture/CI/release links.
2. **Generate and verify SBOM.** Use the repository's declared tooling to
   generate an SBOM for the artifact/release; record path/format/version,
   generation command, and verification result or `blocked`. Do not invent
   dependency contents; hand manifest/lockfile changes to `deps`.
3. **Record provenance and signing.** Document artifact/image signing,
   provenance/attestation identity, build runner/trust boundary, and
   base-image/toolchain pinning. If signing/attestation tooling is absent, record
   `blocked` with the missing capability/owner rather than claiming assurance.
4. **Review dependency trust.** Review new/changed dependencies for provenance,
   install scripts, maintainer/typosquatting risk, lockfile/integrity status,
   vulnerability triage, and license obligations; hand fixes/triage to
   `deps`/`security`. Do not approve an unexplained dependency.
5. **Define disclosure and audit evidence.** Document the private
   vulnerability-report channel/owner/SLA, severity/embargo/advisory workflow,
   coordinated patch/release handoff, approval trail, and evidence retention
   link. Active exposure/breach goes to `security`/`incident`.
6. **Hand off gates.** CI enforcement/SBOM/signing steps → `ci-cd-pipeline`;
   release preflight evidence → `release`; required checks → `test`/`dod`;
   dependency/license remediation → `deps`; runtime exposure → `security`;
   approval/withdrawal → `rollout`/`reversibility`.
7. **Verify and supersede.** Mark `Verified` only with linked evidence for the
   claimed controls; record residual risk/waiver owner/date; supersede on new
   release/artifact/dependency surface.

## Guardrails

- Do not claim SBOM/signature/provenance assurance without recorded tool
  evidence; missing tooling/credential is `Blocked`.
- Do not store signing keys, tokens, registry credentials, or private SBOM
  secrets in the record; reference secret owners by name only.
- Do not treat a dependency audit as complete if native/container/toolchain
  layers are unexamined; mark coverage gaps.
- Do not ignore an unexplained new dependency, install script, or unverified
  source; require owner review.
- Do not edit application source, manifests/lockfiles, `docs/specs/`,
  `docs/verification/`, or release artifacts from this skill.

## Related skills

- `deps` owns dependency/lockfile/license/vulnerability triage; `security` owns
  exposure/secret/disclosure risk; `release` consumes supply-chain evidence.
- `ci-cd-pipeline` enforces build/SBOM/signing steps and runner trust;
  `container-workload`/`iac-change` own image and infrastructure pinning.
- `incident` handles active exposure/breach; `reversibility`/`rollout` gate
  publishing/withdrawal.
