# 6. Prova em execução

[← Regras de arquitetura](05-architecture-rules.md) · [Conteúdo](../../README.pt-BR.md#conteúdo) · [Próximo: Revisão independente →](07-independent-review.md)

> **Em resumo:** testes passando mostram que os testes passam. Para saber se a mudança faz o que foi pedido, rode e registre o que aconteceu.

## O ciclo da prova

```mermaid
flowchart LR
    A["Rodar a<br/>aplicação"] --> B["Seguir o caminho<br/>do usuário"]
    B --> C{"Bate com a<br/>lista de pronto?"}
    C -- sim --> D["Guardar a<br/>evidência"] --> E["Abrir<br/>e olhar"] --> F["Anexar"]
    C -- "não: corrigir" --> A
    F ~~~ space[" "]
    style space fill:none,stroke:none
```

O passo que costuma ser esquecido é **abrir a evidência**. Uma captura de uma página em branco ou de um carregamento eterno ainda é uma captura.

## Qual evidência usar

| Tipo de mudança | Boa evidência | Não basta |
| --- | --- | --- |
| **Tela** | Captura antes e depois, erros do console, requisições que falharam | "O componente renderiza" |
| **Interação** | Gravação ou roteiro do caminho inteiro, com o estado **depois** da ação | Uma captura do botão |
| **API** | Requisição e resposta reais, incluindo uma recusada | Uma resposta simulada |
| **Tarefa em segundo plano** | Log com um identificador e o registro resultante | "A tarefa foi para a fila" |
| **Correção de bug** | Um teste que falhava antes e passa depois | Um teste escrito só depois da correção |
| **Desempenho** | A mesma medição antes e depois, com as condições | "Parece mais rápido" |
| **Migration** | Execução em uma cópia, com contagem de linhas antes e depois | "O SQL é válido" |
| **Refatoração** | Os mesmos testes passando, sem editar nenhum | Testes alterados para combinar com o código novo |

## Prove também a recusa

Em tudo que envolve permissão, dinheiro ou mensagens, mostrar que o caso permitido funciona é metade da prova. Mostre também que:

- O usuário errado é recusado.
- Rodar duas vezes não duplica o efeito.
- A falha de um serviço externo aparece, em vez de ser engolida.

## Um mapa do produto

Agentes perdem tempo adivinhando o que é "aquele negócio na barra lateral". Um mapa de funcionalidades dá a todos o mesmo vocabulário:

| Funcionalidade | Onde fica | Como chegar | O que prova que funciona |
| --- | --- | --- | --- |
| Entrar | `/login` | Abrir a página, enviar o formulário | Chega em `/home`, a sessão existe |
| Criar pedido | `/orders/new` | Entrar, "Novo pedido" | O pedido aparece na lista como "Pendente" |
| Cancelar pedido | `/orders/:id` | Abrir o pedido, "Cancelar" | O status muda; o estoque volta |

Comece pelos cinco caminhos que mais doeriam se quebrassem. Transforme cada um em um roteiro que o agente possa rodar de novo.

<details>
<summary><b>Faça a prova ser barata</b></summary>

Se verificar exige vinte passos manuais, ninguém vai fazer. Dê ao agente:

- **Um comando** para iniciar a aplicação com dados de teste.
- **Um comando** para conferir se o ambiente está pronto, antes de tentar qualquer coisa.
- **Seletores estáveis**, como papéis e rótulos, em vez de coordenadas da tela.
- **Uma conta de teste** onde seja seguro escrever.

</details>

<details>
<summary><b>Cuide da evidência</b></summary>

Capturas e logs podem conter dados pessoais, tokens ou mensagens de clientes. Use dados de teste sempre que puder, nunca publique evidência com dados reais e, nesse caso, descreva o que viu em vez de anexar.

</details>

## Quando não der para verificar

Acontece: sem acesso, sem ambiente, sessão vencida. Diga isso com clareza, com o motivo e o que falta:

> **Não verificado:** a tela de pagamento. A sessão do ambiente de testes venceu. Tipos e testes passaram; ninguém abriu a página.

Isso ajuda quem lê a decidir. "Deve funcionar" não ajuda.

<details>
<summary><b>Testar os testes</b></summary>

Testes gerados podem passar sem proteger nada. Pergunte:

1. Se eu quebrar o comportamento, este teste falha?
2. Se eu mudar só a parte interna, ele continua passando?

Se a resposta a qualquer uma for não, reescreva. O **teste de mutação** automatiza a primeira pergunta: introduz pequenos defeitos e conta quantos os seus testes percebem. Use nos poucos arquivos em que um erro silencioso sairia caro.

</details>

---

[← Regras de arquitetura](05-architecture-rules.md) · [Conteúdo](../../README.pt-BR.md#conteúdo) · [Próximo: Revisão independente →](07-independent-review.md)
