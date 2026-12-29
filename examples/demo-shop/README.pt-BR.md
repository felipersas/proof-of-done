# Projeto de demonstração: uma loja pequena

[English](README.md) · Usado em [Uma tarefa real, do começo ao fim](../../docs/pt-BR/walkthrough.md)

Uma loja com dois pedidos, em memória e sem dependências. Ela deixa o cliente ver o próprio pedido, e só. Cancelar é a **sua** tarefa.

## Pratique

1. Copie esta pasta para fora do repositório, rode `git init` e faça um primeiro commit.
2. Abra com o Claude Code e [instale as skills](../../skills/README.pt-BR.md#instalar).
3. Digite `/proof-of-done:setup-project` e escolha o nível padrão (standard).
4. Em uma sessão nova, peça: *"Deixe o cliente cancelar um pedido."*

Compare o resultado com o [passo a passo](../../docs/pt-BR/walkthrough.md). O seu agente pensou no cancelamento em dobro?

## Comandos

```bash
npm test
npm start
curl -H "x-customer: ana" localhost:3000/orders/o1
```

O cabeçalho `x-customer` faz o papel do login. Não faça isso em uma aplicação de verdade.
