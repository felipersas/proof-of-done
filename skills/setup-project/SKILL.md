---
name: setup-project
description: Set up verification in a project, or show an overview of what it already has. Use right after installing these skills, when asked to "set up proof-of-done", "prepare this project for agents", or "how well is this project verified?".
---

# Set up the project

Installing the skills lets the agent use them. This setup prepares the **project**: when to use each skill, and checks that block "done" while something fails.

Speak the person's language. Change nothing before they approve.

## 1. Overview

Run the script in this skill's folder:

```bash
node <this skill's folder>/scripts/setup.mjs inspect .
```

It only looks at files. Complete it yourself: read the main folders and the existing instructions, then **run each command it found** and note whether it passes and how long it takes.

Show the person, briefly: what the project does, the table with the real results, and the **one** gap that matters most.

If they only wanted an overview, stop here.

## 2. Ask what the code does not tell

At most three questions, one at a time, each with your suggestion:

1. What causes real damage here if it goes wrong? (payments, messages, customer data)
2. Which level? Recommend one:
   - **Light**: only the instructions about when to use each skill. For trying it out, or when there are no checks yet.
   - **Standard**: also blocks risky commands and refuses "done" while the checks fail. For projects whose checks pass and take less than about three minutes.
3. Is it for the whole team, or only for this person? For the team, the files go in the repository.

If the checks **fail today**, recommend light and fixing them first: otherwise every session starts blocked.

## 3. Preview and apply

```bash
node <this skill's folder>/scripts/setup.mjs apply . --level <light|standard>
```

Show the list of files. After approval, run it again with `--write`. It never replaces what exists, and it is safe to run again.

Then, with what the person said causes damage:

- add one or two lines to the instructions;
- suggest entries for `block` (commands this project should never run) and `protect` (files that need approval) in `.claude/verify.json`. Look for candidates in the scripts: production deploys, database resets, real messages.

The agent needs approval to edit `verify.json` from now on. That is intended.

## 4. Prove that it works

For standard:

1. Break a small test on purpose.
2. Run the gate and see it refuse, with exit code 2. It is `hooks/proof-gate.mjs` in the plugin, two folders above this skill, or `.claude/hooks/proof-gate.mjs` when the hooks were copied:

```bash
echo '{"session_id":"setup-test"}' | CLAUDE_PROJECT_DIR="$PWD" node <path to proof-gate.mjs>
```

3. Undo the change and see it pass.

Settings may only take effect in a new session: tell the person to open one.

## 5. Hand over

Finish with:

- what was added, and how to remove it;
- what is still missing, in order of importance. Suggest `add-checks` for complexity limits, forbidden imports, dead code or mutation testing, and CI if nothing runs on pull requests;
- one real task to start with, using `define-done`.

Do not commit unless asked.
