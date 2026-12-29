# 6. Runtime proof

[← Architecture rules](05-architecture-rules.md) · [Contents](../../README.md#contents) · [Next: Independent review →](07-independent-review.md)

> **In short:** passing tests show that the tests pass. To know that the change does what was asked, run it and record what happened.

## The proof loop

```mermaid
flowchart LR
    A["Run the<br/>application"] --> B["Follow the<br/>user's path"]
    B --> C{"Matches the<br/>done list?"}
    C -- yes --> D["Save the<br/>evidence"] --> E["Open it<br/>and look"] --> F["Attach"]
    C -- "no: fix" --> A
    F ~~~ space[" "]
    style space fill:none,stroke:none
```

The step people miss is **opening the evidence**. A screenshot of a blank page or an endless spinner is still a screenshot.

## Which evidence to use

| Kind of change | Good evidence | Not enough |
| --- | --- | --- |
| **Screen** | Screenshot before and after, console errors, failed requests | "The component renders" |
| **Interaction** | A recording or script of the full path, with the state **after** the action | A screenshot of the button |
| **API** | Real request and response, including a refused one | A mocked response |
| **Background job** | Log with an identifier, plus the resulting record | "The job was queued" |
| **Bug fix** | A test that failed before and passes after | A test written only after the fix |
| **Performance** | Same measurement before and after, with the conditions | "It feels faster" |
| **Migration** | Run against a copy, with row counts before and after | "The SQL is valid" |
| **Refactor** | Same tests passing, with no tests edited | Tests changed to match the new code |

## Prove the refusal too

For anything involving permissions, money or messages, showing that the allowed case works is half of the proof. Also show that:

- The wrong user is refused.
- Running it twice does not duplicate the effect.
- A failure in an external service is visible, not swallowed.

## A map of the product

Agents lose time guessing what "the thing in the sidebar" means. A feature map gives everyone the same vocabulary:

| Feature | Where it is | How to reach it | What proves it works |
| --- | --- | --- | --- |
| Sign in | `/login` | Open the page, submit the form | Lands on `/home`, session exists |
| Create order | `/orders/new` | Sign in, "New order" | Order appears in the list as "Pending" |
| Cancel order | `/orders/:id` | Open the order, "Cancel" | Status changes; stock is returned |

Start with the five paths that would hurt most if they broke. Turn each one into a script the agent can run again.

<details>
<summary><b>Make proof cheap</b></summary>

If verifying takes twenty manual steps, it will be skipped. Give the agent:

- **One command** to start the application with test data.
- **One command** to check whether the environment is ready, before trying anything else.
- **Stable selectors**, such as roles and labels, instead of screen coordinates.
- **A test account** where writing is safe.

</details>

<details>
<summary><b>Keep the evidence safe</b></summary>

Screenshots and logs may contain personal data, tokens or customer messages. Use test data when possible, never publish evidence with real data, and describe what you saw instead of attaching it.

</details>

## When you cannot verify

It happens: no access, no environment, expired session. Say so plainly, with the reason and what is missing:

> **Not verified:** the checkout screen. The staging session expired. Types and tests passed; nobody opened the page.

This helps the reader decide. "Should work" does not.

<details>
<summary><b>Testing the tests</b></summary>

Generated tests can pass without protecting anything. Ask:

1. If I break the behaviour, does this test fail?
2. If I change only the internals, does it still pass?

If the answer to either is no, rewrite it. **Mutation testing** automates the first question by introducing small faults and counting how many your tests notice. Use it on the few files where a silent mistake would be costly.

</details>

---

[← Architecture rules](05-architecture-rules.md) · [Contents](../../README.md#contents) · [Next: Independent review →](07-independent-review.md)
