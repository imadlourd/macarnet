import fmt from "@ashstack/fmt";
import { defineConfig } from "oxfmt";

export default defineConfig({
  ...fmt,
  ignorePatterns: [
    ".agents/skills/**",
    ".claude/skills/**",
    "patches/**",
    "docs/superpowers/**",
    "assets/**",
    ".expo/**",
    "ios/**",
    "android/**",
    "src/modules/readers/test/fixtures/**",
  ],
});
