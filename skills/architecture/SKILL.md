---
name: architecture
description: Use when a system needs a current-state map or a target architecture baseline before spec, migration, or implementation — records components, boundaries, entry points, data stores, integration seams, deployment topology, NFR budgets, risks, and discrepancy logs under docs/architecture; hands durable choices to adr.
metadata:
  version: "1.0.0"
  requires: "AGENTS.md, docs/architecture"
---

# Architecture

Architecture knowledge is usually trapped in code and conversations. This skill
owns `docs/architecture/` — numbered system maps and target architecture
baselines. It does not choose durable decisions for the user; accepted choices
land through `adr`, and feature contracts land through `spec`.

Use the **as-is** mode before refactors, migrations, or legacy changes. Use the
**to-be** mode before a new system or cross-cutting change needs a baseline.

Read `AGENTS.md`, relevant `docs/discovery/`, `docs/specs/`,
`docs/decisions/`, and `docs/BACKLOG.md` before writing. Run commands from the
repository root.

## Artifact

Create `docs/architecture/NNN-slug.md` with the next monotonic three-digit
number, never reused or overwritten. State the mode and evidence basis.

```markdown
# Architecture NNN: <System or change>

## Status
Draft — YYYY-MM-DD (or Accepted — YYYY-MM-DD / Superseded by Architecture NNN)

## Mode
As-is map | To-be baseline

## Scope and evidence
- Baseline commit/date (as-is):
- Evidence method:
- Last verified:
- Paths, modules, services, data stores, environments inspected; what was not inspected.

## Components and entry points
| Component | Responsibility | Entry points | Owners / boundaries | Basis (observed/inferred/proposed) |
| --- | --- | --- | --- | --- |

## Dependencies and data flow
- <Component A> → <Component B>: <contract, protocol, data, sync/async>
- Data stores / state: <what owns each, retention/backup notes>

## Integration seams and contracts
| Seam | Current contract | Source of truth | Change risk |
| --- | --- | --- | --- |

## Deployment and environment topology
<Environments, runtime/process boundaries, external dependencies, config ownership.>

## NFR budgets and constraints
<Latency/throughput/availability/security/privacy/cost targets or unknowns.>

## Risks and discrepancies
| Finding | Evidence | Risk | Owner / next skill |
| --- | --- | --- | --- |

## Decisions to record
- <Durable choice not yet decided> → hand to `adr`.

## Open questions
- [ ] <Question and who can answer it.>
```

## Workflow

1. **Choose the mode.** As-is maps what exists; to-be derives a baseline from an
   accepted product brief, spec, or architecture question. Do not mix them
   without labelling which claims are observed, inferred, or proposed.
2. **Map the current system.** For as-is work, read the code, entry points,
   dependency manifests, data schemas, configuration surfaces, tests, and
   repository gates. Record the baseline commit/date, evidence paths, last
   verified date, and what you did not inspect.
3. **Draw boundaries.** Identify components, ownership, data stores, integration
   seams, trust boundaries, and contracts. Label each claim `observed`,
   `inferred`, or `proposed`. Keep the view at the level needed for the decision;
   do not dump file listings.
4. **Surface NFRs and risks.** Name performance, availability, security,
   privacy, cost, operability, and migration constraints. Mark unknowns rather
   than inventing targets.
5. **Propose the target, do not decide it.** For to-be work, list candidate
   choices and consequences; hand each durable choice to `adr` through the user
   or `interview`. Do not edit `docs/decisions/`.
6. **Hand off.** Durable choices → `adr`; product/feature contract → `spec`;
   phased system change → `migration`; security/threat review → `security`;
   new repository/delivery scaffolding → `project-bootstrap` plus `backlog`/
   `implement`/`vcs`; implementation → `implement`.
7. **Accept, refresh, or supersede.** Mark a map `Accepted` when the owner
   confirms its scope/claims; when code moves, update the as-is map with a new
   dated note or write a superseding map and point the old one at it instead of
   silently rewriting history.

## Guardrails

- Do not edit application source, `docs/specs/`, `docs/decisions/`,
  `docs/BACKLOG.md`, or `docs/verification/` from this skill.
- Do not invent architecture decisions, constraints, or NFR targets; mark them
  as proposed or open questions.
- As-is maps are read-only with respect to code; if the map exposes a defect,
  report it to `bug`/`backlog`.
- Do not include secrets, credentials, exact personal data, or unredacted
  internal endpoints in diagrams or tables.
- Prefer one clear map over a document dump; keep implementation detail in
  code and contract values in `spec`.

## Related skills

- `adr` records accepted durable choices; `spec` records the current concrete
  contract values.
- `migration` turns a target architecture or compatibility need into a phased,
  reversible plan; `security` handles threat/design risk review.
- `product-discovery` and `user-research` supply validated needs; `review`
  checks implementation against the architecture and contract.
