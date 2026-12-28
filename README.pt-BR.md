# proof-of-done

**Como confiar no trabalho de agentes de IA sem conferir tudo à mão.**

[Read in English](README.md)

Você pede algo a um agente. Ele diz "pronto". Você testa, e não está.

Este guia mostra como fazer o agente **provar** que terminou: um processo simples, regras que não podem ser ignoradas e skills prontas para instalar.

## Como funciona

```mermaid
flowchart LR
    A["1 Combinar<br/>o que é pronto?"] --> B["2 Construir<br/>passos pequenos"]
    B --> C["3 Provar<br/>testar e mostrar"]
    C --> D["4 Revisar<br/>outro agente"]
    D --> E["5 Merge<br/>conforme o risco"]
    C & D -. "falhou" .-> B
```

Imagine este pedido: *"Deixe o cliente cancelar um pedido."*

| Passo | Na prática |
| --- | --- |
| **1. Combinar** | "O pedido aparece como cancelado, o estoque volta e ninguém cancela o pedido de outra pessoa." |
| **2. Construir** | Uma parte pequena por vez |
| **3. Provar** | Os testes passam, e o agente cancela um pedido de teste de verdade e mostra o resultado |
| **4. Revisar** | Outro agente, sem contexto, tenta cancelar o pedido de outra pessoa |
| **5. Merge** | Afeta clientes, então uma pessoa aprova |

Quando o mesmo erro aparece duas vezes, ele vira uma checagem automática.

## Quem verifica o quê

<img src="assets/verification-pyramid.pt-BR.svg" alt="A pirâmide de verificação, de baixo para cima: fundação, checagens automáticas, prova em execução, revisão independente e julgamento humano" width="640">

Comece pela base. O que o código consegue garantir não deve depender de um lembrete no prompt nem de alguém perceber.

## Comece aqui

**Instale as skills** no Claude Code:

```
/plugin marketplace add felipersas/proof-of-done
/plugin install proof-of-done@proof-of-done
```

Na próxima tarefa, digite `/proof-of-done:define-done`. O agente entrevista você e escreve o que significa "pronto" antes de construir. [Veja as nove skills](skills/README.pt-BR.md).

**Prefere não instalar nada?** Copie a [definição de pronto](templates/pt-BR/definition-of-done.md) e preencha antes da próxima tarefa.

## Conteúdo

| | Capítulo | O que você vai aprender |
| --- | --- | --- |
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
| | 12. [Limites e fontes](docs/pt-BR/12-limits-and-sources.md) | Onde os especialistas discordam |

**Para copiar:** [skills](skills/README.pt-BR.md) · [modelos](templates/pt-BR/) · [hooks do Claude Code](examples/claude-code/README.pt-BR.md) · [regras de arquitetura](examples/architecture-rules/README.pt-BR.md) · [GitHub Actions](examples/github-actions/verify.yml)

---

[Contribuir](CONTRIBUTING.md) · [Licença MIT](LICENSE) · [Créditos](NOTICE.md)
