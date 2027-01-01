const fs = require('fs');
const path = require('path');
const { expect } = require('@playwright/test');

const CATEGORIES = [
  { slug: 'student-pass', name: 'Student Pass', price: 2000 },
  { slug: 'stall-entry', name: 'Stall Entry Only', price: 2500 },
  { slug: 'summit-premium', name: 'Summit Premium', price: 15000 },
  { slug: 'summit-pass', name: 'Summit Pass', price: 3000 },
  { slug: 'summit-plus', name: 'Summit Plus', price: 7000 },
];
const ID_IMAGE = path.join(__dirname, '../fixtures/test-id.png');
const STUDENT = { name: 'QA Test Student', email: 'qa.kmts.test@example.com', phone: '9605012345', college: 'QA Test College', course: 'QA Test Course', city: 'Kochi', organization_id_picture: ID_IMAGE };
const DELEGATE = { name: 'QA Test Delegate', email: 'qa.kmts.test@example.com', phone: '9605012345', organization: 'QA Test Company' };
// Set EVIDENCE to keep each run's screenshots apart.
const EVIDENCE = path.resolve(__dirname, '..', process.env.EVIDENCE || 'evidence');
const LOG = path.join(EVIDENCE, 'console-network.jsonl'); fs.mkdirSync(path.join(EVIDENCE, 'failures'), { recursive: true });

/** Opens a page that records errors and can never create an order. */
async function newPage(browser, options = {}) {
  const context = await browser.newContext({ baseURL: process.env.BASE_URL || 'http://192.168.0.119:8000', viewport: { width: 1280, height: 900 }, ...options });
  const page = await context.newPage();
  const seen = { pageErrors: [], console: [], failed: [], http: [], dialogs: [], orders: 0 };
  const write = (type, text) => fs.appendFileSync(LOG, JSON.stringify({ type, page: page.url(), text }) + '\n');
  await page.route('**/create-order', (r) => { seen.orders++; return r.fulfill({ json: { error: 'QA: order blocked by test' } }); });
  page.on('pageerror', (e) => { seen.pageErrors.push(e.message); write('pageerror', e.message); });
  page.on('console', (m) => { if (m.type() === 'error') { seen.console.push(m.text()); write('console', m.text()); } });
  page.on('requestfailed', (r) => { seen.failed.push(r.url()); write('requestfailed', `${r.url().slice(0, 200)} ${r.failure()?.errorText}`); });
  page.on('response', (r) => { if (r.status() >= 400) { seen.http.push(`${r.status()} ${r.url()}`); write('http', `${r.status()} ${r.url().slice(0, 200)}`); } });
  page.on('dialog', (d) => { seen.dialogs.push(d.message()); d.accept().catch(() => {}); });
  page.seen = seen;
  return page;
}

class TicketForm {
  constructor(page) {
    this.page = page;
    this.pay = page.locator('#pay-now-cta button');
    this.phone = page.locator('#tickets-container .iti input:visible').first();
  }
  async open(slug) {
    await this.page.goto(`/${slug}`, { waitUntil: 'load' });
    await this.page.waitForFunction(() => window.intlTelInputUtils);
  }
  field(name) { return name === 'phone' ? this.phone : this.page.locator(`[name="tickets[0][${name}]"]`); }
  async set(values) {
    for (const [name, value] of Object.entries(values)) {
      const f = this.field(name);
      if (name === 'organization_id_picture') await f.setInputFiles(value);
      else if (name === 'phone') { await f.fill(''); await f.pressSequentially(value, { delay: 15 }); }
      else { await f.fill(value); }
      await f.blur();
    }
  }
  /** Clicks Pay Now and returns the site's validation answer. */
  async submit() {
    const wait = this.page.waitForResponse('**/ticket-details-validate');
    await this.pay.click();
    const body = await (await wait).json();
    await expect(this.pay).toBeEnabled();
    return body;
  }
  async errorsFor(name, values) { await this.set(values); return (await this.submit()).errors?.[`tickets[0][${name}]`] || []; }
}

const money = (s) => Number(s.replace(/[^\d.]/g, ''));
const shotOnFailure = async (page, info) => {
  if (info.status === info.expectedStatus) return;
  const id = info.title.split(' ')[0];
  await page.screenshot({ path: path.join(EVIDENCE, 'failures', `${id}.png`), fullPage: true }).catch(() => {});
};
module.exports = { CATEGORIES, STUDENT, DELEGATE, ID_IMAGE, EVIDENCE, newPage, TicketForm, money, shotOnFailure };
