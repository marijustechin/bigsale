import { defineConfig, devices } from '@playwright/test';

const apiPort = process.env.E2E_API_PORT ?? '3001';
const webPort = process.env.E2E_WEB_PORT ?? '3000';
const apiUrl = `http://127.0.0.1:${apiPort}`;
const webUrl = `http://localhost:${webPort}`;

const apiEnv = {
  NODE_ENV: 'development',
  PORT: apiPort,
  AI_ENABLED: 'false',
  DATABASE_URL:
    process.env.DATABASE_URL ?? 'postgresql://bigsale:bigsale@localhost:5432/bigsale',
  SESSION_SECRET:
    process.env.SESSION_SECRET ?? 'dev-placeholder-not-a-secret-change-before-bs-003-auth',
};

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  reporter: 'list',
  use: {
    baseURL: webUrl,
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: [
    {
      command: 'pnpm --filter @bigsale/api dev',
      url: `${apiUrl}/api/health/live`,
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
      env: apiEnv,
    },
    {
      command: 'pnpm --filter @bigsale/web dev',
      url: `${webUrl}/admin`,
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
      env: {
        NODE_ENV: 'development',
        PORT: webPort,
        API_URL: apiUrl,
      },
    },
  ],
});
