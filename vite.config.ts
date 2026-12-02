/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Tests con Vitest: simulan un navegador con jsdom
  test: {
    environment: 'jsdom',
    setupFiles: ['src/test/setup.ts'],
    // Una dirección inventada: en los tests la API es falsa (ver src/test/mockApi.ts)
    env: { VITE_API_URL: 'http://api.test/api' },
  },
})
