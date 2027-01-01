// One worker on purpose: the site's development server stalls under parallel requests.
const { defineConfig } = require('@playwright/test');
module.exports = defineConfig({
  testDir: './tests', outputDir: './test-results', globalSetup: './collect.js',
  workers: 1, fullyParallel: false, retries: 0, timeout: 60_000,
  reporter: [['list'], ['json', { outputFile: 'evidence/results.json' }]],
});
