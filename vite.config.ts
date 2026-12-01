/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // GitHub Pages serves the site at https://arthihantm.github.io/spill/
  base: '/spill/',
  test: {
    environment: 'jsdom',
    setupFiles: ['src/test/setup.ts'],
  },
})
