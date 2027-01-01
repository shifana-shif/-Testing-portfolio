# KMTS 2027 Student Pass page QA report

Page: http://192.168.0.119:8000/student-pass
Date: 29 December 2026

The Student Pass page is **not ready to sign off**. One High-severity bug is still open: a valid phone number filled in by the browser is rejected. The confirmation step after payment is still untested. Every event date found is January 2027.

This is the same student form covered by the earlier registration test. The earlier student-form checks were run again, and 41 new cases were added for file types, connection failures, keyboard use, accessibility, coupons and content.

## Summary

| Measure | Result |
| --- | --- |
| Test cases | 74 |
| Executed | 66 |
| Passed | 52 |
| Failed | 14 |
| Blocked | 8 |
| Open bugs | 12 (1 High, 5 Medium, 6 Low): 6 known, 6 new |
| Grammar and wording items | 6 |
| Incorrect event dates or years | 0 |
| UI/UX issues | 4 (BUG-18, 20, 21, 22) |
| Console errors | 1 distinct script error, repeated while typing a phone number (BUG-04) |
| Network errors | None, apart from the failures simulated on purpose |
| Overall status | Not ready |

Two bugs each cover two failed cases, so 14 failures give 12 bugs. All 14 failures were reproduced in a second run. Every case is in [test-cases.csv](test-cases.csv).

**How it was tested:** Playwright with JavaScript, in a visible Chromium browser. Layout was checked at 1366, 768, 390 and 320 px wide, and on a phone held sideways (844 x 390). No real phone was used.

**Data created:** none. Order creation was intercepted, so this test added no registrations.

## Event date check

| Where | What it shows | Result |
| --- | --- | --- |
| Logo at the top | 22 & 23 Jan 2027, Le Méridien Kochi | Correct |
| Page title, heading and footer | Kerala Medical Travel Summit 2027 | Correct |
| Social share description | Le Méridien Kochi, 22 & 23 January 2027 | Correct |
| Confirmation page, ticket and email | Not reached | Blocked |

A hidden billing section contains the sample tax number `MCN2024GST2024`. Visitors cannot open it, and it is not an event date.

## Open bugs

The module is Student Pass registration for every bug. BUG-01 to BUG-12 keep their numbers from the registration report. BUG-17 onwards are new.

### BUG-01: Phone number filled in without typing is rejected

- **Severity:** High
- **Status:** Open (known)
- **Description:** The country code is added only when a key is pressed, so a number placed by browser autofill is refused.
- **Steps:** 1) Open the page. 2) Fill the phone field with 9605012345 without key presses. 3) Click Pay Now.
- **Expected:** The number is accepted, as it is when typed.
- **Actual:** "Please enter a valid phone number."
- **Evidence:** [SP-27](evidence/failures/SP-27.png). Autofill was simulated by the test tool. Please confirm once with a saved Chrome address.

### BUG-02: Inline errors show internal field names

- **Severity:** Medium
- **Status:** Open (known, now confirmed on all six typed fields)
- **Description:** Messages shown while filling in the form use code names instead of field labels.
- **Steps:** 1) Open the page. 2) Type a letter in each field, delete it, and move on.
- **Expected:** "The student name field is required."
- **Actual:** "The tickets 0 name field is required." The phone field says "The intl tickets 0 phone field is required."
- **Evidence:** [All six messages](evidence/inline-messages.png)

### BUG-04: Script error while typing a phone number

- **Severity:** Medium
- **Status:** Open (known)
- **Description:** The phone component calls a function that its helper file does not have.
- **Steps:** 1) Open the page with the browser console open. 2) Type a phone number.
- **Expected:** No script errors.
- **Actual:** "intlTelInputUtils.formatNumberAsYouType is not a function" is logged repeatedly.
- **Evidence:** [Console and network log](evidence/console-network.jsonl)

### BUG-05: "Visit Kerala Medical Travel Summit 2027 Website" goes nowhere

- **Severity:** Medium
- **Status:** Open (known)
- **Description:** The footer link has no destination.
- **Steps:** 1) Open the page. 2) Click the website link in the footer.
- **Expected:** The event website opens.
- **Actual:** The link address is "#".
- **Evidence:** [SP-56](evidence/failures/SP-56.png)

### BUG-06: Contact details look like placeholders

- **Severity:** Medium
- **Status:** Open (known)
- **Description:** Students who need help may have no working contact.
- **Steps:** 1) Open the page. 2) Look under Pay Using and Contact Us.
- **Expected:** The organiser's real phone number and email.
- **Actual:** 1234567899 and kmt@mo.com. Please confirm whether either is real.
- **Evidence:** [SP-57](evidence/failures/SP-57.png)

### BUG-12: Names and cities made only of digits or symbols are accepted

- **Severity:** Low
- **Status:** Open (known, partly fixed earlier)
- **Description:** The checks cover length only.
- **Steps:** 1) Enter "12345 !!!" as the name and "999" as the city. 2) Click Pay Now.
- **Expected:** Both are questioned.
- **Actual:** Neither gets an error.
- **Evidence:** [SP-19](evidence/failures/SP-19.png), [SP-20](evidence/failures/SP-20.png)

### BUG-17: A lost connection shows a technical error

- **Severity:** Medium
- **Status:** New
- **Description:** If the connection drops while the order is being created or a coupon is applied, students see raw code text. It does not say what to do next.
- **Steps:** 1) Fill in the form correctly. 2) Lose the connection as the order is created. For the coupon, go offline and click Apply Coupon.
- **Expected:** "We could not connect. Please check your internet connection and try again."
- **Actual:** "TypeError: Failed to fetch" above Pay Now, and "Error: TypeError: Failed to fetch" under the coupon box.
- **Evidence:** [SP-51](evidence/failures/SP-51.png), [SP-50](evidence/failures/SP-50.png). The connection loss was simulated.

### BUG-18: Page does not move to the field that needs correcting

- **Severity:** Low
- **Status:** New
- **Description:** After a rejected submission, a popup says to check all fields, but the page stays at the bottom. The student has to scroll up and search for the error.
- **Steps:** 1) Fill in everything except Student Name. 2) Scroll down and click Pay Now. 3) Close the popup.
- **Expected:** The page moves to Student Name.
- **Actual:** The page does not move, and the error is off screen.
- **Evidence:** [SP-42](evidence/failures/SP-42.png)

### BUG-19: ID size limit is described in two different units

- **Severity:** Low
- **Status:** New
- **Description:** The instructions say 5 MB, but the error uses kilobytes. The size is also checked only after the whole file has uploaded: a 20 MB file took 19 seconds to be refused in this test.
- **Steps:** 1) Choose a 5.5 MB image. 2) Click Pay Now.
- **Expected:** "The student ID must not be larger than 5 MB.", ideally as soon as the file is chosen.
- **Actual:** "The student ID field must not be greater than 5120 kilobytes."
- **Evidence:** [SP-37](evidence/failures/SP-37.png)

### BUG-20: "Including taxes" is hard to read

- **Severity:** Low
- **Status:** New
- **Description:** The small grey text on black has a contrast of 4.34:1, below the 4.5:1 accessibility minimum (WCAG AA).
- **Steps:** 1) Open the page. 2) Look under the price at the top right.
- **Expected:** Contrast of at least 4.5:1.
- **Actual:** 4.34:1
- **Evidence:** [SP-58](evidence/failures/SP-58.png)

### BUG-21: Coupon box has no label for screen readers

- **Severity:** Low
- **Status:** New
- **Description:** The box has only placeholder text, which disappears when typing starts.
- **Steps:** 1) Open the page. 2) Inspect the coupon box for a label.
- **Expected:** A label such as "Coupon code".
- **Actual:** No label.
- **Evidence:** [SP-59](evidence/failures/SP-59.png)

### BUG-22: Human check and payment bar are out of line with the form

- **Severity:** Low
- **Status:** New
- **Description:** On desktop, the human check starts 24 px to the left of the form fields, and the total in the payment bar starts 8 px to the left.
- **Steps:** 1) Open the page at 1280 px wide. 2) Scroll to the human check.
- **Expected:** The same left edge as the fields.
- **Actual:** Left edges at 449 px (fields), 425 px (human check) and 441 px (total).
- **Evidence:** [Human check](evidence/human-check.png)

## Grammar and wording

| Where | Existing text | Corrected text |
| --- | --- | --- |
| Inline errors | The tickets 0 name field is required. (and the same pattern in the other fields) | The student name field is required. |
| Inline email error | The tickets 0 email format is invalid. | Please enter a valid email address. |
| ID size error | The student ID field must not be greater than 5120 kilobytes. | The student ID must not be larger than 5 MB. |
| ID field label | Upload ID | Upload Student ID, to match the error messages |
| Empty coupon error | Code '' is not valid. | Please enter a coupon code. |
| Default error in the page code, not seen on screen | Some error occured | An error occurred |

The first two and the last were already in the registration report. The technical message in BUG-17 also needs rewording.

## Blocked tests

| Case | Not verified | What it needs |
| --- | --- | --- |
| SP-67 | Firefox | Playwright's Firefox does not start on this computer |
| SP-68 | Safari engine | Playwright's WebKit is missing system files on this computer |
| SP-69 | Success and confirmation message | A completed Razorpay test payment |
| SP-70 | Event date on the confirmation page, ticket and email | A completed Razorpay test payment |
| SP-71 | Registered details saved correctly | A completed payment and admin access |
| SP-72 | Duplicate email is prevented | A completed Razorpay test payment |
| SP-73 | Duplicate mobile number is prevented | A completed Razorpay test payment |
| SP-74 | A valid coupon lowers the total correctly | A working test coupon code |

The form has no password, dropdown or checkbox fields, apart from the phone country list, which works.

## Suggestions, not bugs

- Two-letter names such as "Om" are refused because the minimum is three letters. Consider allowing two.
- Use email and telephone field types, so phones show the right keyboard.
- Turn off the developer toolbar and replace the Cloudflare human-check test key before launch.

## What works

- All seven fields are required, and an empty form shows an error under each one.
- Invalid emails, invalid phone numbers, text that is too short and text over 255 characters are rejected.
- JPG, PNG and WebP IDs are accepted. GIF, SVG, renamed PDF and oversized files are refused.
- Accented and Malayalam names and a UAE phone number are accepted.
- Details and the chosen file stay in the form after an error.
- Double-clicking Pay Now sends only one order request.
- An expired session is retried automatically, and a server error shows a clear message (both simulated).
- All prices agree: ₹1,694.92 plus ₹305.08 GST equals ₹2,000.00.
- Policy links work, and nothing is cut off at the five screen sizes.
