# proof-of-done

**How to trust work done by AI agents, without checking everything by hand.**

[Leia em português](README.pt-BR.md)

You ask an agent for something. It says "done". You try it, and it isn't.

This guide shows how to make the agent **prove** that it finished: a simple process, rules that cannot be ignored, and skills ready to install.

## How it works

<img src="assets/how-it-works.en.svg" alt="How it works: agree, build, prove, review and merge. If the proof or the review fails, the work goes back to build." width="840">

Take this request: *"Let customers cancel an order."*

| Step | In practice |
| --- | --- |
| **1. Agree** | "The order shows as cancelled, the stock returns, and nobody can cancel someone else's order." |
| **2. Build** | One small part at a time |
| **3. Prove** | The tests pass, and the agent cancels a real test order and shows the result |
| **4. Review** | Another agent, with no context, tries to cancel someone else's order |
| **5. Merge** | It affects customers, so a person approves |

When the same mistake shows up twice, it becomes an automatic check.

**[See this task from start to finish](docs/en/walkthrough.md)**, with the real outputs and the two mistakes found along the way.

## Who checks what

<img src="assets/verification-pyramid.en.svg" alt="The verification pyramid, from bottom to top: foundations, automated checks, runtime proof, independent review and human judgement" width="640">

Start at the bottom. What code can guarantee should not depend on a reminder in the prompt, or on someone noticing.

## Start here

**1. Install**, inside Claude Code:

```
/plugin marketplace add felipersas/proof-of-done
/plugin install proof-of-done@proof-of-done
```

**2. Prepare your project.** The agent shows what is already verified, what is missing, and sets up the rest with your approval:

```
/proof-of-done:setup-project
```

**3. Work as usual.** On the next feature, the agent interviews you before building. To start it yourself, type `/proof-of-done:define-done`.

<details>
<summary><b>Does the agent use the skills by itself?</b></summary>

| Part | Runs when | Guaranteed? |
| --- | --- | --- |
| **Skills** | The agent sees that the task matches the description | No. It usually works, but it is the agent's decision |
| **Instructions** (added by the setup) | Always read, and say when to use each skill | No, but they help a lot |
| **Hooks** (turned on by the setup) | Before commands, after edits and before finishing | **Yes.** It does not depend on the agent |

That is why installing is not enough: without the setup, nothing stops the agent from saying "done" while the tests fail.

</details>

[All twelve skills](skills/README.md) · Rather not install anything? Copy the [definition of done](templates/en/definition-of-done.md).

## Contents

| | Chapter | You will learn |
| --- | --- | --- |
| **See** | [A real task, from start to finish](docs/en/walkthrough.md) | What the agent does, and what blocks it |
| **Understand** | 1. [Why trust is built](docs/en/01-why-trust-is-built.md) | Why "done" is only a claim |
| | 2. [The verification pyramid](docs/en/02-verification-pyramid.md) | What each kind of check catches |
| | 3. [The workflow](docs/en/03-workflow.md) | The process in detail |
| **Guarantee** | 4. [Guardrails](docs/en/04-guardrails.md) | Rules that cannot be ignored |
| | 5. [Architecture rules](docs/en/05-architecture-rules.md) | Who can import what |
| | 6. [Runtime proof](docs/en/06-runtime-proof.md) | How to show that it works |
| | 7. [Independent review](docs/en/07-independent-review.md) | How to use a second agent |
| **Scale** | 8. [Risk and autonomy](docs/en/08-risk-and-autonomy.md) | When the agent can act alone |
| | 9. [Agents that talk to people](docs/en/09-conversational-agents.md) | How to verify conversations |
| | 10. [The correction loop](docs/en/10-correction-loop.md) | How to stop repeated mistakes |
| | 11. [Adoption plan](docs/en/11-adoption.md) | What to do in the first month |
| | [Toolkit](docs/en/toolkit.md) | How to add complexity, import, dead code and mutation checks |
| | 12. [Limits and sources](docs/en/12-limits-and-sources.md) | Where experts disagree |

**To copy:** [skills](skills/README.md) · [templates](templates/en/) · [demo project](examples/demo-shop/README.md) · [Claude Code hooks](hooks/README.md) · [architecture rules](examples/architecture-rules/README.md) · [GitHub Actions](examples/github-actions/verify.yml)

---

[Contribute](CONTRIBUTING.md) · [MIT license](LICENSE) · [Credits](NOTICE.md)
