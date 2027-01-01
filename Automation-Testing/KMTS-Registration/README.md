# KMTS 2027 registration tests

Runs in a visible browser, one test at a time (the site stalled when it received parallel requests).

- `npm test` runs everything. Set `HEADLESS=1` to hide the browser. `npm run report` opens the last report.
- `test-cases.csv` lists all 75 cases with the first-test and retest results (29 December 2026).
- `evidence/` holds the first test. `evidence-retest/` holds the retest. Set `EVIDENCE=<folder>` to keep a new run apart.
- The suite intercepts order creation, so rerunning it never registers anyone.
- `submit-once.js` sent the single test registration. It will not send another while `evidence/submission.json` exists.
