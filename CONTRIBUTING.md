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
node --test hooks/hooks.test.mjs examples/architecture-rules/check-imports.test.mjs skills/setup-project/scripts/setup.test.mjs skills/setup-project/scripts/init.test.mjs skills/add-checks/scripts/checks.test.mjs examples/demo-shop/test/orders.test.js
```

## Português

Contribuições úteis: um erro, um contraexemplo de uso real, uma explicação mais clara ou uma tradução melhor.

1. O inglês é a versão principal. Altere `docs/en` primeiro e depois faça a mesma mudança em `docs/pt-BR`.
2. Coloque o link da fonte de toda afirmação ou número. Avise quando o dado foi relatado pelo autor e não verificado.
3. Não inclua dados de clientes, código privado nem capturas com informação real.
4. Seja breve. Se um parágrafo não ajuda alguém a decidir ou agir, tire.
5. Rode as verificações acima. Se preferir, abra a issue ou o pull request em português.
