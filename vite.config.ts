import { defineConfig } from "vite-plus";
import { lint, fmt } from "@saeris/configs";
import manifest from "./package.json" with { type: "json" };

export default defineConfig({
  lint,
  fmt,
  // ── Builds (tsdown) ─────────────────────────────────────────────────
  // VSCode loads extensions as CommonJS in its extension host, so we emit a
  // single bundled .cjs (no .d.ts — extensions aren't consumed as a library).
  // `alwaysBundle` pulls runtime deps into the artifact so the packaged .vsix
  // is self-contained; add matchers here for anything the extension imports.
  pack: {
    entry: ["src/index.ts"],
    clean: true,
    format: [`cjs`],
    dts: false,
    outDir: `./dist`,
    deps: {
      // tsdown <0.23 compatibility: resolve external dependency subpaths.
      // Remove to preserve subpath imports as written (the new default).
      // https://tsdown.dev/options/dependencies#deps-resolvedepsubpath
      resolveDepSubpath: true,
      // `vscode` is provided by the host at runtime — never bundle it.
      neverBundle: ["vscode"],
      alwaysBundle: []
    }
  },
  // ── Testing (Vitest) ────────────────────────────────────────────────
  test: {
    // Vitest v4 compatibility: preserve mock call history.
    // Remove after tests no longer rely on calls from setup or earlier tests.
    // https://viteplus.dev/guide/vitest-v5#remove-unneeded-compatibility-settings
    // https://vitest.dev/guide/migration/#clearmocks-is-enabled-by-default
    clearMocks: false,
    name: manifest.name,
    globals: true,
    include: ["**/*.{test,spec}.{ts,tsx}"],
    exclude: ["**/node_modules/**", "**/dist/**"],
    environment: "node",
    passWithNoTests: true
  }
});
