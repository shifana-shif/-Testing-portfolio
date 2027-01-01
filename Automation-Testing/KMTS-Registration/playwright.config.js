// The site runs on a small development server that stalls under parallel
// requests, so the suite deliberately uses one worker.
const { defineConfig, devices } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './tests',
  outputDir: './test-results',
  workers: 1,
  fullyParallel: false,
  retries: 0,
  timeout: 120_000,
  expect: { timeout: 15_000 },
  reporter: [['list'], ['html', { open: 'never' }], ['json', { outputFile: `${process.env.EVIDENCE || 'evidence'}/results.json` }]],
  use: {
    ...devices['Desktop Chrome'],
    baseURL: process.env.BASE_URL || 'http://192.168.0.119:8000',
    headless: process.env.HEADLESS === '1',
    screenshot: 'only-on-failure',
    trace: 'off',
    navigationTimeout: 60_000,
    actionTimeout: 15_000,
  },
});
