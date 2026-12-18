---
name: reversibility
description: Use when an action deletes, overwrites, force-pushes, migrates state, rotates a credential, publishes, tags or deploys — classifies undo cost, sets a gate status, takes a checkpoint, writes the rollback, and rehearses it before the action runs.
metadata:
  version: "1.0.0"
  requires: "docs/rollbacks"
---

# Reversibility

An action is priced by what it costs to undo, not by how fast it runs. This
skill classifies the action, takes a checkpoint, writes the undo path, and for
stateful changes proves the undo works before the action runs. It owns
`docs/rollbacks/` and never performs the action itself; the owning skill still
runs the command only after the gate is `approved`.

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

Skip it only when an existing branch, commit, or named copy already undoes the
change; say which one and why in one line, and do not write a `docs/rollbacks/`
record. Do not skip because the action looks small. If you record a rollback,
always write the record under `docs/rollbacks/` using the next monotonic `NNN`
(never reuse or overwrite an older number).

## Classes

| Class | Undo cost | Required before running |
| --- | --- | --- |
| `file` | low while tracked | exact paths listed; a branch, trash or copy outside the tree |
| `history` | none once pushed | backup ref and named branch; confirmation nobody holds the old tip |
| `state` | none | dump or snapshot; dry run on realistic data; an executed rollback |
| `access` | none; the old secret is already invalid | overlap window; the replacement credential ready to use |
| `external` | none | staging rehearsal; a named approver; the withdrawal message written |

A checkpoint that is deleted in the same pass as the action is not a checkpoint.
Keep gate **status** separate from the undo-cost **verdict**:
`open` → `blocked` (missing requirement) → `approved` (required evidence exists).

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
5. **Gate.** Assign `Gate status` and `Verdict` below. Missing required evidence
   makes the gate `blocked` and leaves the verdict `pending`; never write
   `blocked` as a verdict and never run the action while pending.
6. **Record.** Write `docs/rollbacks/NNN-slug.md` from
   [references/template.md](references/template.md). Create the directory if it
   is absent. The owning skill runs the action only after `Gate status: approved`
   and a non-`pending` verdict.
7. **Hand off and verify.** After the owning skill runs the action, verify the
   result and that the checkpoint still exists; delete the checkpoint only once
   the change is accepted. Report the verdict and evidence path back to the owner.

## Verdicts

Gate status: exactly one of `open`, `blocked`, `approved`. Verdict: exactly one
of the following, paired with the action's class:

- `pending` — the gate is `open` or `blocked` and the required evidence is not
  yet present. Never run the action with this verdict.
- `reversible` — a record is kept for audit, but the undo is a trivial safe
  command and no checkpoint is required.
- `checkpointed` — a named checkpoint and written undo exist. Allowed for
  `file`, `history`, and `access`; required for `access` with an overlap window
  and a ready replacement credential.
- `rehearsed` — the undo ran on realistic data. Required for `state` and
  `external`.
- `no-return` — the user explicitly accepted the loss with the blast radius
  named. Never inferred from silence, a partial answer, or an unrelated reply;
  use the `interview` skill. Valid only with `Gate status: approved` and a
  recorded sign-off.

## Guardrails

- Never classify your own action as reversible to skip the checkpoint.
- Never run a destructive action unattended, in a loop, or behind a retry.
- Never edit `docs/verification/`, `docs/decisions/` or `docs/BACKLOG.md`; link
  them instead.
- Do not use this skill to bypass `vcs`, `hygiene`, `release`, or `rollout`; it
  adds the gate those owners lack and does not replace their rules. A data/system
  migration plan is owned by `migration`; a release/deploy/withdraw action is
  executed by `rollout` only after this gate is approved. Link the rollback
  record from the migration/rollout plan instead of writing a second copy.
- Do not delete, renumber or rewrite an earlier rollback record. Add a new one.
- An undo that never ran is a plan, not evidence. For `state` and `external`,
  report `written only` and keep the gate at `blocked`.
- Do not conflate `blocked` gate status with a verdict; do not run the action
  while the gate is `open` or `blocked`.

## Report

```text
reversibility: <action> — <class> / gate <open|blocked|approved> / verdict <pending|reversible|checkpointed|rehearsed|no-return>
  destroys   <what is lost, and who depends on it>
  checkpoint <branch|dump|copy|credential> — <path or id>, expires <when>
  undo       <command> — <rehearsed on X | written only>
  approver   <named approver | none>
  sign-off   <user and date | none>
```

## Related Phase 3 handoffs

- Approval matrix/record contract/expiry/separation of duties → `approval-policy`; external execution/rollback → `rollout`; migration phase plan → `migration`; live-profile sync → `portability`.
