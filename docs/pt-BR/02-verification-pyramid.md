# 2. A pirâmide de verificação

[← Por que a confiança é construída](01-why-trust-is-built.md) · [Conteúdo](../../README.pt-BR.md#conteúdo) · [Próximo: O workflow →](03-workflow.md)

Combine tipos diferentes de checagem, com as baratas e previsíveis na base. As pessoas entram por último, no que só uma pessoa consegue julgar.

## As cinco camadas

![A pirâmide de verificação: cinco camadas, construídas de baixo para cima](../../assets/verification-pyramid.pt-BR.svg)

| Camada | O que pega | O que deixa passar | Custo por execução | Sempre a mesma resposta? |
| --- | --- | --- | --- | --- |
| 1. Fundação | Classes inteiras de erro, por torná-las difíceis ou impossíveis de escrever | Comportamento errado que ainda é código válido | Quase nenhum | Sim |
| 2. Checagens automáticas | Regras conhecidas, regressões, contratos quebrados | Tudo que ninguém escreveu uma checagem para pegar | Baixo | Quase sempre; testes instáveis quebram isso |
| 3. Prova em execução | "Compila mas não funciona", tela quebrada, configuração errada | Caminhos que ninguém percorreu | Médio | Depende do ambiente |
| 4. Revisão independente | Suposições erradas, casos extremos, diferença entre pedido e resultado | Pontos cegos comuns ao autor e ao revisor | Médio a alto | Não |
| 5. Julgamento humano | Objetivo errado, risco inaceitável, decisão ruim de produto | Detalhes, quando há coisa demais para ler | O mais alto | Não |

## Como as camadas interagem

Cada camada deve receber trabalho que já passou pela de baixo. Ninguém deveria gastar tempo revisando algo que o compilador teria recusado.

```mermaid
flowchart LR
    W["Mudança"] --> A["Camadas 1–2<br/>automáticas"] --> B["Camada 3<br/>prova"] --> C["Camada 4<br/>revisão"] --> D["Camada 5<br/>se arriscado"] --> M["Merge"]
    A & B & C & D -. "falhou" .-> W
    M ~~~ space[" "]
    style space fill:none,stroke:none
```

Os achados também descem. Quando uma pessoa pega um problema, pergunte qual camada inferior poderia ter pego:

- Um revisor vive apontando o mesmo import: crie uma regra de lint (camada 2).
- Um teste vive pegando o mesmo estado inválido: crie um tipo que não consiga expressá-lo (camada 1).
- Uma pessoa vive encontrando um botão quebrado: automatize esse caminho no navegador (camada 3).

Com o tempo, revisores e pessoas param de ver os mesmos problemas de novo.

## Onde entram as instruções

`AGENTS.md`, `CLAUDE.md`, skills e prompts ficam ao lado da pirâmide. Eles aumentam a chance de uma boa primeira tentativa, mas não respondem passou ou falhou.

| Coloque nas instruções | Coloque em uma checagem |
| --- | --- |
| Por que o sistema tem esse formato | O que nunca pode ser importado de onde |
| Como escolher entre duas opções válidas | Formatação, nomes, funções proibidas |
| Fatos que não aparecem no código | "Sempre rode os testes antes de terminar" |

Se quebrar uma regra causaria um incidente, garanta essa regra também com uma checagem.

## Onde investir primeiro

Comece pela camada mais baixa que poderia ter pego os seus **três últimos problemas reais**. Para a maioria dos times, isso significa:

1. Fazer os tipos, o lint e os testes que já existem rodarem sozinhos, e bloquearem.
2. Dar ao agente um jeito de rodar a aplicação.
3. Acrescentar uma revisão independente só nas mudanças arriscadas.

Evite colocar um agente revisor em um código sem testes. Você pagaria um modelo para encontrar, às vezes, o que um teste encontra sempre.

<details>
<summary><b>Interpretações erradas comuns</b></summary>

- **"As camadas de cima substituem as de baixo."** Não substituem. Um revisor pode deixar passar o que um verificador de tipos nunca deixaria.
- **"As cinco camadas, sempre."** Use as que o risco pede. O [capítulo 8](08-risk-and-autonomy.md) mostra como escolher.
- **"100% de cobertura é verificado."** Cobertura mostra quais linhas rodaram, não se os testes perceberiam um erro nelas.

> **De onde vem.** As camadas adaptam a pirâmide de confiança que Lauren Tan apresenta em [All Code Is Slop (Except Mine)](https://www.youtube.com/watch?v=O_zcc6Xl12g). Ela a desenha invertida e inclui a orientação escrita como última camada. Aqui as instruções ficam de fora, e a revisão e o julgamento humano entram como camadas.

</details>

---

[← Por que a confiança é construída](01-why-trust-is-built.md) · [Conteúdo](../../README.pt-BR.md#conteúdo) · [Próximo: O workflow →](03-workflow.md)
