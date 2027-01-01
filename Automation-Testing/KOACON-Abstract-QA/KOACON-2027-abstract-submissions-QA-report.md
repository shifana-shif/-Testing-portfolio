# KOACON 2027: Abstract Submissions QA report

Page: http://192.168.0.119:8001/tenant/abstract/submissions
Date: 29 December 2026. Browser: Chromium, driven by Playwright (JavaScript).

**Status: not ready to sign off.** The list, filters and export counts are right. There are 11 bugs (1 high, 7 medium, 3 low). Uploading and email sending are not tested yet.

| Checks | Passed | Failed | Blocked |
|---|---|---|---|
| 44 | 22 | 12 | 10 |

Nothing was submitted, approved, rejected, assigned, scored, uploaded or emailed. The test browser blocked every request that could change data.

## Not tested yet

- **Uploads.** This page has no upload button; files come from the attendee's side. All open categories passed their end date (15 or 25 December), so a new submission may be refused. An accepted submission has a Final Upload section (Full Text and PPT).
- **Emails.** The Approve and Reject dialogs say an email goes to the attendee. Sending was not tried.

## File types already stored

From the export. This shows what was accepted in the past, not that uploading works today.

| Field | Types found |
|---|---|
| Bonafide Certificate | pdf 52, jpg 1, png 1 |
| Age Proof | pdf 105, jpg 18, jpeg 8, png 5 |
| Case Submission PPT | pptx 23, ppt 1, pptm 1, pdf 1 |
| Manuscript | docx 40, pdf 31, png 2, pptx 2 |
| Compatible Case | pdf 14, docx 12 |

No video file is in any exported field, although there is a Video Presentation category with 18 submissions. Please confirm whether images and slides should be allowed as a manuscript, a PDF as a PPT, and how videos should be sent.

## Bugs

All are open. Module: Abstract Submissions.

### AB-01: Uploaded files open without signing in

- **Severity:** High
- **Steps:** Copy an Age Proof link from the export and request it with no sign-in.
- **Expected:** The file is refused without a sign-in.
- **Actual:** The storage server answered 200 for both links tried: one on the test storage, one on the live storage (app-koa-prod). Only headers were requested; no real person's file was opened. These are identity documents, so anyone with a link can open them.
- **Evidence:** export-all file, columns Bonafide Certificate to Compatible Case

### AB-02: Search does not find people

- **Severity:** Medium
- **Steps:** Search for the full or part name of an attendee on page 1, or a co-author or reviewer name.
- **Expected:** The matching submissions are listed.
- **Actual:** "No results found". Title words work. The box only says "Search…", so nobody is told it is title-only.
- **Evidence:** evidence/list.json

### AB-03: Same score shown out of 10 in one place and out of 20 in another

- **Severity:** Medium
- **Steps:** Compare submission 163 in the list, its detail page and the export.
- **Expected:** One total everywhere.
- **Actual:** List: 5.30 / 10.00. Detail page and export: 5.30 / 20.00. Both reviewers scored out of 10, so 20 makes the paper look half as good.
- **Evidence:** Submission 163

### AB-04: Average counts reviewers who are no longer assigned

- **Severity:** Medium
- **Steps:** Open submission 184 and its export row.
- **Expected:** The average and status come from the assigned reviewers.
- **Actual:** Assigned: sherin and diya, both "Not scored". The score still shows 14.90 / 20.00 from two other reviewers, while the status says Not Scored.
- **Evidence:** Submission 184, evidence/ui-184-ViewBreakdown.png

### AB-05: Export leaves out main columns

- **Severity:** Medium
- **Steps:** Export as Excel and compare with the page.
- **Expected:** Status, category, attendee category, co-authors and submitted date are included.
- **Actual:** None of the five is in the file. With a status filter, the file does not show which status it holds.
- **Evidence:** downloads/export-all__abstract-submissions.xlsx

### AB-06: Bad links show a raw code error page

- **Severity:** Medium
- **Steps:** Open /tenant/abstract/submissions/999999, or add ?filter[foo]=1.
- **Expected:** A normal "not found" page.
- **Actual:** Error 500. The first shows source code and file paths. Make sure debug mode is off on the live site.
- **Evidence:** evidence/ui-500.png

### AB-07: Select all also ticks locked rows

- **Severity:** Medium
- **Steps:** On page 1, click the top checkbox.
- **Expected:** Only the 12 available rows are ticked.
- **Actual:** All 20 are ticked, including 8 locked accepted ones. Not tested: whether Assign would then change them.
- **Evidence:** evidence/ui-all.png

### AB-08: Rejection remark is pre-filled with the approval remark

- **Severity:** Medium
- **Steps:** Open accepted submission 185 and click Reject.
- **Expected:** The remark box is empty.
- **Actual:** It already holds "nice". The dialog says the remark goes in the email, so a rejection could be sent with praise.
- **Evidence:** evidence/modal-reject-185.png

### AB-09: Script errors, and the selected-row counter is missing

- **Severity:** Low
- **Steps:** Open the list with the browser console open, then tick rows.
- **Expected:** No errors, and a count of ticked rows.
- **Actual:** "persist is not defined", "Cannot redefine property: $persist" and "Cannot read properties of null (reading 'style')". The code looks for a counter that is not on the page. The Alpine and persist scripts load twice, which probably causes the first two.
- **Evidence:** evidence/list.json

### AB-10: Wording mistakes

- **Severity:** Low
- **Steps:** Read the dialogs.
- **Expected:** Correct wording.
- **Actual:** See the wording table.
- **Evidence:** evidence/modal-reject-184.png

### AB-11: Export button not shown on a phone

- **Severity:** Low
- **Steps:** Open the list at 375 px wide.
- **Expected:** Export as Excel is available.
- **Actual:** The other buttons show but Export does not.
- **Evidence:** evidence/w375.png

## Wording (AB-10)

| Now | Suggested |
|---|---|
| Do you want to reject the the abstract | Do you want to reject the abstract |
| This will be included in the reject mail to the attendee. | This will be included in the rejection email to the attendee. |
| This will be included in the approve mail to the attendee. | This will be included in the approval email to the attendee. |
| The reviewer ids field is required. | Please select at least one reviewer. |
| This selected abstract is already assigned to … | The selected abstract is already assigned to … |

## Dates

The event year reads 2027. Submission dates are in November and December 2026, which fits real submissions, and the 2026 copyright year is not an event date. No event month or day appears on the pages checked. Date styles differ: 16/12/2026 in the list, Dec 28, 2026 03:32 PM under Final Upload.

## Suggestions, not bugs

- Most pages took 3 to 9 seconds to load, the slowest 12. Check this on the live server.
- Nine pairs of submissions have the same title and attendee. Check whether they are duplicates.
- Scoring criteria named "results", "5 mark" and "nn", with the description "abcdefghijk", look like leftover test text.

## All checks

| # | Check | Result | Note |
|---|---|---|---|
| 1 | Page needs a sign-in and opens after it | Pass |  |
| 2 | All 160 submissions reachable over 8 pages, none repeated | Pass |  |
| 3 | Status filters (4) | Pass | 151 under review, 9 accepted, 0 waiting, 0 rejected; adds up to 160 |
| 4 | Category filters (7) | Pass | 21+36+8+18+36+20+21 = 160 |
| 5 | Attendee category filters (6) | Pass | 3+79+5+73 = 160 |
| 6 | Scoring filters (3) add up | Pass | 158+1+1 = 160 |
| 7 | Two and three filters together | Pass | 3 and 18 rows |
| 8 | Search by title word, any letter case, extra spaces | Pass | 11 rows each time |
| 9 | Search keeps the chosen filter | Pass |  |
| 10 | Search with no match shows a clear message | Pass |  |
| 11 | Search by attendee, co-author or reviewer name | Fail | AB-02 |
| 12 | View more / View less on long titles | Pass |  |
| 13 | Export opens and row counts match (all, accepted, search, no results) | Pass | 160, 9, 11, 0 |
| 14 | Export has the main page columns | Fail | AB-05 |
| 15 | Download Files zip (Compatible Case) | Pass | Zip starts after about 23 seconds; contents not opened |
| 16 | Submission PDF download | Pass | Test entry only |
| 17 | Uploaded final full text opens | Pass | Test entry only |
| 18 | File links need a sign-in | Fail | AB-01 |
| 19 | Unknown submission number is handled | Fail | AB-06 |
| 20 | Unknown filter name is handled | Fail | AB-06 |
| 21 | Bulk Assign is off until a row is ticked | Pass |  |
| 22 | Warning when a submission already has reviewers | Pass |  |
| 23 | Bulk assign with no reviewer chosen is stopped | Pass | Wording: AB-10 |
| 24 | Select all skips locked rows | Fail | AB-07 |
| 25 | Selected-row counter shows | Fail | AB-09 |
| 26 | Approve dialog opens | Pass | Not submitted |
| 27 | Reject dialog wording and contents | Fail | AB-08, AB-10 |
| 28 | Score dialog and score breakdown open | Pass | Not submitted |
| 29 | Score is out of the same total everywhere | Fail | AB-03 |
| 30 | Average uses the assigned reviewers | Fail | AB-04 |
| 31 | No page errors in the browser console | Fail | AB-09 |
| 32 | Layout at tablet and laptop widths | Pass | The table scrolls sideways |
| 33 | Export button on a 375 px phone screen | Fail | AB-11 |
| 34 | Event year reads 2027 on the pages checked | Pass |  |
| 35 | PPT upload | Blocked | Needs a test attendee and an approved test address |
| 36 | Image upload | Blocked | Needs a test attendee and an approved test address |
| 37 | Video upload | Blocked | Needs a test attendee and an approved test address |
| 38 | PDF and Word upload | Blocked | Needs a test attendee and an approved test address |
| 39 | Wrong type, oversized and empty file | Blocked | Needs a test attendee and an approved test address |
| 40 | Email after a submission | Blocked | Needs a test attendee and an approved test address |
| 41 | Approval email | Blocked | Needs a test attendee and an approved test address |
| 42 | Rejection email | Blocked | Needs a test attendee and an approved test address |
| 43 | Reviewer assignment email | Blocked | Needs a test attendee and an approved test address |
| 44 | Save a score | Blocked | Needs a test attendee and an approved test address |

## Running again

`node open-login.js`, sign in by hand, then `node collect.js` and `node ui.js list` (also `detail` and `layout`). Run one at a time. `downloads/` and `evidence/` hold personal details, so keep them on this computer.
