const { chromium } = require('@playwright/test');
const ExcelJS = require('exceljs');
const fs = require('fs');
const path = require('path');
const BASE = 'http://192.168.0.119:8000';
const TABS = { Completed: 'entries-completed', 'Not completed': 'entries-not-completed', All: 'all' };
// Only GET requests may leave the test tab, so no test can change site data.
async function attach() {
  const browser = await chromium.connectOverCDP('http://127.0.0.1:9333');
  const page = await browser.contexts()[0].newPage();
  await page.route('**/*', r => r.request().method() === 'GET' ? r.continue() : r.abort());
  page.log = [];
  page.on('response', r => r.status() >= 400 && page.log.push(`${r.status()} ${r.url()}`));
  page.on('pageerror', e => page.log.push('pageerror ' + e.message));
  page.on('console', m => m.type() === 'error' && page.log.push('console ' + m.text()));
  page.setDefaultTimeout(30000);
  return page;
}
const listUrl = (status, extra = '') => `${BASE}/admin/users?filter[type][0]=attendee&filter[type][1]=student&filter[ticket_status]=${status}${extra}`;
const read = (page) => page.evaluate(() => {
  const t = document.querySelector('table.datatable');
  const card = document.querySelector('.card-data-table');
  const txt = e => e ? e.innerText.replace(/\s+/g, ' ').trim() : null;
  return {
    url: location.href,
    heads: t ? [...t.querySelectorAll('thead th')].map(txt) : [],
    rows: t ? [...t.querySelectorAll('tbody tr')].filter(r => r.querySelector('td[label=email]')).map(r => ({
      id: (r.querySelector('td[label=name] a')?.href.match(/users\/(\d+)/) || [])[1],
      ...Object.fromEntries([...r.querySelectorAll('td[label]')].filter(c => c.getAttribute('label')).map(c => [c.getAttribute('label'), txt(c)])),
      actions: [...r.querySelectorAll('.dropdown-menu .dropdown-item')].map(a => a.textContent.trim()),
    })) : [],
    empty: t ? null : txt(card),
    bodyText: t && !t.querySelector('td[label=email]') ? txt(t.tBodies[0]) : null,
    footer: (card?.innerText.match(/Showing[^\n]*(\n[^\n]*)?results/) || [''])[0].replace(/\s+/g, ' '),
    tabs: [...document.querySelectorAll('.card-header-tabs .nav-link')].map(a => ({ text: txt(a), active: a.classList.contains('active'), href: a.href })),
    pages: [...document.querySelectorAll('.pagination a')].map(a => ({ text: txt(a), href: a.href })),
    exportHref: [...document.querySelectorAll('a.btn')].find(a => /Export/.test(a.innerText))?.href,
    search: document.querySelector('[name=search]')?.value,
  };
});
async function all(page, url) {
  await page.goto(url);
  let s = await read(page); const first = s; const rows = [...s.rows]; const footers = [s.footer]; let n = 1;
  for (;;) {
    const next = s.pages.find(p => /next/i.test(p.text));
    if (!next || !next.href || next.href.endsWith('#') || n > 20) break;
    await page.locator('.pagination a', { hasText: 'next' }).click();
    await page.waitForLoadState('load');
    s = await read(page); rows.push(...s.rows); footers.push(s.footer); n++;
  }
  return { ...first, rows, footers, pageCount: n, last: s };
}
async function exportFile(page, label) {
  const link = page.locator('a.btn', { hasText: 'Export' });
  const got = page.waitForEvent('download', { timeout: 60000 });
  await link.click();
  const d = await got;
  const name = d.suggestedFilename();
  const file = path.join(__dirname, '../downloads', `${label}__${name}`);
  await d.saveAs(file);
  return { name, file, ...(await parse(file)) };
}
async function parse(file) {
  const head = fs.readFileSync(file).subarray(0, 4).toString('latin1');
  const wb = new ExcelJS.Workbook();
  if (head.startsWith('PK')) await wb.xlsx.readFile(file); else await wb.csv.readFile(file, { map: v => v });
  const sheets = wb.worksheets.map(w => w.name); const ws = wb.worksheets[0]; const grid = [];
  ws.eachRow({ includeEmpty: false }, r => grid.push(r.values.slice(1).map(v => v && v.text !== undefined ? v.text : v)));
  const heads = grid.shift() || [];
  return { magic: head, bytes: fs.statSync(file).size, sheets, heads, rows: grid.map(r => Object.fromEntries(heads.map((h, i) => [h, r[i] ?? null]))) };
}
module.exports = { BASE, TABS, attach, listUrl, read, all, exportFile, parse };
