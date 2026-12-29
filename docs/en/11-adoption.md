# 11. Adoption plan

[← The correction loop](10-correction-loop.md) · [Contents](../../README.md#contents) · [Next: Limits and sources →](12-limits-and-sources.md)

> **In short:** start with one repository and one type of task. Get the basic checks blocking before adding more agents.

## Where are you today?

| Stage | Signs | Next step |
| --- | --- | --- |
| **0. Manual** | You test everything by hand and report bugs back to the agent | One command that runs all checks |
| **1. Checked** | Types, lint and tests exist, but running them is optional | Make them block |
| **2. Proven** | The agent runs the application and attaches evidence | Independent review for risky changes |
| **3. Reviewed** | Findings are reproduced; risk levels are defined | Automatic merge for low-risk changes |
| **4. Improving** | Repeated corrections become checks; results are measured | Expand to other types of task |

Do not skip stages. Automatic merge without blocking checks is stage 0 at a higher speed.

## The first month

```mermaid
flowchart LR
    W1["Week 1<br/>One command<br/>that verifies"] --> W2["Week 2<br/>Make it block"]
    W2 --> W3["Week 3<br/>Runtime proof"]
    W3 --> W4["Week 4<br/>Review and risk"]
    W4 ~~~ space[" "]
    style space fill:none,stroke:none
```

<details>
<summary><b>Week 1: one command</b></summary>

- [ ] Create one command that runs types, lint and tests
- [ ] Fix or remove the tests that fail at random
- [ ] Write a short instructions file with that command ([template](../../templates/en/agent-instructions.md))
- [ ] List your last three real problems and what could have caught them

</details>

<details>
<summary><b>Week 2: make it block</b></summary>

- [ ] Run the command on every pull request and require it to merge
- [ ] Protect the main branch
- [ ] Block irreversible commands and access to secrets
- [ ] Forbid the most dangerous import ([chapter 5](05-architecture-rules.md))
- [ ] Refuse "done" while checks fail ([example](../../examples/claude-code/))

</details>

<details>
<summary><b>Week 3: runtime proof</b></summary>

- [ ] One command that starts the application with test data
- [ ] Map the five most important paths
- [ ] Require evidence in the pull request ([template](../../templates/en/pull-request.md))
- [ ] Use a [definition of done](../../templates/en/definition-of-done.md) on every feature

</details>

<details>
<summary><b>Week 4: review and risk</b></summary>

- [ ] Agree on what is low, medium and high risk in **your** project
- [ ] Try independent review on one risky change ([template](../../templates/en/reviewer-brief.md))
- [ ] Turn one repeated correction into a check
- [ ] Decide what will be measured

</details>

## Common mistakes

| Mistake | What happens | Instead |
| --- | --- | --- |
| Adding agents before checks | More output to verify by hand | Checks first |
| Growing the instructions file after every mistake | Long, contradictory, ignored | Turn repeated mistakes into checks |
| Letting the author approve itself | The same blind spot, twice | Fresh context |
| Accepting every review comment | Endless changes with no gain | Only proven findings |
| Weakening a test to make it pass | The problem goes to production | Treat test changes as high risk |
| Checks that take too long | People and agents avoid them | Fast ones on each edit, full ones on the pull request |
| Trusting a green result that never ran | Skipped tests look like passing tests | Fail when nothing was executed |
| Evidence from before the last change | It proves something else | Verify again after every edit |

## Keep it proportional

The goal is to spend less attention on work that can be checked, not to add ceremony. If a step has not caught anything useful in months, ask whether it still deserves to exist.

---

[← The correction loop](10-correction-loop.md) · [Contents](../../README.md#contents) · [Next: Limits and sources →](12-limits-and-sources.md)
