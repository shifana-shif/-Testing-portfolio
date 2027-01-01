const { chromium } = require('@playwright/test');
const BASE = 'http://192.168.0.119:8001';
const LIST = BASE + '/tenant/abstract/submissions';
// Only GET requests may leave the tab unless a test opts in, so checks cannot change site data.
async function attach({ allowWrites = false } = {}) {
  const browser = await chromium.connectOverCDP('http://127.0.0.1:9334');
  const page = await browser.contexts()[0].newPage();
  page.log = []; page.blocked = [];
  if (!allowWrites) await page.route('**/*', r => {
    if (r.request().method() === 'GET') return r.continue();
    page.blocked.push(r.request().method() + ' ' + r.request().url()); return r.abort();
  });
  page.on('response', r => r.status() >= 400 && page.log.push(`${r.status()} ${r.url()}`));
  page.on('requestfailed', r => page.log.push(`failed ${r.method()} ${r.url()} ${r.failure()?.errorText}`));
  page.on('pageerror', e => page.log.push('pageerror ' + e.message));
  page.on('console', m => m.type() === 'error' && page.log.push('console ' + m.text()));
  page.setDefaultTimeout(15000); page.setDefaultNavigationTimeout(60000);
  return { page, close: async () => { await page.close(); await browser.close(); } };
}
module.exports = { BASE, LIST, attach };
