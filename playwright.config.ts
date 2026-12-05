import { defineConfig, devices } from '@playwright/test';

// A local `astro dev` server owns 4321 by default. Set PLAYWRIGHT_PORT to run
// the suite against its own preview without touching that server.
const port = Number(process.env.PLAYWRIGHT_PORT ?? 4321);
const baseURL = `http://localhost:${port}`;

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL,
    trace: 'on-first-retry',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: `bunx astro preview --port ${port}`,
    url: baseURL,
    reuseExistingServer: !process.env.CI,
  },
});
