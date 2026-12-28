# 2. The verification pyramid

[← Why trust is built](01-why-trust-is-built.md) · [Contents](../../README.md#contents) · [Next: The workflow →](03-workflow.md)

> **In short:** stack different kinds of checks. Put the cheap, predictable ones at the bottom, and save people for what only people can judge.

## The five layers

![The verification pyramid: five layers, built from the bottom up](../../assets/verification-pyramid.en.svg)

| Layer | What it catches | What it misses | Cost per run | Same answer every time? |
| --- | --- | --- | --- | --- |
| **1. Foundations** | Whole classes of mistakes, by making them hard or impossible to write | Wrong behaviour that is still valid code | Almost none | Yes |
| **2. Automated checks** | Known rules, regressions, broken contracts | Anything nobody wrote a check for | Low | Mostly; flaky tests break this |
| **3. Runtime proof** | "It compiles but doesn't work", broken screens, wrong configuration | Paths nobody exercised | Medium | Depends on the environment |
| **4. Independent review** | Wrong assumptions, edge cases, gaps between request and result | Shared blind spots between author and reviewer | Medium to high | No |
| **5. Human judgement** | Wrong goal, unacceptable risk, poor product decision | Details, when there is too much to read | Highest | No |

## How the layers interact

Layers work as filters. Each one should receive work that already passed the one below, so expensive attention is never spent on cheap mistakes.

```mermaid
flowchart LR
    W[Change] --> A{Layers 1–2}
    A -- fails --> X[Back to the agent<br/>with the error message]
    A -- passes --> B{Layer 3}
    B -- fails --> X
    B -- passes --> C{Layer 4}
    C -- proven finding --> X
    C -- nothing proven --> D{Layer 5<br/>if risk requires it}
    D -- rejected --> X
    D -- accepted --> M[Merge]
    X --> W
```

Findings also travel **down**. When a person catches something, ask which lower layer could have caught it:

- A reviewer keeps flagging the same import → a lint rule (layer 2).
- A test keeps catching the same invalid state → a type that cannot express it (layer 1).
- A person keeps finding a broken button → a scripted browser check (layer 3).

Over time, the upper layers see fewer repeated problems and more genuinely new ones.

## Where instructions fit

`AGENTS.md`, `CLAUDE.md`, skills and prompts sit **beside** the pyramid. They raise the chance of a good first attempt, but they do not return pass or fail.

| Put it in instructions | Put it in a check |
| --- | --- |
| Why the system is shaped this way | What must never be imported from where |
| How to weigh two valid options | Formatting, naming, forbidden functions |
| Facts that cannot be seen in the code | "Always run the tests before finishing" |

If breaking a rule would cause an incident, it does not belong only in instructions.

## Where to invest first

Start at the lowest layer that could have caught your **last three real problems**. For most teams that means:

1. Make the existing type check, lint and tests run automatically, and make them block.
2. Give the agent a way to run the application.
3. Add an independent review for risky changes only.

Adding a reviewer agent on top of a codebase without tests is a common and expensive mistake: you pay a model to find, unreliably, what a test would find every time.

## Common misreadings

- **"Upper layers replace lower ones."** They do not. A reviewer can miss what a type checker never would.
- **"All five layers, every time."** Use the layers the risk calls for. [Chapter 7](07-risk-and-autonomy.md) shows how to choose.
- **"100% coverage means verified."** Coverage shows which lines ran, not whether the tests would notice if they were wrong.

> **Where this comes from.** The layers adapt the trust pyramid Lauren Tan presents in [All Code Is Slop (Except Mine)](https://www.youtube.com/watch?v=O_zcc6Xl12g). She draws it inverted and includes written guidance as the last layer. Here instructions sit outside, and review and human judgement are added as layers.

---

[← Why trust is built](01-why-trust-is-built.md) · [Contents](../../README.md#contents) · [Next: The workflow →](03-workflow.md)
