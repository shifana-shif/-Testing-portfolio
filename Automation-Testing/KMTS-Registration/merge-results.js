// Combines the full run with later rechecks (a later run of a case replaces the earlier one).
const fs = require('fs'); const out = {};
const walk = (s) => { (s.suites || []).forEach(walk); (s.specs || []).forEach((x) => { const [, id, title] = x.title.match(/^(TC-\d+) (.*)$/); const r = x.tests[0].results.at(-1)?.status; out[id] = { title, status: r === 'passed' ? 'Passed' : r === 'skipped' || !r ? 'Blocked' : 'Failed' }; }); };
['full', 'recheck', 'recheck2', 'recheck3'].forEach((n) => JSON.parse(fs.readFileSync(`evidence/results-${n}.json`)).suites.forEach(walk));
const rows = Object.entries(out).sort(); fs.writeFileSync('test-cases.csv', '\ufeffCase,Test,Status\n' + rows.map(([i, r]) => `${i},"${r.title.replace(/"/g, '""')}",${r.status}`).join('\n'));
const c = {}; rows.forEach(([, r]) => (c[r.status] = (c[r.status] || 0) + 1)); console.log(rows.length, c, rows.filter(([, r]) => r.status === 'Failed').map(([i]) => i).join(' '));
