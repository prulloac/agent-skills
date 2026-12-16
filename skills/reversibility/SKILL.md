---
name: reversibility
description: Classify an action by what it costs to undo, take a checkpoint, write the rollback, and rehearse it before running; use when a command deletes, overwrites, force-pushes, migrates state, rotates a credential or publishes.
metadata:
  version: "1.0.0"
  requires: "docs/rollbacks"
---

# Reversibility

An action is priced by what it costs to undo, not by how fast it runs. This
skill classifies the action, takes a checkpoint, writes the undo path, and for
stateful changes proves the undo works before the action runs. It owns
`docs/rollbacks/` and never performs the action itself; the owning skill still
runs the command.

Run commands from the repository root.

## When it applies

Trigger on the action, not on the tool:

| Action | Class |
| --- | --- |
| delete or overwrite files, rewrite a generated artifact | `file` |
| force-push, reset `--hard`, clean `-fd`, rewrite a shared branch | `history` |
| schema change, data migration, backfill, bulk update | `state` |
| rotate a token, replace a key, widen a permission scope | `access` |
| publish, tag, deploy, send, install into a live profile | `external` |

Skip it when a branch, a commit or a copy already undoes the change, and say so
in one line. Do not skip it because the action looks small.

## Classes

| Class | Undo cost | Required before running |
| --- | --- | --- |
| `file` | low while tracked | exact paths listed; a branch, trash or copy outside the tree |
| `history` | none once pushed | backup ref and named branch; confirmation nobody holds the old tip |
| `state` | none | dump or snapshot; dry run on realistic data; an executed rollback |
| `access` | none; the old secret is already invalid | overlap window; the replacement credential ready to use |
| `external` | none | staging rehearsal; a named approver; the withdrawal message written |

A checkpoint that is deleted in the same pass as the action is not a checkpoint.

## Workflow

1. **Classify.** Name the exact command or operation, its class, and what it
   destroys. If it spans two classes, take the stricter one.
2. **Checkpoint.** Take the cheapest checkpoint that makes the undo real: a
   branch, a dump, a copy outside the tree, a second credential. Record where it
   lives and when it expires.
3. **Write the undo path.** Numbered commands in order, ending with the check
   that proves the undo worked. Prose is not a rollback.
4. **Rehearse.** For `state` and `external`, run the undo on realistic data in a
   throwaway environment. Record timings and reconciled counts. Never rehearse
   on production data.
5. **Gate.** Assign a verdict below. An irreversible class without the required
   verdict is `blocked`, not "probably fine".
6. **Record.** Write `docs/rollbacks/NNN-slug.md` from
   [references/template.md](references/template.md). Create the directory if it
   is absent.
7. **Run, then verify.** Only after the gate. Confirm the result and that the
   checkpoint still exists; delete the checkpoint only once the change is
   accepted.

## Verdicts

Exactly one:

- `reversible` — the undo is trivial or already proven; no checkpoint needed.
- `checkpointed` — irreversible, with a named checkpoint and a written undo.
  Allowed for `file` and `history`.
- `rehearsed` — the undo ran on realistic data. Required for `state` and
  `external`.
- `no-return` — the user accepted the loss with the blast radius named. Never
  inferred from silence, a partial answer or an unrelated reply; use the
  `interview` skill.

## Guardrails

- Never classify your own action as reversible to skip the checkpoint.
- Never run a destructive action unattended, in a loop, or behind a retry.
- Never edit `docs/verification/`, `docs/decisions/` or `docs/BACKLOG.md`; link
  them instead.
- Do not use this skill to bypass `vcs`, `hygiene` or `release`; it adds the gate
  those owners lack and does not replace their rules.
- Do not delete, renumber or rewrite an earlier rollback record. Add a new one.
- An undo that never ran is a plan, not evidence. For `state` and `external`,
  report `written only` and keep the gate at `blocked`.

## Report

```text
reversibility: <action> — <class> / <verdict>
  destroys   <what is lost, and who depends on it>
  checkpoint <branch|dump|copy|credential> — <path or id>, expires <when>
  undo       <command> — <rehearsed on X | written only>
  sign-off   <user and date | none>
```
