# proof-of-done

**A practical guide to workflows and verification for AI agents you can trust.**

[Português (Brasil)](README.pt-BR.md) · [Full guide](docs/en/01-why-trust-is-built.md) · [Templates](templates/en/) · [Working example](examples/claude-code/)

---

An agent that says "done" has made a claim. This guide is about turning that claim into evidence: what to check, who checks it, in what order, and how much freedom an agent gets once the evidence is good.

It is written for developers who already use coding agents, or who run agents that talk to customers, and want to stop re-checking everything by hand.

## The idea in one minute

1. **Define done before the work starts.** Write down what must be true, in terms someone else can check.
2. **Let code enforce what code can enforce.** Types, lint, tests and permissions work the same way every time. Instructions do not.
3. **Make the agent prove the result.** Run the real thing and attach the output, the screenshot or the response.
4. **Have someone else check.** The agent that did the work should not be the only one to approve it.
5. **Match autonomy to risk.** A typo fix and a payment change do not deserve the same process.
6. **Turn every repeated correction into a check.** That is how the system improves.

## The verification pyramid

Each layer catches what the one below cannot see. Build from the bottom up: the lower layers are cheaper to run and more predictable.

![The verification pyramid: five layers, built from the bottom up](assets/verification-pyramid.en.svg)

Written instructions (`AGENTS.md`, `CLAUDE.md`, skills, prompts) are not a layer. They guide the agent, but they verify nothing. See [chapter 2](docs/en/02-verification-pyramid.md).

## The workflow

```mermaid
flowchart TD
    A[Specify] --> B[Agree on done]
    B --> C[Plan]
    C --> D[Build]
    D --> E{Checks pass?}
    E -- no --> D
    E -- yes --> F{Proof holds?}
    F -- no --> D
    F -- yes --> G{Review passes?}
    G -- no --> D
    G -- yes --> H[Merge by risk]
    H --> I[Observe]
    I --> J[Learn]
    J -. new check .-> E
    J -. better spec .-> A
```

Every stage has an input, an output and a gate. [Chapter 3](docs/en/03-workflow.md) explains each one and how they connect.

## Contents

| # | Chapter | The question it answers |
| --- | --- | --- |
| 1 | [Why trust is built](docs/en/01-why-trust-is-built.md) | Why isn't a better model or a longer prompt enough? |
| 2 | [The verification pyramid](docs/en/02-verification-pyramid.md) | Which kinds of checks exist, and where do I invest first? |
| 3 | [The workflow, stage by stage](docs/en/03-workflow.md) | What happens from request to production? |
| 4 | [Guardrails](docs/en/04-guardrails.md) | How do I make rules that cannot be ignored? |
| 5 | [Runtime proof](docs/en/05-runtime-proof.md) | How does an agent show that it works? |
| 6 | [Independent review and multiple agents](docs/en/06-independent-review.md) | Who checks the agent, and when do more agents help? |
| 7 | [Risk and autonomy](docs/en/07-risk-and-autonomy.md) | When can an agent merge or act alone? |
| 8 | [Agents that talk to people](docs/en/08-conversational-agents.md) | How do I verify a support or sales agent? |
| 9 | [The correction loop](docs/en/09-correction-loop.md) | How do I stop the same mistake from coming back? |
| 10 | [Adoption plan](docs/en/10-adoption.md) | Where do I start on Monday? |
| 11 | [Limits and sources](docs/en/11-limits-and-sources.md) | Where do experts disagree, and what is this based on? |

## Pick a path

- **I have 10 minutes.** Read this page, then [the adoption plan](docs/en/10-adoption.md).
- **My agent keeps saying "done" when it isn't.** Read chapters [3](docs/en/03-workflow.md) and [5](docs/en/05-runtime-proof.md), then install the [example hooks](examples/claude-code/).
- **I want agents to merge their own work.** Read chapters [4](docs/en/04-guardrails.md), [6](docs/en/06-independent-review.md) and [7](docs/en/07-risk-and-autonomy.md), in that order.
- **My agent talks to customers.** Go to chapter [8](docs/en/08-conversational-agents.md).

## What you can copy

| Item | Use it for |
| --- | --- |
| [Definition of done](templates/en/definition-of-done.md) | Agreeing on what will be checked, before building |
| [Handoff report](templates/en/handoff.md) | Passing work between agents or sessions without losing context |
| [Reviewer brief](templates/en/reviewer-brief.md) | Starting an independent review that only accepts proven findings |
| [Agent instructions](templates/en/agent-instructions.md) | A short instructions file that points to checks |
| [Pull request](templates/en/pull-request.md) | Showing evidence and risk to whoever approves |
| [Claude Code hooks](examples/claude-code/) | Blocking risky commands and refusing "done" while checks fail |
| [GitHub Actions workflow](examples/github-actions/verify.yml) | Running the same checks for everyone |

The ideas work with any agent. The runnable example uses Claude Code because its hooks make the point easy to show.

## Contributing

Corrections, counterexamples and translations are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE). Talks and articles cited here belong to their authors; this guide summarizes them in its own words and links to the originals.
