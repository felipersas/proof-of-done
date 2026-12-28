# proof-of-done

**Um guia prático de workflows e verificação para agentes de IA em que você pode confiar.**

[English](README.md) · [Guia completo](docs/pt-BR/01-why-trust-is-built.md) · [Modelos](templates/pt-BR/) · [Exemplo funcional](examples/claude-code/README.pt-BR.md)

---

Quando um agente diz "pronto", ele fez uma afirmação. Este guia mostra como transformar essa afirmação em evidência: o que verificar, quem verifica, em que ordem e quanta liberdade o agente ganha quando a evidência é boa.

Ele foi escrito para devs que já usam agentes de código, ou que mantêm agentes que conversam com clientes, e querem parar de conferir tudo à mão.

## A ideia em um minuto

1. **Defina o que é "pronto" antes de começar.** Escreva o que precisa ser verdade, de um jeito que outra pessoa consiga verificar.
2. **Deixe o código garantir o que o código consegue garantir.** Tipos, lint, testes e permissões funcionam sempre do mesmo jeito. Instruções, não.
3. **Faça o agente provar o resultado.** Rode de verdade e anexe a saída, a captura de tela ou a resposta.
4. **Peça que outro verifique.** Quem fez o trabalho não deve ser o único a aprová-lo.
5. **Ajuste a autonomia ao risco.** Corrigir um texto e mudar um pagamento não merecem o mesmo processo.
6. **Transforme toda correção repetida em uma checagem.** É assim que o sistema melhora.

## A pirâmide de verificação

Cada camada pega o que a de baixo não enxerga. Construa de baixo para cima: as camadas inferiores são mais baratas de rodar e mais previsíveis.

![A pirâmide de verificação: cinco camadas, construídas de baixo para cima](assets/verification-pyramid.pt-BR.svg)

Instruções escritas (`AGENTS.md`, `CLAUDE.md`, skills, prompts) não são uma camada. Elas orientam o agente, mas não verificam nada. Veja o [capítulo 2](docs/pt-BR/02-verification-pyramid.md).

## O workflow

```mermaid
flowchart TD
    A[Especificar] --> B[Combinar o que é pronto]
    B --> C[Planejar]
    C --> D[Construir]
    D --> E{Checagens passam?}
    E -- não --> D
    E -- sim --> F{A prova se sustenta?}
    F -- não --> D
    F -- sim --> G{Passa na revisão?}
    G -- não --> D
    G -- sim --> H[Merge conforme o risco]
    H --> I[Observar]
    I --> J[Aprender]
    J -. nova checagem .-> E
    J -. especificação melhor .-> A
```

Toda etapa tem uma entrada, uma saída e um portão. O [capítulo 3](docs/pt-BR/03-workflow.md) explica cada uma e como elas se conectam.

## Conteúdo

| # | Capítulo | A pergunta que ele responde |
| --- | --- | --- |
| 1 | [Por que a confiança é construída](docs/pt-BR/01-why-trust-is-built.md) | Por que um modelo melhor ou um prompt maior não bastam? |
| 2 | [A pirâmide de verificação](docs/pt-BR/02-verification-pyramid.md) | Que tipos de checagem existem e onde investir primeiro? |
| 3 | [O workflow, etapa por etapa](docs/pt-BR/03-workflow.md) | O que acontece do pedido até a produção? |
| 4 | [Travas](docs/pt-BR/04-guardrails.md) | Como criar regras que não podem ser ignoradas? |
| 5 | [Prova em execução](docs/pt-BR/05-runtime-proof.md) | Como um agente mostra que funciona? |
| 6 | [Revisão independente e vários agentes](docs/pt-BR/06-independent-review.md) | Quem verifica o agente, e quando mais agentes ajudam? |
| 7 | [Risco e autonomia](docs/pt-BR/07-risk-and-autonomy.md) | Quando um agente pode fazer merge ou agir sozinho? |
| 8 | [Agentes que conversam com pessoas](docs/pt-BR/08-conversational-agents.md) | Como verificar um agente de atendimento ou vendas? |
| 9 | [O ciclo de correção](docs/pt-BR/09-correction-loop.md) | Como impedir que o mesmo erro volte? |
| 10 | [Plano de adoção](docs/pt-BR/10-adoption.md) | Por onde eu começo na segunda-feira? |
| 11 | [Limites e fontes](docs/pt-BR/11-limits-and-sources.md) | Onde os especialistas discordam, e em que isto se baseia? |

## Escolha um caminho

- **Tenho 10 minutos.** Leia esta página e depois [o plano de adoção](docs/pt-BR/10-adoption.md).
- **Meu agente vive dizendo "pronto" quando não está.** Leia os capítulos [3](docs/pt-BR/03-workflow.md) e [5](docs/pt-BR/05-runtime-proof.md) e instale os [hooks de exemplo](examples/claude-code/README.pt-BR.md).
- **Quero que agentes façam merge do próprio trabalho.** Leia os capítulos [4](docs/pt-BR/04-guardrails.md), [6](docs/pt-BR/06-independent-review.md) e [7](docs/pt-BR/07-risk-and-autonomy.md), nessa ordem.
- **Meu agente fala com clientes.** Vá para o capítulo [8](docs/pt-BR/08-conversational-agents.md).

## O que você pode copiar

| Item | Para que serve |
| --- | --- |
| [Definição de pronto](templates/pt-BR/definition-of-done.md) | Combinar o que será verificado, antes de construir |
| [Passagem de trabalho](templates/pt-BR/handoff.md) | Passar trabalho entre agentes ou sessões sem perder contexto |
| [Roteiro do revisor](templates/pt-BR/reviewer-brief.md) | Iniciar uma revisão independente que só aceita achados provados |
| [Instruções do agente](templates/pt-BR/agent-instructions.md) | Um arquivo curto de instruções que aponta para as checagens |
| [Pull request](templates/pt-BR/pull-request.md) | Mostrar evidência e risco a quem aprova |
| [Hooks do Claude Code](examples/claude-code/README.pt-BR.md) | Bloquear comandos arriscados e recusar "pronto" enquanto as checagens falham |
| [Workflow do GitHub Actions](examples/github-actions/verify.yml) | Rodar as mesmas checagens para todo mundo |

As ideias servem para qualquer agente. O exemplo usa o Claude Code porque os hooks dele deixam o conceito fácil de demonstrar.

## Contribuir

Correções, contraexemplos e traduções são bem-vindos. Veja [CONTRIBUTING.md](CONTRIBUTING.md).

## Licença

[MIT](LICENSE). As palestras e os artigos citados pertencem aos seus autores; este guia os resume com palavras próprias e traz o link dos originais.
