# Instruções do agente

Copie para `AGENTS.md` ou `CLAUDE.md` na raiz do seu projeto.

Mantenha este arquivo curto. Inclua só o que não dá para ver no código. Se uma regra puder ser uma checagem, crie a checagem e tire a regra daqui.

## O projeto

[Duas frases: o que faz e quem usa.]

## Comandos

| Para | Rode |
| --- | --- |
| Checar tudo | `[comando]` |
| Iniciar com dados de teste | `[comando]` |
| Rodar um teste | `[comando]` |

## O que o código não mostra

- [Por exemplo: o serviço `legacy/` ainda tem clientes e não pode ser removido.]
- [Por exemplo: "conta" é a empresa, nunca a pessoa.]

## Terminar uma tarefa

- Rode a checagem completa depois da última edição. A evidência anterior deixa de valer.
- Se a mesma checagem falhar três vezes, pare e explique. O plano pode estar errado.
- Mostre a evidência de cada item da lista de pronto.
- Diga com clareza o que **não foi verificado**, e por quê.

## Pare e pergunte antes de

- Qualquer coisa que não dê para desfazer
- Enviar mensagens, cobrar ou apagar dados reais
- Mudar permissões, CI, ou enfraquecer um teste ou uma regra
