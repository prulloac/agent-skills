# SemVer and Keep a Changelog quick reference

The `release` skill owns version fields, approval and preflight readiness; external tag/publish/deploy execution is handed to `rollout` and gated by `reversibility`. This reference covers classification only.

## Semantic Versioning

- **MAJOR** — incompatible contract or behavior change (ports, event
  names/order, auth, shared types, a removed skill/artifact).
- **MINOR** — backward-compatible capability or completed spec.
- **PATCH** — fixes and tooling only.

## Keep a Changelog categories

| Category | Use for |
| --- | --- |
| **Added** | new features/capabilities |
| **Changed** | behavior changes in existing functionality |
| **Deprecated** | soon-to-be-removed functionality |
| **Removed** | removed features/skills/artifacts |
| **Fixed** | bug fixes |
| **Security** | vulnerability fixes, secret-handling changes |

Shape:

```markdown
## [Unreleased]

### Added
- ...

## [1.0.0] - YYYY-MM-DD
```

Derive entries from merged work and `Done` rows; do not invent entries. For this
plugin repo, retiring a skill or moving its ID is a breaking change.
