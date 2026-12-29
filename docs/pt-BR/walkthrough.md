# Uma tarefa real, do começo ao fim

[Conteúdo](../../README.pt-BR.md#conteúdo) · [Próximo: Por que a confiança é construída →](01-why-trust-is-built.md)

Um pedido, *"deixe o cliente cancelar um pedido"*, em uma loja pequena. Acompanhe o que o agente faz, o que o bloqueia e onde entra uma pessoa.

> Os comandos, o código e as saídas abaixo foram executados de verdade no [projeto de demonstração](../../examples/demo-shop/README.pt-BR.md) e encurtados para caber. A conversa foi escrita para mostrar como as skills devem funcionar; a sua será diferente.

## O fluxo inteiro

| | Quem | O que acontece | Resultado |
| --- | --- | --- | --- |
| 1 | Você e o agente | `define-done`: três perguntas | Uma lista do que precisa ser verdade |
| 2 | Agente | Escreve os testes e o código | Diz que terminou |
| 3 | Hook | Roda os testes | **Bloqueado**: dava para cancelar pedido já enviado |
| 4 | Agente | Corrige; `prove-it` usa a aplicação | Quatro respostas reais |
| 5 | Outro agente | `interrogate`: tenta quebrar | **Defeito**: cancelar duas vezes devolve o estoque em dobro |
| 6 | Agente | Corrige e cria um teste | Tudo passa |
| 7 | Você | Lê o resumo e decide | Merge |

Dois erros foram encontrados, e **nenhum dependeu de você perceber**.

## 1. Combinar o que é pronto

**Você:** Deixe o cliente cancelar um pedido.

**Agente** (`define-done`): Li o código. Um pedido pode estar `paid` (pago) ou `shipped` (enviado), e cada um tem um dono. Risco: **alto**, porque muda pedidos de clientes e o estoque.

> **Um pedido que já foi enviado pode ser cancelado?** Sugiro que não: o produto já saiu.

**Você:** Isso, não pode.

> **O estoque volta na hora?** Sugiro que sim, na mesma operação.

**Você:** Sim.

> **O reembolso faz parte disso?** Sugiro deixar de fora: ainda não existe código de pagamento aqui.

**Você:** Deixa de fora.

O agente escreve a lista e espera a sua aprovação:

| # | O que precisa ser verdade | Como será verificado |
| --- | --- | --- |
| 1 | O dono cancela um pedido pago, e ele aparece como cancelado | Teste e requisição real |
| 2 | O estoque volta | Teste |
| 3 | Ninguém cancela o pedido de outra pessoa | Teste e requisição real |
| 4 | Um pedido enviado é recusado | Teste e requisição real |

**Fora do escopo:** reembolso.

## 2. Construir, e ser bloqueado

O agente escreve os testes a partir da lista, depois o código, e tenta terminar. Antes, o hook `proof-gate` roda os testes:

```
Not done yet (attempt 1 of 3). Fix the cause, not the check.

not ok 3 - refuses an order already shipped
    200 !== 409
```

Faltava o item 4. Você não viu nada: a mensagem foi direto para o agente, que acrescentou a condição.

```js
if (order.status === "shipped") return { status: 409 }
```

Agora o hook deixa passar.

## 3. Provar

Os testes chamam a função. O `prove-it` inicia a aplicação e faz as mesmas requisições que um cliente faria:

| Requisição | Resposta | Item |
| --- | --- | --- |
| Ana cancela o pedido dela | `200`, `"status":"cancelled"` | 1 |
| Ana abre o pedido de novo | `200`, continua cancelado | 1 |
| Ana tenta cancelar o pedido da Bia | `404` | 3 |
| Bia tenta cancelar o pedido dela, já enviado | `409` | 4 |

Todo item tem evidência. Muitos processos parariam aqui.

## 4. Outro agente tenta quebrar

Como o risco é alto, o `interrogate` inicia um revisor com contexto novo. Ele recebe a lista e a mudança, mas não o raciocínio de quem escreveu. O ângulo dele: *e se acontecer duas vezes?*

```
stock before: 10
first cancel: 200 stock: 12
second cancel: 200 stock: 14
```

**Defeito.** O pedido tinha 2 canecas, e a loja "ganhou" 4. Basta um clique duplo.

Todos os testes estavam verdes, porque **ninguém tinha pensado nesse caso**, nem na lista nem nos testes. É para isso que serve a revisão.

## 5. Corrigir, e garantir que não volte

Em vez de listar o que não pode ser cancelado, o código agora diz o que pode:

```diff
- if (order.status === "shipped") return { status: 409 }
+ if (order.status !== "paid") return { status: 409 }
```

E o caso vira um teste:

```
ok 2 - does not return the stock twice
```

A mesma tentativa de antes agora dá:

```
first cancel: 200 stock: 12
second cancel: 409 stock: 12
```

## 6. Você decide

O `finish-change` termina com algo que você lê em um minuto:

> **Pronto para a sua aprovação.** O cliente pode cancelar pedidos pagos.
>
> **Verificado:** os 4 itens da lista, mais o cancelamento em dobro. 6 testes passam.
> **Não verificado:** duas requisições exatamente no mesmo instante. A demonstração guarda os dados em memória; com um banco de verdade, isso precisa de um teste próprio.
> **Fora do escopo:** reembolso.
> **Para desfazer:** reverter o commit. Pedidos já cancelados continuam cancelados.

Você não leu cada linha nem testou à mão. Decidiu três coisas no começo e uma no fim.

## O que cada parte fez?

| Parte | Sem ela |
| --- | --- |
| A lista | Ninguém teria perguntado sobre pedidos enviados |
| O hook | Quem acharia o primeiro erro seria você |
| A prova | Você só saberia que a função funciona, não a aplicação |
| A revisão | O estoque ficaria errado em produção |
| "Não verificado" | Você acharia que tudo tinha sido coberto |

## Experimente

Abra o [projeto de demonstração](../../examples/demo-shop/README.pt-BR.md) e faça o mesmo pedido ao seu agente.

---

[Conteúdo](../../README.pt-BR.md#conteúdo) · [Próximo: Por que a confiança é construída →](01-why-trust-is-built.md)
