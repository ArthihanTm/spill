/// <reference types="vitest/config" />
import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const page = (file: string) => fileURLToPath(new URL(file, import.meta.url))

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // GitHub Pages serves the site at https://arthihantm.github.io/spill/
  base: '/spill/',
  build: {
    rolldownOptions: {
      // Two pages: the game and the model test (Etappe 0).
      input: { main: page('./index.html'), modeltest: page('./modeltest.html') },
    },
  },
  worker: { format: 'es' },
  test: {
    environment: 'jsdom',
    setupFiles: ['src/test/setup.ts'],
  },
})
