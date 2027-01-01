// Read-only pass over the list: every page, every filter, searches, export. One request at a time.
const { attach, LIST } = require('./helpers/app'); const fs = require('fs');
const read = p => p.evaluate(() => { const t = document.querySelector('table'); const x = e => e ? e.innerText.replace(/\s+/g,' ').trim() : '';
  return { heads: t ? [...t.querySelectorAll('thead th')].map(x) : [], rows: t ? [...t.querySelectorAll('tbody tr')].filter(r => r.querySelector('a[href*="/abstract/submissions/"]')).map(r => ({ id: r.querySelector('a[href*="/abstract/submissions/"]').href.match(/submissions\/(\d+)/)[1], c: [...r.cells].map(x) })) : [],
  empty: t && !t.querySelector('tbody a[href*="/abstract/submissions/"]') ? x(t.tBodies[0]) : (t ? '' : x(document.querySelector('.page-body'))),
  footer: (document.body.innerText.match(/Showing[\s\S]*?results/)||[''])[0].replace(/\s+/g,' '), applied: x(document.querySelector('.page-header')).slice(0,300),
  next: [...document.querySelectorAll('.pagination a')].find(a => /next/i.test(a.innerText))?.href, exp: [...document.querySelectorAll('a')].find(a => /Export as Excel/.test(a.innerText))?.href }; });
(async () => {
  const { page, close } = await attach(); const out = {};
  const all = async (k, u) => { const t0 = Date.now(); let r = await page.goto(u); let s = await read(page); const first = { status: r.status(), ms: Date.now()-t0, ...s, footers: [s.footer] }; let n = 1;
    while (s.next && !s.next.endsWith('#') && n < 20) { await page.goto(s.next); s = await read(page); first.rows.push(...s.rows); first.footers.push(s.footer); n++; }
    first.pages = n; out[k] = first; const ids = first.rows.map(r => r.id); console.log(k, '|', first.status, first.ms+'ms', 'rows', ids.length, 'unique', new Set(ids).size, 'pages', n, '|', first.footers[0], '|', first.empty.slice(0,100), '|', first.applied.slice(0,110)); };
  await all('all', LIST);
  const links = await page.evaluate(() => [...document.querySelectorAll('a[href*="filter%5B"]')].map(a => [a.innerText.trim()||a.textContent.trim(), a.href]));
  await page.goto(LIST);
  const fl = await page.evaluate(() => [...document.querySelectorAll('a[href*="submissions?filter%5B"]')].map(a => [a.textContent.trim().replace(/\s+/g,' '), a.href]));
  for (const [n, h] of fl) await all('F:' + n, h);
  await all('combo', LIST + '?filter[status]=accepted&filter[category_id]=8');
  await all('combo3', LIST + '?filter[status]=under-review&filter[category_id]=8&filter[attendee_category]=3');
  for (const q of ['Prabhanand Ep', 'prabh', 'humerus', 'HUMERUS', ' humerus ', 'BIBU GEORGE', 'diya', 'zzz-no-such', '%', "o'x", '185', 'Free poster']) await all('S:' + q, LIST + '?search=' + encodeURIComponent(q));
  await all('S+F', LIST + '?search=humerus&filter[status]=accepted');
  await all('badfilter', LIST + '?filter[status]=nonsense'); await all('badfilterkey', LIST + '?filter[foo]=1');
  await all('page999', LIST + '?page=999'); await all('page-x', LIST + '?page=abc');
  const r = await page.goto(LIST + '/999999'); out.missing = r.status(); console.log('missing id', r.status());
  for (const [k, u] of [['export-all', LIST], ['export-accepted', LIST + '?filter[status]=accepted'], ['export-search', LIST + '?search=humerus'], ['export-empty', LIST + '?search=zzz-no-such']]) {
    await page.goto(u); const h = (await read(page)).exp; const d = page.waitForEvent('download', { timeout: 60000 }).catch(e => null);
    const nav = page.locator('a', { hasText: 'Export as Excel' }).click(); const g = await d; await nav.catch(() => {});
    if (g) { await g.saveAs(`downloads/${k}__${g.suggestedFilename()}`); console.log(k, h, g.suggestedFilename()); } else console.log(k, h, 'NO DOWNLOAD', page.url());
  }
  out.log = page.log; fs.writeFileSync('evidence/list.json', JSON.stringify(out, null, 1));
  console.log([...new Set(page.log)]); await close();
})().catch(e => { console.error(e); process.exit(1); });
