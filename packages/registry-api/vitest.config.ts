import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    include: [
      '__tests__/unit/**/*.spec.ts',
      '__tests__/integration/**/*.spec.ts',
      '__tests__/bdd/**/*.feature.ts',
    ],
    setupFiles: ['__tests__/helpers/setup.ts'],
  },
});
