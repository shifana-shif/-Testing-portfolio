const { test, expect } = require('@playwright/test');
const fs = require('fs');
const { STUDENT, newPage, TicketForm, shotOnFailure } = require('../helpers/kmts');
const PIC = 'organization_id_picture';
const png = fs.readFileSync(STUDENT[PIC]);
const pad = (mb) => Buffer.concat([png, Buffer.alloc(Math.round(mb * 1048576) - png.length)]);
const file = (name, mimeType, buffer) => ({ [PIC]: { name, mimeType, buffer } });
test.describe('Student form: new checks', () => {
  let page, form;
  test.beforeAll(async ({ browser }) => { page = await newPage(browser); form = new TicketForm(page); await form.open('student-pass'); await form.set(STUDENT); });
  test.afterEach(async ({}, info) => shotOnFailure(page, info));
  test.afterAll(async () => page.context().close());
  const canvas = (type) => page.evaluate((t) => { const c = document.createElement('canvas'); c.width = 60; c.height = 40; c.getContext('2d').fillRect(0, 0, 9, 9); return c.toDataURL(t).split(',')[1]; }, type).then((s) => Buffer.from(s, 'base64'));

  test('SP-34 JPG and WebP student IDs are accepted', async () => {
    expect.soft(await form.errorsFor(PIC, file('id.jpg', 'image/jpeg', await canvas('image/jpeg')))).toEqual([]);
    expect.soft(await form.errorsFor(PIC, file('id.webp', 'image/webp', await canvas('image/webp')))).toEqual([]);
  });
  test('SP-35 GIF, SVG and a PDF renamed to .png are rejected', async () => {
    for (const f of [file('a.gif', 'image/gif', Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64')), file('a.svg', 'image/svg+xml', Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"/>')), file('fake.png', 'image/png', Buffer.from('%PDF-1.4'))])
      expect.soft(await form.errorsFor(PIC, f), f[PIC].name).not.toHaveLength(0);
  });
  test('SP-36 a 4.9 MB ID is accepted and a 12 MB one gets a size message', async () => {
    expect.soft(await form.errorsFor(PIC, file('id.png', 'image/png', pad(4.9)))).toEqual([]);
    expect.soft((await form.errorsFor(PIC, file('id.png', 'image/png', pad(12)))).join()).toContain('5120');
  });
  test('SP-37 the size message uses the same unit as the instructions (MB)', async () => {
    expect((await form.errorsFor(PIC, file('id.png', 'image/png', pad(5.5)))).join()).toMatch(/5 ?MB/);
  });
  test('SP-38 accented, apostrophe, hyphen and Malayalam names are accepted', async () => {
    for (const name of ["Zoë O'Brien-Nair", 'അനു മോഹൻ']) expect.soft(await form.errorsFor('name', { name }), name).toEqual([]);
    await form.set({ [PIC]: STUDENT[PIC], name: STUDENT.name });
  });
  test('SP-39 plus-addresses, capitals and surrounding spaces in the email are accepted', async () => {
    for (const email of ['QA.Test+1@Example.COM', '  qa@example.com  ']) expect.soft(await form.errorsFor('email', { email }), email).toEqual([]);
  });
  test('SP-40 text over 255 characters is rejected in every text field', async () => {
    for (const n of ['name', 'college', 'course', 'city']) { expect.soft((await form.errorsFor(n, { [n]: 'A'.repeat(300) })).join(), n).toContain('255'); await form.set({ [n]: STUDENT[n] }); }
  });
  test('SP-41 details stay in the form after a rejected submission', async () => {
    await form.set({ ...STUDENT, city: '' }); await form.submit();
    for (const n of ['name', 'email', 'college', 'course']) await expect.soft(form.field(n)).toHaveValue(STUDENT[n]);
    expect.soft(await form.phone.inputValue()).toContain('12345');
    expect.soft(await form.field(PIC).evaluate((e) => e.files.length)).toBe(1);
    await form.set({ city: STUDENT.city });
  });
  test('SP-42 after a rejected submission the first wrong field is brought into view', async () => {
    await form.set({ name: '' }); await form.submit(); await page.waitForTimeout(700);
    await expect(form.field('name')).toBeInViewport({ timeout: 1000 });
  });
  test('SP-43 double-clicking Pay Now creates one order only', async () => {
    await form.set(STUDENT); const before = page.seen.orders;
    const done = page.waitForResponse('**/create-order'); await form.pay.dblclick(); await done; await expect(form.pay).toBeEnabled(); await page.waitForTimeout(500);
    expect(page.seen.orders - before).toBe(1);
  });
  test('SP-44 pressing Enter in a text field does not reload the page or lose data', async () => {
    await form.field('city').press('Enter'); await page.waitForTimeout(500);
    await expect(page).toHaveURL(/student-pass$/); await expect(form.field('name')).toHaveValue(STUDENT.name);
  });
  test('SP-45 pressing Enter in the coupon box applies the coupon; odd codes are refused safely', async () => {
    for (const c of ["' OR 1=1 --", '<b>x</b>']) {
      const w = page.waitForResponse('**/get-coupon'); await page.locator('[name=coupon_code]').fill(c); await page.locator('[name=coupon_code]').press('Enter'); expect.soft((await w).status()).toBe(200);
      await expect.soft(page.locator('#apply-coupon-form .form-hint')).toContainText(`Code '${c}' is not valid.`);
    }
    await expect(page.locator('#order-summary .total')).toHaveText('₹2,000.00');
  });
  test('SP-46 Tab moves through the fields in visual order', async () => {
    await form.field('name').focus(); const seen = [];
    for (let i = 0; i < 9; i++) { seen.push(await page.evaluate(() => document.activeElement.name || document.activeElement.className)); await page.keyboard.press('Tab'); }
    expect(seen.filter((n) => !/iti/.test(n)).map((n) => n.replace(/.*\[(\w+)\]$/, '$1'))).toEqual(['name', 'email', 'phone', 'college', 'course', 'city', PIC, 'coupon_code']);
  });
});

test.describe('When the connection or server fails (simulated)', () => {
  let page, form;
  const banner = () => page.locator('#pay-now-cta .error-message');
  test.beforeAll(async ({ browser }) => { page = await newPage(browser); form = new TicketForm(page); await form.open('student-pass'); await form.set(STUDENT); });
  test.afterEach(async ({}, info) => { await shotOnFailure(page, info); await page.unroute('**/ticket-details-validate'); await page.unroute('**/get-coupon'); });
  test.afterAll(async () => page.context().close());
  test('SP-47 connection lost while checking details: clear message, button usable again', async () => {
    await page.route('**/ticket-details-validate', (r) => r.abort()); await form.pay.click();
    await expect.soft(banner()).toHaveText('An error occurred while validating ticket details.'); await expect(form.pay).toBeEnabled();
  });
  test('SP-48 server error while checking details: clear message, button usable again', async () => {
    await page.route('**/ticket-details-validate', (r) => r.fulfill({ status: 500, body: '<html>error</html>' })); await form.pay.click();
    await expect.soft(banner()).toHaveText('Something went wrong. Please try again.'); await expect(form.pay).toBeEnabled();
  });
  test('SP-49 expired session: the request is retried once with the new token', async () => {
    let n = 0; const real = await page.locator('meta[name=csrf-token]').getAttribute('content');
    await page.route('**/ticket-details-validate', (r) => (++n === 1 ? r.fulfill({ status: 419, json: { csrf_token: real } }) : r.fulfill({ json: { status: 'failed', error: 'QA stop' } }))); await form.pay.click();
    await expect(banner()).toHaveText('QA stop'); expect(n).toBe(2);
  });
  test('SP-50 connection lost while applying a coupon: message is written for visitors', async () => {
    await page.route('**/get-coupon', (r) => r.abort()); await page.locator('[name=coupon_code]').fill('ABC'); await page.getByRole('button', { name: 'Apply Coupon' }).click();
    const h = page.locator('#apply-coupon-form .form-hint'); await expect(h).not.toBeEmpty(); await expect(h).not.toContainText(/TypeError|Failed to fetch/, { timeout: 1000 });
  });
  test('SP-51 connection lost while creating the order: message is written for visitors', async () => {
    await page.route('**/create-order', (r) => r.abort()); await form.pay.click();
    await expect(banner()).toBeVisible(); await expect(banner()).not.toContainText(/TypeError|Failed to fetch/, { timeout: 1000 });
  });
});
