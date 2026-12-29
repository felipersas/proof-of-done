# 8. Risco e autonomia

[← Revisão independente](07-independent-review.md) · [Conteúdo](../../README.pt-BR.md#conteúdo) · [Próximo: Agentes que conversam com pessoas →](09-conversational-agents.md)

Decida quanta liberdade dar a um agente perguntando o que acontece se ele errar. Parecer bom não é um critério confiável.

## Três perguntas

1. **Dá para desfazer?** Dá para reverter um commit, mas não dá para desenviar uma mensagem.
2. **Quem é afetado?** Só você, o seu time ou clientes?
3. **Você perceberia?** Uma página quebrada é visível. Um número errado em um relatório pode passar meses sem ninguém notar.

```mermaid
flowchart LR
    A{"Sem volta, ou envolve<br/>dinheiro, permissões,<br/>dados pessoais, clientes?"} -- sim --> H["ALTO<br/>uma pessoa aprova"]
    A -- não --> B{"É grande, ou o erro<br/>pode passar despercebido?"}
    B -- sim --> M["MÉDIO<br/>revisão independente"]
    B -- não --> L["BAIXO<br/>as checagens bastam"]
```

## O que cada nível exige

| | Baixo | Médio | Alto |
| --- | --- | --- | --- |
| Exemplos | Texto, documentação, renomear algo interno | Funcionalidade, correção comum, atualização de dependência | Pagamentos, permissões, migração de dados, mensagens a clientes |
| Checagens automáticas | Obrigatórias | Obrigatórias | Obrigatórias |
| Prova em execução | Se for visível | Obrigatória | Obrigatória, com os casos de recusa |
| Revisão independente | Opcional | Obrigatória | Obrigatória, uma por ângulo relevante |
| Aprovação humana | Não | Depende do time | **Sempre** |
| Plano para desfazer | Reverter | Reverter | Escrito e testado |

Na dúvida entre dois níveis, escolha o mais alto.

## Níveis de autonomia

Dê autonomia para um tipo de tarefa por vez, nunca ao agente como um todo.

```mermaid
flowchart LR
    A["Sugere"] -- "acerta" --> B["Prepara"] -- "pouco retrabalho" --> C["Age com<br/>aprovação"] -- "sem surpresas" --> D["Age e<br/>relata"]
    D -. "incidente" .-> C
    C -. "recusas" .-> B
    D ~~~ space[" "]
    style space fill:none,stroke:none
```

| Nível | O agente… | A pessoa… |
| --- | --- | --- |
| Sugere | Propõe e não muda nada | Decide e faz |
| Prepara | Faz a mudança em um lugar isolado | Revisa tudo e aplica |
| Age com aprovação | Faz tudo e para antes do efeito | Aprova cada ação |
| Age e relata | Conclui e registra a evidência | Revisa amostras e exceções |

<details>
<summary><b>Subir de nível</b></summary>

Defina os critérios antes. Por exemplo:

- Pelo menos 20 tarefas desse tipo no nível atual
- Nenhum incidente e poucas correções
- Existem checagens para os modos de falha conhecidos
- Desfazer foi testado e funciona

Ajuste o número ao seu caso. Baseie a promoção em resultados registrados e volte um nível automaticamente depois de um incidente.

</details>

<details>
<summary><b>Modo sombra</b></summary>

Para agentes que agem no mundo externo, acrescente um passo antes de qualquer ação real: o agente roda com entradas reais e registra o que **faria**, sem fazer. Compare com o que uma pessoa fez.

</details>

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

Não ligue o merge automático enquanto faltar algum item.

---

[← Revisão independente](07-independent-review.md) · [Conteúdo](../../README.pt-BR.md#conteúdo) · [Próximo: Agentes que conversam com pessoas →](09-conversational-agents.md)
