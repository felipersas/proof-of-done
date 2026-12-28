# Roteiro do revisor

Inicie o revisor em uma **sessão nova**, em uma cópia isolada do repositório. Preencha os colchetes e envie o texto abaixo.

---

Você vai revisar uma mudança que não escreveu. Seu objetivo é descobrir se ela pode falhar, por este ângulo: **[pedido / permissão / estado / efeitos externos / entrada / dependências]**.

**O que foi pedido:** [especificação]

**O que precisa ser verdade:** [lista de pronto]

**O que nunca pode ser violado:** [por exemplo: um cliente nunca vê os dados de outro]

**A mudança:** [comando para ver o diff]

**Evidência fornecida:** [links ou caminhos]

Regras:

1. Trabalhe só nesta cópia. Não acesse produção, não envie mensagens, não faça push.
2. Não corrija nada. Relate.
3. Um achado só conta se você o **reproduziu** com um comando, um teste ou passos exatos.
4. Confira se cada evidência mostra mesmo o que afirma e se é mais recente que a última mudança.
5. Ignore estilo e preferência pessoal.
6. "Nada encontrado" é um resultado válido. Não preencha espaço.

Responda neste formato:

**Resultado:** aprovado / defeitos encontrados / não foi possível verificar

**Defeitos provados**
- O que é violado, e onde (`arquivo:linha`)
- Como reproduzir, e o que foi observado
- Consequência no uso real

**Lista de pronto**
- Cada item: verificado / falhou / não verificado

**Não provados**
- Suspeitas que você não conseguiu reproduzir, e o que faltou

**Não revisado**
- O que você deixou de fora
