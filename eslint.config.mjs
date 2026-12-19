import js from "@eslint/js";
import vitest from "@vitest/eslint-plugin";
import eslintPluginAstro from "eslint-plugin-astro";
import pluginVue from "eslint-plugin-vue";
import globals from "globals";
import tseslint from "typescript-eslint";
import testDiscipline from "./scripts/test-discipline.mjs";

export default [
  { ignores: ["dist/**", ".astro/**", ".netlify/**", ".features-gen/**", "playwright-report/**", "test-results/**", ".vitest/**",
    // Copied from blog-astro/.agents/skills/verify-blog, plus the .md type.
    "scripts/serve-dist.mjs"] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  ...eslintPluginAstro.configs.recommended,
  ...pluginVue.configs["flat/recommended"],
  {
    files: ["**/*.vue"],
    languageOptions: { parserOptions: { parser: tseslint.parser } },
    rules: { "vue/multi-word-component-names": "off", "vue/max-attributes-per-line": "off", "vue/singleline-html-element-content-newline": "off", "vue/html-self-closing": "off" },
  },
  { languageOptions: { globals: { ...globals.browser, ...globals.node } } },
  {
    rules: {
      complexity: ["error", { max: 10 }],
      "no-nested-ternary": "error",
      "@typescript-eslint/consistent-type-assertions": ["error", { assertionStyle: "never" }],
      "no-restricted-syntax": [
        "error",
        { selector: "TSEnumDeclaration", message: "Use a const object with `as const` instead of an enum." },
        { selector: "TryStatement", message: "Use tryCatch() from src/utils/tryCatch.ts instead of try/catch." },
      ],
    },
  },
  {
    files: ["**/*.test.ts", "tests/**/*.ts"],
    plugins: { vitest, discipline: { rules: { tests: testDiscipline } } },
    rules: {
      ...vitest.configs.recommended.rules,
      "vitest/expect-expect": ["error", { assertFunctionNames: ["expect", "expect.element"] }],
      "discipline/tests": "error",
      complexity: "off",
    },
  },
];
