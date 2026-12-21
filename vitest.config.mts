import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";

export default defineConfig({
  plugins: [react()],
  // Ensure JSX uses the automatic runtime so components don't need an explicit
  // `import React`. Needed after pinning React 19.0 / Next 15.
  esbuild: {
    jsx: "automatic",
    jsxImportSource: "react",
  },
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./vitest.setup.ts"],
    include: ["src/**/*.{test,spec}.{ts,tsx}", "scripts/**/*.test.mjs"],
    css: false,
    // Canvas/PDF component tests do real image work in jsdom and can exceed
    // the 5s default on slow/shared runners (observed 2026-12-21 Batch B);
    // 20s keeps the CI gate meaningful without flaking on load.
    testTimeout: 20000,
  },
});
