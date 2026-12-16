const { defineConfig, devices } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './tests',
  timeout: 45000,
  expect: { timeout: 10000 },
  workers: 1,
  forbidOnly: !!process.env.CI,
  reporter: [['list'], ['html', { open: 'never' }]],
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
      use: { baseURL: process.env.API_URL || 'https://api.realworld.show/api/' },
    },
    ...[['chromium', 'Desktop Chrome'], ['mobile', 'Pixel 7']].map(([name, device]) => ({
      name,
      testDir: './tests/ui',
      use: { ...devices[device], baseURL: process.env.BASE_URL || 'https://demo.realworld.show' },
    })),
  ],
});
