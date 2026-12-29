# Toolkit: checagens para adicionar hoje

[← Limites e fontes](12-limits-and-sources.md) · [Conteúdo](../../README.pt-BR.md#conteúdo)

Sete checagens opcionais para projetos em JavaScript e TypeScript. Cada uma é uma ferramenta que já existe, com a configuração oficial dela. Se um dia você deixar este repositório de lado, elas continuam funcionando.

| Checagem | O que pega | Ferramenta | Quando roda |
| --- | --- | --- | --- |
| `complexity` | Funções com caminhos demais ou aninhadas demais | [ESLint](https://eslint.org/docs/latest/rules/complexity) | A cada edição e antes de terminar |
| `type-safety` | `any`, `!`, `@ts-ignore` e um `await` esquecido. Exige o modo strict se o projeto já passa nele | [typescript-eslint](https://typescript-eslint.io) | Antes de terminar |
| `imports` | Imports circulares e pastas que importam o que não deveriam | [dependency-cruiser](https://github.com/sverweij/dependency-cruiser) | Antes de terminar |
| `duplicates` | Blocos de código copiados para outro lugar | [jscpd](https://github.com/kucherenko/jscpd) | Antes de terminar |
| `secrets` | Senhas, tokens e chaves escritos no código | [Secretlint](https://github.com/secretlint/secretlint) | Antes de terminar |
| `dead-code` | Arquivos, exports e pacotes que ninguém usa | [Knip](https://knip.dev) | CI |
| `mutation` | Testes que continuam passando com o código errado | [Stryker](https://stryker-mutator.io) | CI, só nos arquivos que você escolher |

## Adicionar

O [setup](../../README.pt-BR.md#instalar) já oferece todas. Para adicionar uma depois, peça ao agente ou digite `/proof-of-done:add-checks`.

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

- `complexity` e `type-safety` contam por arquivo e pedem para baixar o número quando você corrige uma.
- `imports` guarda a lista das violações conhecidas.
- `duplicates` guarda a lista das cópias conhecidas.
- `secrets` não registra nada. Se achar um, mostra o arquivo e não bloqueia o agente até você resolver. Uma chave real precisa ser trocada onde foi criada, porque o Git guarda o histórico. A checagem lê só os arquivos atuais. Para procurar em commits antigos, use o [Gitleaks](https://github.com/gitleaks/gitleaks).
- `dead-code` guarda só o total. Se você corrige um problema e cria outro, o total não muda e a checagem passa.
- `mutation` guarda a nota atual como mínimo, até o teto de 80%.

Se o projeto usa os hooks, o agente precisa da sua aprovação para editar esses arquivos.

## O que já vem decidido, e o que você decide

| Limite | Padrão | Para mudar |
| --- | --- | --- |
| Complexidade de uma função | 15, e 4 níveis de aninhamento | `eslint.complexity.mjs`, ou `--max-complexity` ao adicionar |
| Tipos | Sem `any`, `!` ou `@ts-ignore`. Nenhuma promise sem `await` | `eslint.types.mjs` |
| Imports circulares, e produção importando testes | Proibidos | `.dependency-cruiser.cjs` |
| Código copiado | A partir de 100 tokens e 8 linhas. Testes ficam de fora | `.jscpd.json` |
| Segredos | As regras recomendadas do Secretlint. Arquivos no `.gitignore` não são lidos | `.secretlintrc.json` |
| Qual pasta pode importar qual | Nada. O setup sugere regras pelos nomes das pastas, e você confirma | `--forbid`, ou `.dependency-cruiser.cjs` |
| Arquivos críticos para mutação | Nada. Você escolhe | `stryker.config.json` |

Para a tabela completa de camadas, use a [guard-architecture](../../skills/guard-architecture/SKILL.md). Para uma regra que nasceu de um erro repetido, use a [correct](../../skills/correct/SKILL.md).

Comentários como `eslint-disable` não desligam `complexity` nem `type-safety`. Uma exceção entra na base registrada, com a sua aprovação.

## Ver cada uma falhar

O `prove` planta um erro para cada checagem, confirma que ela falha e remove o erro. Esta é a saída no [projeto de demonstração](../../examples/demo-shop/README.pt-BR.md):

```
| Check      | Planted mistake                   | Before              | With the mistake |
| complexity | a function with 60 branches       | passes              | blocked          |
| imports    | two files that import each other  | passes              | blocked          |
| imports    | src/ui cannot import src/data     | passes              | blocked          |
| duplicates | the same block in two files       | passes              | blocked          |
| secrets    | a token in the code               | passes              | blocked          |
| dead-code  | a file nobody imports             | passes              | blocked          |
| mutation   | code that no test covers          | measured when added | blocked          |
```

## Por qual começar

Comece por `secrets`, `complexity`, `imports` e, em TypeScript, `type-safety`. Adicione `duplicates` cedo se são os agentes que escrevem a maior parte do código: eles costumam reescrever um helper que já existe. Adicione `dead-code` quando o projeto já tiver passado por algumas reescritas. Deixe `mutation` por último: ela roda os testes de novo a cada pequena alteração que faz no código, então aponte para um a três arquivos, como o que cobra o cliente.

Complexidade baixa não garante código bom. Se o agente dividir uma função clara em cinco confusas só para passar, aumente o limite com `--max-complexity` ao adicionar a checagem, ou depois em `eslint.complexity.mjs`. O padrão é 15.
