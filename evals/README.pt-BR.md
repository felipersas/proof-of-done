# O agente escolhe a skill certa?

[English](README.md)

Nove pedidos do dia a dia, e nenhum cita uma skill. Oito devem acionar uma específica, e um (`typo`) não deve acionar nenhuma.

```bash
claude plugin eval . --scaffold --runs 1 --ablation none
```

Rode na raiz do repositório, com o Claude Code logado. **Isso usa a sua conta**: cada caso é uma sessão de verdade. Use `--case new-feature` para rodar só um, e `--runs 3` para uma resposta mais confiável. O `--scaffold` executa o `fixture.sh` de cada caso, que cria uma loja pequena.

| Se | Então |
| --- | --- |
| Um caso falhar | Reescreva a `description` da skill e rode de novo |
| O `typo` falhar | Alguma descrição está ampla demais |
| Funcionar aqui e não no seu projeto | Outras instruções ou skills podem estar competindo |

As instruções que o setup acrescenta ao `CLAUDE.md` **não** são carregadas aqui, então projetos reais já saem na frente.
