# 7. Risco e autonomia

[← Revisão independente](06-independent-review.md) · [Conteúdo](../../README.pt-BR.md#conteúdo) · [Próximo: Agentes que conversam com pessoas →](08-conversational-agents.md)

> **Em resumo:** decida quanta liberdade um agente tem perguntando o que acontece se ele errar, não o quanto ele parece bom.

## Três perguntas

1. **Dá para desfazer?** Reverter um commit é fácil. Desenviar uma mensagem, não.
2. **Quem é afetado?** Só você, o seu time ou clientes?
3. **Você perceberia?** Uma página quebrada é visível. Um número errado em um relatório pode passar meses sem ninguém notar.

```mermaid
flowchart TD
    A["Ação proposta"] --> B{"Dá para desfazer?"}
    B -- não --> H["ALTO<br/>uma pessoa aprova"]
    B -- sim --> C{"Envolve dinheiro, permissões,<br/>dados pessoais ou clientes?"}
    C -- sim --> H
    C -- não --> D{"Uma checagem<br/>perceberia o erro?"}
    D -- não --> M["MÉDIO<br/>revisão independente"]
    D -- sim --> E{"Pequena e<br/>bem entendida?"}
    E -- não --> M
    E -- sim --> L["BAIXO<br/>as checagens bastam"]
```

## O que cada nível exige

| | Baixo | Médio | Alto |
| --- | --- | --- | --- |
| **Exemplos** | Texto, documentação, renomear algo interno | Funcionalidade, correção comum, atualização de dependência | Pagamentos, permissões, migração de dados, mensagens a clientes |
| **Checagens automáticas** | Obrigatórias | Obrigatórias | Obrigatórias |
| **Prova em execução** | Se for visível | Obrigatória | Obrigatória, com os casos de recusa |
| **Revisão independente** | Opcional | Obrigatória | Obrigatória, uma por ângulo relevante |
| **Aprovação humana** | Não | Depende do time | **Sempre** |
| **Plano para desfazer** | Reverter | Reverter | Escrito e testado |

Na dúvida entre dois níveis, escolha o mais alto.

## Níveis de autonomia

A autonomia é dada **por tipo de tarefa**, nunca ao agente como um todo.

```mermaid
stateDiagram-v2
    direction LR
    state "Sugere" as Suggests
    state "Prepara" as Prepares
    state "Age com aprovação" as ActsWithApproval
    state "Age e relata" as ActsAndReports
    Suggests --> Prepares: sugestões acertam sempre
    Prepares --> ActsWithApproval: quase não há retrabalho
    ActsWithApproval --> ActsAndReports: aprovar virou formalidade
    ActsAndReports --> ActsWithApproval: qualquer incidente
    ActsWithApproval --> Prepares: recusas repetidas
```

| Nível | O agente… | A pessoa… |
| --- | --- | --- |
| **Sugere** | Propõe e não muda nada | Decide e faz |
| **Prepara** | Faz a mudança em um lugar isolado | Revisa tudo e aplica |
| **Age com aprovação** | Faz tudo e para antes do efeito | Aprova cada ação |
| **Age e relata** | Conclui e registra a evidência | Revisa amostras e exceções |

### Subir de nível

Defina os critérios antes. Por exemplo:

- Pelo menos 20 tarefas desse tipo no nível atual
- Nenhum incidente e poucas correções
- Existem checagens para os modos de falha conhecidos
- Desfazer foi testado e funciona

O número é um ponto de partida, não um padrão. O que importa é que a promoção dependa de **resultados registrados** e que a volta seja automática depois de um incidente.

### Modo sombra

Para agentes que agem no mundo externo, acrescente um passo antes de qualquer ação real: o agente roda com entradas reais e registra o que **faria**, sem fazer. Compare com o que uma pessoa fez.

## O que um agente não deve decidir sozinho

- As próprias permissões ou o próprio nível de autonomia
- Desligar ou enfraquecer uma checagem que o bloqueia
- Ações sem volta
- Aceitar um risco em nome de outra pessoa

Um agente travado em uma checagem tem um incentivo para mudar a checagem. Trate edições em testes, regras de lint, CI e permissões como **alto risco**, mesmo quando o diff é pequeno.

## Antes de permitir merge automático

- [ ] As checagens rodam em todo pull request e **bloqueiam** o merge
- [ ] A suíte completa roda em algum lugar além da máquina do autor
- [ ] A branch principal é protegida, inclusive contra o agente
- [ ] Mudanças em checagens e permissões exigem aprovação humana
- [ ] Reverter é um passo só, e já foi testado
- [ ] Alguém é avisado quando a produção quebra
- [ ] As regras dizem quais caminhos nunca entram automaticamente

Se faltar algum item, o merge automático só faz os erros chegarem mais rápido.

---

[← Revisão independente](06-independent-review.md) · [Conteúdo](../../README.pt-BR.md#conteúdo) · [Próximo: Agentes que conversam com pessoas →](08-conversational-agents.md)
