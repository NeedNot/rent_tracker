import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    // files in one process share modules, so Wrangler loads once per process instead of once per file
    isolate: false,
    projects: [
      {
        test: {
          name: 'frontend',
          include: ['src/**/*.test.{ts,tsx}'],
        },
      },
      {
        test: {
          name: 'worker',
          include: ['worker/**/*.test.ts'],
        },
      },
    ],
  },
})
