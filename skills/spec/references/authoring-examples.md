# Specification authoring examples

Harvested from the retired `feature-breakdown` and `spec-writer` skills. The
`spec` skill owns the contract; this file supplies examples and a Weave profile.

## Task and acceptance criteria example

Use this shape only when a spec needs an implementation task list; the navi
`spec` body stays focused on goal, non-goals, contract, design and DoD.

```markdown
## Task [N]: [Task title]

**Component**: [component]
**Dependencies**: [task IDs or "None"]
**Acceptance criteria**:
- [ ] GET /users/:id returns 200 with a profile when the user exists
- [ ] GET /users/:id returns 404 when the user does not exist
- [ ] The response schema matches `contract/v1/schema`
**Implementation notes**: [constraints and patterns]
**Effort**: Small | Medium | Large
```

Acceptance criteria are behavior-focused, independently verifiable and free of
implementation detail. "Works correctly" is not a criterion; a status code, a
shape, an exit code or a recorded observation is.

## Requirement-to-task traceability

| Spec requirement | Tasks | Validation |
| --- | --- | --- |
| R1: ... | T1, T4 | capability suite, manual check |
| R2: ... | T2 | unit test for pure branch logic |

Every spec requirement should map to at least one task/check. A task with no
requirement should be questioned; a requirement with no check is an open gap.

## Sizing and sequencing

- **Small** — half a day or less, one concern, one owner.
- **Medium** — about a day, multiple touchpoints but one seam.
- **Large** — needs a spec and probably a split; never hide a large task inside a
  single backlog row.

Dependency and critical-path notes belong in the backlog row's `Deps` cell or in
`backlog/references/sequencing.md`; dispatch mechanics belong to `parallel`.
