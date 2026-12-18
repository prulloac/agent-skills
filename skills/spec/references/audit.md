# Spec audit checklist

Run top to bottom. Report each finding with severity, evidence, and a proposed
fix; do not edit unless asked.

1. **Identity** — filename is `NN-slug.md`, H1 is `# Spec NN: <Title>`, and the
   numbers agree.
2. **Status** — `## Status` exists and is `Draft`, `Accepted`, `Implemented`, or
   `Superseded by Spec NN`.
3. **Shape** — Goal, Non-goals, Contract (when cross-process), Definition of
   Done, and Open questions are present.
4. **Paths** — every referenced path exists, or is labeled planned and linked to
   a backlog ID.
5. **Ports** — every port matches the value the repo documents; any other value
   states why.
6. **Env** — every variable is in `.env.example` or is internal to the toolchain
   or a test script.
7. **Events** — names match the shared contract module, and the order is
   documented.
8. **Auth** — the health route is open; every data route requires a credential.
9. **DoD** — each line is a command or an observable result. Reject "works
   correctly", "robust", "as expected", and other unfalsifiable wording.
10. **Decisions** — no contradiction with an accepted record in
    `docs/decisions/`; relevant ADRs are linked.
11. **Duplication** — the spec does not restate the backlog; it links to it.
12. **Status credibility** — `Implemented` only with verification evidence;
    otherwise `Draft` or `Accepted`. `In review` is a backlog row state, not a
    spec status.
13. **Ownership** — when an `## Ownership` table is present, slices have
    repository-relative paths that do not overlap, Symbols list the shared
    names a slice may change, and shared artifacts are marked `serialized:`.

## Severity

- **blocker** — another agent would implement the wrong contract.
- **drift** — the spec and the code disagree.
- **gap** — missing non-goal, DoD item, or open question.
- **style** — numbering, headings, or links.

## Common drift

- Paths that no longer match the layout `AGENTS.md` documents.
- Older event names or a different event order.
- Ports other than the documented values.
- Env aliases presented as the canonical names.
- DoD items that predate the verification scripts and cannot be run.
