# 3. O workflow, etapa por etapa

[← A pirâmide de verificação](02-verification-pyramid.md) · [Conteúdo](../../README.pt-BR.md#conteúdo) · [Próximo: Travas →](04-guardrails.md)

> **Em resumo:** nove etapas, cada uma com entrada, saída e portão. O trabalho só avança com evidência e só volta com um motivo.

## Visão geral

```mermaid
flowchart TD
    S1["1 Especificar"] --> S2["2 Combinar o que é pronto"]
    S2 --> S3["3 Planejar"]
    S3 --> S4["4 Construir"]
    S4 --> S5{"5 Checar"}
    S5 -- "falha: mensagem de erro" --> S4
    S5 -- passa --> S6{"6 Provar"}
    S6 -- "falha: o que foi observado" --> S4
    S6 -- "se sustenta" --> S7{"7 Revisar"}
    S7 -- "achado provado" --> S4
    S7 -- "o pedido estava errado" --> S1
    S7 -- "nada provado" --> S8["8 Merge conforme o risco"]
    S8 --> S9["9 Observar e aprender"]
    S9 -. "nova checagem" .-> S5
    S9 -. "especificação mais clara" .-> S1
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

### 1. Especificar

Descreva o problema antes da solução. Inclua o que está **fora do escopo**, porque agentes preenchem lacunas com palpites razoáveis, e duas execuções podem ter palpites diferentes.

É pequeno e fácil de desfazer? Uma frase basta. Não transforme um erro de digitação em especificação.

### 2. Combinar o que é pronto

É a etapa mais valiosa e a mais pulada. Escreva a lista de aceite **antes** do código.

Quando os testes são escritos depois, pelo mesmo agente, eles tendem a descrever o que o código faz, não o que deveria fazer.

| Fraco | Verificável |
| --- | --- |
| "O login funciona" | "Um usuário válido chega em `/home`; senha errada mostra um erro e não cria sessão" |
| "É rápido" | "A lista com 1.000 itens responde em menos de 300 ms no percentil 95" |
| "Trata erros" | "Quando o provedor devolve 500, o pedido continua pendente e a falha vai para o log" |

Use o [modelo de definição de pronto](../../templates/pt-BR/definition-of-done.md).

### 3. Planejar

Corte o trabalho em **fatias verticais**: cada uma atravessa as camadas de que precisa e deixa algo que dá para verificar. Um plano que constrói todo o banco, depois toda a API e depois toda a interface só pode ser testado no fim.

Em mudanças maiores, uma pessoa deve ler o plano. Corrigir um plano leva minutos; corrigir uma mudança pronta leva muito mais.

### 4. Construir

Uma fatia por vez, em um espaço de trabalho limpo e isolado. O agente precisa ter o necessário para terminar: a especificação, a lista de pronto, os comandos para checar o próprio trabalho e acesso para rodar a aplicação.

### 5. Checar

Rode as checagens automáticas e devolva a **mensagem de erro completa** ao agente. Esse ciclo não precisa de uma pessoa. Defina um limite: se o agente falhar várias vezes na mesma checagem, pare e relate. Repetição costuma indicar que o plano ou a especificação está errado.

### 6. Provar

Execute o comportamento real e registre o que aconteceu, um item por afirmação. O [capítulo 5](05-runtime-proof.md) traz os tipos de evidência.

### 7. Revisar

Um revisor com contexto novo compara o pedido, a mudança e a evidência. O [capítulo 6](06-independent-review.md) mostra como fazer isso sem se afogar em opiniões.

### 8. Merge conforme o risco

Mudanças de baixo risco com boa evidência podem entrar automaticamente. As de risco maior esperam uma pessoa. O [capítulo 7](07-risk-and-autonomy.md) tem a tabela.

Fazer o merge nem sempre significa estar no ar. Se o seu sistema precisa de mais um passo, como outro deploy, uma migration ou uma configuração, ele entra na lista de pronto.

### 9. Observar e aprender

Acompanhe o comportamento em produção e leve o que aprendeu de volta para as checagens. O [capítulo 9](09-correction-loop.md) trata desse ciclo.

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

Uma tarefa está sempre em exatamente um destes estados. Só se chega a "Pronta" a partir de "Revisada".

```mermaid
stateDiagram-v2
    state "Especificada" as Specified
    state "Em construção" as Building
    state "Checada" as Checked
    state "Provada" as Proven
    state "Revisada" as Reviewed
    state "Pronta" as Done
    state "Bloqueada" as Blocked
    [*] --> Specified
    Specified --> Building: lista de pronto combinada
    Building --> Checked: checagens passam
    Building --> Blocked: limite de tentativas
    Checked --> Proven: evidência registrada
    Checked --> Building: prova falhou
    Proven --> Reviewed: nenhum defeito provado
    Proven --> Building: defeito reproduzido
    Reviewed --> Done: aprovação para este risco
    Blocked --> Specified: pessoa decide
    Done --> [*]
```

Uma mudança feita depois de um estado avançado leva a tarefa de volta para **Em construção**. Evidência obtida antes da última edição não conta mais.

## Passar o trabalho adiante

Quando o trabalho passa de um agente para outro, ou de uma sessão para outra, contexto se perde. A passagem deve conter fatos, não um resumo do esforço:

- O que foi concluído e o que **não** foi
- Comandos executados e seus resultados
- Problemas encontrados, inclusive os não corrigidos
- Decisões tomadas e por quê
- O próximo passo exato

Use o [modelo de passagem de trabalho](../../templates/pt-BR/handoff.md).

## Ajustar o processo ao tamanho

| Tamanho da mudança | Etapas na prática |
| --- | --- |
| Erro de digitação, texto, comentário | Construir → Checar → Merge |
| Correção comum | Reproduzir com um teste que falha → Construir → Checar → Provar → Merge |
| Funcionalidade nova | Todas as etapas |
| Dados, dinheiro, permissões, mensagens a clientes | Todas as etapas, aprovação humana e plano para desfazer |

---

[← A pirâmide de verificação](02-verification-pyramid.md) · [Conteúdo](../../README.pt-BR.md#conteúdo) · [Próximo: Travas →](04-guardrails.md)
