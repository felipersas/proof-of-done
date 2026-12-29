# 7. Independent review and multiple agents

[← Runtime proof](06-runtime-proof.md) · [Contents](../../README.md#contents) · [Next: Risk and autonomy →](08-risk-and-autonomy.md)

> **In short:** use a second agent when you need a second point of view, not a second pair of hands. Accept only findings that were reproduced.

## Why a separate reviewer

The agent that wrote the code carries its own assumptions. Asked to review itself in the same conversation, it tends to confirm them. A reviewer with fresh context reads what is there, not what was intended.

Give the reviewer the **request, the done list, the change and the evidence**. Leave out the author's reasoning, which would pull it toward the same conclusions.

## How the review works

```mermaid
flowchart LR
    A["Request, done list,<br/>change, evidence"] --> B["Try to<br/>break it"]
    B --> C{"Reproduced?"}
    C -- yes --> D["Defect: back<br/>to the author"]
    C -- no --> E["Not proven:<br/>listed separately"]
    D & E ~~~ space[" "]
    style space fill:none,stroke:none
```

### The rule that removes noise

A reviewer always finds something to say, and wrong opinions sound exactly like right ones. So:

> A finding counts as a defect only if it comes with a command, a test or steps that show the problem.

Everything else goes in a separate "not proven" list. **"Nothing found" is a valid result.** Say that in the instructions, or the reviewer will invent work.

### Choose an angle

One reviewer with one clear question beats five generic ones.

| Angle | Question |
| --- | --- |
| **Request** | Is every item in the done list really covered? What was silently left out? |
| **Permission** | Can someone read or change what they should not? |
| **State** | What happens with two requests at once, a retry or a failure halfway through? |
| **Side effects** | Can something be sent, charged or deleted twice, or without approval? |
| **Input** | Empty, huge, malformed, in another time zone? |
| **Dependencies** | What if the external service is slow or returns an error? |

Use the [reviewer brief](../../templates/en/reviewer-brief.md). The plugin also brings a [ready-made reviewer](../../agents/reviewer.md), which has no editing tools and works on a temporary copy.

## Patterns with more than one agent

```mermaid
flowchart LR
    subgraph P1["Author and reviewer"]
        A1[Author] --> R1[Reviewer]
        R1 -. proven finding .-> A1
    end
    subgraph P2["Orchestrator, workers, validator"]
        O[Orchestrator] --> W1[Worker 1]
        W1 --> V[Validator]
        V --> O
        O --> W2[Worker 2]
    end
    subgraph P3["Parallel readers"]
        Q[Question] --> S1[Search A]
        Q --> S2[Search B]
        S1 --> J[Join]
        S2 --> J
    end
```

| Pattern | Use it when | Watch out for |
| --- | --- | --- |
| **One agent with good checks** | Almost always: start here | Long sessions losing focus |
| **Author and reviewer** | The change is risky, or errors are hard to see | Endless back and forth; set a limit |
| **Orchestrator and workers** | The work is large and splits into verifiable slices | Weak handoffs and lost context |
| **Parallel readers** | Research, search, reviewing separate angles | Duplicated work |
| **Parallel writers** | Slices touch different files, in isolated workspaces | Conflicts and inconsistent decisions |

**Read in parallel, write in sequence** is a good default. Agents that write at the same time step on each other's changes, and coordinating them can cost more than the time saved.

## The orchestrated flow

```mermaid
sequenceDiagram
    actor P as Person
    participant O as Orchestrator
    participant W as Worker
    participant V as Validator
    P->>O: Goal
    O->>P: Plan and done list
    P-->>O: Approved
    loop For each slice
        O->>W: Slice, with clean context
        W-->>O: Change and handoff
        O->>V: Done list and change
        V->>V: Run checks and use the application
        V-->>O: Pass, or proven findings
        opt Findings
            O->>W: Corrective slice
        end
    end
    O-->>P: Result, evidence and what is not verified
```

Three things keep this from drifting:

1. The done list is written **before** any code and does not change to fit the result.
2. The validator did not take part in the implementation.
3. Every handoff is structured, so problems get written down instead of forgotten.

<details>
<summary><b>Different model for the reviewer?</b></summary>

It can help, since two models may have different blind spots. It is not a substitute for reproducing the finding. Start with the same model and fresh context, then measure whether a different one finds more **proven** defects.

</details>

<details>
<summary><b>Measuring the reviewer</b></summary>

| Signal | What it tells you |
| --- | --- |
| Share of findings that led to a change | Whether the review is useful |
| Findings marked as wrong | How much noise it creates |
| Problems that reached production after review | What it misses |
| Cost and time per review | Whether it is worth it for this kind of change |

If people ignore most of the comments, the reviewer is training them to ignore the important ones too. Remove rules until what remains is worth reading.

</details>

---

[← Runtime proof](06-runtime-proof.md) · [Contents](../../README.md#contents) · [Next: Risk and autonomy →](08-risk-and-autonomy.md)
