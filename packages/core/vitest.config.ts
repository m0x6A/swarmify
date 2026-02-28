import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    name: 'core',
    globals: true,
    environment: 'node',
    include: ['__tests__/**/*.spec.ts'],
    typecheck: {
      enabled: true,
    },
  },
});
