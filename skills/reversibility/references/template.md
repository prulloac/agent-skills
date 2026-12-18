# NNN: <Action>

- **Gate status:** `open` | `blocked` | `approved`
- **Verdict:** `pending` | `reversible` | `checkpointed` | `rehearsed` | `no-return`
- **Date:** YYYY-MM-DD
- **Class:** `file` | `history` | `state` | `access` | `external`
- **Approver:** <named approver for `external`, otherwise —>
- **Related:** <spec, ADR, backlog ID>

## Action

<The exact command or operation, and the environment it targets.>

## Destroys

<What is lost if the action goes wrong, and who depends on it.>

## Checkpoint

<The branch, dump, copy or replacement credential, with its path or id. State
when it expires or is deleted.>

## Undo

<Numbered commands, in order. End with the check that proves the undo worked.>

## Rehearsal

<Where the undo ran, on what data, with timings and reconciled counts. Write
`not run` and the reason for classes that do not require it.>

## Sign-off

<The user's explicit acceptance for `no-return`; otherwise `—`. For `external`,
name the approver and approval date here as well as in the header.>
