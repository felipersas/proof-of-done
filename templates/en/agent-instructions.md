# Agent instructions

Copy to `AGENTS.md` or `CLAUDE.md` in the root of your project.

Keep this file short. Include only what cannot be seen in the code. If a rule can be a check, make it a check and remove it from here.

## The project

[Two sentences: what it does and who uses it.]

## Commands

| To | Run |
| --- | --- |
| Check everything | `[command]` |
| Start with test data | `[command]` |
| Run one test | `[command]` |

## What the code does not show

- [For example: the `legacy/` service still has customers and cannot be removed.]
- [For example: "account" means the company, never the person.]

## Finishing a task

- Run the full check after your last edit. Earlier evidence no longer counts.
- If the same check fails three times, stop and explain. The plan may be wrong.
- Show evidence for each item in the done list.
- Say clearly what was **not verified**, and why.

## Stop and ask before

- Anything that cannot be undone
- Sending messages, charging or deleting real data
- Changing permissions, CI, or weakening a test or a rule
