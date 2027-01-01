// Opens a visible browser on the admin sign-in page and keeps it open. The
// person signs in by hand; the tests attach to this same browser over a
// loopback-only debugging port, so no password is ever read or stored here.
const { chromium } = require('@playwright/test');
const path = require('path');
(async () => {
  const ctx = await chromium.launchPersistentContext(path.join(__dirname, '.browser-profile'), {
    headless: false, viewport: null, acceptDownloads: true,
    args: ['--remote-debugging-port=9334', '--remote-debugging-address=127.0.0.1', '--start-maximized'],
  });
  const page = ctx.pages()[0] || await ctx.newPage();
  await page.goto('http://192.168.0.119:8001/tenant/abstract/submissions', { timeout: 60000 });
  console.log('open at', page.url());
  await new Promise(r => ctx.on('close', r));
  console.log('browser closed');
})().catch(e => { console.error(e.message); process.exit(1); });
