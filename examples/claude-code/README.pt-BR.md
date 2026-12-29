# Exemplo: hooks do Claude Code

[English](README.md) · Explicado no [capítulo 4](../../docs/pt-BR/04-guardrails.md)

Três hooks pequenos, sem dependências. Precisam do Node.js 20 ou mais novo e do Git.

```mermaid
flowchart LR
    A["guard-command<br/>antes de um comando"] --> B["check-edit<br/>depois de uma edição"]
    B --> C{"proof-gate<br/>antes de terminar"}
    C -- "checagens passam" --> D["Pronto"]
    C -- "limite atingido" --> E["NOT VERIFIED"]
    C -- "checagens falham" --> B
    D & E ~~~ space[" "]
    style space fill:none,stroke:none
```

| Hook | Quando | O que faz |
| --- | --- | --- |
| `guard-command.mjs` | Antes de um comando | Bloqueia force push, push na main, hooks pulados e exclusão ampla |
| `check-edit.mjs` | Depois de uma edição | Checa só o arquivo editado |
| `proof-gate.mjs` | Antes de terminar | Roda todas as checagens e não deixa terminar enquanto falham |

## Instalar

A [skill setup-project](../../skills/setup-project/SKILL.md) faz isso por você, com os comandos do seu projeto. À mão:

1. Copie a pasta `.claude` para o seu projeto. Se você já tem um `settings.json`, junte os dois à mão.
2. Edite `.claude/verify.json` com os **seus** comandos. Os que vêm no exemplo supõem um projeto TypeScript com ESLint.
3. Quebre um teste de propósito e peça ao agente para terminar. Ele deve ser mandado de volta para corrigir.

O passo 3 não é opcional: um hook que ninguém viu falhar pode não estar funcionando.

## Bom saber

- O `proof-gate` só roda de novo quando o conteúdo muda, então encerrar uma conversa sem edições não custa nada depois da primeira checagem.
- Depois de `maxAttempts`, o agente pode parar, e você vê uma mensagem **NOT VERIFIED** (não verificado).
- Uma lista vazia de checagens conta como falha.
- Hooks rodam com as suas permissões. Leia antes de instalar, como qualquer script.
- O `guard-command` **não** é uma barreira de segurança. Use permissões e um sandbox para isso.

## Rodar os testes

```bash
node --test examples/claude-code/hooks.test.mjs
```
