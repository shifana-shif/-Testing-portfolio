const { test, expect, firefox, webkit } = require('@playwright/test');
const { EVIDENCE, STUDENT, newPage, TicketForm, money, shotOnFailure } = require('../helpers/kmts');
const clean = (p) => p.evaluate(() => document.querySelectorAll('.sf-toolbar,.sf-minitoolbar').forEach((e) => e.remove()));
test.describe('Content, links and dates', () => {
  let page, status, text;
  test.beforeAll(async ({ browser }) => {
    page = await newPage(browser); status = (await page.goto('/student-pass', { waitUntil: 'load' })).status(); await page.waitForFunction(() => window.intlTelInputUtils); await clean(page);
    text = await page.evaluate(() => [document.title, document.body.innerText, ...[...document.querySelectorAll('[placeholder],[alt]')].map((e) => e.getAttribute('placeholder') || e.alt), ...[...document.querySelectorAll('meta[property]')].map((e) => e.content)].join('\n'));
  });
  test.afterEach(async ({}, info) => shotOnFailure(page, info));
  test.afterAll(async () => page.context().close());
  test('SP-52 page loads with title, heading and all images, without errors', async () => {
    expect.soft(status).toBe(200); await expect.soft(page).toHaveTitle('Kerala Medical Travel Summit 2027'); await expect.soft(page.locator('#selected-category-name')).toHaveText(/Student Pass/);
    expect.soft(await page.evaluate(() => [...document.images].filter((i) => !i.naturalWidth).map((i) => i.src))).toEqual([]);
    expect.soft([...page.seen.pageErrors, ...page.seen.console, ...page.seen.http, ...page.seen.failed]).toEqual([]);
  });
  test('SP-53 every price on the page agrees: 1,694.92 + 305.08 GST = 2,000.00', async () => {
    const v = async (s) => money(await page.locator(s).innerText());
    expect([await v('#order-summary .pretotal'), await v('#order-summary .subtotal'), await v('#order-summary .tax'), await v('#order-summary .total'), await v('#selected-category-price'), await v('#pay-now-cta .total')]).toEqual([1694.92, 1694.92, 305.08, 2000, 2000, 2000]);
    await expect(page.locator('.coupon-row')).toBeHidden();
  });
  test('SP-54 every event year is 2027 and any month is January', async () => {
    const t = text.replace('MCN2024GST2024', '');
    expect([...new Set(t.match(/\b(19|20)\d\d\b/g))]).toEqual(['2027']);
    expect(t.match(/\b(Feb(ruary)?|March|April|June|July|August|Sept(ember)?|October|November|December)\b/g)).toBeNull();
    expect(text).toContain('22 & 23 January 2027');
  });
  test('SP-55 back link, policy pages, Razorpay and Conference Prime links have working addresses', async () => {
    for (const [name, re] of [['Back to category selection', /auth\/register$/], ['Terms and Conditions', /terms/], ['Cancellation & Refund Policy', /refund/], ['Privacy Policy', /privacy/]]) {
      const href = await page.getByRole('link', { name }).getAttribute('href'); expect.soft(href).toMatch(re); expect.soft((await page.request.get(href)).status(), name).toBe(200);
    }
  });
  test('SP-56 "Visit ... Website" link leads to a website', async () => { await expect(page.getByRole('link', { name: /Visit Kerala Medical/ })).toHaveAttribute('href', /^https?:/, { timeout: 1000 }); });
  test('SP-57 contact details are not placeholders', async () => { expect(text).not.toContain('1234567899'); });
  test('SP-58 "Including taxes" is readable against its background (contrast 4.5:1)', async () => {
    const r = await page.getByText('Including taxes').evaluate((e) => {
      const lum = (c) => { const [a, b, d] = c.match(/[\d.]+/g).map((x) => { x /= 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * a + 0.7152 * b + 0.0722 * d; };
      const [x, y] = [lum(getComputedStyle(e).color), lum(getComputedStyle(e.closest('.bg-black')).backgroundColor)].sort((a, b) => b - a); return (x + 0.05) / (y + 0.05);
    });
    console.log('contrast', r.toFixed(2)); expect(r).toBeGreaterThanOrEqual(4.5);
  });
  test('SP-59 the coupon box has a label for screen readers', async () => {
    expect(await page.locator('[name=coupon_code]').evaluate((e) => !!(e.labels?.length || e.getAttribute('aria-label') || e.getAttribute('aria-labelledby')))).toBe(true);
  });
  test('SP-60 desktop: the human check and Pay Now bar line up with the form', async () => {
    const x = await page.evaluate(() => ['#ticket_0_name', '.cf-turnstile', '#pay-now-cta .total'].map((s) => Math.round(document.querySelector(s).getBoundingClientRect().left)));
    console.log('left edges', x); await page.locator('.cf-turnstile').scrollIntoViewIfNeeded(); await page.screenshot({ path: `${EVIDENCE}/human-check.png` });
    expect(Math.max(...x) - Math.min(...x)).toBeLessThanOrEqual(1);
  });
});
test.describe('Layout', () => {
  let page;
  test.beforeAll(async ({ browser }) => { page = await newPage(browser, { isMobile: true, hasTouch: true }); await page.goto('/student-pass', { waitUntil: 'load' }); await clean(page); });
  test.afterEach(async ({}, info) => shotOnFailure(page, info));
  test.afterAll(async () => page.context().close());
  [['desktop', 1366, 768], ['tablet', 768, 1024], ['mobile', 390, 844], ['small-mobile', 320, 640], ['mobile-landscape', 844, 390]].forEach(([name, width, height], i) => test(`SP-${61 + i} fits a ${name} screen (${width}x${height}) with nothing cut off`, async () => {
    await page.setViewportSize({ width, height });
    const r = await page.evaluate(() => { const w = document.documentElement.clientWidth; const bad = [...document.querySelectorAll('.page h3,.page p,.page label,.page a,.page button,.page input')].filter((e) => e.offsetParent && !e.closest('.iti__dropdown-content')).filter((e) => { const b = e.getBoundingClientRect(); return b.width && (b.right > w + 1 || b.left < -1); }).map((e) => (e.textContent || e.name).trim().slice(0, 40)); return { over: document.documentElement.scrollWidth - w, bad }; });
    await page.screenshot({ path: `${EVIDENCE}/layout-${name}.png`, fullPage: true });
    expect.soft(r.over).toBeLessThanOrEqual(1); expect.soft(r.bad).toEqual([]);
    const bar = await page.locator('#pay-now-cta').evaluate((e) => ({ h: e.offsetHeight, fixed: getComputedStyle(e).position === 'fixed' }));
    if (bar.fixed) expect.soft(bar.h / height, 'share of the screen covered by the Pay Now bar').toBeLessThan(0.3);
  }));
  test('SP-66 phone: the end of the page can be scrolled clear of the Pay Now bar', async () => {
    await page.setViewportSize({ width: 390, height: 844 }); await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    const bar = await page.locator('#pay-now-cta').boundingBox(); const logo = await page.getByAltText('Conference Prime').boundingBox(); expect(logo.y + logo.height).toBeLessThanOrEqual(bar.y + 1);
  });
});
for (const [id, type, name] of [['SP-67', firefox, 'Firefox'], ['SP-68', webkit, 'WebKit (Safari engine)']])
  test(`${id} ${name}: typed student details pass validation and reach order creation (order stubbed)`, async ({}, info) => {
    test.skip(!process.env.OTHER_BROWSERS, 'BLOCKED: Playwright Firefox and WebKit do not start on this computer. Set OTHER_BROWSERS=1 to try.');
    const b = await type.launch({ headless: process.env.HEADLESS === '1' });
    try { const page = await newPage(b); const form = new TicketForm(page); await form.open('student-pass'); await form.set(STUDENT); await clean(page); await page.screenshot({ path: `${EVIDENCE}/browser-${id}.png`, fullPage: true }); expect((await form.submit()).status).toBe('success'); await expect.poll(() => page.seen.orders).toBe(1); await shotOnFailure(page, info); } finally { await b.close(); }
  });
