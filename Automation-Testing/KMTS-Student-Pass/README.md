# KMTS 2027 Student Pass tests

- `npm test` runs all 74 cases in a visible browser, one at a time. The site stalled earlier when it received parallel requests.
- Set `HEADLESS=1` to hide the browser, `EVIDENCE=<folder>` to keep a run apart, and `OTHER_BROWSERS=1` to include Firefox and WebKit.
- Order creation is intercepted, so running the tests never registers anyone.
- `evidence/` holds the full run and `evidence-recheck/` the second run of the failed cases.
