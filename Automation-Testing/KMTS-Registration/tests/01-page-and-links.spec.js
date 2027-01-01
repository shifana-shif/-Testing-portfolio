const { test, expect } = require('@playwright/test');
const { CATEGORIES, newPage, shotOnFailure } = require('../helpers/kmts');
test.describe('Registration page and navigation', () => {
  let page;
  test.beforeAll(async ({ browser }) => { page = await newPage(browser); });
  // A failed test makes Playwright start a fresh page, so make sure each test begins on the right one.
  test.beforeEach(async () => { if (!page.url().endsWith('/auth/register')) await page.goto('/auth/register', { waitUntil: 'load' }); });
  test.afterEach(async ({}, info) => shotOnFailure(page, info));
  test.afterAll(async () => page.context().close());

  test('TC-01 registration page loads with title, logo and heading', async () => {
    const r = await page.goto('/auth/register', { waitUntil: 'load' });
    expect(r.status()).toBe(200);
    await expect(page).toHaveTitle('Kerala Medical Travel Summit 2027');
    await expect(page.getByRole('heading', { name: 'Kerala Medical Travel Summit 2027 Registration' })).toBeVisible();
    expect(await page.locator('#checkout-form img').first().evaluate((i) => i.naturalWidth)).toBeGreaterThan(0);
  });
  test('TC-02 five ticket categories show the right price and open the right form', async () => {
    await expect(page.locator('.ticket-option')).toHaveCount(5);
    for (const c of CATEGORIES) {
      const card = page.locator(`.ticket-option[href$="/${c.slug}"]`);
      await expect.soft(card).toContainText(c.name);
      await expect.soft(card).toContainText(c.price.toLocaleString('en-IN'));
    }
  });
  test('TC-03 clicking a category opens it and the back link returns', async () => {
    await page.locator('.ticket-option', { hasText: 'Student Pass' }).click();
    await expect(page).toHaveURL(/student-pass$/);
    await page.getByText('Back to category selection').click();
    await expect(page).toHaveURL(/auth\/register$/);
  });
  test('TC-04 policy links open working pages', async () => {
    for (const [name, url] of [['Terms and Conditions', 'terms-and-conditions'], ['Cancellation & Refund Policy', 'cancellation-and-refund-policy'], ['Privacy Policy', 'privacy-policy']]) {
      const link = page.getByRole('link', { name });
      await expect.soft(link).toHaveAttribute('href', new RegExp(url));
      expect.soft((await page.request.get(await link.getAttribute('href'))).status()).toBe(200);
    }
  });
  test('TC-05 "Visit ... Website" link leads to a website', async () => {
    await expect(page.getByRole('link', { name: /Visit Kerala Medical/ })).toHaveAttribute('href', /^https?:/, { timeout: 2000 });
  });
  test('TC-06 contact email and phone links are clickable links', async () => {
    await expect(page.locator('.page a[href^="mailto:"]').first()).toBeVisible();
    await expect(page.locator('.page a[href^="tel:"]').first()).toBeVisible();
  });
  test('TC-07 page starts with DOCTYPE (standards mode)', async () => {
    expect(await page.evaluate(() => document.compatMode)).toBe('CSS1Compat');
  });
});
