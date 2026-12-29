# 1. Why trust is built

[Contents](../../README.md#contents) · [Next: The verification pyramid →](02-verification-pyramid.md)

When an agent says "done", it is making a claim. You can trust the claim once something other than the agent has confirmed it.

## The problem

You give an agent a task. It plans, edits files, runs a few commands and reports success. Then you try it and something is broken. You report it, the agent fixes it, and something else is missing.

In that loop, you are the one doing the verification. It works for one agent and a few tasks, until agents produce more than you can check.

## Why a better model or prompt is not enough

| It looks like trust | Why it is not enough |
| --- | --- |
| A better model | It makes fewer mistakes, but you still need to know which results are wrong. Capability and reliability are different things. |
| A longer prompt | Instructions change what is likely. They do not guarantee an outcome, and nothing fails when one is ignored. |
| A confident report | The same system that made the mistake wrote the report. |

## What trust looks like here

Trusting "the agent" in general makes little sense. You can trust it with one kind of change, in one codebase, with the checks you have there.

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

For any piece of work, ask:

1. What evidence do I have?
2. What would that evidence fail to notice?

People tend to skip the second question. A green test suite says nothing about a screen that no test opens.

## Good evidence

Evidence is useful when it is:

- **Reproducible.** Someone else can run the same command and see the same result.
- **Relevant.** It covers the behaviour that was asked for.
- **Able to fail.** A check that has never failed may not be checking anything.
- **Fresh.** It was produced after the last change.
- **Independent.** It does not rely only on the author's judgement.

<details>
<summary><b>Words used in this guide</b></summary>

| Term | Meaning |
| --- | --- |
| Agent | A model that uses tools in a loop to reach a goal |
| Harness | Everything around the model: tools, permissions, hooks, context, retries |
| Check | Something that returns pass or fail |
| Gate | A point the work cannot get past while a check fails |
| Proof | The recorded evidence that a behaviour works |
| Guardrail | A rule enforced by code or by the environment |
| Eval | A repeatable test of an AI system's behaviour |
| Trace | The full record of an agent run: messages, tool calls and results |

</details>

## When nothing was checked

> If nobody checked it and nothing could have failed, report it as **not verified**, never as done.

---

[Contents](../../README.md#contents) · [Next: The verification pyramid →](02-verification-pyramid.md)
