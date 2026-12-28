# 3. The workflow, stage by stage

[← The verification pyramid](02-verification-pyramid.md) · [Contents](../../README.md#contents) · [Next: Guardrails →](04-guardrails.md)

> **In short:** nine stages, each with an input, an output and a gate. Work only moves forward with evidence, and it goes back with a reason.

## Overview

```mermaid
flowchart TD
    S1["1 Specify"] --> S2["2 Agree on done"]
    S2 --> S3["3 Plan"]
    S3 --> S4["4 Build"]
    S4 --> S5{"5 Check"}
    S5 -- "fails: error message" --> S4
    S5 -- passes --> S6{"6 Prove"}
    S6 -- "fails: what was observed" --> S4
    S6 -- "holds" --> S7{"7 Review"}
    S7 -- "proven finding" --> S4
    S7 -- "the request was wrong" --> S1
    S7 -- "nothing proven" --> S8["8 Merge by risk"]
    S8 --> S9["9 Observe and learn"]
    S9 -. "new check" .-> S5
    S9 -. "clearer spec" .-> S1
```

| Stage | Input | Output | Gate: do not continue until… |
| --- | --- | --- | --- |
| **1. Specify** | A request | Problem, desired behaviour, what is out of scope | Someone could disagree with it, because it is specific enough |
| **2. Agree on done** | The spec | A list of verifiable statements | Every statement says how it will be checked |
| **3. Plan** | Spec and done list | Small slices, in order | Each slice can be verified on its own |
| **4. Build** | One slice | A change | The slice is complete, with nothing silently skipped |
| **5. Check** | The change | Pass or fail from types, lint and tests | Everything passes |
| **6. Prove** | A change that passes | Evidence for each statement | Every statement has evidence or is marked not verified |
| **7. Review** | Change, spec and evidence | Findings that were reproduced | No proven defect is open |
| **8. Merge** | Reviewed change | Change in production | The approval its risk level requires was given |
| **9. Observe and learn** | Production behaviour | New checks, better specs | Every repeated problem has an owner |

## Stage by stage

### 1. Specify

State the problem before the solution. Include what is **out of scope**, because agents tend to fill gaps with reasonable guesses, and two runs may guess differently.

Small and reversible? One sentence is enough. Do not turn a typo into a specification.

### 2. Agree on done

This is the most valuable stage, and the one most often skipped. Write the acceptance list **before** the code.

If the tests are written afterwards, by the same agent, they tend to describe what the code does rather than what it should do.

| Weak | Verifiable |
| --- | --- |
| "Login works" | "A valid user lands on `/home`; a wrong password shows an error and creates no session" |
| "It's fast" | "The list with 1,000 items responds in under 300 ms at the 95th percentile" |
| "Handles errors" | "When the provider returns 500, the order stays pending and the failure is logged" |

Use the [definition of done template](../../templates/en/definition-of-done.md).

### 3. Plan

Cut the work into **vertical slices**: each one crosses the layers it needs and leaves something that can be verified. A plan that builds the whole database, then the whole API, then the whole interface only becomes testable at the end.

For larger changes, a person should read the plan. Correcting a plan takes minutes; correcting a finished change takes much longer.

### 4. Build

One slice at a time, in a clean and isolated workspace. The agent should have what it needs to finish: the spec, the done list, the commands to check its work and access to run the application.

### 5. Check

Run the automated checks and return the **full error message** to the agent. This loop needs no person. Set a limit: if the agent fails the same check several times, stop and report. Repeating usually means the plan or the spec is wrong.

### 6. Prove

Run the real behaviour and record what happened, one entry per statement. [Chapter 5](05-runtime-proof.md) covers the types of evidence.

### 7. Review

A reviewer with fresh context compares the request, the change and the evidence. [Chapter 6](06-independent-review.md) covers how to do this without drowning in opinions.

### 8. Merge by risk

Low-risk changes with good evidence can merge automatically. Higher-risk changes wait for a person. [Chapter 7](07-risk-and-autonomy.md) has the table.

Merged does not always mean live. If your system needs another step, such as a separate deploy, a migration or a configuration value, that step belongs in the done list.

### 9. Observe and learn

Watch the behaviour in production and feed what you learn back into the checks. [Chapter 9](09-correction-loop.md) covers this loop.

## Who does what

```mermaid
sequenceDiagram
    actor P as Person
    participant A as Author agent
    participant C as Automated checks
    participant R as Reviewer agent
    P->>A: Request and out-of-scope list
    A->>P: Done list and plan
    P-->>A: Agreed
    loop Until checks pass or the limit is reached
        A->>C: Change
        C-->>A: Pass, or the full error
    end
    A->>A: Run the application and record evidence
    A->>R: Spec, change and evidence
    R->>R: Try to break it
    alt Proven defect
        R-->>A: Finding with steps to reproduce
        A->>C: Fix, then repeat checks and proof
    else Nothing proven
        R-->>P: Report, evidence and risk level
        P->>P: Approve when the risk requires it
    end
```

## States of a task

A task is always in exactly one of these states. "Done" is reachable only from "Reviewed".

```mermaid
stateDiagram-v2
    [*] --> Specified
    Specified --> Building: done list agreed
    Building --> Checked: checks pass
    Building --> Blocked: attempt limit reached
    Checked --> Proven: evidence recorded
    Checked --> Building: proof failed
    Proven --> Reviewed: no proven defect
    Proven --> Building: defect reproduced
    Reviewed --> Done: approval for this risk level
    Blocked --> Specified: person decides
    Done --> [*]
```

A change made after a later state sends the task back to **Building**. Evidence gathered before the last edit no longer counts.

## Handing work over

When work passes between agents, or between sessions, context gets lost. A handoff should contain facts, not a summary of effort:

- What was completed, and what was **not**
- Commands that were run and their results
- Problems found, including the ones not fixed
- Decisions made and why
- The exact next step

Use the [handoff template](../../templates/en/handoff.md).

## Scaling the process

| Size of change | Stages in practice |
| --- | --- |
| Typo, copy, comment | Build → Check → Merge |
| Ordinary bug fix | Reproduce with a failing test → Build → Check → Prove → Merge |
| New feature | All stages |
| Data, money, permissions, messages to customers | All stages, human approval and a rollback plan |

---

[← The verification pyramid](02-verification-pyramid.md) · [Contents](../../README.md#contents) · [Next: Guardrails →](04-guardrails.md)
