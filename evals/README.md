# Does the agent choose the right skill?

[Português](README.pt-BR.md)

Nine everyday requests, none of which names a skill. Eight should start a specific one, and one (`typo`) should start none.

```bash
claude plugin eval . --scaffold --runs 1 --ablation none
```

Run it from the root of the repository, signed in to Claude Code. **It uses your account**: each case is a real session. Use `--case new-feature` for a single one, and `--runs 3` for a more reliable answer. `--scaffold` runs the `fixture.sh` of each case, which creates a small shop.

| If | Then |
| --- | --- |
| A case fails | Rewrite the `description` of the skill and run it again |
| `typo` fails | Some description is too broad |
| It works here but not in your project | Other instructions or skills may be competing |

The instructions that the setup adds to `CLAUDE.md` are **not** loaded here, so real projects start with an advantage.
