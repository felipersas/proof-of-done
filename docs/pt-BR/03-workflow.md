# 3. O workflow, etapa por etapa

[← A pirâmide de verificação](02-verification-pyramid.md) · [Conteúdo](../../README.pt-BR.md#conteúdo) · [Próximo: Travas →](04-guardrails.md)

> **Em resumo:** nove etapas, cada uma com entrada, saída e portão. O trabalho só avança com evidência e só volta com um motivo.

## Visão geral

```mermaid
flowchart LR
    subgraph P1["Preparar"]
        A["1 Especificar<br/>2 Combinar o que é pronto<br/>3 Planejar"]
    end
    subgraph P2["Construir"]
        B["4 Construir<br/>5 Checar<br/>6 Provar"]
    end
    subgraph P3["Entregar"]
        C["7 Revisar<br/>8 Merge conforme o risco<br/>9 Observar e aprender"]
    end
    A --> B --> C
    C -. "achado provado" .-> B
    C -. "o pedido estava errado" .-> A
```

| Etapa | Entrada | Saída | Portão: não siga até que… |
| --- | --- | --- | --- |
| **1. Especificar** | Um pedido | Problema, comportamento desejado, o que está fora do escopo | Alguém consiga discordar, porque está específico o bastante |
| **2. Combinar o que é pronto** | A especificação | Uma lista de afirmações verificáveis | Cada afirmação diga como será verificada |
| **3. Planejar** | Especificação e lista de pronto | Fatias pequenas, em ordem | Cada fatia possa ser verificada sozinha |
| **4. Construir** | Uma fatia | Uma mudança | A fatia esteja completa, sem nada pulado em silêncio |
| **5. Checar** | A mudança | Passou ou falhou em tipos, lint e testes | Tudo passe |
| **6. Provar** | Uma mudança que passou | Evidência para cada afirmação | Cada afirmação tenha evidência ou esteja marcada como não verificada |
| **7. Revisar** | Mudança, especificação e evidência | Achados que foram reproduzidos | Não reste defeito provado em aberto |
| **8. Merge** | Mudança revisada | Mudança em produção | A aprovação que o nível de risco exige tenha sido dada |
| **9. Observar e aprender** | Comportamento em produção | Novas checagens, especificações melhores | Todo problema repetido tenha um responsável |

## Etapa por etapa

<details>
<summary><b>1. Especificar</b></summary>

Descreva o problema antes da solução. Inclua o que está **fora do escopo**, porque agentes preenchem lacunas com palpites razoáveis, e duas execuções podem ter palpites diferentes.

É pequeno e fácil de desfazer? Uma frase basta. Não transforme um erro de digitação em especificação.

</details>

<details>
<summary><b>2. Combinar o que é pronto</b></summary>

É a etapa mais valiosa e a mais pulada. Escreva a lista de aceite **antes** do código.

Quando os testes são escritos depois, pelo mesmo agente, eles tendem a descrever o que o código faz, não o que deveria fazer.

| Fraco | Verificável |
| --- | --- |
| "O login funciona" | "Um usuário válido chega em `/home`; senha errada mostra um erro e não cria sessão" |
| "É rápido" | "A lista com 1.000 itens responde em menos de 300 ms no percentil 95" |
| "Trata erros" | "Quando o provedor devolve 500, o pedido continua pendente e a falha vai para o log" |

Use o [modelo de definição de pronto](../../templates/pt-BR/definition-of-done.md), ou deixe a [skill define-done](../../skills/define-done/SKILL.md) entrevistar você e preencher.

</details>

<details>
<summary><b>3. Planejar</b></summary>

Corte o trabalho em **fatias verticais**: cada uma atravessa as camadas de que precisa e deixa algo que dá para verificar. Um plano que constrói todo o banco, depois toda a API e depois toda a interface só pode ser testado no fim.

Em mudanças maiores, uma pessoa deve ler o plano. Corrigir um plano leva minutos; corrigir uma mudança pronta leva muito mais.

</details>

<details>
<summary><b>4. Construir</b></summary>

Uma fatia por vez, em um espaço de trabalho limpo e isolado. O agente precisa ter o necessário para terminar: a especificação, a lista de pronto, os comandos para checar o próprio trabalho e acesso para rodar a aplicação.

</details>

<details>
<summary><b>5. Checar</b></summary>

Rode as checagens automáticas e devolva a **mensagem de erro completa** ao agente. Esse ciclo não precisa de uma pessoa. Defina um limite: se o agente falhar várias vezes na mesma checagem, pare e relate. Repetição costuma indicar que o plano ou a especificação está errado.

</details>

<details>
<summary><b>6. Provar</b></summary>

Execute o comportamento real e registre o que aconteceu, um item por afirmação. O [capítulo 6](06-runtime-proof.md) traz os tipos de evidência.

</details>

<details>
<summary><b>7. Revisar</b></summary>

Um revisor com contexto novo compara o pedido, a mudança e a evidência. O [capítulo 7](07-independent-review.md) mostra como fazer isso sem se afogar em opiniões.

</details>

<details>
<summary><b>8. Merge conforme o risco</b></summary>

Mudanças de baixo risco com boa evidência podem entrar automaticamente. As de risco maior esperam uma pessoa. O [capítulo 8](08-risk-and-autonomy.md) tem a tabela.

Fazer o merge nem sempre significa estar no ar. Se o seu sistema precisa de mais um passo, como outro deploy, uma migration ou uma configuração, ele entra na lista de pronto.

</details>

<details>
<summary><b>9. Observar e aprender</b></summary>

Acompanhe o comportamento em produção e leve o que aprendeu de volta para as checagens. O [capítulo 10](10-correction-loop.md) trata desse ciclo.

</details>

## Quem faz o quê

```mermaid
sequenceDiagram
    actor P as Pessoa
    participant A as Agente autor
    participant C as Checagens automáticas
    participant R as Agente revisor
    P->>A: Pedido e o que está fora do escopo
    A->>P: Lista de pronto e plano
    P-->>A: Combinado
    loop Até passar ou atingir o limite
        A->>C: Mudança
        C-->>A: Passou, ou o erro completo
    end
    A->>A: Roda a aplicação e registra a evidência
    A->>R: Especificação, mudança e evidência
    R->>R: Tenta quebrar
    alt Defeito provado
        R-->>A: Achado com passos para reproduzir
        A->>C: Corrige e repete checagens e prova
    else Nada provado
        R-->>P: Relatório, evidência e nível de risco
        P->>P: Aprova quando o risco exige
    end
```

## Estados de uma tarefa

Uma tarefa está sempre em exatamente um destes estados, e só se chega a "Pronta" a partir de "Revisada". Se o agente atingir o limite de tentativas, a tarefa fica **bloqueada** até uma pessoa decidir.

```mermaid
stateDiagram-v2
    direction LR
    state "Em construção" as Building
    state "Provada" as Proven
    state "Revisada" as Reviewed
    state "Pronta" as Done
    [*] --> Building: lista combinada
    Building --> Proven: checagens e prova
    Proven --> Reviewed: sem defeito
    Reviewed --> Done: aprovada
    Done --> [*]
    Proven --> Building: defeito
```

Uma mudança feita depois de um estado avançado leva a tarefa de volta para **Em construção**. Evidência obtida antes da última edição não conta mais.

<details>
<summary><b>Passar o trabalho adiante</b></summary>

Quando o trabalho passa de um agente para outro, ou de uma sessão para outra, contexto se perde. A passagem deve conter fatos, não um resumo do esforço:

- O que foi concluído e o que **não** foi
- Comandos executados e seus resultados
- Problemas encontrados, inclusive os não corrigidos
- Decisões tomadas e por quê
- O próximo passo exato

Use o [modelo de passagem de trabalho](../../templates/pt-BR/handoff.md).

</details>

## Ajustar o processo ao tamanho

| Tamanho da mudança | Etapas na prática |
| --- | --- |
| Erro de digitação, texto, comentário | Construir → Checar → Merge |
| Correção comum | Reproduzir com um teste que falha → Construir → Checar → Provar → Merge |
| Funcionalidade nova | Todas as etapas |
| Dados, dinheiro, permissões, mensagens a clientes | Todas as etapas, aprovação humana e plano para desfazer |

---

[← A pirâmide de verificação](02-verification-pyramid.md) · [Conteúdo](../../README.pt-BR.md#conteúdo) · [Próximo: Travas →](04-guardrails.md)
