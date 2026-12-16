# BDD profile for behavior tests

Harvested from a retired BDD workflow. The `test` and `implement` skills own
red-first check creation; this profile records the spec-driven → BDD artifact
conventions.

## Scenario document

Write Given/When/Then scenarios in `docs/bdd/<feature-id>.md` for:

- the happy path;
- empty and missing data;
- invalid input and exit codes;
- deterministic ordering;
- scored or ranked expectations where relevant.

```markdown
## Feature: <name>

### Scenario: <observable behavior>
- **Given** ...
- **When** ...
- **Then** ...
```

## Failing tests

Map scenarios to the owning layer before implementation:

| Layer | Where the test lives |
| --- | --- |
| shared contract | beside the contract module |
| service / integration | the suite that boots the service |
| domain logic | beside the module under test |
| CLI / entry point | the entry point's test |
| parser / cache | beside the parser |

Run the narrow test, confirm the failure is behavioral (not a compile/import
error), keep the command and first failing line for the handoff, then implement.
