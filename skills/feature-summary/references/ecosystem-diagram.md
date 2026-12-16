# Feature documentation ecosystem

`feature-summary` documents a capability for users and stakeholders. It does not
own the contract or verification.

```text
backlog (queue, priority)
    │
    ▼
spec (goal, non-goals, contract, DoD)
    │
    ├──► implement (red check → smallest change)
    │        │
    │        └──► test / quality (capability suite, review pass)
    │                 │
    │                 └──► dod (verification record)
    │
    └──► feature-summary (user-facing summary, configuration, reference)
```

| Skill | Role | Input | Output |
| --- | --- | --- | --- |
| `backlog` | Queue and priority | idea or defect | one-line item, spec link |
| `spec` | Plan of record and contract | backlog item | goal, non-goals, contract, DoD |
| `implement` | Source change | accepted spec | smallest code change + checks |
| `test` / `quality` | Capability check and review | spec DoD | suites, review findings |
| `dod` | Verification evidence | green run | `docs/verification/` record |
| `feature-summary` | User-facing documentation | spec + working capability | `summary.md` (+ optional docs) |

Directory layout for this skill:

```text
docs/features/<feature-name>/
├── summary.md
├── configuration.md   (optional)
└── reference.md       (optional)
```

In spec-driven repos the contract lives in `docs/specs/` and evidence in
`docs/verification/`; never duplicate those artifacts here.
