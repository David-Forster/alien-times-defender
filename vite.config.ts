
import { defineConfig, configDefaults } from 'vitest/config'

export default defineConfig({
  base: './', // For relative paths in build (useful for GitHub Pages)
  test: {
    environment: 'jsdom',
    exclude: [...configDefaults.exclude, 'tools/**', 'tests/**'],
    globals: true,
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'lcov'],
      exclude: [
        'node_modules/',
        'src-tauri/',
        'tools/',
        'tests/',
        '**/*.d.ts',
        '**/*.config.*',
        'src/main.ts', // entry point
      ],
      thresholds: {
        global: {
          branches: 70,
          functions: 80,
          lines: 80,
          statements: 80
        }
      }
    }
  }
})