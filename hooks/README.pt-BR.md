# Hooks

[English](README.md) · Explicado no [capítulo 4](../docs/pt-BR/04-guardrails.md)

Pequenos scripts que o Claude Code executa em momentos fixos. O agente não escolhe se eles rodam. Eles vêm com o plugin e agem **só em projetos que têm `.claude/verify.json`**, que o [setup-project](../skills/setup-project/SKILL.md) cria para você.

```mermaid
flowchart LR
    A["guard-command<br/>antes de um comando"] --> B["guard-files<br/>antes de uma edição"]
    B --> C["check-edit<br/>depois da edição"]
    C --> D{"proof-gate<br/>antes de terminar"}
    D -- "checagens passam" --> E["Pronto"]
    D -- "limite atingido" --> F["NOT VERIFIED"]
    D -- "checagens falham" --> C
    E & F ~~~ space[" "]
    style space fill:none,stroke:none
```

| Hook | O que faz |
| --- | --- |
| `session-start` | Guarda como o projeto estava no começo |
| `guard-command` | Bloqueia force push, push na main, hooks do Git pulados, exclusão ampla e o que **você** acrescentar |
| `guard-files` | Pede a sua aprovação antes de o agente mudar os arquivos que verificam o trabalho dele |
| `check-edit` | Checa só o arquivo editado |
| `proof-gate` | Não deixa terminar enquanto uma checagem falha. Avisa você se testes existentes, CI, lint ou um baseline foram alterados, ou se entrou uma linha que desliga uma checagem |

## Configurar

Tudo fica em `.claude/verify.json`:

```json
{
  "maxAttempts": 3,
  "onStop": [
    { "name": "types", "command": ["npx", "tsc", "--noEmit"], "timeoutSeconds": 180 },
    { "name": "tests", "command": ["npm", "test"], "timeoutSeconds": 240 }
  ],
  "onEdit": [
    { "extensions": [".ts", ".tsx"], "command": ["npx", "eslint", "--max-warnings", "0"] }
  ],
  "block": [
    { "contains": "prisma db push", "message": "Crie uma migration." }
  ],
  "protect": [".github/workflows"]
}
```

| Campo | Significado |
| --- | --- |
| `onStop` | Comandos que precisam passar antes de terminar. Mantenha abaixo de uns três minutos e deixe o resto para o CI |
| `onEdit` | Comandos que recebem o arquivo editado |
| `block` | Comandos que este projeto nunca permite. Escreva a mensagem para o agente: diga o que usar no lugar |
| `protect` | Arquivos e pastas que precisam da sua aprovação para mudar |
| `maxAttempts` | Quantas vezes bloqueia antes de deixar o agente parar como **NOT VERIFIED** (não verificado) |

## Bom saber

- Se nada mudou na sessão, o `proof-gate` não roda nada.
- Um `onStop` vazio, ou um `verify.json` quebrado ou removido no meio da sessão, conta como falha.
- Depois de instalar, quebre um teste de propósito e veja bloquear. Se você nunca viu falhar, não sabe se funciona.
- Os comandos do `verify.json` rodam com as suas permissões. Leia esse arquivo antes de trabalhar em um repositório em que não confia.
- Eles **não** são uma barreira de segurança: um script pode esconder um comando. Para isso, use permissões, sandbox e proteção da branch.

## Sem o plugin

`setup.mjs apply --level standard --copy-hooks --write` copia os scripts para `.claude/hooks` do projeto. Eles não serão atualizados automaticamente.

## Rodar os testes

```bash
node --test hooks/hooks.test.mjs
```
