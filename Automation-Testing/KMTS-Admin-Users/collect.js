// Reads every page of every tab and downloads each tab's export once, so the
// tests can compare them without loading the site again.
const { TABS, attach, listUrl, all, exportFile } = require('./helpers/admin'); const fs = require('fs');
module.exports = async () => {
  const page = await attach(); const out = {};
  for (const [tab, st] of Object.entries(TABS)) out[tab] = { list: await all(page, listUrl(st)), ex: await exportFile(page, st) };
  fs.writeFileSync('evidence/data.json', JSON.stringify(out)); await page.close();
};
