import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    // Agent worktrees live under .claude/ and carry copies of every test.
    exclude: ['**/node_modules/**', '.claude/**'],
  },
});
