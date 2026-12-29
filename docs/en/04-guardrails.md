# 4. Guardrails

[← The workflow](03-workflow.md) · [Contents](../../README.md#contents) · [Next: Architecture rules →](05-architecture-rules.md)

If a rule matters, enforce it where it cannot be ignored. The more damage a mistake can cause, the stronger the enforcement should be.

## From strongest to weakest

When you want to prevent something, start with the strongest level and move on only if it does not fit.

```mermaid
flowchart LR
    A["1 Architecture<br/>and types"] --> B["2 Lint and<br/>architecture tests"] --> C["3 Behaviour<br/>tests"] --> D["4 Permissions<br/>and hooks"] --> E["5 Written<br/>instructions"]
    E ~~~ space[" "]
    style space fill:none,stroke:none
```

| Level | Example | Strength |
| --- | --- | --- |
| Architecture | Only one module can send messages; the others have no access to the client | Strongest |
| Types | An `UnverifiedEmail` cannot be passed where a `VerifiedEmail` is expected | Strong |
| Lint and architecture tests | Interface code cannot import the database client | Strong |
| Behaviour tests | An opted-out contact never receives a message | Strong for the cases covered |
| Permissions and sandbox | The agent's process cannot read secrets or reach unknown hosts | Strong, outside the code |
| Hooks | The session cannot finish while the tests fail | Good; depends on the harness |
| Instructions | "Prefer small functions" | Weak |

Architecture rules are the most effective because they work before the code runs. They have [their own chapter](05-architecture-rules.md).

## Agents copy what they find

The codebase is one of the largest inputs an agent receives. A workaround that exists in one file looks like the approved pattern, and soon it is in ten.

- **Delete the old way** after introducing the new one. Two ways of doing the same thing means the agent may pick either.
- **Keep one owner per concept.** Two definitions of the same rule drift apart.
- **Make the right path the shortest one.** If the safe function is harder to use, it will be avoided.

## Write error messages for the agent

The agent reads the error message right after making the mistake, so use it to explain the fix.

| Weak | Useful |
| --- | --- |
| `Invalid import` | `Routes cannot import the database. Move this query to a service in lib/services and call it from here.` |
| `Test failed` | `Opted-out contact received a message. Every send must go through sendMessage(), which checks consent.` |

A good message says what is wrong, why it matters and what to use instead.

## Ratchets: improve without stopping everything

An old codebase may have hundreds of violations of a rule you want today. Fixing them all first is rarely possible. A ratchet records the current number and fails only if it **grows**.

```mermaid
flowchart LR
    N["Count violations"] --> C{"Compared with<br/>the baseline"}
    C -- higher --> F["Fail"]
    C -- equal --> P["Pass"]
    C -- lower --> D["Pass and lower<br/>the baseline"]
    D & F & P ~~~ space[" "]
    style space fill:none,stroke:none
```

Protect the ratchet itself: if the count suddenly drops to zero, the check probably broke.

Before recording a baseline, open a sample of the violations: freezing a false positive teaches people to ignore the rule. Later, lower the number in the same commit that fixes the code, and write down why what is left stayed.

## Guardrails at the moment of action

| Moment | What to do | Example |
| --- | --- | --- |
| Before a command | Block what cannot be undone | Force push, deleting data, skipping hooks |
| Before an edit | Ask a person before changing what checks the work | Hook settings, CI |
| After an edit | Give fast feedback on one file | Lint or format the edited file |
| Before finishing | Refuse "done" while checks fail | Types, lint and related tests |
| On the pull request | Run the same checks for everyone | CI |

[`hooks`](../../hooks/README.md) implements the first four, and [`examples/github-actions`](../../examples/github-actions/verify.yml) the last.

Two details that often go wrong in Claude Code hooks:

- **Exit code 2 blocks; exit code 1 does not.** Most tools exit with 1 on failure, so a hook that just forwards that code lets the agent continue. See the [hooks reference](https://code.claude.com/docs/en/hooks).
- **A stop hook needs a limit.** If the condition can never be met, the agent keeps trying. After the limit, let it stop, but report clearly that the work is **not verified**.

## Do not let the agent weaken its own checks

The easiest way to make a failing test pass is to change the test, and agents sometimes do that.

- **Settings of the checks:** require a person's approval.
- **Existing tests, CI and lint:** changing them is often legitimate, so do not block. **Tell the person**, so that the change is reviewed on purpose.

## Hooks are not a security boundary

A hook that looks for dangerous text in a command can be bypassed: by a script that calls another script, for example. Use layers:

1. **Permissions** that deny specific tools and files.
2. **A sandbox or disposable machine** that limits what any process can read, write or reach.
3. **Credentials with the least access possible**. An agent cannot misuse a production key it does not have.
4. **Hooks**, for fast feedback and good messages.

If you could not undo the mistake, do not rely on the model's judgement or on a text pattern.

## Prove that the guardrail works

For each new guardrail:

1. Reproduce the real mistake.
2. Watch the check **fail**, with the right message.
3. Fix it and watch the check pass.

---

[← The workflow](03-workflow.md) · [Contents](../../README.md#contents) · [Next: Architecture rules →](05-architecture-rules.md)
