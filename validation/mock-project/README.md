# Mock project

A throwaway consumer of the `agent-skills` catalogue, used only by the
validation image. It exists so the skills can be exercised against a repository
that has the artifacts they expect — a backlog, specs, ADRs, a changelog, an
env template and named gates — without touching a real project.

This is not a product. Do not ship it, publish it, or treat its checks as a
model for a real repository.

## Quick start

```bash
npm test          # capability suite
npm run verify    # all gates, writes docs/verification/
```

`AGENTS.md` is the contract: it lists the gates and the layout the skills are
told to read. If a skill tells an agent to run "the repository's docs audit", it
means `npm run audit:docs` here.
