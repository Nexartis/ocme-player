import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  timeout: 45_000,
  retries: 0,
  use: {
    baseURL: 'http://127.0.0.1:4173',
    headless: true
  },
  webServer: {
    command: 'node tests/e2e/generate-fixtures.mjs && node tests/e2e/test-server.mjs',
    url: 'http://127.0.0.1:4173/api/v1/bootstrap',
    reuseExistingServer: false,
    timeout: 30_000
  }
});
