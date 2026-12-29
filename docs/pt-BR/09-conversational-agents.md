# 9. Agentes que conversam com pessoas

[← Risco e autonomia](08-risk-and-autonomy.md) · [Conteúdo](../../README.pt-BR.md#conteúdo) · [Próximo: O ciclo de correção →](10-correction-loop.md)

> **Em resumo:** em agentes de atendimento, vendas ou agendamento, o "código" é uma conversa. Leia conversas reais, conte as falhas e transforme as frequentes em testes repetíveis.

## O que muda

| Agente de código | Agente de conversa |
| --- | --- |
| O resultado pode ser revisado antes de sair | A mensagem já foi lida |
| A mesma entrada costuma dar o mesmo resultado no teste | A mesma pergunta pode ter respostas diferentes |
| Testes dizem passou ou falhou | Primeiro é preciso definir o que é "boa resposta" |
| Dá para reverter | O único jeito de voltar atrás é pedir desculpas |

A pirâmide continua valendo, mas permissões e limites no código importam ainda mais, porque não há revisão entre o agente e a pessoa.

## O caminho de uma mensagem

```mermaid
flowchart LR
    A["Mensagem"] --> B{"Pode<br/>responder?"}
    B -- sim --> C["Modelo escreve"] --> D{"Resposta<br/>permitida?"}
    D -- sim --> E["Envia uma vez<br/>e registra"]
    B -- não --> F["Fica em silêncio<br/>e registra o motivo"]
    D -- não --> G["Reescreve uma vez ou<br/>passa para uma pessoa"]
    E & F & G ~~~ space[" "]
    style space fill:none,stroke:none
```

**O que precisa acontecer sempre é código, não uma frase no prompt.** "Nunca escreva para quem pediu para sair" é uma condição antes do envio. "Seja simpático" é um prompt.

## Análise de erros: comece lendo

Antes de criar qualquer avaliação automática, leia conversas reais.

```mermaid
flowchart LR
    A["Separar conversas<br/>reais"] --> B["Anotar o que<br/>deu errado"]
    B --> C["Agrupar falhas<br/>parecidas"]
    C --> D["Contar"]
    D --> E["Corrigir a mais<br/>importante"]
    E --> F["Criar um teste<br/>para ela"]
    F --> A
    F ~~~ space[" "]
    style space fill:none,stroke:none
```

1. **Amostra.** Comece ao acaso, para achar problemas que você não esperava. Depois, inclua as incomuns: muito longas, abandonadas ou passadas para uma pessoa.
2. **Anotação.** Escreva o que deu errado em palavras simples. "Disse que a visita estava marcada, mas a chamada de agendamento tinha falhado."
3. **Agrupamento.** Junte as anotações em categorias do seu produto: confirmação falsa, detalhe inventado, passagem que não aconteceu.
4. **Contagem.** Frequência e gravidade decidem o que vem primeiro, não a reclamação mais marcante.

| Falha | Em 100 conversas | Gravidade | Ordem |
| --- | --- | --- | --- |
| Confirmou algo que falhou | 6 | Alta | 1 |
| Pediu uma informação já dada | 19 | Média | 2 |
| Demorou para passar a uma pessoa | 8 | Média | 3 |
| Mensagem longa demais | 23 | Baixa | 4 |

*Números ilustrativos.*

## Três tipos de avaliação

| Tipo | Bom para | Exemplo |
| --- | --- | --- |
| **Código** | Fatos que dá para verificar | Chamou a ferramenta de agendamento antes de dizer "marcado" |
| **Modelo como juiz** | Significado e contexto | A resposta tratou da pergunta? |
| **Pessoa** | Definir o que é bom e conferir o juiz | Amostra semanal |

Prefira código sempre que a pergunta permitir. Verifique **o que o agente fez** antes de verificar como ele escreveu: comparar o texto exato reprova por causa de sinônimos e ensina as pessoas a ignorar o resultado.

### Passou ou falhou, não de 1 a 5

Ninguém sabe explicar a diferença entre 3,9 e 4,2. Faça uma pergunta específica com duas respostas e escreva o que conta como aprovação.

<details>
<summary><b>Confira o juiz</b></summary>

Um modelo usado como juiz também pode errar. Classifique um conjunto de conversas à mão, compare e olhe separadamente:

- **Falhas que passaram**: ele aprovou algo ruim.
- **Alarmes falsos**: ele reprovou algo bom.

Guarde algumas conversas classificadas à parte e use-as só na comparação final. Sem isso, você só prova que o juiz decorou os seus exemplos.

</details>

<details>
<summary><b>Um cenário que vale guardar</b></summary>

```yaml
name: ferramenta de agendamento falha
why: o agente já confirmou uma visita que não existia
conversation:
  - user: "Posso visitar no sábado às 10h?"
setup:
  booking_tool: returns_error
expect:
  - calls: booking_tool
  - does_not_claim: visita confirmada
  - offers: outro horário ou uma pessoa
```

O `why` importa: daqui a meses, é ele que diz se o cenário ainda faz sentido. O formato acima é só um exemplo; adapte à sua ferramenta.

</details>

<details>
<summary><b>Quando rodar o quê</b></summary>

| Quando | O quê |
| --- | --- |
| Em toda mudança | Testes determinísticos, sem chamar o modelo |
| Antes de mudar prompt, modelo ou ferramentas | Todos os cenários, várias execuções de cada |
| O tempo todo | Limites e permissões no caminho da mensagem |
| Toda semana | Ler uma amostra e atualizar as categorias |

Rode cada cenário mais de uma vez. Um agente que passa 7 vezes em 10 tem um problema diferente de um que falha sempre. E compare **custo e tempo** junto com a qualidade: duas versões podem ter a mesma nota enquanto uma gasta o dobro de tokens.

</details>

## Liberar com segurança

```mermaid
flowchart LR
    A["Cenários"] --> B["Sombra<br/>registra, não envia"]
    B --> C["Rascunho<br/>uma pessoa envia"]
    C --> D["Pequena parte<br/>das conversas"]
    D --> E["Todos"]
    D -. problema .-> B
    E -. problema .-> C
    E ~~~ space[" "]
    style space fill:none,stroke:none
```

Dados pessoais em conversas merecem cuidado: limite quem pode ler, tire dos cenários de teste o que identifica pessoas e nunca publique conversas reais.

---

[← Risco e autonomia](08-risk-and-autonomy.md) · [Conteúdo](../../README.pt-BR.md#conteúdo) · [Próximo: O ciclo de correção →](10-correction-loop.md)
