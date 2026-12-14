# Weave profile for specifications

Harvested from the retired Weave `spec-writer` skill. The base `spec` skill
remains authoritative; this profile records the Weave workspace conventions.

## Target

```text
../weave-docs/specs/<feature-id>.md
```

## OKF frontmatter

```markdown
---
type: specification
title: "Feature Name Specification"
description: "Feature boundary and contract."
tags:
  - "specification"
  - "go"
generated:
  by: <producer>/<version>
  at: "YYYY-MM-DDTHH:MM:SSZ"
status: draft
---
```

Required sections: Overview (including non-goals), Contracts, Behavior, Data
Flow, Validation and Errors, Testing and Calibration, Acceptance Criteria.

## Weave-specific steps

1. Read `../weave-docs/STYLE.md` and `../weave-docs/specs/README.md`.
2. Prefer Go types and JSON examples over Astro/TypeScript props.
3. If ranking changes, specify weights, thresholds, top-K and the calibration
   metric; `TestCalibration` must not fall below the committed baseline.
4. Cross-link related specs and architecture docs.
5. Register the spec in `../weave-docs/specs/README.md`; for roadmap work add
   the Feature Register row in `ROADMAP.md` and the backlog row.
6. Pause for explicit user approval before BDD or implementation.

If the target repo is not Weave, ignore this profile and use the host repo's own
spec location and pipeline rules.
