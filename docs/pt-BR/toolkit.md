# Toolkit: checagens para adicionar hoje

[← Limites e fontes](12-limits-and-sources.md) · [Conteúdo](../../README.pt-BR.md#conteúdo)

Quatro checagens opcionais para projetos em JavaScript e TypeScript. Cada uma é uma ferramenta que já existe, com a configuração oficial dela. Se um dia você deixar este repositório de lado, elas continuam funcionando.

| Checagem | O que pega | Ferramenta | Quando roda |
| --- | --- | --- | --- |
| `complexity` | Funções com caminhos demais ou aninhadas demais | [ESLint](https://eslint.org/docs/latest/rules/complexity) | A cada edição e antes de terminar |
| `imports` | Imports circulares e pastas que importam o que não deveriam | [dependency-cruiser](https://github.com/sverweij/dependency-cruiser) | Antes de terminar |
| `dead-code` | Arquivos, exports e pacotes que ninguém usa | [Knip](https://knip.dev) | CI |
| `mutation` | Testes que continuam passando com o código errado | [Stryker](https://stryker-mutator.io) | CI, só nos arquivos que você escolher |

## Adicionar

Peça ao agente as checagens que você quer, ou digite `/proof-of-done:add-checks`. Ele olha o projeto, sugere uma ou duas, mostra o que vai mudar e espera a sua aprovação.

Dá para rodar o script sem agente, a partir de uma cópia deste repositório:

```bash
node skills/add-checks/scripts/checks.mjs plan ../my-project
node skills/add-checks/scripts/checks.mjs add ../my-project --only complexity,imports \
  --forbid "src/ui->src/data: Go through src/services." --write
node skills/add-checks/scripts/checks.mjs prove ../my-project
```

Sem `--write`, o `add` só mostra o que faria.

## Projetos que já têm problemas

A primeira execução registra as violações que existem hoje. Dali em diante, só as novas falham.

- `complexity` conta por arquivo e pede para baixar o número quando você corrige uma.
- `imports` guarda a lista das violações conhecidas.
- `dead-code` guarda só o total. Se você corrige um problema e cria outro, o total não muda e a checagem passa.
- `mutation` guarda a nota atual como mínimo, até o teto de 80%.

Se o projeto usa os hooks, o agente precisa da sua aprovação para editar esses arquivos.

## Ver cada uma falhar

O `prove` planta um erro para cada checagem, confirma que ela falha e remove o erro. Esta é a saída no [projeto de demonstração](../../examples/demo-shop/README.pt-BR.md):

```
| Check      | Planted mistake                   | Before              | With the mistake |
| complexity | a function with 60 branches       | passes              | blocked          |
| imports    | two files that import each other  | passes              | blocked          |
| imports    | src/ui cannot import src/data     | passes              | blocked          |
| dead-code  | a file nobody imports             | passes              | blocked          |
| mutation   | code that no test covers          | measured when added | blocked          |
```

## Por qual começar

Comece por `complexity` e `imports`, que levam segundos. Adicione `dead-code` quando o projeto já tiver passado por algumas reescritas. Deixe `mutation` por último: ela roda os testes de novo a cada pequena alteração que faz no código, então aponte para um a três arquivos, como o que cobra o cliente.

Complexidade baixa não garante código bom. Se o agente dividir uma função clara em cinco confusas só para passar, aumente o limite com `--max-complexity` ao adicionar a checagem, ou depois em `eslint.complexity.mjs`. O padrão é 15.
