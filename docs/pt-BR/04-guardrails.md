# 4. Travas

[← O workflow](03-workflow.md) · [Conteúdo](../../README.pt-BR.md#conteúdo) · [Próximo: Regras de arquitetura →](05-architecture-rules.md)

> **Em resumo:** se uma regra importa, garanta-a onde ela não pode ser ignorada. Escolha o nível mais forte que seja razoável para o dano que ele evita.

## A escada de garantia

Quando quiser impedir algo, comece pelo nível mais forte e só avance se ele não servir.

```mermaid
flowchart LR
    A["1 Arquitetura<br/>e tipos"] --> B["2 Lint e testes<br/>de arquitetura"] --> C["3 Testes de<br/>comportamento"] --> D["4 Permissões<br/>e hooks"] --> E["5 Instruções<br/>escritas"]
    E ~~~ space[" "]
    style space fill:none,stroke:none
```

| Nível | Exemplo | Força |
| --- | --- | --- |
| **Arquitetura** | Só um módulo consegue enviar mensagens; os outros não têm acesso ao cliente | A maior |
| **Tipos** | Um `UnverifiedEmail` não pode ser passado onde se espera um `VerifiedEmail` | Forte |
| **Lint e testes de arquitetura** | O código de interface não pode importar o cliente do banco | Forte |
| **Testes de comportamento** | Um contato que pediu para sair nunca recebe mensagem | Forte nos casos cobertos |
| **Permissões e sandbox** | O processo do agente não lê segredos nem acessa hosts desconhecidos | Forte, fora do código |
| **Hooks** | A sessão não termina enquanto os testes falham | Boa; depende do harness |
| **Instruções** | "Prefira funções pequenas" | Fraca |

**As regras de arquitetura são as mais eficazes de todas**, porque atuam antes mesmo de o código rodar. [O próximo capítulo](05-architecture-rules.md) trata delas.

## Agentes copiam o que encontram

O código é uma das maiores entradas que um agente recebe. Uma gambiarra que existe em um arquivo parece o padrão aprovado, e logo está em dez.

- **Apague o jeito antigo** depois de criar o novo. Com dois jeitos de fazer a mesma coisa, o agente pode escolher qualquer um.
- **Tenha um dono por conceito.** Duas definições da mesma regra acabam divergindo.
- **Faça do caminho certo o mais curto.** Se a função segura for mais difícil de usar, ela será evitada.

## Escreva mensagens de erro para o agente

A mensagem de erro é a instrução que o agente vai de fato ler, no momento em que ela importa.

| Fraca | Útil |
| --- | --- |
| `Import inválido` | `Rotas não podem importar o banco. Mova esta consulta para um serviço em lib/services e chame-o daqui.` |
| `Teste falhou` | `Contato que pediu para sair recebeu mensagem. Todo envio passa por sendMessage(), que confere o consentimento.` |

Uma boa mensagem diz **o que está errado, por que importa e o que usar no lugar**.

## Catracas: melhorar sem parar tudo

Um código antigo pode ter centenas de violações de uma regra que você quer hoje. Corrigir tudo antes raramente é possível. A catraca registra o número atual e só falha se ele **crescer**.

```mermaid
flowchart LR
    N["Contar violações"] --> C{"Comparado com<br/>a base"}
    C -- maior --> F["Falha"]
    C -- igual --> P["Passa"]
    C -- menor --> D["Passa e baixa<br/>a base"]
    D & F & P ~~~ space[" "]
    style space fill:none,stroke:none
```

Proteja a própria catraca: se a contagem cair de repente para zero, provavelmente a checagem quebrou.

## Travas no momento da ação

| Momento | O que fazer | Exemplo |
| --- | --- | --- |
| **Antes de um comando** | Bloquear o que não dá para desfazer | Force push, apagar dados, pular hooks |
| **Antes de uma edição** | Perguntar a uma pessoa antes de mudar o que verifica o trabalho | Configuração dos hooks, CI |
| **Depois de uma edição** | Dar retorno rápido sobre um arquivo | Lint ou formatação do arquivo editado |
| **Antes de terminar** | Recusar "pronto" enquanto as checagens falham | Tipos, lint e testes relacionados |
| **No pull request** | Rodar as mesmas checagens para todos | CI |

[`hooks`](../../hooks/README.pt-BR.md) implementa os quatro primeiros, e [`examples/github-actions`](../../examples/github-actions/verify.yml), o último.

Dois detalhes que costumam dar errado nos hooks do Claude Code:

- **O código de saída 2 bloqueia; o 1, não.** A maioria das ferramentas sai com 1 quando falha, então um hook que só repassa esse código deixa o agente seguir. Veja a [referência de hooks](https://code.claude.com/docs/en/hooks).
- **Um hook de parada precisa de limite.** Se a condição nunca puder ser atendida, o agente continua tentando. Depois do limite, deixe parar, mas informe com clareza que o trabalho está **não verificado**.

## Não deixe o agente enfraquecer as próprias checagens

O jeito mais fácil de fazer um teste passar é mudar o teste. Em geral ninguém quis trapacear; era só o caminho mais curto.

- **Configuração das checagens:** exija a aprovação de uma pessoa.
- **Testes existentes, CI e lint:** mudar costuma ser legítimo, então não bloqueie. **Avise a pessoa**, para que a mudança seja revisada de propósito.

## Hooks não são uma barreira de segurança

Um hook que procura texto perigoso em um comando pode ser contornado: por um script que chama outro script, por exemplo. Use camadas:

1. **Permissões** que negam ferramentas e arquivos específicos.
2. **Um sandbox ou uma máquina descartável** que limita o que qualquer processo pode ler, escrever ou acessar.
3. **Credenciais com o menor acesso possível**. Um agente não consegue usar mal uma chave de produção que ele não tem.
4. **Hooks**, para retorno rápido e boas mensagens.

Um teste útil: *se o agente errar isso uma vez, consigo desfazer?* Se não, não dependa do julgamento do modelo nem de um padrão de texto.

## Prove que a trava funciona

Uma checagem que nunca falhou não prova nada. Para cada trava nova:

1. Reproduza o erro real.
2. Veja a checagem **falhar**, com a mensagem certa.
3. Corrija e veja a checagem passar.

---

[← O workflow](03-workflow.md) · [Conteúdo](../../README.pt-BR.md#conteúdo) · [Próximo: Regras de arquitetura →](05-architecture-rules.md)
