const { attach, LIST, BASE } = require('./helpers/app');
(async () => {
  const { page, close } = await attach(); const S = n => page.screenshot({ path: `evidence/${n}.png` });
  const step = async (n, f) => { try { console.log(n, '->', JSON.stringify(await f())); } catch (e) { console.log(n, 'ERR', e.message.split('\n')[0]); } };
  const part = process.argv[2];
  if (part === 'list') {
  await page.goto(LIST + '?filter[status]=accepted');
  const box = page.locator('form[action$="/abstract/submissions"][method=get i] input[name=search], .page-header input[name=search]').first();
  await step('search box', () => box.evaluate(e => ({ ph: e.placeholder, form: [...e.form.elements].map(x => x.name + '=' + (x.name === '_token' ? '-' : x.value)) })));
  await step('search keeps filter', async () => { await box.fill('knee'); await box.press('Enter'); await page.waitForLoadState('load'); return [page.url(), await page.locator('.page-header').innerText().then(t => t.slice(0, 130))]; });
  await page.goto(LIST);
  await step('view more', async () => { const a = page.getByText('View more').first(); await a.click(); const o = await a.evaluate(e => e.closest('td').innerText).catch(() => page.locator('tbody tr').nth(3).innerText()); return [page.url(), o]; });
  await step('checkbox enables bulk assign', async () => { const b = page.getByRole('button', { name: 'Bulk Assign' }); const d0 = await b.isDisabled(); await page.locator('tbody input[type=checkbox]:enabled').first().check(); await page.waitForTimeout(500); const w = await page.locator('.modal.show').allInnerTexts(); await S('ui-check'); return [d0, await b.isDisabled(), w]; });
  await page.goto(LIST);
  await step('select all', async () => { await page.locator('thead input[type=checkbox]').check(); await page.waitForTimeout(500); const r = await page.evaluate(() => [...document.querySelectorAll('tbody input[type=checkbox]')].map(c => [c.disabled, c.checked])); await S('ui-all'); return { checked: r.filter(x => x[1]).length, disabledChecked: r.filter(x => x[0] && x[1]).length, enabled: r.filter(x => !x[0]).length, modal: await page.locator('.modal.show').allInnerTexts() }; });
  }
  if (part === 'detail') for (const id of [184, 185]) for (const b of ['Approve', 'Re-Approve', 'Reject', 'Add Score', 'View Breakdown']) {
    if (b === 'Approve' || page.dirty) await page.goto(`${LIST}/${id}`); page.dirty = false; const l = page.getByRole('button', { name: b, exact: true }).or(page.getByRole('link', { name: b, exact: true })); if (!await l.count()) { console.log(id, b, 'absent'); continue; } page.dirty = true;
    await step(id + ' ' + b, async () => { await l.first().click(); await page.waitForTimeout(700); await S(`ui-${id}-${b.replace(/\W/g, '')}`); return { modal: (await page.locator('.modal.show').allInnerTexts()).map(t => t.slice(0, 900)), fields: await page.locator('.modal.show').first().evaluate(m => [...m.querySelectorAll('input,textarea,select')].filter(e => e.name).map(e => e.type + ':' + e.name)).catch(() => []), blocked: page.blocked.splice(0) }; });
  }
  if (part === 'layout') {
  await step('500 page', async () => { const r = await page.goto(LIST + '/999999'); await S('ui-500'); return [r.status(), (await page.locator('body').innerText()).slice(0, 500)]; });
  await page.goto(LIST); for (const [w, h] of [[375, 812], [768, 1024], [1366, 768]]) { await page.setViewportSize({ width: w, height: h }); await page.waitForTimeout(400); await S('w' + w); await step('width ' + w, () => page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, table: (e => e && [e.scrollWidth, e.clientWidth, getComputedStyle(e).overflowX])(document.querySelector('.table-responsive')) }))); }
  }
  console.log([...new Set(page.log)]); await close();
})().catch(e => { console.error(e); process.exit(1); });
