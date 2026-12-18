# Red evidence

Append-only red-check records written by `test` before a source change:

`docs/verification/red/<target>-<timestamp>.md`

Each record names the command, owning suite, tree state, first failing assertion,
and why the failure is valid red. Green verification reports remain under
`docs/verification/` and are owned by `dod`.
