import { defineConfig, devices } from '@playwright/test'

// End-to-end test that drives the real app + proxy. Requires browsers:
//   npx playwright install chromium
export default defineConfig({
  testDir: './tests/e2e',
  timeout: 30_000,
  fullyParallel: true,
  use: {
    baseURL: 'http://localhost:5174',
    ...devices['Desktop Chrome'],
  },
  webServer: [
    {
      command: 'npm run dev:server',
      cwd: '..',
      url: 'http://localhost:8787/api/v1/ai/health',
      reuseExistingServer: true,
      timeout: 30_000,
    },
    {
      command: 'npm run dev',
      url: 'http://localhost:5174',
      reuseExistingServer: true,
      timeout: 30_000,
    },
  ],
})
