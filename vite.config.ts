/// <reference types="vitest/config" />
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Tests con Vitest: simulan un navegador con jsdom
  test: {
    environment: "jsdom",
    setupFiles: ["src/test/setup.ts"],
    // Una dirección inventada: en los tests la API es falsa (ver src/test/mockApi.ts)
    env: { VITE_API_URL: "http://api.test/api" },
    // Cobertura (npm run test:cov): cuenta todo src, también lo que ningún test abre
    coverage: {
      include: ["src/**/*.{ts,tsx}"],
      exclude: ["src/**/*.test.{ts,tsx}", "src/test/**", "src/main.tsx", "src/vite-env.d.ts"],
      reporter: ["text-summary", "text"],
      // Mínimo de cobertura: si baja de aquí, npm run test:cov (y la CI) fallan.
      // Un poco por debajo de lo que hay ahora (~73 % de líneas, ~60 % de ramas)
      thresholds: { lines: 70, statements: 70, functions: 60, branches: 55 },
    },
  },
});
