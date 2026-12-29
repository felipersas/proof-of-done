# Contributing · Como contribuir

## English

Useful contributions: a mistake, a counterexample from real use, a clearer explanation, or a better translation.

1. English is the primary version. Change `docs/en` first, then make the same change in `docs/pt-BR`.
2. Link the source of any claim or number. Say when it was reported by the author and not verified.
3. Do not include customer data, private code or screenshots with real information.
4. Keep it short. If a paragraph does not help someone decide or act, remove it.
5. Run the checks:

```bash
node scripts/check-docs.mjs
node --test scripts/check-commits.test.mjs hooks/hooks.test.mjs examples/architecture-rules/check-imports.test.mjs skills/setup-project/scripts/setup.test.mjs skills/setup-project/scripts/init.test.mjs skills/add-checks/scripts/checks.test.mjs examples/demo-shop/test/orders.test.js
```

### Commits

Use [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/): `type(optional scope): what changed`, in English.

| Type | For |
| --- | --- |
| `feat` | Something new for who uses the project |
| `fix` | A bug |
| `docs` | Only documentation |
| `refactor`, `perf`, `style` | Code that changes without a new feature or a fix |
| `test`, `build`, `ci`, `chore` | Tests, packages, automation and maintenance |
| `revert` | Undoes a previous commit |

Example: `feat(add-checks): find copied code`. Add `!` before the colon when the change breaks existing use: `feat(init)!: rename an option`.

CI checks every new commit. To check on your machine too, run this once:

```bash
git config core.hooksPath .githooks
```

## Português

Contribuições úteis: um erro, um contraexemplo de uso real, uma explicação mais clara ou uma tradução melhor.

1. O inglês é a versão principal. Altere `docs/en` primeiro e depois faça a mesma mudança em `docs/pt-BR`.
2. Coloque o link da fonte de toda afirmação ou número. Avise quando o dado foi relatado pelo autor e não verificado.
3. Não inclua dados de clientes, código privado nem capturas com informação real.
4. Seja breve. Se um parágrafo não ajuda alguém a decidir ou agir, tire.
5. Rode as verificações acima. Se preferir, abra a issue ou o pull request em português.

### Commits

Use [Conventional Commits](https://www.conventionalcommits.org/pt-br/v1.0.0/): `tipo(escopo opcional): o que mudou`, em inglês. Os tipos estão na tabela acima.

Exemplo: `feat(add-checks): find copied code`. Coloque `!` antes dos dois pontos quando a mudança quebrar o uso atual: `feat(init)!: rename an option`.

O CI confere todo commit novo. Para conferir também na sua máquina, rode uma vez:

```bash
git config core.hooksPath .githooks
```
