# Working in this repository

- Write commits in the [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/) format: `type(optional scope): what changed`, in English. The types are in [CONTRIBUTING.md](CONTRIBUTING.md). CI refuses any other format.
- Turn the local hook on once per clone: `git config core.hooksPath .githooks`. Do not skip it with `--no-verify`.
- Follow the other rules and run the checks in [CONTRIBUTING.md](CONTRIBUTING.md) before you commit.
