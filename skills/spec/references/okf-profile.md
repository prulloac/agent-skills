# OKF profile for specifications

Harvested from a retired spec-writing workflow. The base `spec` skill remains
authoritative; this profile records knowledge-repo conventions.

## Target

```text
../<knowledge-repo>/specs/<feature-id>.md
```

## OKF frontmatter

```markdown
---
type: specification
title: "Feature Name Specification"
description: "Feature boundary and contract."
tags:
  - "specification"
  - "contract"
generated:
  by: <producer>/<version>
  at: "YYYY-MM-DDTHH:MM:SSZ"
status: draft
---
```

Required sections: Overview (including non-goals), Contracts, Behavior, Data
Flow, Validation and Errors, Testing, Acceptance Criteria.

## Profile-specific steps

1. Read `<knowledge-repo>/STYLE.md` and `<knowledge-repo>/specs/README.md`.
2. Prefer the repo's own type definitions and JSON examples over UI framework
   props.
3. If the change affects a scored or ranked behavior, specify weights,
   thresholds, top-K and the metric, and do not fall below the committed
   baseline.
4. Cross-link related specs and architecture docs.
5. Register the spec in `<knowledge-repo>/specs/README.md`; for roadmap work add
   the Feature Register row in `ROADMAP.md` and the backlog row.
6. Pause for explicit user approval before scenario or implementation work.

If the target repo has no knowledge corpus, ignore this profile and use the host
repo's own spec location and pipeline rules.
