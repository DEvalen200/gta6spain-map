import js from "@eslint/js";
import globals from "globals";
export default [
  js.configs.recommended,
  { files: ["*.js", "test/*.js"], languageOptions: { globals: globals.node } },
  { rules: { "prefer-const": "error", eqeqeq: "error", "no-var": "error" } },
  { files: ["public/*.js"], languageOptions: { globals: globals.browser } },
];
