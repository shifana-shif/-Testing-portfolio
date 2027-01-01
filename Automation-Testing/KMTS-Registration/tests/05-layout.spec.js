const { test, expect } = require('@playwright/test');
const { EVIDENCE, newPage, shotOnFailure } = require('../helpers/kmts');
const SIZES = [['desktop', 1366, 768], ['tablet', 768, 1024], ['mobile', 390, 844], ['small-mobile', 320, 640]];
test.describe('Layout', () => {
  let page;
  test.beforeAll(async ({ browser }) => { page = await newPage(browser, { isMobile: true, hasTouch: true }); }); // overlay scrollbars, as on real phones
  test.afterEach(async ({}, info) => shotOnFailure(page, info));
  test.afterAll(async () => page.context().close());
  ['auth/register', 'student-pass'].forEach((path, i) => {
    SIZES.forEach(([name, width, height], j) => test(`TC-${62 + i * 4 + j} /${path} fits a ${name} screen (${width}px)`, async () => {
      if (!page.url().endsWith(`/${path}`)) await page.goto(`/${path}`, { waitUntil: 'load' });
      await page.setViewportSize({ width, height });
      const r = await page.evaluate(() => {
        document.querySelectorAll('.sf-toolbar,.sf-minitoolbar').forEach((e) => e.remove());
        const w = document.documentElement.clientWidth; const inputs = [...document.querySelectorAll('#tickets-container .form-control')].filter((e) => e.offsetParent).map((e) => e.getBoundingClientRect());
        return { overflow: document.documentElement.scrollWidth - w, cut: [...document.querySelectorAll('.page h1,.page h2,.page h3,.page p,.page label,.page a,.page button,.page input')].filter((e) => e.offsetParent && !e.closest('.iti__dropdown-content')).filter((e) => { const b = e.getBoundingClientRect(); return b.width && (b.right > w + 1 || b.left < -1); }).map((e) => (e.textContent || e.name).trim().slice(0, 40)), lefts: new Set(inputs.map((b) => Math.round(b.left))).size, widths: new Set(inputs.map((b) => Math.round(b.width))).size };
      });
      await page.screenshot({ path: `${EVIDENCE}/layout-${path.replace('/', '-')}-${name}.png`, fullPage: true });
      expect.soft(r.overflow, 'sideways scroll').toBeLessThanOrEqual(1); expect.soft(r.cut).toEqual([]);
      if (i) { expect.soft(r.lefts, 'left edges').toBe(1); expect.soft(r.widths, 'field widths').toBe(1); }
    }));
  });
  test('TC-70 on mobile the fixed Pay Now bar does not hide the page footer', async () => {
    if (!page.url().endsWith('/student-pass')) await page.goto('/student-pass', { waitUntil: 'load' });
    await page.evaluate(() => document.querySelectorAll('.sf-toolbar,.sf-minitoolbar').forEach((e) => e.remove()));
    await page.setViewportSize({ width: 390, height: 844 }); await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    const bar = await page.locator('#pay-now-cta').boundingBox(); const logo = await page.getByAltText('Conference Prime').boundingBox();
    await page.screenshot({ path: `${EVIDENCE}/mobile-bottom.png` });
    expect(logo.y + logo.height).toBeLessThanOrEqual(bar.y + 1);
  });
});
