# Example: Claude Code hooks

[Português](README.pt-BR.md) · Explained in [chapter 4](../../docs/en/04-guardrails.md)

Three small hooks with no dependencies. They need Node.js 20 or newer and Git.

```mermaid
flowchart TD
    A["Agent wants to<br/>run a command"] --> G{"guard-command"}
    G -- blocked --> A
    G -- allowed --> E["Edits a file"]
    E --> C{"check-edit"}
    C -- problem --> E
    C -- ok --> S["Wants to finish"]
    S --> P{"proof-gate"}
    P -- "checks fail" --> E
    P -- "checks pass" --> D["Done"]
    P -- "limit reached" --> N["Stops as<br/>NOT VERIFIED"]
```

| Hook | When | What it does |
| --- | --- | --- |
| `guard-command.mjs` | Before a command | Blocks force push, push to main, skipped hooks and broad deletion |
| `check-edit.mjs` | After an edit | Checks only the edited file |
| `proof-gate.mjs` | Before finishing | Runs all checks and refuses to finish while they fail |

## Install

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
