import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    css: false,
    restoreMocks: true,
    // Every screen is its own lazily loaded chunk, so a test that walks a whole flow
    // (answer the 12 questions, then open a track) needs more than the 5s default.
    testTimeout: 15000,
    hookTimeout: 15000,
  },
})
