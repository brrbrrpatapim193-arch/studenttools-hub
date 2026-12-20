import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    environmentOptions: {
      jsdom: {
        url: 'http://localhost/',
      },
    },
    include: ['tests/**/*.test.js'],
    setupFiles: ['tests/setup.js'],
    reporters: ['default'],
    testTimeout: 20000,
  },
});
