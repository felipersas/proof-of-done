# Example: Claude Code hooks

[Português](README.pt-BR.md) · Explained in [chapter 4](../../docs/en/04-guardrails.md)

Three small hooks with no dependencies. They need Node.js 20 or newer and Git.

```mermaid
flowchart LR
    A["guard-command<br/>before a command"] --> B["check-edit<br/>after an edit"]
    B --> C{"proof-gate<br/>before finishing"}
    C -- "checks pass" --> D["Done"]
    C -- "limit reached" --> E["NOT VERIFIED"]
    C -- "checks fail" --> B
    D & E ~~~ space[" "]
    style space fill:none,stroke:none
```

| Hook | When | What it does |
| --- | --- | --- |
| `guard-command.mjs` | Before a command | Blocks force push, push to main, skipped hooks and broad deletion |
| `check-edit.mjs` | After an edit | Checks only the edited file |
| `proof-gate.mjs` | Before finishing | Runs all checks and refuses to finish while they fail |

## Install

The [setup-project skill](../../skills/setup-project/SKILL.md) does this for you, with the commands of your project. By hand:

1. Copy the `.claude` folder into your project. If you already have a `settings.json`, merge the two by hand.
2. Edit `.claude/verify.json` with **your** commands. The ones included assume a TypeScript project with ESLint.
3. Break a test on purpose and ask the agent to finish. It should be sent back to fix it.

Step 3 is not optional: a hook nobody has seen fail may not be working.

## Good to know

- `proof-gate` runs again only when the content changes, so ending a conversation without edits costs nothing after the first check.
- After `maxAttempts`, the agent can stop, and you see a **NOT VERIFIED** message.
- An empty list of checks counts as a failure.
- Hooks run with your permissions. Read them before installing, as with any script.
- `guard-command` is **not** a security boundary. Use permissions and a sandbox for that.

## Run the tests

```bash
node --test examples/claude-code/hooks.test.mjs
```
