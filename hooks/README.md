# Hooks

[Português](README.pt-BR.md) · Explained in [chapter 4](../docs/en/04-guardrails.md)

Small scripts that Claude Code runs at fixed moments. The agent does not choose whether they run. They come with the plugin and act **only in projects that have `.claude/verify.json`**, which [setup-project](../skills/setup-project/SKILL.md) creates for you.

```mermaid
flowchart LR
    A["guard-command<br/>before a command"] --> B["guard-files<br/>before an edit"]
    B --> C["check-edit<br/>after an edit"]
    C --> D{"proof-gate<br/>before finishing"}
    D -- "checks pass" --> E["Done"]
    D -- "limit reached" --> F["NOT VERIFIED"]
    D -- "checks fail" --> C
    E & F ~~~ space[" "]
    style space fill:none,stroke:none
```

| Hook | What it does |
| --- | --- |
| `session-start` | Remembers how the project was at the beginning |
| `guard-command` | Blocks force push, push to main, skipped git hooks, broad deletion, and what **you** add |
| `guard-files` | Asks for your approval before the agent changes the files that check its work |
| `check-edit` | Checks only the edited file |
| `proof-gate` | Refuses to finish while a check fails. Warns you if existing tests, CI, lint or a baseline were changed, or a line that switches a check off was added |

## Configure

Everything is in `.claude/verify.json`:

```json
{
  "maxAttempts": 3,
  "onStop": [
    { "name": "types", "command": ["npx", "tsc", "--noEmit"], "timeoutSeconds": 180 },
    { "name": "tests", "command": ["npm", "test"], "timeoutSeconds": 240 }
  ],
  "onEdit": [
    { "extensions": [".ts", ".tsx"], "command": ["npx", "eslint", "--max-warnings", "0"] }
  ],
  "block": [
    { "contains": "prisma db push", "message": "Create a migration instead." }
  ],
  "protect": [".github/workflows"]
}
```

| Field | Meaning |
| --- | --- |
| `onStop` | Commands that must pass before finishing. Keep them under about three minutes, and leave the rest to CI |
| `onEdit` | Commands that receive the edited file |
| `block` | Commands that this project never allows. Write the message for the agent: say what to use instead |
| `protect` | Files and folders that need your approval to change |
| `maxAttempts` | How many times it blocks before letting the agent stop as **NOT VERIFIED** |

## Good to know

- If nothing changed in the session, `proof-gate` runs nothing.
- An empty `onStop`, or a `verify.json` that is broken or removed in the middle of a session, counts as a failure.
- After installing, break a test on purpose and watch it block. If you have never seen it fail, you do not know that it works.
- The commands in `verify.json` run with your permissions. Read that file before working on a repository you do not trust.
- They are **not** a security boundary: a script can hide a command. Use permissions, a sandbox and branch protection for that.

## Without the plugin

`setup.mjs apply --level standard --copy-hooks --write` copies the scripts to `.claude/hooks` of the project. They will not be updated automatically.

## Run the tests

```bash
node --test hooks/hooks.test.mjs
```
