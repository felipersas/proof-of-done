# 1. Por que a confiança é construída

[Conteúdo](../../README.pt-BR.md#conteúdo) · [Próximo: A pirâmide de verificação →](02-verification-pyramid.md)

Quando um agente diz "pronto", ele está fazendo uma afirmação. Dá para confiar nela depois que algo além do próprio agente a confirmou.

## O problema

Você dá uma tarefa a um agente. Ele planeja, edita arquivos, roda alguns comandos e diz que deu certo. Aí você testa e algo está quebrado. Você avisa, ele corrige, e outra coisa está faltando.

Nesse ciclo, quem verifica é você. Funciona com um agente e poucas tarefas, até os agentes produzirem mais do que você consegue conferir.

## Por que um modelo ou prompt melhor não basta

| Parece confiança | Por que não basta |
| --- | --- |
| Um modelo melhor | Ele erra menos, mas você ainda precisa saber quais resultados estão errados. Capacidade e confiabilidade são coisas diferentes. |
| Um prompt maior | Instruções mudam o que é provável. Não garantem um resultado, e nada falha quando uma delas é ignorada. |
| Um relato confiante | Quem escreveu o relato foi o mesmo sistema que cometeu o erro. |

## Como é a confiança neste guia

Confiar "no agente" de modo geral faz pouco sentido. Dá para confiar nele em um tipo de mudança, em um código, com as checagens que existem ali.

```mermaid
flowchart LR
    C["Afirmação<br/>'o login funciona'"] --> Q{"Evidência?"}
    Q -- nenhuma --> U["Não verificado<br/>trate como não feito"]
    Q -- "só a palavra do agente" --> U
    Q -- "checagem rodou e passou" --> V["Verificado<br/>no que a checagem cobre"]
    V --> R{"A checagem cobre<br/>o que pode dar errado?"}
    R -- não --> M["Criar a checagem que falta"]
    M --> Q
    R -- sim --> T["Confiável<br/>para este tipo de mudança"]
    T & U ~~~ space[" "]
    style space fill:none,stroke:none
```

Em qualquer trabalho, pergunte:

1. Que evidência eu tenho?
2. O que essa evidência deixaria passar?

Quase todo mundo pula a segunda. Uma suíte de testes verde não diz nada sobre uma tela que nenhum teste abre.

## O que é uma boa evidência

Uma evidência é útil quando é:

- **Reproduzível.** Outra pessoa roda o mesmo comando e vê o mesmo resultado.
- **Relevante.** Cobre o comportamento que foi pedido.
- **Capaz de falhar.** Uma checagem que nunca falhou talvez não esteja checando nada.
- **Recente.** Foi produzida depois da última mudança.
- **Independente.** Não depende só da opinião de quem fez.

<details>
<summary><b>Palavras usadas neste guia</b></summary>

| Termo | Significado |
| --- | --- |
| Agente | Um modelo que usa ferramentas em ciclo para chegar a um objetivo |
| Harness | Tudo em volta do modelo: ferramentas, permissões, hooks, contexto, novas tentativas |
| Checagem | Algo que responde passou ou falhou |
| Portão | Um ponto que o trabalho não atravessa enquanto uma checagem falha |
| Prova | A evidência registrada de que um comportamento funciona |
| Trava | Uma regra garantida pelo código ou pelo ambiente |
| Eval | Um teste repetível do comportamento de um sistema de IA |
| Trace | O registro completo de uma execução do agente: mensagens, chamadas de ferramentas e resultados |

</details>

## Quando nada foi verificado

> Se ninguém verificou e nada poderia ter falhado, diga que está **não verificado**, nunca que está pronto.

---

[Conteúdo](../../README.pt-BR.md#conteúdo) · [Próximo: A pirâmide de verificação →](02-verification-pyramid.md)
