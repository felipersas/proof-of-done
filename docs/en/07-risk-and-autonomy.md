# 7. Risk and autonomy

[← Independent review](06-independent-review.md) · [Contents](../../README.md#contents) · [Next: Agents that talk to people →](08-conversational-agents.md)

> **In short:** decide how much freedom an agent has by asking what happens if it is wrong, not by how good it seems.

## Three questions

1. **Can it be undone?** Reverting a commit is easy. Unsending a message is not.
2. **Who is affected?** Only you, your team, or customers?
3. **Would you notice?** A broken page is visible. A wrong number in a report may go unnoticed for months.

```mermaid
flowchart TD
    A["Proposed action"] --> B{"Can it be undone?"}
    B -- no --> H["HIGH<br/>a person approves"]
    B -- yes --> C{"Touches money, permissions,<br/>personal data or customers?"}
    C -- yes --> H
    C -- no --> D{"Would a check<br/>notice a mistake?"}
    D -- no --> M["MEDIUM<br/>independent review"]
    D -- yes --> E{"Small and<br/>well understood?"}
    E -- no --> M
    E -- yes --> L["LOW<br/>checks are enough"]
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
stateDiagram-v2
    direction LR
    Suggests --> Prepares: suggestions are consistently right
    Prepares --> ActsWithApproval: work rarely needs rework
    ActsWithApproval --> ActsAndReports: approvals become a formality
    ActsAndReports --> ActsWithApproval: any incident
    ActsWithApproval --> Prepares: repeated rejections
```

| Level | The agent… | The person… |
| --- | --- | --- |
| **Suggests** | Proposes and changes nothing | Decides and does |
| **Prepares** | Makes the change in an isolated place | Reviews everything and applies |
| **Acts with approval** | Does it all, stops before the effect | Approves each action |
| **Acts and reports** | Completes it and records evidence | Reviews samples and exceptions |

### Moving up

Decide the criteria in advance. For example:

- At least 20 tasks of this type at the current level
- No incident, and few corrections
- Checks exist for the known ways it can fail
- Reverting was tried and works

The number is a starting point, not a standard. What matters is that promotion depends on **recorded results**, and that going back down is automatic after an incident.

### Shadow mode

For agents that act on the outside world, add a step before any real action: the agent runs with real inputs and records what it **would** do, without doing it. Compare that with what a person did.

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

[← Independent review](06-independent-review.md) · [Contents](../../README.md#contents) · [Next: Agents that talk to people →](08-conversational-agents.md)
