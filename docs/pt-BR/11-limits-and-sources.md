# 11. Limites e fontes

[← Plano de adoção](10-adoption.md) · [Conteúdo](../../README.pt-BR.md#conteúdo)

> **Em resumo:** isto é uma síntese de práticas públicas, não ciência consolidada. Especialistas discordam em pontos importantes, e o seu resultado depende do seu contexto.

## Onde os especialistas discordam

### Dá para parar de ler o código?

- **Em grande parte sim, com uma base forte.** Lauren Tan relata que o time dela fez merge de 11 mil pull requests em um mês, com cerca de 0,5% revertidos, e que a maior parte do código de produto já não precisa de revisão humana profunda. Ela também diz que levou uns seis meses para montar um ambiente que permitisse isso.
- **Ainda não.** Dex Horthy conta que o time dele tentou parar de ler código em 2025 e se arrependeu. Ele argumenta que os modelos são treinados para fazer testes passarem, não para manter um código saudável por anos, e recomenda alinhar o design antes e continuar lendo o código.

**Nossa leitura:** testes mostram se algo funciona hoje. Dizem pouco sobre se será fácil de mudar daqui a um ano. Automatize a primeira pergunta e mantenha pessoas na segunda.

### Mais instruções ajudam?

Lydia Hallie, do time do Claude Code, recomenda que o arquivo de instruções tenha só o que o modelo não consegue ver no código, e diz que lembretes enfáticos podem piorar o desempenho dos modelos recentes. Talha Sheikh traz um ponto complementar: boas instruções continuam sem verificar nada.

**Nossa leitura:** instruções curtas, checagens fortes.

### Muitos agentes ou poucos?

A Factory descreve missões que rodam por dias com papéis especializados, mas com a escrita feita em sequência, porque escritores em paralelo se atrapalhavam. O conselho da Anthropic é começar pela solução mais simples e só acrescentar complexidade quando ela trouxer uma melhora mensurável.

**Nossa leitura:** um agente com boas checagens, depois um revisor, e só então um orquestrador.

## O que este guia não resolve

- **Problemas desconhecidos.** Checagens cobrem o que alguém imaginou.
- **Um objetivo errado.** Dá para verificar com perfeição que você construiu a coisa errada.
- **Segurança por si só.** Agentes que leem conteúdo não confiável podem ser manipulados. Limite permissões e isole o ambiente.
- **Manutenibilidade.** Ainda não existe uma medida automática confiável de bom design.

## Sobre os números

Os dados das palestras foram relatados pelos próprios palestrantes sobre as empresas deles. Não foram verificados de forma independente e vêm de times com recursos incomuns. Use como referência, não como meta. Tabelas marcadas como ilustrativas têm números inventados para explicar o método.

## Fontes

| Fonte | O que trouxe |
| --- | --- |
| Lauren Tan, [All Code Is Slop (Except Mine)](https://www.youtube.com/watch?v=O_zcc6Xl12g) | Pirâmide de confiança, código como entrada, correções que viram checagens, mapa de funcionalidades |
| Dex Horthy, [Harness Engineering is not Enough: Why Software Factories Fail](https://www.youtube.com/watch?v=Ib5GBkD555M) | Limites da automação total, design antes do código, fatias verticais |
| Luke Alvoeiro, [The Multi-Agent Architecture That Actually Ships](https://www.youtube.com/watch?v=ow1we5PzK-o) | Contrato de validação, papéis separados, passagens estruturadas |
| Talha Sheikh, [Your coding agent doesn't always follow your rules](https://www.youtube.com/watch?v=MpZzWMdmQCE) | Verificação versus instrução, checagens no fim da sessão |
| Lydia Hallie, [Rethinking Claude Code Best Practices](https://www.youtube.com/watch?v=vlfCjWuv4es) | Permissões, sandbox, pontos de verificação, revisão conforme o risco |
| Will Bond e Ameya Ketkar, [Building uReview, Uber's Multi-Agent Code Review Engine](https://www.youtube.com/watch?v=EL123UNokkI) | Medir e filtrar a revisão automática |
| Claude, [Building verification loops in Claude Code](https://www.youtube.com/watch?v=mQZB0l-rhxE) | Transformar conferências manuais em passos repetíveis |
| Hamel Husain, [AI Eval Concepts Explained in 15 Minutes](https://www.youtube.com/watch?v=3rlYBCDK0K4) | Análise de erros, passou ou falhou, conferir o juiz |
| Philipp Schmid, [I deleted 90% of my harness (And It Got Better)](https://www.youtube.com/watch?v=AnUH-wLTizU) | Comparar o custo junto com a qualidade |
| Anthropic, [Building effective agents](https://www.anthropic.com/engineering/building-effective-agents) | Padrões de workflow e simplicidade |
| Claude Code, [Hooks reference](https://code.claude.com/docs/en/hooks) | Comportamento dos hooks usados no exemplo |

As palestras foram consultadas pelas transcrições automáticas, sem os slides. Se algo aqui distorce uma fonte, [abra uma issue](../../CONTRIBUTING.md).

## Veja também

O [pstack](https://github.com/cursor/plugins/tree/main/pstack), conjunto aberto de skills de Lauren Tan, põe várias dessas ideias em prática.

---

[← Plano de adoção](10-adoption.md) · [Conteúdo](../../README.pt-BR.md#conteúdo)
