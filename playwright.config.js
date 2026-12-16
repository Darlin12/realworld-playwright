const { defineConfig, devices } = require('@playwright/test');

// The hosted demo isolates sessions. Other targets must explicitly opt in to mutations.
const customTarget = process.env.BASE_URL || process.env.API_URL;
const readOnly = customTarget && process.env.ALLOW_WRITES !== '1';
const apiRoot = (process.env.API_URL || 'https://api.realworld.show/api').replace(/\/+$/, '') + '/';

module.exports = defineConfig({
  testDir: './tests',
  timeout: 45000,
  expect: { timeout: 10000 },
  workers: 1,
  grepInvert: readOnly ? /@write/ : undefined,
  retries: 0,
  forbidOnly: !!process.env.CI,
  reporter: [
    ['list'],
    ['html', { open: 'never' }],
    ...(process.env.CI ? [['github'], ['junit', { outputFile: 'test-results/junit.xml' }]] : []),
  ],
  use: {
    actionTimeout: 12000,
    navigationTimeout: 20000,
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'api',
      testDir: './tests/api',
      use: { baseURL: apiRoot },
    },
    ...[['chromium', 'Desktop Chrome'], ['mobile', 'Pixel 7']].map(([name, device]) => ({
      name,
      testDir: './tests/ui',
      use: { ...devices[device], baseURL: process.env.BASE_URL || 'https://demo.realworld.show' },
    })),
  ],
});
