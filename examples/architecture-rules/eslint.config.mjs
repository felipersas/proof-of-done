/**
 * The same boundaries as architecture.json, in ESLint, for feedback in the editor and after each edit.
 * When two blocks set the same rule for a file, the last one replaces the first: ESLint does not merge them.
 * That is why each layer gets a single block with its complete list.
 */
const LAYERS = {
  ui: ["services", "domain"],
  services: ["data", "integrations", "domain"],
  data: ["domain"],
  integrations: ["domain"],
  domain: [],
}

const PACKAGES = [
  { name: "pg", layer: "data", message: "Use or create a function in src/data and call it from a service." },
  { name: "stripe", layer: "integrations", message: "Call chargeOrder() in src/services/billing instead." },
]

const boundaries = Object.entries(LAYERS).map(([layer, allowed]) => {
  const forbidden = Object.keys(LAYERS).filter((other) => other !== layer && !allowed.includes(other))
  const layerPatterns = forbidden.map((other) => ({
    regex: `^(@/|(\\.\\.?/)+)${other}(/|$)`,
    message: `${layer} cannot import ${other}. It may import: ${allowed.join(", ") || "nothing outside itself"}.`,
  }))
  const packagePatterns = PACKAGES.filter((item) => item.layer !== layer).map(({ name, message }) => ({
    regex: `^${name}(/|$)`,
    message,
  }))
  return {
    files: [`src/${layer}/**/*.{js,mjs,jsx,ts,tsx}`],
    rules: {
      "no-restricted-imports": ["error", { patterns: [...layerPatterns, ...packagePatterns] }],
      "no-restricted-syntax": [
        "error",
        {
          selector: "ImportExpression",
          message: "no-restricted-imports does not see import(). Use a static import so the boundary is checked.",
        },
      ],
    },
  }
})

export default boundaries
