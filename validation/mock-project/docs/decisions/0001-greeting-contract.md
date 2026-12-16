# ADR 0001: Resolve the greeting prefix at call time

## Status

Accepted — 2026-12-01

## Context

The prefix comes from `GREETING_PREFIX`. Reading it once at import time makes it
invisible to a test that sets the variable after the module loads, and it hides
the default from anyone reading the call site.

## Decision

Resolve the prefix inside `greet()`, defaulting to `hello` when the variable is
unset or empty.

## Consequences

- Tests can set the variable per case without re-importing.
- Every call reads `process.env`, which is cheap here and measurable if the call
  ever moves into a hot loop. Caching is a separate backlog item, not a silent
  change to this contract.
- The env audit sees one reader for the variable, which keeps `.env.example`
  honest.
