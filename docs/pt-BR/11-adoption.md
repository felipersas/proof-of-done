# 11. Plano de adoção

[← O ciclo de correção](10-correction-loop.md) · [Conteúdo](../../README.pt-BR.md#conteúdo) · [Próximo: Limites e fontes →](12-limits-and-sources.md)

> **Em resumo:** comece com um repositório e um tipo de tarefa. Faça as checagens básicas bloquearem antes de acrescentar mais agentes.

## Onde você está hoje?

| Estágio | Sinais | Próximo passo |
| --- | --- | --- |
| **0. Manual** | Você testa tudo à mão e devolve os erros ao agente | Um comando que roda todas as checagens |
| **1. Checado** | Tipos, lint e testes existem, mas rodar é opcional | Fazer com que bloqueiem |
| **2. Provado** | O agente roda a aplicação e anexa evidência | Revisão independente nas mudanças arriscadas |
| **3. Revisado** | Os achados são reproduzidos; os níveis de risco estão definidos | Merge automático nas mudanças de baixo risco |
| **4. Melhorando** | Correções repetidas viram checagens; os resultados são medidos | Ampliar para outros tipos de tarefa |

Não pule estágios. Merge automático sem checagens que bloqueiam é o estágio 0 em velocidade maior.

## O primeiro mês

```mermaid
flowchart LR
    W1["Semana 1<br/>Um comando<br/>que verifica"] --> W2["Semana 2<br/>Fazer bloquear"]
    W2 --> W3["Semana 3<br/>Prova em execução"]
    W3 --> W4["Semana 4<br/>Revisão e risco"]
    W4 ~~~ space[" "]
    style space fill:none,stroke:none
```

<details>
<summary><b>Semana 1: um comando</b></summary>

- [ ] Criar um comando que roda tipos, lint e testes
- [ ] Corrigir ou remover os testes que falham ao acaso
- [ ] Escrever um arquivo curto de instruções com esse comando ([modelo](../../templates/pt-BR/agent-instructions.md))
- [ ] Listar os três últimos problemas reais e o que poderia tê-los pego

</details>

<details>
<summary><b>Semana 2: fazer bloquear</b></summary>

- [ ] Rodar o comando em todo pull request e exigi-lo para o merge
- [ ] Proteger a branch principal
- [ ] Bloquear comandos irreversíveis e acesso a segredos
- [ ] Proibir o import mais perigoso ([capítulo 5](05-architecture-rules.md))
- [ ] Recusar "pronto" enquanto as checagens falham ([exemplo](../../examples/claude-code/README.pt-BR.md))

</details>

<details>
<summary><b>Semana 3: prova em execução</b></summary>

- [ ] Um comando que inicia a aplicação com dados de teste
- [ ] Mapear os cinco caminhos mais importantes
- [ ] Exigir evidência no pull request ([modelo](../../templates/pt-BR/pull-request.md))
- [ ] Usar uma [definição de pronto](../../templates/pt-BR/definition-of-done.md) em toda funcionalidade

</details>

<details>
<summary><b>Semana 4: revisão e risco</b></summary>

- [ ] Combinar o que é risco baixo, médio e alto no **seu** projeto
- [ ] Experimentar a revisão independente em uma mudança arriscada ([modelo](../../templates/pt-BR/reviewer-brief.md))
- [ ] Transformar uma correção repetida em checagem
- [ ] Decidir o que será medido

</details>

## Erros comuns

| Erro | O que acontece | No lugar |
| --- | --- | --- |
| Acrescentar agentes antes das checagens | Mais resultado para conferir à mão | Checagens primeiro |
| Aumentar o arquivo de instruções a cada erro | Longo, contraditório, ignorado | Transformar erros repetidos em checagens |
| Deixar o autor se aprovar | O mesmo ponto cego, duas vezes | Contexto novo |
| Aceitar todo comentário da revisão | Mudanças sem fim e sem ganho | Só achados provados |
| Enfraquecer um teste para ele passar | O problema vai para a produção | Tratar mudança em teste como alto risco |
| Checagens que demoram demais | Pessoas e agentes as evitam | As rápidas a cada edição, as completas no pull request |
| Confiar em um verde que nem rodou | Teste pulado parece teste aprovado | Falhar quando nada foi executado |
| Evidência anterior à última mudança | Ela prova outra coisa | Verificar de novo depois de cada edição |

## Mantenha a proporção

O objetivo é gastar menos atenção com o que pode ser verificado, não criar cerimônia. Se um passo não pega nada útil há meses, pergunte se ele ainda merece existir.

---

[← O ciclo de correção](10-correction-loop.md) · [Conteúdo](../../README.pt-BR.md#conteúdo) · [Próximo: Limites e fontes →](12-limits-and-sources.md)
