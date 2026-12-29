# proof-of-done

**Um plugin para o Claude Code que faz o agente provar o trabalho antes de dizer "pronto".**

[Read in English](README.md)

Você pede algo a um agente, ele diz "pronto" e, quando você testa, falta alguma coisa. Com este plugin, o agente combina com você o que é "pronto" antes de começar, e não consegue terminar enquanto as checagens do seu projeto falham.

É gratuito, de código aberto e serve para projetos em qualquer linguagem.

## O que vem nele

| Parte | O que é | Exemplo |
| --- | --- | --- |
| [12 skills](skills/README.pt-BR.md) | Instruções que o agente segue em cada etapa da tarefa | `define-done` entrevista você antes de o código ser escrito |
| [5 hooks](hooks/README.pt-BR.md) | Pequenos scripts que o Claude Code roda sozinho e que podem bloquear o agente | `proof-gate` roda os seus testes quando o agente tenta terminar |
| [7 checagens opcionais](docs/pt-BR/toolkit.md) | Ferramentas conhecidas, já configuradas (só JavaScript e TypeScript) | Um limite para a complexidade de cada função |
| [Guia e modelos](#conteúdo) | O método explicado, para quem quer se aprofundar ou prefere não instalar nada | Uma definição de pronto para copiar |

## Como é na prática

O agente escreve o código para cancelar um pedido e tenta terminar. O hook roda os testes, um falha, e quem recebe isto é o agente, não você:

```
Not done yet (attempt 1 of 3). Fix the cause, not the check.

not ok 3 - refuses an order already shipped
    200 !== 409
```

Ele corrige o código e tenta de novo. Depois de três tentativas, precisa parar e avisar você de que o trabalho **não foi verificado**.

## Instalar

Você precisa do [Claude Code](https://code.claude.com/docs), do Git e do Node.js 22 ou mais novo. Na pasta do seu projeto, rode:

```bash
npx github:felipersas/proof-of-done
```

Ele pergunta tudo antes de mudar qualquer coisa. As perguntas são em inglês:

| Passo | O que acontece |
| --- | --- |
| 1. Olha | Encontra os seus testes, lint e tipos, roda cada um e mostra quais passam |
| 2. Pergunta | O quanto exigir e quais limites você quer: complexidade, tipos, imports entre pastas, código copiado, segredos |
| 3. Mostra | Todos os arquivos e pacotes que vai acrescentar. Você aprova ou cancela |
| 4. Aplica | Instala o plugin e os limites. Os problemas que já existem ficam registrados e não bloqueiam ninguém |
| 5. Prova | Planta um erro para cada limite e mostra que ele foi pego |

Depois, abra uma sessão nova do Claude Code e peça algo de verdade.

**Prefere conversar com o agente, em português?** Faça o mesmo dentro do Claude Code. Ele lê o seu código e sugere os limites:

```
/plugin marketplace add felipersas/proof-of-done
/plugin install proof-of-done@proof-of-done
/proof-of-done:setup-project
```

| Depois | Comando |
| --- | --- |
| Algo não está bloqueando | `npx github:felipersas/proof-of-done doctor` |
| Ver de novo os limites pegarem um erro | `npx github:felipersas/proof-of-done prove` |
| Desfazer o setup | `npx github:felipersas/proof-of-done remove` |
| Sem perguntas, para scripts | `npx github:felipersas/proof-of-done --yes` |
| Ver o que mudaria | `npx github:felipersas/proof-of-done --dry-run` |

<details>
<summary><b>Quais arquivos ele acrescenta?</b></summary>

| Arquivo | Para quê |
| --- | --- |
| `CLAUDE.md` | Uma seção que diz quando usar cada skill. O resto do arquivo fica como está |
| `.claude/verify.json` | Os comandos que precisam passar antes de o agente terminar, como `npm test`. Apagar desliga os hooks |
| `.claude/settings.json` | Impede o agente de ler arquivos com segredos, como o `.env` |
| Um ou dois arquivos por limite | A configuração oficial de cada ferramenta, explicada no [toolkit](docs/pt-BR/toolkit.md) |

</details>

<details>
<summary><b>Funciona com Cursor, Codex ou outro agente?</b></summary>

As skills, sim: rode `npx skills add felipersas/proof-of-done`. Os hooks foram feitos para o Claude Code, então em outros agentes nada bloqueia o fim de uma tarefa.

</details>

<details>
<summary><b>O agente usa tudo sozinho?</b></summary>

| Parte | Quando entra em ação | É garantido? |
| --- | --- | --- |
| Skills | O agente percebe que a tarefa combina com a descrição | Não. A decisão é do agente |
| Seção no `CLAUDE.md` | É lida em toda sessão e diz quando usar cada skill | Não, mas ajuda |
| Hooks | Antes de comandos, antes e depois de edições e antes de terminar | **Sim**, depois do setup |

</details>

## O método

Toda tarefa passa por cinco passos, e o plugin tem uma peça para cada um:

<img src="assets/how-it-works.pt-BR.svg" alt="Como funciona: combinar, construir, provar, revisar e fazer o merge. Se a prova ou a revisão falhar, o trabalho volta para a construção." width="840">

| Passo | O que acontece, em *"deixe o cliente cancelar um pedido"* | Quem faz |
| --- | --- | --- |
| **1. Combinar** | Você aprova uma lista curta: o pedido aparece como cancelado, o estoque volta, ninguém cancela o pedido de outra pessoa | `define-done` |
| **2. Construir** | O agente escreve os testes e o código, e os hooks conferem | `check-edit`, `proof-gate` |
| **3. Provar** | O agente abre a aplicação e cancela um pedido de teste | `prove-it` |
| **4. Revisar** | Outro agente, que não viu o primeiro trabalhar, tenta quebrar | `interrogate` |
| **5. Merge** | Você lê o que foi e o que não foi verificado, e decide | `finish-change` |

Mudanças pequenas pulam a maior parte disso. Quando o mesmo erro aparece duas vezes, a `correct` o transforma em uma checagem automática.

**[Veja essa tarefa do começo ao fim](docs/pt-BR/walkthrough.md)**, com as saídas reais e os dois erros encontrados no caminho.

A ordem das checagens segue uma pirâmide. O que uma máquina consegue conferir vem primeiro, e uma pessoa decide no final:

<img src="assets/verification-pyramid.pt-BR.svg" alt="A pirâmide de verificação, de baixo para cima: fundação, checagens automáticas, prova em execução, revisão independente e julgamento humano" width="640">

A pirâmide adapta a que Lauren Tan apresenta em [All Code Is Slop (Except Mine)](https://www.youtube.com/watch?v=O_zcc6Xl12g). As outras fontes estão em [Limites e fontes](docs/pt-BR/12-limits-and-sources.md).

## Conteúdo

Você não precisa ler o guia para usar o plugin. Para entender o porquê de cada parte, comece pelas duas primeiras linhas.

| | Capítulo | O que você vai aprender |
| --- | --- | --- |
| **Ver** | [Uma tarefa real, do começo ao fim](docs/pt-BR/walkthrough.md) | O que o agente faz e o que o bloqueia |
| **Entender** | 1. [Por que a confiança é construída](docs/pt-BR/01-why-trust-is-built.md) | Por que "pronto" é só uma afirmação |
| | 2. [A pirâmide de verificação](docs/pt-BR/02-verification-pyramid.md) | O que cada tipo de checagem pega |
| | 3. [O workflow](docs/pt-BR/03-workflow.md) | O processo em detalhe |
| **Garantir** | 4. [Travas](docs/pt-BR/04-guardrails.md) | Regras que não podem ser ignoradas |
| | 5. [Regras de arquitetura](docs/pt-BR/05-architecture-rules.md) | Quem pode importar o quê |
| | 6. [Prova em execução](docs/pt-BR/06-runtime-proof.md) | Como mostrar que funciona |
| | 7. [Revisão independente](docs/pt-BR/07-independent-review.md) | Como usar um segundo agente |
| **Escalar** | 8. [Risco e autonomia](docs/pt-BR/08-risk-and-autonomy.md) | Quando o agente pode agir sozinho |
| | 9. [Agentes que conversam com pessoas](docs/pt-BR/09-conversational-agents.md) | Como verificar conversas |
| | 10. [O ciclo de correção](docs/pt-BR/10-correction-loop.md) | Como parar erros repetidos |
| | 11. [Plano de adoção](docs/pt-BR/11-adoption.md) | O que fazer no primeiro mês |
| | [Toolkit](docs/pt-BR/toolkit.md) | Como limitar complexidade, tipos, imports, código copiado, segredos, código morto e testes fracos |
| | 12. [Limites e fontes](docs/pt-BR/12-limits-and-sources.md) | Onde os especialistas discordam |

**Para copiar:** [modelos](templates/pt-BR/) · [projeto de demonstração](examples/demo-shop/README.pt-BR.md) · [regras de arquitetura](examples/architecture-rules/README.pt-BR.md) · [GitHub Actions](examples/github-actions/verify.yml)

---

[Contribuir](CONTRIBUTING.md) · [Licença MIT](LICENSE) · [Créditos](NOTICE.md)
