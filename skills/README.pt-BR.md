# Skills

[English](README.md)

Quatorze skills curtas que servem para qualquer projeto. Elas estão escritas em inglês, mas o agente responde no seu idioma.

| Quando | Skill | O que faz |
| --- | --- | --- |
| **Uma vez** | [setup-project](setup-project/SKILL.md) | Mostra o que o projeto tem e configura o resto |
| **Antes** | [define-done](define-done/SKILL.md) | Entrevista você e escreve a definição de pronto |
| | [guard-architecture](guard-architecture/SKILL.md) | Decide quem pode importar o quê e faz falhar quem desrespeita |
| | [add-checks](add-checks/SKILL.md) | Adiciona checagens de complexidade, tipos, imports, código copiado, segredos, código morto e testes fracos |
| | [statechart](statechart/SKILL.md) | Desenha e testa tudo que um status pode fazer |
| **Durante** | [fix-bug](fix-bug/SKILL.md) | Reproduz o bug antes de corrigir |
| | [review-tests](review-tests/SKILL.md) | Confere se os testes perceberiam um erro |
| | [prove-it](prove-it/SKILL.md) | Roda a aplicação e guarda a evidência |
| **Antes do merge** | [sync-branch](sync-branch/SKILL.md) | Atualiza uma branch que ficou para trás sem perder nenhum dos lados |
| | [blast-radius](blast-radius/SKILL.md) | Acha o que pode quebrar fora da mudança |
| | [interrogate](interrogate/SKILL.md) | Tenta quebrar a mudança e só aceita achado provado |
| | [finish-change](finish-change/SKILL.md) | Diz o que foi verificado e o que falta |
| **Depois** | [correct](correct/SKILL.md) | Transforma uma correção repetida em checagem |
| | [pay-debt](pay-debt/SKILL.md) | Reduz o que um baseline vinha segurando |

## Instalar

**Claude Code**, como plugin. Os comandos ganham um prefixo, como `/proof-of-done:define-done`:

```
/plugin marketplace add felipersas/proof-of-done
/plugin install proof-of-done@proof-of-done
```

Depois, rode `/proof-of-done:setup-project` uma vez em cada projeto. Para fazer os dois pelo terminal, use o [comando de setup](../README.pt-BR.md#instalar).

**Para o time inteiro**, na pasta do projeto. Fica registrado em `.claude/settings.json`; cada pessoa ainda confirma a instalação:

```bash
claude plugin marketplace add felipersas/proof-of-done --scope project
claude plugin install proof-of-done@proof-of-done --scope project
```

**Para atualizar:** `claude plugin marketplace update proof-of-done` e depois `claude plugin update proof-of-done@proof-of-done`.

**Outros agentes**, ou sem o prefixo:

```bash
npx skills add felipersas/proof-of-done
```

**À mão:** copie a pasta da skill que quiser para `.claude/skills/`, ou para a pasta de skills do seu agente.

## Por onde começar

Rode **setup-project** uma vez. Depois, use **define-done** no começo de uma tarefa e **finish-change** no fim. Acrescente as outras quando sentir falta.

```mermaid
flowchart LR
    A["define-done"] --> B["construir"] --> C["prove-it"] --> D["interrogate<br/>se for arriscado"] --> E["finish-change"]
    E -. "erro repetido" .-> F["correct"]
    F ~~~ space[" "]
    style space fill:none,stroke:none
```

## Ele escolhe a certa?

Os [evals](../evals/README.pt-BR.md) medem se o agente aciona a skill certa a partir de um pedido comum.

## Créditos

Seis delas adaptam skills do [pstack](https://github.com/cursor/plugins/tree/main/pstack), de Lauren Tan (MIT): blast-radius, correct, interrogate, review-tests, statechart e prove-it, inspirada na `create-verification-skill`. Veja o [NOTICE](../NOTICE.md).
