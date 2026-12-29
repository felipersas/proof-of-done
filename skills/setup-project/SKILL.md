---
name: setup-project
description: Set up verification in a project, or show an overview of what it already has. Use right after installing these skills, when asked to "set up proof-of-done", "prepare this project for agents", "set limits for the agent", or "how well is this project verified?".
---

# Set up the project

One conversation that leaves the project ready: which checks block the agent, how complex the code can be, how strict the types are, which folder can import which, and which commands are forbidden.

Speak the person's language. Change nothing before they approve.

`init.mjs` below is in the `scripts` folder of this skill.

## 1. Look

```bash
node <this skill's folder>/scripts/init.mjs --dry-run .
```

It runs the project's own checks, measures them, and lists what it would change. Then read what the script cannot know: the main folders, the real imports between them, the existing instructions, and the scripts that deploy, reset data or send messages.

If the person only wanted an overview, show what exists, what is missing and the **one** gap that matters most. Stop there.

## 2. Propose everything at once

Show **one table** with your recommendation for this project, so the person can simply agree:

| What | Recommend | How to decide |
| --- | --- | --- |
| Level | `standard` | `light` if no check passes today: it only adds instructions |
| Checks before finishing | Those that pass and take under three minutes in total | The slow ones stay in CI |
| Complexity | 15 | Lower only if the code is already below it |
| Types | `type-safety`, in TypeScript | Forbids `any`, `!` and `@ts-ignore`, and requires strict mode when the project already passes it |
| Imports | No cycles, plus one to three folder rules | From the imports you read. Name the folder, what it cannot import, and what to use instead |
| Copied code, secrets | On | Both are fast. If a secret already exists, tell the person first |
| Dead code, mutation | Off, unless there is a reason | Mutation needs tests and one to three critical files |
| Forbidden commands | Project commands that cause damage | `prisma db push`, production deploys, real messages |
| Files that need approval | CI, and the most sensitive folder | |

Then ask at most two questions:

1. What do you want to change in this table?
2. What here causes real damage if it goes wrong? Skip it if the code already answers.

Old violations are recorded and do not block anyone. Say it, because people worry about this.

In languages other than JavaScript and TypeScript the limits are not ready-made. Set up the rest, and offer the usual tool of that language or `guard-architecture`.

## 3. Apply

After approval, one command with what was agreed:

```bash
node <this skill's folder>/scripts/init.mjs . --yes --plugin none --only complexity,type-safety,imports,duplicates,secrets \
  --forbid "src/ui->src/data: Go through src/services."
```

Other options: `--level light`, `--only none`, `--max-complexity 12`, `--critical src/payments.ts`, `--ci`. It never replaces what exists, and it is safe to run again. If this skill was not installed as a plugin, run `setup.mjs apply . --level standard --copy-hooks --write` first, so that the project gets the hooks.

Then add the forbidden commands to `block` and the files to `protect`, in `.claude/verify.json`:

```json
"block": [{ "contains": "prisma db push", "message": "Create a migration instead." }],
"protect": [".github/workflows"]
```

If something the person should know cannot be a check, add one or two lines to the instructions.

## 4. Prove

The script already planted a mistake for each limit and showed whether it was caught. Show that table. If one was **not caught**, fix it or remove it.

Then see the gate refuse: break a small test, run the command below, expect exit code 2, and undo the change. The gate is `hooks/proof-gate.mjs` in the plugin, two folders above this skill, or `.claude/hooks/proof-gate.mjs` when the hooks were copied.

```bash
echo '{"session_id":"setup-test"}' | CLAUDE_PROJECT_DIR="$PWD" node <path to proof-gate.mjs>
```

## 5. Hand over

- What now blocks, and how many old violations were recorded
- What was left out, and why: a check that fails today, one that is too slow
- How to change it: the limits are in the files that were created, and the agent asks for approval to edit them
- How to see if it works: `init.mjs doctor`. How to undo it: `init.mjs remove`, with `--checks` to also remove the limits
- One real task to start with, using `define-done`, in a **new session**, because the hooks start with it

Do not commit unless asked.
