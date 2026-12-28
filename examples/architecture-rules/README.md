# Example: architecture rules

[Português](README.pt-BR.md) · Explained in [chapter 5](../../docs/en/05-architecture-rules.md)

Two ways to enforce the same table of who can import whom. Use both, or the one that fits.

| File | What it does |
| --- | --- |
| `eslint.config.mjs` | Checks each file, in the editor and after each edit |
| `architecture.json` | The table: layers, packages with an owner, and known violations |
| `check-imports.mjs` | Checks the whole project: layers, packages, cycles and files outside the map |

## Use

1. Copy the files and change the layers to match **your** project.
2. Run `node check-imports.mjs architecture.json` together with your other checks.
3. Add a forbidden import on purpose and watch it fail:

```
src/ui/page.ts (ui) cannot import src/data/orders.ts (data). ui may import: services, domain.
```

## Codebase that already breaks the rules

Put the existing violations in `baseline`, in the format `"src/ui/old.ts -> src/data/orders.ts"`. New ones fail, and fixed ones must leave the list.

## Limits

- `check-imports.mjs` finds imports with text patterns, not a real parser. It is good for learning and for small projects. In larger ones, prefer [dependency-cruiser](https://github.com/sverweij/dependency-cruiser).
- For TypeScript, ESLint also needs the parser from [typescript-eslint](https://typescript-eslint.io/).

## Run the tests

```bash
node --test examples/architecture-rules/check-imports.test.mjs
```
