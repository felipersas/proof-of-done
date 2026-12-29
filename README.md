# proof-of-done

**A Claude Code plugin that makes the agent prove its work before it says "done".**

[Leia em português](README.pt-BR.md)

You ask an agent for something, it says "done", and when you try it, something is missing. With this plugin, the agent agrees with you on what "done" means before it starts, and it cannot finish while the checks of your project fail.

It is free, open source, and works in projects of any language.

## What is in it

| Part | What it is | Example |
| --- | --- | --- |
| [14 skills](skills/README.md) | Instructions that the agent follows at each stage of a task | `define-done` interviews you before the code is written |
| [5 hooks](hooks/README.md) | Small scripts that Claude Code runs by itself, and that can block the agent | `proof-gate` runs your tests when the agent tries to finish |
| [7 optional checks](docs/en/toolkit.md) | Known tools, configured for you (JavaScript and TypeScript only) | A limit on how complex a function can be |
| [Guide and templates](#contents) | The method explained, for those who want to go deeper or not install anything | A definition of done to copy |

## What it looks like

The agent writes the code to cancel an order and tries to finish. The hook runs the tests, one fails, and the agent receives this in your place:

```
Not done yet (attempt 1 of 3). Fix the cause, not the check.

not ok 3 - refuses an order already shipped
    200 !== 409
```

It fixes the code and tries again. After three attempts it has to stop and tell you that the work is **not verified**.

## Install

You need [Claude Code](https://code.claude.com/docs), Git and Node.js 22 or newer. In the folder of your project, run:

```bash
npx github:felipersas/proof-of-done
```

It asks everything before changing anything:

| Step | What happens |
| --- | --- |
| 1. Looks | Finds your tests, lint and type check, runs them and shows which ones pass |
| 2. Asks | How much to enforce, and which limits you want: complexity, types, imports between folders, copied code, secrets |
| 3. Shows | Every file and package it will add. You approve or cancel |
| 4. Applies | Installs the plugin and the limits. Problems that already exist are recorded and do not block anyone |
| 5. Proves | Plants a mistake for each limit, and shows that it was caught |

Then open a new Claude Code session and ask for something real.

**Prefer to talk to the agent?** Do the same inside Claude Code. It reads your code and suggests the limits:

```
/plugin marketplace add felipersas/proof-of-done
/plugin install proof-of-done@proof-of-done
/proof-of-done:setup-project
```

| Later | Command |
| --- | --- |
| Something is not blocking | `npx github:felipersas/proof-of-done doctor` |
| See the limits catch a mistake again | `npx github:felipersas/proof-of-done prove` |
| Undo the setup | `npx github:felipersas/proof-of-done remove` |
| Without questions, for scripts | `npx github:felipersas/proof-of-done --yes` |
| See what would change | `npx github:felipersas/proof-of-done --dry-run` |

<details>
<summary><b>Which files does it add?</b></summary>

| File | What for |
| --- | --- |
| `CLAUDE.md` | A section that says when to use each skill. The rest of the file stays as it is |
| `.claude/verify.json` | The commands that must pass before the agent finishes, such as `npm test`. Deleting it turns the hooks off |
| `.claude/settings.json` | Stops the agent from reading files with secrets, such as `.env` |
| One or two files for each limit | The official configuration of each tool, explained in the [toolkit](docs/en/toolkit.md) |

</details>

<details>
<summary><b>Does it work with Cursor, Codex or another agent?</b></summary>

The skills do: run `npx skills add felipersas/proof-of-done`. The hooks were made for Claude Code, so in other agents nothing blocks the end of a task.

</details>

<details>
<summary><b>Does the agent use everything by itself?</b></summary>

| Part | Runs when | Guaranteed? |
| --- | --- | --- |
| Skills | The agent sees that the task matches the description | No. It is the agent's decision |
| Section in `CLAUDE.md` | Read in every session, and says when to use each skill | No, but it helps |
| Hooks | Before commands, before and after edits, and before finishing | **Yes**, after the setup |

</details>

## The method

Every task goes through five steps, and the plugin has a part for each one:

<img src="assets/how-it-works.en.svg" alt="How it works: agree, build, prove, review and merge. If the proof or the review fails, the work goes back to build." width="840">

| Step | What happens, for *"let customers cancel an order"* | What does it |
| --- | --- | --- |
| **1. Agree** | You approve a short list: the order shows as cancelled, the stock returns, nobody cancels someone else's order | `define-done` |
| **2. Build** | The agent writes the tests and the code, and the hooks check them | `check-edit`, `proof-gate` |
| **3. Prove** | The agent opens the application and cancels a test order | `prove-it` |
| **4. Review** | Another agent, which did not see the first one work, tries to break it | `interrogate` |
| **5. Merge** | You read what was verified and what was not, and decide | `finish-change` |

Small changes skip most of this. When the same mistake shows up twice, `correct` turns it into an automatic check.

**[See this task from start to finish](docs/en/walkthrough.md)**, with the real outputs and the two mistakes found along the way.

The order of the checks follows a pyramid. What a machine can check comes first, and a person decides at the end:

<img src="assets/verification-pyramid.en.svg" alt="The verification pyramid, from bottom to top: foundations, automated checks, runtime proof, independent review and human judgement" width="640">

The pyramid adapts the one Lauren Tan presents in [All Code Is Slop (Except Mine)](https://www.youtube.com/watch?v=O_zcc6Xl12g). The other sources are in [Limits and sources](docs/en/12-limits-and-sources.md).

## Contents

You do not need to read the guide to use the plugin. To understand the reasons behind it, start with the first two rows.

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
| | [Toolkit](docs/en/toolkit.md) | How to limit complexity, types, imports, copied code, secrets, dead code and weak tests |
| | 12. [Limits and sources](docs/en/12-limits-and-sources.md) | Where experts disagree |

**To copy:** [templates](templates/en/) · [demo project](examples/demo-shop/README.md) · [architecture rules](examples/architecture-rules/README.md) · [GitHub Actions](examples/github-actions/verify.yml)

---

[Contribute](CONTRIBUTING.md) · [MIT license](LICENSE) · [Credits](NOTICE.md)
