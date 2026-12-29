# 8. Risk and autonomy

[← Independent review](07-independent-review.md) · [Contents](../../README.md#contents) · [Next: Agents that talk to people →](09-conversational-agents.md)

> **In short:** decide how much freedom an agent has by asking what happens if it is wrong, not by how good it seems.

## Three questions

1. **Can it be undone?** Reverting a commit is easy. Unsending a message is not.
2. **Who is affected?** Only you, your team, or customers?
3. **Would you notice?** A broken page is visible. A wrong number in a report may go unnoticed for months.

```mermaid
flowchart LR
    A{"No way back, or touches<br/>money, permissions,<br/>personal data, customers?"} -- yes --> H["HIGH<br/>a person approves"]
    A -- no --> B{"Large, or a mistake<br/>could go unnoticed?"}
    B -- yes --> M["MEDIUM<br/>independent review"]
    B -- no --> L["LOW<br/>checks are enough"]
```

## What each level requires

| | Low | Medium | High |
| --- | --- | --- | --- |
| **Examples** | Copy, docs, internal rename | Feature, ordinary bug fix, dependency update | Payments, permissions, data migration, messages to customers |
| **Automated checks** | Required | Required | Required |
| **Runtime proof** | If visible | Required | Required, including refusal cases |
| **Independent review** | Optional | Required | Required, one per relevant angle |
| **Human approval** | No | Depends on the team | **Always** |
| **Rollback plan** | Revert | Revert | Written and tested |

If you are unsure between two levels, choose the higher one.

## Levels of autonomy

Autonomy is granted **per type of task**, never to the agent as a whole.

```mermaid
flowchart LR
    A["Suggests"] -- "gets it right" --> B["Prepares"] -- "little rework" --> C["Acts with<br/>approval"] -- "no surprises" --> D["Acts and<br/>reports"]
    D -. "incident" .-> C
    C -. "rejections" .-> B
    D ~~~ space[" "]
    style space fill:none,stroke:none
```

| Level | The agent… | The person… |
| --- | --- | --- |
| **Suggests** | Proposes and changes nothing | Decides and does |
| **Prepares** | Makes the change in an isolated place | Reviews everything and applies |
| **Acts with approval** | Does it all, stops before the effect | Approves each action |
| **Acts and reports** | Completes it and records evidence | Reviews samples and exceptions |

<details>
<summary><b>Moving up</b></summary>

Decide the criteria in advance. For example:

- At least 20 tasks of this type at the current level
- No incident, and few corrections
- Checks exist for the known ways it can fail
- Reverting was tried and works

The number is a starting point, not a standard. What matters is that promotion depends on **recorded results**, and that going back down is automatic after an incident.

</details>

<details>
<summary><b>Shadow mode</b></summary>

For agents that act on the outside world, add a step before any real action: the agent runs with real inputs and records what it **would** do, without doing it. Compare that with what a person did.

</details>

## What an agent should not decide alone

- Its own permissions or level of autonomy
- Turning off or weakening a check that blocks it
- Actions with no way back
- Accepting risk on someone else's behalf

An agent that is stuck on a check has an incentive to change the check. Treat edits to tests, lint rules, CI and permissions as **high risk**, even when the diff is small.

## Before allowing automatic merge

- [ ] Checks run on every pull request and **block** the merge
- [ ] The full test suite runs somewhere other than the author's machine
- [ ] The main branch is protected, including against the agent
- [ ] Changes to checks and permissions need human approval
- [ ] Reverting is one step, and has been tried
- [ ] Someone gets alerted when production breaks
- [ ] The rules say which paths are never merged automatically

If any item is missing, automatic merge only makes mistakes arrive faster.

---

[← Independent review](07-independent-review.md) · [Contents](../../README.md#contents) · [Next: Agents that talk to people →](09-conversational-agents.md)
