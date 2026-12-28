# 10. O ciclo de correção

[← Agentes que conversam com pessoas](09-conversational-agents.md) · [Conteúdo](../../README.pt-BR.md#conteúdo) · [Próximo: Plano de adoção →](11-adoption.md)

> **Em resumo:** corrigir um agente resolve o trabalho de hoje. Transformar a correção em checagem resolve os próximos cem.

## Da correção à checagem

```mermaid
flowchart LR
    A["Erro repetido<br/>ou grave"] --> B["Escolher a checagem<br/>mais forte que sirva"]
    B --> C["Ver falhar com<br/>o erro original"] --> D["Corrigir e<br/>ver passar"] --> E["Tirar a instrução<br/>antiga"]
    E ~~~ space[" "]
    style space fill:none,stroke:none
```

O último passo mantém as instruções curtas. Cada linha do arquivo de instruções é lida em toda sessão, e uma linha que o código já garante é custo sem benefício.

## Exemplo

| Passo | O que aconteceu |
| --- | --- |
| **Correção** | "Você chamou o provedor de pagamento direto da página de novo." |
| **Tipo de erro** | Código de interface pulando o serviço que confere permissões |
| **Solução errada** | Acrescentar "NUNCA chame o provedor direto!!!" às instruções |
| **Solução certa** | Uma regra de lint que proíbe esse import fora de `services/`, com uma mensagem que aponta para `chargeOrder()` |
| **Prova** | O commit antigo reprova na regra nova |
| **Limpeza** | A frase sai das instruções |

<details>
<summary><b>Registre o que garante cada regra</b></summary>

Para cada regra importante, anote como ela é garantida. As que dependem só de texto mostram de onde deve vir o próximo problema.

| Regra | Garantida por | Lacuna |
| --- | --- | --- |
| Páginas não acessam o banco | Lint | Nenhuma |
| Toda mensagem respeita quem pediu para sair | Teste no caminho de envio | Canais novos precisam do mesmo teste |
| Migrations são revisadas por uma pessoa | Proteção da branch | Nenhuma |
| Nomes descrevem o domínio | Só instruções | Aceita: exige julgamento |

</details>

## O que medir

Poucos números, revistos com regularidade:

| Medida | Um mau sinal |
| --- | --- |
| **Mudanças revertidas ou corrigidas logo depois do merge** | Subindo enquanto o volume cresce |
| **Correções repetidas** | O mesmo tipo de erro aparecendo duas vezes |
| **Retrabalho antes do merge** | Muitas rodadas por mudança: a especificação ou o plano está fraco |
| **Trabalho dado como pronto que não estava** | Qualquer coisa acima de zero merece investigação |
| **Tempo de uma pessoa por mudança** | Não cai, mesmo com mais automação |
| **Custo por mudança aceita** | Sobe sem melhora na qualidade |

Evite medir linhas de código ou número de pull requests isoladamente. Eles mostram atividade, não valor.

<details>
<summary><b>Mantenha o sistema saudável</b></summary>

Checagens também envelhecem. Mais ou menos uma vez por mês:

- **Remova** checagens que ninguém entende ou que só geram ruído.
- **Corrija ou apague** testes instáveis. Uma checagem que falha ao acaso ensina todos a ignorar falhas.
- **Encurte** as instruções, principalmente ao trocar de modelo: alguns lembretes deixam de ser necessários.
- **Confirme** que o CI está rodando e passando. Um pipeline vermelho há semanas não protege ninguém.

</details>

---

[← Agentes que conversam com pessoas](09-conversational-agents.md) · [Conteúdo](../../README.pt-BR.md#conteúdo) · [Próximo: Plano de adoção →](11-adoption.md)
