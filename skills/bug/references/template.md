# Bug NNN: <Title>

- Status: Open — YYYY-MM-DD
- Severity: S2
- Area: <lowercase-kebab-case, same vocabulary as the backlog>
- Backlog: <NAV-NNN, or — until the item is captured>

## Summary

<One paragraph: what happens, to whom, how often, and why it matters.>

## Steps to reproduce

1. <Starting state: app running, which overlay, which model.>
2. <Exact action: keystroke, click, message, or command.>
3. <Observed result.>

Repro rate: <N/M attempts, or "not reproduced yet">.

## Expected

<What should happen, and the spec, ADR, or backlog item that says so. Link it.>

## Actual

<What happens instead. Exact error text, SSE event order, coordinates, or exit
code. Do not paraphrase a message you have not seen.>

## Environment

<The diagnostics bundle from `npm run bug:diagnostics`, pasted verbatim. If a
long log tail was stored separately, name that file here.>

## Evidence

<Log lines, screenshots, SSE traces, SQLite rows, console output. Link files
stored next to this report. Quote only redacted content.>

## Blast radius

<Which surfaces are affected: overlay UI, sidecar, Rust bridge, shared contract,
OS actions. What still works. Any workaround the user has.>

## Suspected cause

- Hypothesis: <one sentence>
- Falsified by: <the observation that would disprove it>
- Status: unverified | confirmed | rejected

Delete this section when there is no evidence; do not guess.

## History

| Date | Change | By |
| --- | --- | --- |
| YYYY-MM-DD | Report created | <user or agent> |
