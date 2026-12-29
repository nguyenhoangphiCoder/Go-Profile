import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "path";

const alias = {
  "@": path.resolve(import.meta.dirname, "./src"),
};

export default defineConfig({
  plugins: [react()],
  resolve: { alias },
  test: {
    // Test database (PGlite) chạy song song làm máy bận: tăng timeout tránh flaky trên CI
    testTimeout: 20_000,
    hookTimeout: 30_000,
    globals: true,
    projects: [
      {
        extends: true,
        test: {
          name: "node",
          environment: "node",
          setupFiles: ["./tests/setup-node.ts"],
          include: ["src/**/*.{test,spec}.ts", "tests/**/*.{test,spec}.ts"],
          exclude: ["tests/e2e/**", "node_modules/**"],
        },
      },
      {
        extends: true,
        test: {
          name: "jsdom",
          environment: "jsdom",
          setupFiles: ["./tests/setup.ts"],
          include: ["src/**/*.{test,spec}.tsx", "tests/**/*.{test,spec}.tsx"],
          exclude: ["tests/e2e/**", "node_modules/**"],
        },
      },
    ],
  },
});
