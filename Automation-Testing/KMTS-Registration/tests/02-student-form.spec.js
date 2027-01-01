const { test, expect } = require('@playwright/test');
const { STUDENT, newPage, TicketForm, shotOnFailure } = require('../helpers/kmts');
const fs = require('fs');
test.describe('Student form', () => {
  let page, form;
  test.beforeAll(async ({ browser }) => { page = await newPage(browser); form = new TicketForm(page); await form.open('student-pass'); });
  test.afterEach(async ({}, info) => shotOnFailure(page, info));
  test.afterAll(async () => page.context().close());

  test('TC-08 all seven fields are present and marked required', async () => {
    for (const label of ['Student Name', 'Email Address', 'Phone Number', 'College Name', 'Course', 'City', 'Upload ID'])
      await expect.soft(page.locator('#tickets-container label.required', { hasText: label })).toBeVisible();
  });
  test('TC-09 empty form is rejected with a message for every field', async () => {
    const r = await form.submit();
    expect(Object.keys(r.errors)).toHaveLength(7);
    await expect(page.locator('#tickets-container span.invalid:visible')).toHaveCount(7);
    expect(page.seen.dialogs.at(-1)).toContain('fields are filled out correctly');
  });
  test('TC-10 each error message sits directly under its own field', async () => {
    for (const n of ['name', 'email', 'college', 'course', 'city']) {
      const f = await form.field(n).boundingBox(); const e = await form.field(n).locator('xpath=following-sibling::span[1]').boundingBox();
      expect.soft(e.y - (f.y + f.height), n).toBeLessThan(12);
    }
  });
  test('TC-11 an error message clears once the field is corrected', async () => {
    await form.set({ city: 'Kochi' });
    await expect(page.getByText('The city field is required.')).toBeHidden({ timeout: 2000 });
  });
  test('TC-12 inline messages use friendly field names', async () => {
    await form.set({ name: 'ab', email: 'abc' });
    await expect(page.locator('#tickets-container')).not.toContainText('tickets 0', { timeout: 2000 });
  });
  for (const [id, field, value, label] of [
    ['TC-13', 'name', 'ab', 'two-letter name'], ['TC-14', 'name', '   ', 'spaces-only name'],
    ['TC-15', 'email', 'abc', 'email without @'], ['TC-16', 'email', 'qa@', 'email without domain'], ['TC-17', 'email', 'qa..x@example.com', 'email with double dot'], ['TC-18', 'email', 'qa@example', 'email without a top-level domain'],
    ['TC-19', 'phone', '123', 'too-short phone'], ['TC-20', 'phone', 'abcdefghij', 'letters in phone'], ['TC-21', 'phone', '1111111111', 'impossible Indian mobile'], ['TC-22', 'phone', '960501234567', 'too-long phone'],
    ['TC-23', 'college', 'a', 'one-letter college'], ['TC-24', 'course', 'b', 'one-letter course'], ['TC-25', 'city', 'c', 'one-letter city'],
    ['TC-26', 'name', '12345 !!!', 'name of digits and symbols'], ['TC-27', 'city', '999', 'city of digits'],
  ]) test(`${id} rejects ${label}`, async () => { expect(await form.errorsFor(field, { [field]: value })).not.toHaveLength(0); });

  test('TC-28 phone error is written for visitors, not developers', async () => {
    const e = await form.errorsFor('phone', { phone: '123' });
    expect(e[0]).not.toMatch(/default region/i);
  });
  test('TC-29 non-image ID file is rejected', async () => {
    expect((await form.errorsFor('organization_id_picture', { organization_id_picture: { name: 'x.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4') } })).join()).toContain('image');
  });
  test('TC-30 ID file over 5 MB is rejected', async () => {
    const big = Buffer.concat([fs.readFileSync(STUDENT.organization_id_picture), Buffer.alloc(5.5 * 1024 * 1024)]);
    expect((await form.errorsFor('organization_id_picture', { organization_id_picture: { name: 'big.png', mimeType: 'image/png', buffer: big } })).join()).toContain('5120');
    await form.set({ organization_id_picture: STUDENT.organization_id_picture });
  });
  for (const [id, v] of [['TC-31', '9605012345'], ['TC-32', '96050 12345'], ['TC-33', '+919605012345']])
    test(`${id} accepts typed phone ${v}`, async () => { expect(await form.errorsFor('phone', { phone: v })).toHaveLength(0); });
  test('TC-34 accepts a phone number filled in by the browser (autofill, no key presses)', async () => {
    await form.phone.fill(''); await form.phone.fill('9605012345'); await form.phone.blur();
    expect((await form.submit()).errors?.['tickets[0][phone]'] || []).toHaveLength(0);
  });
  test('TC-35 country selector changes the country and accepts a UAE number', async () => {
    await page.locator('.iti__selected-flag').first().click();
    await page.locator('.iti__search-input:visible').fill('United Arab Emirates');
    await page.locator('.iti__country:visible', { hasText: 'United Arab Emirates' }).first().click();
    expect(await form.errorsFor('phone', { phone: '501234567' })).toHaveLength(0);
  });
  test('TC-36 typing a phone number causes no script errors', async () => {
    const before = page.seen.pageErrors.length; await form.set({ phone: '+919605012345' });
    expect(page.seen.pageErrors.length - before).toBe(0);
  });
  test('TC-37 clicking a field label focuses its field', async () => {
    await page.locator('#tickets-container label', { hasText: 'Student Name' }).click();
    await expect(form.field('name')).toBeFocused({ timeout: 2000 });
  });
  test('TC-38 invalid and empty coupon codes are refused and the total is unchanged', async () => {
    for (const c of ['', 'QAINVALID']) {
      await page.locator('[name=coupon_code]').fill(c); const w = page.waitForResponse('**/get-coupon'); await page.getByRole('button', { name: 'Apply Coupon' }).click(); await w;
      await expect(page.locator('#apply-coupon-form .form-hint')).toContainText('not valid');
    }
    await expect(page.locator('#order-summary .total')).toHaveText('₹2,000.00');
  });
  test('TC-39 valid data passes validation and goes on to order creation (order stubbed)', async () => {
    await form.set(STUDENT); const before = page.seen.orders;
    expect((await form.submit()).status).toBe('success');
    await expect.poll(() => page.seen.orders).toBe(before + 1);
  });
  test('TC-40 ticket panel collapses and expands', async () => {
    const b = page.locator('#heading-1 button'); await b.click(); await expect(form.field('name')).toBeHidden(); await b.click(); await expect(form.field('name')).toBeVisible();
  });
});
