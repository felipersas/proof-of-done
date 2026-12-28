# 4. Guardrails

[← The workflow](03-workflow.md) · [Contents](../../README.md#contents) · [Next: Runtime proof →](05-runtime-proof.md)

> **In short:** if a rule matters, enforce it where it cannot be ignored. Choose the strongest level that is reasonable for the damage it prevents.

## The enforcement ladder

When you want to prevent something, start at the top and move down only if that level does not fit.

```mermaid
flowchart TD
    Q["Something must not happen"] --> A{"Can the design make<br/>it impossible?"}
    A -- yes --> A1["Architecture or types"]
    A -- no --> B{"Can a tool detect it<br/>in the code?"}
    B -- yes --> B1["Lint rule or architecture test"]
    B -- no --> C{"Can it be detected<br/>by running something?"}
    C -- yes --> C1["Behaviour test"]
    C -- no --> D{"Is it an action,<br/>not code?"}
    D -- yes --> D1["Permission, sandbox or hook"]
    D -- no --> E["Written instruction<br/>and human review"]
```

| Level | Example | Strength |
| --- | --- | --- |
| **Architecture** | Only one module can send messages; the others have no access to the client | Strongest |
| **Types** | An `UnverifiedEmail` cannot be passed where a `VerifiedEmail` is expected | Strong |
| **Lint and architecture tests** | Interface code cannot import the database client | Strong |
| **Behaviour tests** | An opted-out contact never receives a message | Strong for the cases covered |
| **Permissions and sandbox** | The agent's process cannot read secrets or reach unknown hosts | Strong, outside the code |
| **Hooks** | The session cannot finish while the tests fail | Good; depends on the harness |
| **Instructions** | "Prefer small functions" | Weak |

## Agents copy what they find

The codebase is one of the largest inputs an agent receives. A workaround that exists in one file looks like the approved pattern, and soon it is in ten.

- **Delete the old way** after introducing the new one. Two ways of doing the same thing means the agent may pick either.
- **Keep one owner per concept.** Two definitions of the same rule drift apart.
- **Make the right path the shortest one.** If the safe function is harder to use, it will be avoided.

## Write error messages for the agent

The error message is the instruction the agent will actually read, at the moment it matters.

| Weak | Useful |
| --- | --- |
| `Invalid import` | `Routes cannot import the database. Move this query to a service in lib/services and call it from here.` |
| `Test failed` | `Opted-out contact received a message. Every send must go through sendMessage(), which checks consent.` |

A good message says **what is wrong, why it matters and what to use instead**.

## Ratchets: improve without stopping everything

An old codebase may have hundreds of violations of a rule you want today. Fixing them all first is rarely possible. A ratchet records the current number and fails only if it **grows**.

```mermaid
flowchart LR
    N["Count violations"] --> C{"Compared with<br/>the baseline"}
    C -- higher --> F["Fail"]
    C -- equal --> P["Pass"]
    C -- lower --> D["Pass and lower<br/>the baseline"]
```

Protect the ratchet itself: if the count suddenly drops to zero, the check probably broke.

## Guardrails at the moment of action

| Moment | What to do | Example |
| --- | --- | --- |
| **Before a command** | Block what cannot be undone | Force push, deleting data, skipping hooks |
| **After an edit** | Give fast feedback on one file | Lint or format the edited file |
| **Before finishing** | Refuse "done" while checks fail | Types, lint and related tests |
| **On the pull request** | Run the same checks for everyone | CI |

[`examples/claude-code`](../../examples/claude-code/) implements the first three, and [`examples/github-actions`](../../examples/github-actions/verify.yml) the last.

Two details that often go wrong in Claude Code hooks:

- **Exit code 2 blocks; exit code 1 does not.** Most tools exit with 1 on failure, so a hook that just forwards that code lets the agent continue. See the [hooks reference](https://code.claude.com/docs/en/hooks).
- **A stop hook needs a limit.** If the condition can never be met, the agent keeps trying. After the limit, let it stop, but report clearly that the work is **not verified**.

## Hooks are not a security boundary

A hook that looks for dangerous text in a command can be bypassed: by a script that calls another script, for example. Use layers:

1. **Permissions** that deny specific tools and files.
2. **A sandbox or disposable machine** that limits what any process can read, write or reach.
3. **Credentials with the least access possible**. An agent cannot misuse a production key it does not have.
4. **Hooks**, for fast feedback and good messages.

A useful test: *if the agent gets this wrong once, can I undo it?* If not, do not rely on the model's judgement or on a text pattern.

## Prove that the guardrail works

A check that has never failed proves nothing. For each new guardrail:

1. Reproduce the real mistake.
2. Watch the check **fail**, with the right message.
3. Fix it and watch the check pass.

---

[← The workflow](03-workflow.md) · [Contents](../../README.md#contents) · [Next: Runtime proof →](05-runtime-proof.md)
