\# KOACON 2027 – Abstract Submissions QA



\## Project Overview

QA testing and investigation of the Abstract Submissions module for KOACON 2027.



\## Tools Used

\- Playwright

\- JavaScript

\- Node.js

\- Chromium



\## Test Coverage

\- Submission list and pagination

\- Status and category filters

\- Search functionality

\- Excel export

\- File downloads

\- Bulk reviewer assignment

\- Approval and rejection dialogs

\- Scoring and score breakdown

\- Responsive layout

\- Browser console errors



\## Test Summary

\- Total checks: 44

\- Passed: 22

\- Failed: 12

\- Blocked: 10

\- Open bugs: 11

&#x20; - High: 1

&#x20; - Medium: 7

&#x20; - Low: 3



\## Important Findings

\- Uploaded identity documents may be accessible without signing in.

\- Search does not find attendee or reviewer names.

\- Score totals are inconsistent.

\- Excel export misses important columns.

\- Select All includes locked submissions.

\- Export button is missing on mobile screens.



\## Safety

Testing was read-only. Data-changing requests were blocked.

Private browser profiles, downloads and evidence files are excluded from Git.



\## Run Instructions

1\. Install dependencies using `npm install`.

2\. Run `npm run login`.

3\. Sign in manually in the browser.

4\. Run `node collect.js`.

5\. Run `node ui.js list`.



Run commands one at a time.



\## Detailed Report

See `KOACON-2027-abstract-submissions-QA-report.md`.



