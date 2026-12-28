# 11. Limits and sources

[← Adoption plan](10-adoption.md) · [Contents](../../README.md#contents)

> **In short:** this is a synthesis of public practice, not settled science. Experts disagree on important points, and your results depend on your context.

## Where experts disagree

### Can people stop reading the code?

- **Mostly yes, with strong foundations.** Lauren Tan reports that her team merged 11,000 pull requests in a month with about 0.5% reverted, and that most product code no longer needs deep human review. She also says it took her about six months to build an environment that allowed this.
- **Not yet.** Dex Horthy says his team tried to stop reading code in 2025 and regretted it. He argues that models are trained to make tests pass, not to keep a codebase maintainable for years, and recommends aligning on design first and still reading the code.

**Our reading:** tests show whether something works today. They say little about whether it will be easy to change in a year. Automate the first question and keep people involved in the second.

### Do more instructions help?

Lydia Hallie, from the Claude Code team, recommends that the instructions file hold only what the model cannot see in the code, and says emphatic reminders can make recent models perform worse. Talha Sheikh makes a complementary point: good instructions still do not verify anything.

**Our reading:** short instructions, strong checks.

### Many agents or few?

Factory describes missions that run for days with specialised roles, but with writing done in sequence, because parallel writers got in each other's way. Anthropic's advice is to begin with the simplest solution and add complexity only when it brings a measurable improvement.

**Our reading:** one agent with good checks, then a reviewer, and only then an orchestrator.

## What this guide does not solve

- **Unknown problems.** Checks cover what someone thought of.
- **A wrong goal.** You can verify perfectly that you built the wrong thing.
- **Security by itself.** Agents that read untrusted content can be manipulated. Limit permissions and isolate the environment.
- **Maintainability.** There is still no reliable automatic measure of good design.

## About the numbers

Figures from talks were reported by the speakers about their own companies. They were not independently verified, and they come from teams with uncommon resources. Use them as a reference, not as a target. Tables marked as illustrative use invented numbers to explain the method.

## Sources

| Source | What it contributed |
| --- | --- |
| Lauren Tan, [All Code Is Slop (Except Mine)](https://www.youtube.com/watch?v=O_zcc6Xl12g) | Trust pyramid, codebase as input, corrections becoming checks, feature map |
| Dex Horthy, [Harness Engineering is not Enough: Why Software Factories Fail](https://www.youtube.com/watch?v=Ib5GBkD555M) | Limits of full automation, design before code, vertical slices |
| Luke Alvoeiro, [The Multi-Agent Architecture That Actually Ships](https://www.youtube.com/watch?v=ow1we5PzK-o) | Validation contract, separate roles, structured handoffs |
| Talha Sheikh, [Your coding agent doesn't always follow your rules](https://www.youtube.com/watch?v=MpZzWMdmQCE) | Verification versus instruction, checks at the end of a session |
| Lydia Hallie, [Rethinking Claude Code Best Practices](https://www.youtube.com/watch?v=vlfCjWuv4es) | Permissions, sandbox, verification points, review by risk |
| Will Bond and Ameya Ketkar, [Building uReview, Uber's Multi-Agent Code Review Engine](https://www.youtube.com/watch?v=EL123UNokkI) | Measuring and filtering automated review |
| Claude, [Building verification loops in Claude Code](https://www.youtube.com/watch?v=mQZB0l-rhxE) | Turning manual checks into repeatable steps |
| Hamel Husain, [AI Eval Concepts Explained in 15 Minutes](https://www.youtube.com/watch?v=3rlYBCDK0K4) | Error analysis, pass or fail, checking the judge |
| Philipp Schmid, [I deleted 90% of my harness (And It Got Better)](https://www.youtube.com/watch?v=AnUH-wLTizU) | Comparing cost along with quality |
| Anthropic, [Building effective agents](https://www.anthropic.com/engineering/building-effective-agents) | Workflow patterns and simplicity |
| Claude Code, [Hooks reference](https://code.claude.com/docs/en/hooks) | Behaviour of the hooks used in the example |

The talks were consulted through their automatic transcripts, without the slides. If something here misrepresents a source, please [open an issue](../../CONTRIBUTING.md).

## See also

[pstack](https://github.com/cursor/plugins/tree/main/pstack), Lauren Tan's open-source set of skills, puts several of these ideas into practice.

---

[← Adoption plan](10-adoption.md) · [Contents](../../README.md#contents)
