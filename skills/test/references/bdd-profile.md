# BDD profile for behavior tests

Harvested from the retired Weave `bdd-tester`. Navi's `test` and `implement`
skills own red-first check creation; this profile records the Weave SDD → BDD
artifact conventions.

## Scenario document

Write Given/When/Then scenarios in `docs/bdd/<feature-id>.md` for:

- the happy path;
- empty and missing data;
- invalid input and exit codes;
- deterministic ordering;
- calibration or ranking expectations where relevant.

```markdown
## Feature: <name>

### Scenario: <observable behavior>
- **Given** ...
- **When** ...
- **Then** ...
```

## Failing Go tests

Map scenarios to the owning package before implementation:

| Layer | Test file |
| --- | --- |
| contract | `contract/v1/types_test.go` |
| engine/conformance | `engine/conformance_test.go` |
| search/calibration | `engine/search/*_test.go` |
| CLI | `cmd/weave/main_test.go` |
| parser/cache | `engine/okf/*_test.go` |

Run the narrow test, confirm the failure is behavioral (not a compile/import
error), keep the command and first failing line for the handoff, then implement.
