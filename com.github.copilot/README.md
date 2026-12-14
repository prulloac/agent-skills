# GitHub Copilot extension namespace

Copilot-specific components for the `agent-skills` Agent Plugins package live
here under the `com.github.copilot` namespace. Portable skills remain in
`../skills/` and the portable MCP configuration in `../mcp.json`.

- `commands/` — Copilot prompt files (`*.prompt.md`) for creating and syncing skills.

Other clients ignore this directory, as required by Agent Plugins 1.0.0.
