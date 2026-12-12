import { defineConfig } from "vitest/config";

// Separate from vite.config.ts on purpose: that one roots at src/web.
export default defineConfig({
  test: { include: ["src/server/__tests__/**/*.test.ts"], environment: "node" },
});
