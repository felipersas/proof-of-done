# 1. Por que a confiança é construída

[Conteúdo](../../README.pt-BR.md#conteúdo) · [Próximo: A pirâmide de verificação →](02-verification-pyramid.md)

> **Em resumo:** "pronto" é uma afirmação. A confiança vem da evidência de que ela é verdadeira, obtida por algo além da certeza do próprio agente.

## O problema

Você dá uma tarefa a um agente. Ele planeja, edita arquivos, roda alguns comandos e diz que deu certo. Aí você testa e algo está quebrado. Você avisa, ele corrige, e outra coisa está faltando.

Nesse ciclo, **o sistema de verificação é você**. Funciona com um agente e poucas tarefas. Deixa de funcionar quando os agentes produzem mais do que você consegue conferir.

## Três coisas que parecem confiança

| Parece confiança | Por que não basta |
| --- | --- |
| **Um modelo melhor** | Ele erra menos, mas você ainda precisa saber quais resultados estão errados. Capacidade e confiabilidade são coisas diferentes. |
| **Um prompt maior** | Instruções mudam o que é provável. Não garantem um resultado, e nada falha quando uma delas é ignorada. |
| **Um relato confiante** | Quem escreveu o relato foi o mesmo sistema que cometeu o erro. |

## Como é a confiança neste guia

Confiança é específica. Você não confia "no agente"; confia **neste tipo de mudança, neste código, com estas checagens**.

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

Duas perguntas importam em qualquer trabalho:

1. **Que evidência eu tenho?**
2. **O que essa evidência deixaria passar?**

A segunda é a que costuma ser pulada. Uma suíte de testes verde não diz nada sobre uma tela que nenhum teste abre.

## O que é uma boa evidência

Uma evidência é útil quando é:

- **Reproduzível.** Outra pessoa roda o mesmo comando e vê o mesmo resultado.
- **Relevante.** Cobre o comportamento que foi pedido, não algo parecido.
- **Capaz de falhar.** Uma checagem que nunca falhou talvez não esteja checando nada.
- **Recente.** Foi produzida depois da última mudança, não antes.
- **Independente.** Não depende só da opinião de quem fez.

<details>
<summary><b>Palavras usadas neste guia</b></summary>

| Termo | Significado |
| --- | --- |
| **Agente** | Um modelo que usa ferramentas em ciclo para chegar a um objetivo |
| **Harness** | Tudo em volta do modelo: ferramentas, permissões, hooks, contexto, novas tentativas |
| **Checagem** | Algo que responde passou ou falhou |
| **Portão** | Um ponto que o trabalho não atravessa enquanto uma checagem falha |
| **Prova** | A evidência registrada de que um comportamento funciona |
| **Trava** | Uma regra garantida pelo código ou pelo ambiente |
| **Eval** | Um teste repetível do comportamento de um sistema de IA |
| **Trace** | O registro completo de uma execução do agente: mensagens, chamadas de ferramentas e resultados |

</details>

## A regra para guardar

> Se ninguém verificou e nada poderia ter falhado, diga que está **não verificado**. Esse é um estado válido. Dizer que está pronto não é.

---

[Conteúdo](../../README.pt-BR.md#conteúdo) · [Próximo: A pirâmide de verificação →](02-verification-pyramid.md)
