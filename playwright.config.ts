import { loadEnvFile } from 'node:process';
import { resolve } from 'node:path';
import { defineConfig, devices } from '@playwright/test';

try {
  loadEnvFile(resolve(process.cwd(), '.env'));
} catch {
  // CI provides the environment directly.
}

const apiPort = process.env.E2E_API_PORT ?? '3301';
const webPort = process.env.E2E_WEB_PORT ?? '3300';
const apiUrl = `http://127.0.0.1:${apiPort}`;
const webUrl = `http://localhost:${webPort}`;

const testDatabaseUrl = process.env.TEST_DATABASE_URL;
if (!testDatabaseUrl) {
  throw new Error('TEST_DATABASE_URL is required for E2E tests');
}

const uploadDir = resolve(process.cwd(), '.tmp', 'e2e', 'uploads');
const sessionSecret = 'e2e-only-hmac-key-0123456789abcdef0123456789';

const apiEnv = {
  NODE_ENV: 'development',
  APP_ENV: 'development',
  LOG_LEVEL: 'warn',
  APP_VERSION: '0.1.0-e2e',
  PORT: apiPort,
  API_HOST: '127.0.0.1',
  DATABASE_URL: testDatabaseUrl,
  TEST_DATABASE_URL: testDatabaseUrl,
  SESSION_SECRET: sessionSecret,
  ALLOWED_ORIGINS: webUrl,
  UPLOAD_DIR: uploadDir,
  AI_ENABLED: 'false',
};

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: false,
  workers: 1,
  forbidOnly: Boolean(process.env.CI),
  retries: 0,
  reporter: [['list'], ['html', { open: 'never', outputFolder: 'playwright-report' }]],
  globalSetup: './tests/e2e/global-setup.ts',
  use: {
    baseURL: webUrl,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'off',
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
      reuseExistingServer: false,
      timeout: 180_000,
      env: apiEnv,
    },
    {
      command: `pnpm --filter @bigsale/web exec next dev -p ${webPort}`,
      url: `${webUrl}/admin/login`,
      reuseExistingServer: false,
      timeout: 180_000,
      env: {
        NODE_ENV: 'development',
        PORT: webPort,
        API_URL: apiUrl,
      },
    },
  ],
});
