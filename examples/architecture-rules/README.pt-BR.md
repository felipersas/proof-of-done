# Exemplo: regras de arquitetura

[English](README.md) · Explicado no [capítulo 5](../../docs/pt-BR/05-architecture-rules.md)

Dois jeitos de garantir a mesma tabela de quem pode importar quem. Use os dois, ou o que servir melhor.

| Arquivo | O que faz |
| --- | --- |
| `eslint.config.mjs` | Checa cada arquivo, no editor e depois de cada edição |
| `architecture.json` | A tabela: camadas, pacotes com dono e violações conhecidas |
| `check-imports.mjs` | Checa o projeto inteiro: camadas, pacotes, ciclos e arquivos fora do mapa |

## Usar

1. Copie os arquivos e troque as camadas pelas do **seu** projeto.
2. Rode `node check-imports.mjs architecture.json` junto com as outras checagens.
3. Acrescente um import proibido de propósito e veja falhar:

```
src/ui/page.ts (ui) cannot import src/data/orders.ts (data). ui may import: services, domain.
```

## Código que já quebra as regras

Coloque as violações existentes em `baseline`, no formato `"src/ui/old.ts -> src/data/orders.ts"`. As novas falham, e as corrigidas precisam sair da lista.

## Limites

- O `check-imports.mjs` encontra imports por padrões de texto, não com um parser de verdade. Serve para aprender e para projetos pequenos. Nos maiores, prefira o [dependency-cruiser](https://github.com/sverweij/dependency-cruiser).
- Para TypeScript, o ESLint também precisa do parser do [typescript-eslint](https://typescript-eslint.io/).

## Rodar os testes

```bash
node --test examples/architecture-rules/check-imports.test.mjs
```
