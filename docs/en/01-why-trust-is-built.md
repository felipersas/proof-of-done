# 1. Why trust is built

[Contents](../../README.md#contents) · [Next: The verification pyramid →](02-verification-pyramid.md)

> **In short:** "done" is a claim. Trust comes from evidence that the claim is true, gathered by something other than the agent's own confidence.

## The problem

You give an agent a task. It plans, edits files, runs a few commands and reports success. Then you try it and something is broken. You report it, the agent fixes it, and something else is missing.

In that loop, **you are the verification system**. It works for one agent and a few tasks. It stops working when agents produce more than you can check.

## Three things that look like trust

| It looks like trust | Why it is not enough |
| --- | --- |
| **A better model** | It makes fewer mistakes, but you still need to know which results are wrong. Capability and reliability are different things. |
| **A longer prompt** | Instructions change what is likely. They do not guarantee an outcome, and nothing fails when one is ignored. |
| **A confident report** | The same system that made the mistake wrote the report. |

## What trust looks like here

Trust is specific. You do not trust "the agent"; you trust **this kind of change, in this codebase, with these checks**.

```mermaid
flowchart LR
    C["Claim<br/>'the login works'"] --> Q{"Evidence?"}
    Q -- none --> U["Unverified<br/>treat as not done"]
    Q -- "agent's word only" --> U
    Q -- "check ran and passed" --> V["Verified<br/>for what the check covers"]
    V --> R{"Does the check cover<br/>what could go wrong?"}
    R -- no --> M["Add the missing check"]
    M --> Q
    R -- yes --> T["Trusted<br/>for this kind of change"]
    T & U ~~~ space[" "]
    style space fill:none,stroke:none
```

Two questions matter for any piece of work:

1. **What evidence do I have?**
2. **What would that evidence fail to notice?**

The second question is the one people skip. A green test suite says nothing about a screen that no test opens.

## Good evidence

Evidence is useful when it is:

- **Reproducible.** Someone else can run the same command and see the same result.
- **Relevant.** It covers the behaviour that was asked for, not something nearby.
- **Able to fail.** A check that has never failed may not be checking anything.
- **Fresh.** It was produced after the last change, not before it.
- **Independent.** It does not rely only on the author's judgement.

<details>
<summary><b>Words used in this guide</b></summary>

| Term | Meaning |
| --- | --- |
| **Agent** | A model that uses tools in a loop to reach a goal |
| **Harness** | Everything around the model: tools, permissions, hooks, context, retries |
| **Check** | Something that returns pass or fail |
| **Gate** | A point the work cannot get past while a check fails |
| **Proof** | The recorded evidence that a behaviour works |
| **Guardrail** | A rule enforced by code or by the environment |
| **Eval** | A repeatable test of an AI system's behaviour |
| **Trace** | The full record of an agent run: messages, tool calls and results |

</details>

## Rule to keep

> If nobody checked it and nothing could have failed, report it as **not verified**. That is a valid status. Reporting it as done is not.

---

[Contents](../../README.md#contents) · [Next: The verification pyramid →](02-verification-pyramid.md)
