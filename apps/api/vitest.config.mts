import { loadEnvFile } from 'node:process';
import { resolve } from 'node:path';
import { defineConfig } from 'vitest/config';

try {
  loadEnvFile(resolve(process.cwd(), '../../.env'));
} catch {
  // CI provides the variables directly; a missing .env is not fatal here.
}

export default defineConfig({
  test: {
    environment: 'node',
    include: ['test/**/*.test.ts'],
    fileParallelism: false,
    testTimeout: 30_000,
    hookTimeout: 60_000,
  },
});
