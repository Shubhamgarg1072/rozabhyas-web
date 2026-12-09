import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  build: {
    rolldownOptions: {
      output: {
        // libraries change rarely: own chunks stay cached across app deploys
        codeSplitting: {
          groups: [
            {
              name: "react",
              test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/,
              priority: 4,
            },
            {
              name: "router",
              test: /node_modules[\\/]react-router[\\/]/,
              priority: 3,
            },
            {
              name: "query",
              test: /node_modules[\\/]@tanstack[\\/]/,
              priority: 2,
            },
            { name: "zod", test: /node_modules[\\/]zod[\\/]/, priority: 1 },
            {
              // only the login and onboarding pages load this
              name: "forms",
              test: /node_modules[\\/](react-hook-form|@hookform)[\\/]/,
              priority: 1,
            },
          ],
        },
      },
    },
  },
  test: {
    environment: "jsdom",
    env: { VITE_API_BASE_URL: "http://localhost/api" },
    setupFiles: ["./src/test/setup.ts"],
    include: ["src/**/*.test.{ts,tsx}"],
    coverage: {
      provider: "v8",
      include: ["src/**/*.{ts,tsx}"],
      // src/mocks is the stand-in backend, replaced by the real api
      exclude: [
        "src/**/*.test.{ts,tsx}",
        "src/test/**",
        "src/mocks/**",
        "src/main.tsx",
      ],
      // CI fails if coverage drops below these (current: ~94 / 87 / 90 / 95)
      thresholds: { statements: 90, branches: 85, functions: 85, lines: 90 },
    },
  },
});
