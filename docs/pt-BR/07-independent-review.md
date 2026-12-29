# 7. Revisão independente e vários agentes

[← Prova em execução](06-runtime-proof.md) · [Conteúdo](../../README.pt-BR.md#conteúdo) · [Próximo: Risco e autonomia →](08-risk-and-autonomy.md)

> **Em resumo:** use um segundo agente quando precisar de outro ponto de vista, não de mais mãos. Aceite só achados que foram reproduzidos.

## Por que um revisor separado

O agente que escreveu o código carrega as próprias suposições. Se você pede que ele se revise na mesma conversa, a tendência é confirmá-las. Um revisor com contexto novo lê o que está lá, não o que se pretendia.

Entregue ao revisor o **pedido, a lista de pronto, a mudança e a evidência**. Deixe de fora o raciocínio do autor, que o puxaria para as mesmas conclusões.

## Como a revisão funciona

```mermaid
flowchart LR
    A["Pedido, lista de pronto,<br/>mudança, evidência"] --> B["Tentar<br/>quebrar"]
    B --> C{"Reproduzido?"}
    C -- sim --> D["Defeito: volta<br/>para o autor"]
    C -- não --> E["Não provado:<br/>listado à parte"]
    D & E ~~~ space[" "]
    style space fill:none,stroke:none
```

### A regra que elimina o ruído

Um revisor sempre encontra algo a dizer, e opinião errada soa igual a opinião certa. Por isso:

> Um achado só conta como defeito se vier com um comando, um teste ou passos que mostrem o problema.

O resto vai para uma lista separada de "não provados". **"Nada encontrado" é um resultado válido.** Diga isso nas instruções, ou o revisor vai inventar trabalho.

### Escolha um ângulo

Um revisor com uma pergunta clara vale mais que cinco genéricos.

| Ângulo | Pergunta |
| --- | --- |
| **Pedido** | Todo item da lista de pronto está mesmo coberto? O que ficou de fora em silêncio? |
| **Permissão** | Alguém consegue ler ou mudar o que não deveria? |
| **Estado** | O que acontece com duas requisições ao mesmo tempo, uma nova tentativa ou uma falha no meio? |
| **Efeitos externos** | Algo pode ser enviado, cobrado ou apagado duas vezes, ou sem aprovação? |
| **Entrada** | Vazia, enorme, malformada, em outro fuso horário? |
| **Dependências** | E se o serviço externo estiver lento ou devolver erro? |

Use o [roteiro do revisor](../../templates/pt-BR/reviewer-brief.md). O plugin também traz um [revisor pronto](../../agents/reviewer.md), sem ferramentas de edição e que trabalha em uma cópia temporária.

## Padrões com mais de um agente

```mermaid
flowchart LR
    subgraph P1["Autor e revisor"]
        A1[Autor] --> R1[Revisor]
        R1 -. achado provado .-> A1
    end
    subgraph P2["Orquestrador, executores, validador"]
        O[Orquestrador] --> W1[Executor 1]
        W1 --> V[Validador]
        V --> O
        O --> W2[Executor 2]
    end
    subgraph P3["Leitores em paralelo"]
        Q[Pergunta] --> S1[Busca A]
        Q --> S2[Busca B]
        S1 --> J[Juntar]
        S2 --> J
    end
```

| Padrão | Use quando | Cuidado com |
| --- | --- | --- |
| **Um agente com boas checagens** | Quase sempre: comece aqui | Sessões longas que perdem o foco |
| **Autor e revisor** | A mudança é arriscada ou o erro é difícil de ver | Idas e vindas sem fim; defina um limite |
| **Orquestrador e executores** | O trabalho é grande e se divide em fatias verificáveis | Passagens fracas e contexto perdido |
| **Leitores em paralelo** | Pesquisa, busca, revisão por ângulos separados | Trabalho duplicado |
| **Escritores em paralelo** | As fatias tocam arquivos diferentes, em espaços isolados | Conflitos e decisões inconsistentes |

**Leia em paralelo, escreva em sequência** é um bom ponto de partida. Agentes que escrevem ao mesmo tempo atropelam as mudanças uns dos outros, e coordená-los pode custar mais que o tempo ganho.

## O fluxo com orquestrador

```mermaid
sequenceDiagram
    actor P as Pessoa
    participant O as Orquestrador
    participant W as Executor
    participant V as Validador
    P->>O: Objetivo
    O->>P: Plano e lista de pronto
    P-->>O: Aprovado
    loop Para cada fatia
        O->>W: Fatia, com contexto limpo
        W-->>O: Mudança e passagem de trabalho
        O->>V: Lista de pronto e mudança
        V->>V: Roda as checagens e usa a aplicação
        V-->>O: Passou, ou achados provados
        opt Há achados
            O->>W: Fatia corretiva
        end
    end
    O-->>P: Resultado, evidência e o que não foi verificado
```

Três coisas impedem que isso saia do rumo:

1. A lista de pronto é escrita **antes** do código e não muda para combinar com o resultado.
2. O validador não participou da implementação.
3. Toda passagem é estruturada, para que os problemas sejam registrados em vez de esquecidos.

<details>
<summary><b>Outro modelo para revisar?</b></summary>

Pode ajudar, já que dois modelos podem ter pontos cegos diferentes. Não substitui a reprodução do achado. Comece com o mesmo modelo e contexto novo, e meça se um diferente encontra mais defeitos **provados**.

</details>

<details>
<summary><b>Medir o revisor</b></summary>

| Sinal | O que ele diz |
| --- | --- |
| Parcela dos achados que gerou mudança | Se a revisão é útil |
| Achados marcados como errados | Quanto ruído ela cria |
| Problemas que chegaram à produção depois da revisão | O que ela deixa passar |
| Custo e tempo por revisão | Se vale a pena para este tipo de mudança |

Se as pessoas ignoram a maioria dos comentários, o revisor está ensinando todos a ignorar também os importantes. Tire regras até que valha a pena ler o que sobrou.

</details>

---

[← Prova em execução](06-runtime-proof.md) · [Conteúdo](../../README.pt-BR.md#conteúdo) · [Próximo: Risco e autonomia →](08-risk-and-autonomy.md)
