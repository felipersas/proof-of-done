# 10. The correction loop

[← Agents that talk to people](09-conversational-agents.md) · [Contents](../../README.md#contents) · [Next: Adoption plan →](11-adoption.md)

> **In short:** correcting an agent fixes today's work. Turning the correction into a check fixes the next hundred.

## From correction to check

```mermaid
flowchart LR
    A["Repeated or<br/>serious mistake"] --> B["Pick the strongest<br/>check that fits"]
    B --> C["See it fail on the<br/>original mistake"] --> D["Fix and<br/>see it pass"] --> E["Remove the old<br/>instruction"]
    E ~~~ space[" "]
    style space fill:none,stroke:none
```

The last step keeps instructions short. Every line in the instructions file is read in every session, and a line that code already enforces is a cost with no benefit.

## Example

| Step | What happened |
| --- | --- |
| **Correction** | "You called the payment provider directly from the page again." |
| **Type of mistake** | Interface code skipping the service that checks permissions |
| **Wrong fix** | Adding "NEVER call the provider directly!!!" to the instructions |
| **Right fix** | A lint rule that forbids that import outside `services/`, with a message pointing to `chargeOrder()` |
| **Proof** | The old commit fails the new rule |
| **Cleanup** | The sentence in the instructions is removed |

<details>
<summary><b>Keep a record of what enforces what</b></summary>

For each important rule, note how it is enforced. The rules enforced only by text show where the next problem is likely to come from.

| Rule | Enforced by | Gap |
| --- | --- | --- |
| Pages do not access the database | Lint | None |
| Every message respects opt-out | Test in the sending path | New channels need the same test |
| Migrations are reviewed by a person | Branch protection | None |
| Names describe the domain | Instructions only | Accepted: needs judgement |

</details>

## What to measure

Few numbers, reviewed regularly:

| Measure | A bad sign |
| --- | --- |
| **Changes reverted or fixed soon after merge** | Rising while volume grows |
| **Repeated corrections** | The same type of mistake appearing twice |
| **Rework before merge** | Many rounds per change: the spec or plan is weak |
| **Work reported as done that was not** | Anything above zero deserves investigation |
| **Time a person spends per change** | Not falling, even with more automation |
| **Cost per accepted change** | Rising without better quality |

Avoid measuring lines of code or number of pull requests by themselves. They show activity, not value.

<details>
<summary><b>Keep the system healthy</b></summary>

Checks also age. About once a month:

- **Remove** checks that nobody understands or that only create noise.
- **Fix or delete** flaky tests. A check that fails at random teaches everyone to ignore failures.
- **Shorten** the instructions, especially after switching models: some reminders are no longer needed.
- **Confirm** that the CI is running and passing. A pipeline that has been red for weeks protects nobody.

</details>

---

[← Agents that talk to people](09-conversational-agents.md) · [Contents](../../README.md#contents) · [Next: Adoption plan →](11-adoption.md)
