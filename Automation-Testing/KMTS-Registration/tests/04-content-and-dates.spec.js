const { test, expect } = require('@playwright/test');
const { CATEGORIES, newPage, shotOnFailure } = require('../helpers/kmts');
const PAGES = ['auth/register', ...CATEGORIES.map((c) => c.slug), 'terms-and-conditions', 'cancellation-and-refund-policy', 'privacy-policy', 'logo-reveal-registration'];
const MONTHS = /\b(Jan(uary)?|Feb(ruary)?|Mar(ch)?|Apr(il)?|June?|July?|Aug(ust)?|Sep(t(ember)?)?|Oct(ober)?|Nov(ember)?|Dec(ember)?)\b/g;
test.describe('Text and event date', () => {
  let page; const text = {};
  test.beforeAll(async ({ browser }) => {
    page = await newPage(browser);
    for (const p of PAGES) {
      await page.goto(`/${p}`, { waitUntil: 'domcontentloaded' });
      text[p] = await page.evaluate(() => {
        document.querySelectorAll('.sf-toolbar').forEach((e) => e.remove());
        const attrs = [...document.querySelectorAll('[placeholder],[alt]')].map((e) => e.getAttribute('placeholder') || e.alt);
        const metas = [...document.querySelectorAll('meta[property],meta[name=description]')].map((e) => e.content);
        return [document.title, document.body.innerText, ...attrs, ...metas].join('\n');
      });
    }
  });
  test.afterEach(async ({}, info) => shotOnFailure(page, info));
  test.afterAll(async () => page.context().close());
  const has = (p, s) => text[p].replace(/\s+/g, ' ').includes(s);

  PAGES.forEach((p, i) => test(`TC-${46 + i} /${p}: every event year is 2027 and any month is January`, async () => {
    const t = text[p].replace(/Information Technology Act, 2000|Rules, 2011/g, '').replace(/MCN2024GST2024/g, '');
    const years = t.match(/\b(19|20)\d\d\b/g) || []; expect(years.length).toBeGreaterThan(0);
    expect(years.filter((y) => y !== '2027')).toEqual([]);
    expect((t.match(MONTHS) || []).filter((m) => !/^Jan/.test(m) && m !== 'March')).toEqual([]);
  }));
  test('TC-56 share description has a correctly spaced date', () => { expect(has('auth/register', 'Kochi,22,23')).toBe(false); });
  test('TC-57 payment provider is spelled "Razorpay"', () => { expect(has('student-pass', 'RazorPay')).toBe(false); });
  test('TC-58 category descriptions use consistent terms and punctuation', () => {
    expect.soft(has('auth/register', '2 lunches + evening tea + dinner')).toBe(false);
    expect.soft(has('auth/register', 'cultural event') && has('auth/register', 'Cultural program')).toBe(false);
  });
  test('TC-59 terms: governing-law and payment clauses are complete sentences', () => {
    expect.soft(has('terms-and-conditions', 'subject to the exclusive jurisdiction.')).toBe(false);
    expect.soft(has('terms-and-conditions', 'charges shall attract transaction processing fees which')).toBe(false);
  });
  test('TC-60 refund policy wording is clear', () => { expect(has('cancellation-and-refund-policy', 'possible only till 1 week prior')).toBe(false); });
  test('TC-61 contact details are not placeholders', () => { expect(has('auth/register', '1234567899')).toBe(false); });
});
