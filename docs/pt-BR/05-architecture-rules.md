# 5. Regras de arquitetura

[← Travas](04-guardrails.md) · [Conteúdo](../../README.pt-BR.md#conteúdo) · [Próximo: Prova em execução →](06-runtime-proof.md)

Decida qual módulo pode depender de qual e faça o build falhar quando alguém desrespeitar.

## Por que isso importa mais com agentes

Um agente procura o caminho mais curto que funciona. Se uma página pode importar o cliente do banco, cedo ou tarde uma vai importar. O código roda, os testes passam e a revisão talvez não perceba, porque ainda não quebrou nada.

Depois, o próximo agente encontra esse arquivo e o copia como exemplo.

Uma regra de lint que proíbe o import impede isso na mesma sessão, e a mensagem pode mostrar o caminho certo. Um diagrama na documentação não consegue.

## Comece pela direção das dependências

Desenhe as camadas e as setas permitidas. Todo o resto é proibido.

```mermaid
flowchart TD
    UI["ui<br/>páginas, componentes, rotas"] --> S["services<br/>regras de negócio, permissões"]
    S --> D["data<br/>consultas, armazenamento"]
    S --> I["integrations<br/>provedores externos"]
    UI --> DO["domain<br/>tipos e regras puras"]
    S --> DO
    D --> DO
    I --> DO
    UI -. "proibido" .-x D
    UI -. "proibido" .-x I
```

| Quem importa ↓ / o quê → | ui | services | data | integrations | domain |
| --- | --- | --- | --- | --- | --- |
| ui | sim | sim | **não** | **não** | sim |
| services | **não** | sim | sim | sim | sim |
| data | **não** | **não** | sim | **não** | sim |
| integrations | **não** | **não** | **não** | sim | sim |
| domain | **não** | **não** | **não** | **não** | sim |

Os nomes são um exemplo. Preencha a tabela inteira para o seu projeto e deixe uma ferramenta conferir. Se o time não concorda sobre uma célula, resolva isso primeiro.

## Regras que valem a pena garantir

| Regra | O que evita | Como checar |
| --- | --- | --- |
| As camadas só apontam para um lado | Páginas com consultas, regra de negócio espalhada | Imports proibidos por pasta |
| Pacote perigoso tem um dono | Cobrar ou enviar mensagem sem passar pelas verificações | Pacote permitido em uma única pasta |
| Módulos têm porta de entrada | Código que depende das partes internas de outro módulo | De fora, só o `index` do módulo pode ser importado |
| Sem ciclos de import | Mudanças que se espalham, erros de inicialização difíceis de achar | Detecção de ciclos |
| O domínio é puro | Regras que precisam de banco ou rede para serem testadas | O domínio não importa nada de fora |
| Código de servidor fica no servidor | Segredos no pacote enviado ao navegador | Arquivos de cliente não importam módulos de servidor |
| Configuração é lida em um lugar só | Variável faltando descoberta em produção | Acesso ao ambiente permitido em um arquivo |
| Produção não importa testes | Dados falsos em produção | Pastas de teste proibidas para o resto |
| O que está sendo aposentado não cresce | O jeito antigo se espalhando durante a migração | Módulo antigo proibido, com uma base registrada |
| Todo arquivo pertence a uma camada | Uma pasta `utils` que escapa de todas as regras | Falhar em arquivos fora do mapa |

A última é fácil de esquecer. Sem ela, basta mover o atalho para uma pasta nova para contornar todas as outras.

Você não precisa de todas. Comece pela direção das camadas e pelo dono do pacote mais perigoso.

## Uma porta só para o que é perigoso

Se for criar uma regra só, crie esta. Escolha o que causa dano real, como pagamentos, mensagens, exclusão ou acesso a dados de clientes, e deixe uma única entrada.

```mermaid
flowchart LR
    P["Página"] --> C["chargeOrder()"]
    J["Tarefa agendada"] --> C
    W["Webhook"] --> C
    C --> G{"Tem permissão?<br/>Já foi cobrado?<br/>Dentro do limite?"}
    G -- não --> R["Recusa e registra"]
    G -- sim --> S["Provedor de pagamento"]
    P -. "import proibido" .-x S
    J -. "import proibido" .-x S
```

Assim as proteções ficam em um lugar só, e um teste cobre todos que chamam. Com várias entradas, cedo ou tarde uma nova esquece alguma verificação.

<details>
<summary><b>Na prática, com ESLint</b></summary>

```js
export default [
  {
    files: ["src/ui/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": ["error", {
        patterns: [
          {
            regex: "^(@/|(\\.\\.?/)+)data(/|$)",
            message: "ui não pode importar data. Crie ou use uma função em src/services.",
          },
          {
            regex: "^stripe(/|$)",
            message: "Chame chargeOrder() em src/services/billing. Ela confere a permissão e evita cobrar duas vezes.",
          },
        ],
      }],
    },
  },
]
```

A versão completa, que gera as regras a partir da tabela de camadas, está em [`examples/architecture-rules`](../../examples/architecture-rules/README.pt-BR.md).

Três armadilhas que fazem a regra parecer ativa quando não está:

- **O ESLint não junta a mesma regra.** Se dois blocos definem `no-restricted-imports` para o mesmo arquivo, o último substitui o primeiro, e as primeiras restrições somem sem aviso.
- **`no-restricted-imports` não enxerga `import()`.** Imports dinâmicos precisam de outra regra.
- **Aliases são outro caminho.** Proibir `../data` não proíbe `@/data`. Teste os dois.

</details>

<details>
<summary><b>Quando o lint não basta</b></summary>

O lint olha um arquivo por vez. Para perguntas sobre o projeto inteiro, escreva um **teste de arquitetura**: um teste que lê o código em vez de executá-lo.

- Existe algum ciclo de imports?
- Toda rota declara quem pode acessá-la?
- Há algum arquivo fora do mapa de camadas?
- Mais de um arquivo escreve nesta tabela?

Ele roda junto com os outros testes e falha como qualquer um deles.

| Linguagem | Ferramentas comuns |
| --- | --- |
| JavaScript e TypeScript | ESLint, [dependency-cruiser](https://github.com/sverweij/dependency-cruiser) |
| Python | [Import Linter](https://github.com/seddonym/import-linter) |
| Java e Kotlin | [ArchUnit](https://www.archunit.org/) |
| Go | Pacotes `internal`, garantidos pelo compilador |
| Qualquer uma | Um teste pequeno que lista arquivos e imports |

Sempre que a própria linguagem puder proibir, prefira isso: pacotes separados, módulos privados e pastas `internal` são mais fortes que qualquer lint.

Em JavaScript e TypeScript, o [toolkit](toolkit.md) pode configurar o dependency-cruiser para você.

</details>

## Adotar em um código que já quebra a regra

```mermaid
flowchart LR
    A["Escrever a regra"] --> B{"Muitas<br/>violações?"}
    B -- não --> C["Corrigir todas"] --> E["Regra absoluta"]
    B -- sim --> D["Base que só<br/>pode diminuir"]
    D -- "chegou a zero" --> E
    E ~~~ space[" "]
    style space fill:none,stroke:none
```

Depois, prove que funciona: acrescente o import proibido de propósito, veja a falha e confira se a mensagem diz o que usar no lugar.

<details>
<summary><b>Exceções</b></summary>

Algumas vão existir. Uma boa exceção:

- é **específica**: um arquivo e um import, nunca uma pasta inteira;
- tem o **motivo escrito** ao lado;
- é **aprovada por uma pessoa**, porque um agente travado na regra tem um incentivo para afrouxá-la;
- é **contada**, para que o número não cresça em silêncio.

Se a mesma exceção é pedida sempre, a regra pode estar errada. Olhe para o design.

</details>

<details>
<summary><b>O que não transformar em regra</b></summary>

- **Gosto.** Se duas opções são igualmente boas, a regra só cria atrito.
- **O que ainda está sendo descoberto.** Em um projeto novo, garanta um ou dois limites e espere o resto ficar claro.
- **O que ninguém sabe explicar.** Toda regra precisa de uma frase dizendo qual problema ela evita.

Essas regras só controlam onde o código está. Um projeto com camadas perfeitas ainda pode ter a regra de negócio errada, e disso tratam os [próximos capítulos](06-runtime-proof.md).

</details>

## Lista de conferência

- [ ] A tabela de quem pode importar quem existe e está completa
- [ ] Uma ferramenta a garante em todo pull request
- [ ] Pagamentos, mensagens e exclusão têm uma porta só
- [ ] Todo arquivo pertence a uma camada
- [ ] As mensagens de erro dizem o que usar no lugar
- [ ] Cada regra já foi vista falhando
- [ ] Mudar uma regra ou a base exige uma pessoa

---

[← Travas](04-guardrails.md) · [Conteúdo](../../README.pt-BR.md#conteúdo) · [Próximo: Prova em execução →](06-runtime-proof.md)
