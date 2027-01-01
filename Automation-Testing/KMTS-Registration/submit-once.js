// Sends exactly ONE clearly-labelled test registration, stops at the payment window. Never pays.
const { chromium } = require('@playwright/test'); const fs = require('fs');
const LOCK = 'evidence/submission.json'; if (fs.existsSync(LOCK)) { console.log('Already submitted once; not repeating.'); process.exit(0); }
(async () => {
  const t0 = Date.now(), log = (...a) => console.log(((Date.now() - t0) / 1000).toFixed(1), ...a);
  const b = await chromium.launch({ headless: false }); const p = await b.newPage({ viewport: { width: 1280, height: 900 } }); p.setDefaultTimeout(10000);
  const dialogs = [], errors = []; p.on('dialog', d => { dialogs.push(d.message()); d.accept(); });
  p.on('console', m => m.type() === 'error' && errors.push(m.text().slice(0, 200))); p.on('response', r => r.status() >= 400 && errors.push(r.status() + ' ' + r.url().slice(0, 120)));
  await p.goto('http://192.168.0.119:8000/student-pass', { waitUntil: 'load', timeout: 50000 }); await p.waitForFunction(() => window.intlTelInputUtils);
  if (!fs.existsSync('fixtures/test-id.png')) { const q = await b.newPage({ viewport: { width: 480, height: 300 } }); await q.setContent('<body style="font:24px sans-serif;padding:40px"><b>QA TEST - NOT A REAL ID</b><p>QA Test Student</p></body>'); await q.screenshot({ path: 'fixtures/test-id.png' }); await q.close(); }
  const t = n => p.locator(`[name="tickets[0][${n}]"]`);
  await t('name').fill('QA Test Student'); await t('email').fill('qa.kmts.test@example.com');
  await p.locator('#tickets-container .iti input:visible').first().pressSequentially('9605012345', { delay: 30 });
  await t('college').fill('QA Test College'); await t('course').fill('QA Test Course'); await t('city').fill('Kochi'); await t('organization_id_picture').setInputFiles('fixtures/test-id.png');
  await p.waitForFunction(() => document.querySelector('[name="cf-turnstile-response"]')?.value, null, { timeout: 15000 }).then(() => log('human check completed by itself'), () => log('human check NOT completed'));
  const v = p.waitForResponse('**/ticket-details-validate'), o = p.waitForResponse('**/create-order', { timeout: 40000 });
  await p.locator('#pay-now-cta button').click(); log('validate', (await (await v).text()).slice(0, 300));
  const r = await o; const txt = await r.text(); let j = {}; try { j = JSON.parse(txt); } catch {}
  const k = j.checkout_options?.key || ''; const safe = JSON.parse(JSON.stringify(j)); if (k) safe.checkout_options.key = k.slice(0, 9) + '***';
  fs.writeFileSync(LOCK, JSON.stringify({ at: new Date().toISOString(), status: r.status(), response: safe }, null, 1)); log('create-order', r.status(), JSON.stringify(safe).slice(0, 1500));
  await p.waitForTimeout(6000); await p.screenshot({ path: 'evidence/payment-window.png' });
  log('banner', await p.locator('.error-message:visible').allInnerTexts(), 'dialogs', dialogs, 'errors', errors, 'url', p.url()); await b.close();
})().catch(e => { console.error('FAIL', e.message.slice(0, 500)); process.exit(1); });
