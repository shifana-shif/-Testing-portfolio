const { test, expect } = require('@playwright/test');
const { CATEGORIES, DELEGATE, newPage, TicketForm, money, shotOnFailure } = require('../helpers/kmts');
test.describe('All categories: price and fields', () => {
  let page, form;
  test.beforeAll(async ({ browser }) => { page = await newPage(browser); form = new TicketForm(page); });
  test.afterEach(async ({}, info) => shotOnFailure(page, info));
  test.afterAll(async () => page.context().close());
  CATEGORIES.forEach((c, i) => {
    test(`TC-${41 + i} ${c.name}: form, total and price breakdown are right`, async () => {
      await form.open(c.slug);
      await expect(page.locator('#selected-category-name')).toHaveText(new RegExp(c.name, 'i'));
      const v = async (s) => money(await page.locator(`#order-summary .${s}`).innerText());
      expect(await v('total')).toBe(c.price);
      expect(money(await page.locator('#pay-now-cta .total').innerText())).toBe(c.price);
      expect.soft(Number(((await v('subtotal')) + (await v('tax'))).toFixed(2)), 'subtotal + GST equals total').toBe(c.price);
      if (c.slug === 'student-pass') return;
      const empty = Object.keys((await form.submit()).errors).sort();
      expect.soft(empty).toEqual(['tickets[0][email]', 'tickets[0][name]', 'tickets[0][organization]', 'tickets[0][phone]']);
      await form.set(DELEGATE);
      expect((await form.submit()).status).toBe('success'); // ID picture is optional here
    });
  });
});
