# Admin Users page QA
1. `npm install`
2. `node open-login.js`, then sign in by hand in the window that opens and leave it open.
3. In a second terminal: `npx playwright test --trace off` (about 2 minutes, one request at a time).

Tests only send GET requests, so they cannot change site data. A failed test marks a site defect.
`downloads/` and `evidence/` hold personal details: keep them on this computer.
