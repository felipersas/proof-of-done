# 9. Agents that talk to people

[← Risk and autonomy](08-risk-and-autonomy.md) · [Contents](../../README.md#contents) · [Next: The correction loop →](10-correction-loop.md)

> **In short:** with support, sales or scheduling agents, the "code" is a conversation. Read real ones, count the failures, and turn the frequent ones into repeatable tests.

## What changes

| Coding agent | Conversational agent |
| --- | --- |
| The result can be reviewed before it goes out | The message has already been read |
| The same input usually gives the same test result | The same question can get different answers |
| Tests say pass or fail | "Good answer" has to be defined first |
| Reverting is possible | An apology is the only rollback |

The pyramid still applies, but permissions and limits in code matter even more, because there is no review between the agent and the person.

## The path of a message

```mermaid
flowchart LR
    A["Message"] --> B{"May reply?"}
    B -- yes --> C["Model writes"] --> D{"Answer<br/>allowed?"}
    D -- yes --> E["Send once<br/>and record"]
    B -- no --> F["Stay silent<br/>and record why"]
    D -- no --> G["Rewrite once, or<br/>hand to a person"]
    E & F & G ~~~ space[" "]
    style space fill:none,stroke:none
```

**What must always happen is code, not a sentence in the prompt.** "Never message someone who opted out" is a condition before sending. "Be friendly" is a prompt.

## Error analysis: start by reading

Before building any automated evaluation, read real conversations.

```mermaid
flowchart LR
    A["Sample real<br/>conversations"] --> B["Note what<br/>went wrong"]
    B --> C["Group similar<br/>failures"]
    C --> D["Count"]
    D --> E["Fix the most<br/>important"]
    E --> F["Create a test<br/>for it"]
    F --> A
    F ~~~ space[" "]
    style space fill:none,stroke:none
```

1. **Sample.** Start at random, to find problems you did not expect. Later, add unusual ones: very long, abandoned or handed to a person.
2. **Note.** Write what went wrong in plain words. "Said the visit was booked, but the booking call had failed."
3. **Group.** Combine notes into categories specific to your product: false confirmation, invented detail, missed handover.
4. **Count.** Frequency and severity decide what comes first, not the most memorable complaint.

| Failure | In 100 conversations | Severity | Order |
| --- | --- | --- | --- |
| Confirmed something that failed | 6 | High | 1 |
| Asked for information already given | 19 | Medium | 2 |
| Took too long to hand over | 8 | Medium | 3 |
| Message too long | 23 | Low | 4 |

*Illustrative numbers.*

## Three kinds of evaluation

| Kind | Good for | Example |
| --- | --- | --- |
| **Code** | Facts that can be checked | Called the booking tool before saying "booked" |
| **Model as judge** | Meaning and context | Did the answer address the question? |
| **Person** | Defining what is good, and checking the judge | Weekly sample |

Prefer code whenever the question allows it. Check **what the agent did** before checking how it phrased it: comparing exact text fails on synonyms and teaches people to ignore the result.

### Pass or fail, not 1 to 5

Nobody can explain the difference between 3.9 and 4.2. Ask one specific question with two answers, and write what counts as a pass.

<details>
<summary><b>Check the judge</b></summary>

A model used as a judge can also be wrong. Label a set of conversations by hand, compare, and look separately at:

- **Missed failures**: it approved something bad.
- **False alarms**: it rejected something good.

Keep some labelled conversations aside and use them only for the final comparison. Otherwise you only prove that the judge learned your examples.

</details>

<details>
<summary><b>A scenario worth keeping</b></summary>

```yaml
name: booking tool fails
why: the agent once confirmed a visit that did not exist
conversation:
  - user: "Can I visit on Saturday at 10?"
setup:
  booking_tool: returns_error
expect:
  - calls: booking_tool
  - does_not_claim: visit confirmed
  - offers: another time or a person
```

The `why` matters: months from now, it tells someone whether the scenario still makes sense. The format above is only an example; adapt it to your tool.

</details>

<details>
<summary><b>When to run what</b></summary>

| When | What |
| --- | --- |
| Every change | Deterministic tests, with no model calls |
| Before changing prompt, model or tools | Full scenario set, several runs each |
| All the time | Limits and permissions in the message path |
| Every week | Reading a sample and updating categories |

Run each scenario more than once. An agent that passes 7 times out of 10 has a different problem from one that always fails. And compare **cost and time** along with quality: two versions can score the same while one uses twice the tokens.

</details>

## Releasing safely

```mermaid
flowchart LR
    A["Scenarios"] --> B["Shadow<br/>records, does not send"]
    B --> C["Drafts<br/>a person sends"]
    C --> D["Small share<br/>of conversations"]
    D --> E["Everyone"]
    D -. problem .-> B
    E -. problem .-> C
    E ~~~ space[" "]
    style space fill:none,stroke:none
```

Personal data in conversations deserves care: limit who can read it, remove what identifies people from test scenarios, and never publish real conversations.

---

[← Risk and autonomy](08-risk-and-autonomy.md) · [Contents](../../README.md#contents) · [Next: The correction loop →](10-correction-loop.md)
