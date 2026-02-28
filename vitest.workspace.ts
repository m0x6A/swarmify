import { defineWorkspace } from 'vitest/config';

export default defineWorkspace([
  'packages/core/vitest.config.ts',
  'packages/registry-api/vitest.config.ts',
  'packages/event-processor/vitest.config.ts',
  'packages/client/vitest.config.ts',
]);
