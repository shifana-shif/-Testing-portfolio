# KMTS 2027 registration QA report

29 December 2026

The retest on 29 December 2026 found 9 of the 16 bugs fixed, 1 partly fixed and 6 still open. The module is **not ready to sign off**: the High-severity phone bug (BUG-01) remains, and everything after payment is untested. Every event date found is January 2027.

## Summary

| Measure | First test | Retest |
| --- | --- | --- |
| Test cases | 75 | 75 |
| Executed | 70 | 70 |
| Passed | 50 | 60 |
| Failed | 20 | 10 |
| Blocked | 5 | 5 |
| Bugs open | 16 (1 High, 7 Medium, 8 Low) | 7 (1 High, 5 Medium, 1 Low) |
| Grammar and wording items open | 12 | 9 |
| Incorrect event dates or years | 0 | 0 |
| Console errors | 1 distinct script error | Same error, still present |
| Network errors | No 4xx or 5xx responses | No 4xx or 5xx responses |
| Overall status | Not ready | Not ready: fix BUG-01, then test the steps after payment |

Several failed cases share one bug, and some are wording items, so failed cases and bugs do not match one to one. No new bugs were found in the retest. Every case and its result is in [test-cases.csv](test-cases.csv).

**Tested:** the category page, all five ticket forms, the three policy pages, and layouts at 1366, 768, 390 and 320 px. Tests ran in a visible Chromium browser on 29 December 2026. Other browsers and real phones were not tested.

**Data created:** one labelled test order, `order_UHkqzk6d8CQv0w`, for "QA Test Student". It was left unpaid at the Razorpay test-mode window. All other order requests were intercepted before reaching the site.

## Retest results

| Bug | Severity | Status | Retest result |
| --- | --- | --- | --- |
| BUG-01 | High | Open | Still rejected. The message is now "Please enter a valid phone number.", although the number is valid. |
| BUG-02 | Medium | Open | The same "tickets 0" messages appear for name, email and city. |
| BUG-03 | Medium | Fixed | The City error disappears once a valid city is entered. |
| BUG-04 | Medium | Open | The same script error is logged while typing. |
| BUG-05 | Medium | Open | The link address is still "#". |
| BUG-06 | Medium | Open | The same phone number and email are shown. |
| BUG-07 | Medium | Fixed | Clicking "Student Name" moves the cursor to the field. |
| BUG-08 | Medium | Open | The sentence is unchanged. |
| BUG-09 | Low | Fixed | The message is now "Please enter a valid phone number." |
| BUG-10 | Low | Fixed | The flag stays centred when the error is shown. |
| BUG-11 | Low | Fixed | Subtotal and GST add up to the Total on all five forms. |
| BUG-12 | Low | Partly fixed | "qa@example" is now rejected. The name "12345 !!!" and city "999" are still accepted. |
| BUG-13 | Low | Fixed | The page now loads in standards mode. |
| BUG-14 | Low | Fixed | The whole footer can be seen above the bar. |
| BUG-15 | Low | Fixed | It now reads "Razorpay Payment Gateway". |
| BUG-16 | Low | Fixed | It now reads "Le Méridien Kochi, 22 & 23 January 2027". |

## Event date check

No incorrect event month or year was found.

| Where | What it shows | Result |
| --- | --- | --- |
| Logo on the category page and ticket forms | 22 & 23 Jan 2027, Le Méridien Kochi | Correct |
| Page titles, headings and footer | Kerala Medical Travel Summit 2027 | Correct |
| Social share description | 22 & 23 January 2027 | Correct |
| Terms, refund and privacy pages | Kerala Medical Travel Summit 2027, with no day or month | Correct year |
| Confirmation page, ticket and email | Not reached | Blocked |

"Act, 2000" and "Rules, 2011" in the Terms are names of laws, not event dates. A billing section that visitors cannot open contains the sample tax number `MCN2024GST2024`; it is not an event date either.

## Blocked tests

These need a completed payment. No payment details were entered.

| Case | Not verified |
| --- | --- |
| TC-71 | Success and confirmation message |
| TC-72 | Event date on the confirmation page, ticket and email |
| TC-73 | Registered details saved correctly (also needs admin access) |
| TC-74 | Duplicate email is prevented |
| TC-75 | Duplicate mobile number is prevented |

The form has no password or confirm-password fields, so those checks do not apply.

## Bug reports

The module is Registration for every bug. "Actual" and the evidence describe the first test; "Retest" gives the current result.

### BUG-01: Phone number filled in without typing is rejected

- **Severity:** High
- **Status:** Open
- **Retest:** Still rejected. The message is now "Please enter a valid phone number.", although the number is valid.
- **Description:** The form only adds the country code when a key is pressed. A number placed there by browser autofill is sent without it.
- **Steps:** 1) Open /student-pass. 2) Fill the phone field with 9605012345 without key presses. 3) Click Pay Now.
- **Expected:** The valid number is accepted, as it is when typed.
- **Actual:** The field shows a green tick, then the error "Missing or invalid default region."
- **Evidence:** [TC-34](evidence/failures/TC-34.png). Autofill was simulated by the test tool; please confirm once with a saved Chrome address.

### BUG-02: Inline errors show internal field names

- **Severity:** Medium
- **Status:** Open
- **Retest:** The same "tickets 0" messages appear for name, email and city.
- **Description:** Messages shown while filling in the form use code names instead of the field labels.
- **Steps:** 1) Open /student-pass. 2) Enter "ab" as the name and "abc" as the email. 3) Leave each field.
- **Expected:** "The student name must be at least 3 characters."
- **Actual:** "The tickets 0 name must be at least 3 characters." and "The tickets 0 email format is invalid."
- **Evidence:** [TC-12](evidence/failures/TC-12.png)

### BUG-03: Old error stays after the field is corrected

- **Severity:** Medium
- **Status:** Fixed
- **Retest:** The City error disappears once a valid city is entered.
- **Description:** Errors from Pay Now stay until the next submission, so a field can look right and wrong together.
- **Steps:** 1) Click Pay Now on an empty student form. 2) Enter "Kochi" in City. 3) Leave the field.
- **Expected:** The City error disappears.
- **Actual:** City shows a green tick and "The city field is required."
- **Evidence:** [TC-11](evidence/failures/TC-11.png)

### BUG-04: Script error on each key press in the phone field

- **Severity:** Medium
- **Status:** Open
- **Retest:** The same script error is logged while typing.
- **Description:** The phone component is version 19.5.7, but it loads its helper file from version 18.2.1.
- **Steps:** 1) Open /student-pass with the browser console open. 2) Type a phone number.
- **Expected:** No script errors.
- **Actual:** "intlTelInputUtils.formatNumberAsYouType is not a function" is logged while typing.
- **Evidence:** [TC-36](evidence/failures/TC-36.png), [console and network log](evidence/console-network.jsonl)

### BUG-05: "Visit Kerala Medical Travel Summit 2027 Website" goes nowhere

- **Severity:** Medium
- **Status:** Open
- **Retest:** The link address is still "#".
- **Description:** The footer link has no destination.
- **Steps:** 1) Open /auth/register. 2) Click the website link in the footer.
- **Expected:** The event website opens.
- **Actual:** The link address is "#", so the visitor stays on the page.
- **Evidence:** [TC-05](evidence/failures/TC-05.png)

### BUG-06: Contact details look like placeholders

- **Severity:** Medium
- **Status:** Open
- **Retest:** The same phone number and email are shown.
- **Description:** Visitors who need help may have no working contact.
- **Steps:** 1) Open /auth/register. 2) Look under Contact Us.
- **Expected:** The organiser's real phone number and email.
- **Actual:** 1234567899 and kmt@mo.com. Please confirm whether either is real.
- **Evidence:** [Category page](evidence/layout-auth-register-desktop.png)

### BUG-07: Field labels are not connected to their fields

- **Severity:** Medium
- **Status:** Fixed
- **Retest:** Clicking "Student Name" moves the cursor to the field.
- **Description:** Text fields have an empty id, so labels do not point to them. This affects screen-reader users.
- **Steps:** 1) Open /student-pass. 2) Click the label "Student Name".
- **Expected:** The cursor moves to the name field.
- **Actual:** Nothing is focused.
- **Evidence:** [TC-37](evidence/failures/TC-37.png)

### BUG-08: Governing-law clause is incomplete

- **Severity:** Medium
- **Status:** Open
- **Retest:** The sentence is unchanged.
- **Description:** The Terms do not say which courts have jurisdiction.
- **Steps:** 1) Open /terms-and-conditions. 2) Read section 11.
- **Expected:** The sentence names the courts.
- **Actual:** "All disputes shall be subject to the exclusive jurisdiction."
- **Evidence:** [Terms page](evidence/terms-and-conditions.png)

### BUG-09: Phone error contains developer wording

- **Severity:** Low
- **Status:** Fixed
- **Retest:** The message is now "Please enter a valid phone number."
- **Description:** A technical message is shown to visitors.
- **Steps:** 1) Open /student-pass. 2) Type 123 as the phone number. 3) Click Pay Now.
- **Expected:** "Please enter a valid phone number."
- **Actual:** "The phone field doesn't seem to contain a valid phone number. Missing or invalid default region."
- **Evidence:** [TC-28](evidence/failures/TC-28.png)

### BUG-10: Country flag moves over the phone error

- **Severity:** Low
- **Status:** Fixed
- **Retest:** The flag stays centred when the error is shown.
- **Description:** The flag slides down when an error appears below the phone field.
- **Steps:** 1) Open /student-pass. 2) Trigger the two-line phone error from BUG-09.
- **Expected:** The flag stays centred in the field.
- **Actual:** The flag drops and covers the start of the error text.
- **Evidence:** [TC-34](evidence/failures/TC-34.png)

### BUG-11: Price breakdown is one paisa out

- **Severity:** Low
- **Status:** Fixed
- **Retest:** Subtotal and GST add up to the Total on all five forms.
- **Description:** Rounding makes two order summaries not add up.
- **Steps:** 1) Open /student-pass, then /summit-premium. 2) Add Subtotal and GST.
- **Expected:** The sum equals the Total.
- **Actual:** Student Pass adds up to ₹2,000.01 against ₹2,000.00. Summit Premium adds up to ₹14,999.99 against ₹15,000.00. The totals match the advertised prices.
- **Evidence:** [TC-41](evidence/failures/TC-41.png), [TC-43](evidence/failures/TC-43.png)

### BUG-12: Implausible names, cities and emails are accepted

- **Severity:** Low
- **Status:** Partly fixed
- **Retest:** "qa@example" is now rejected. The name "12345 !!!" and city "999" are still accepted.
- **Description:** The checks cover length and basic format only.
- **Steps:** 1) Open /student-pass. 2) Enter "12345 !!!" as the name, "999" as the city and "qa@example" as the email. 3) Click Pay Now.
- **Expected:** Each value is questioned.
- **Actual:** None of the three gets an error.
- **Evidence:** [TC-18](evidence/failures/TC-18.png), [TC-26](evidence/failures/TC-26.png), [TC-27](evidence/failures/TC-27.png)

### BUG-13: Styles appear before the page's DOCTYPE

- **Severity:** Low
- **Status:** Fixed
- **Retest:** The page now loads in standards mode.
- **Description:** This puts browsers into an old compatibility mode, which can cause layout differences.
- **Steps:** 1) Open /auth/register. 2) Run `document.compatMode` in the console.
- **Expected:** CSS1Compat
- **Actual:** BackCompat
- **Evidence:** [TC-07](evidence/failures/TC-07.png)

### BUG-14: Pay Now bar hides the end of the page on phones

- **Severity:** Low
- **Status:** Fixed
- **Retest:** The whole footer can be seen above the bar.
- **Description:** The fixed bar covers the last footer item.
- **Steps:** 1) Open /student-pass at 390 px width. 2) Scroll to the bottom.
- **Expected:** The whole footer can be seen.
- **Actual:** The Conference Prime logo and link stay behind the bar.
- **Evidence:** [Mobile page bottom](evidence/mobile-bottom.png)

### BUG-15: Payment provider name is misspelled

- **Severity:** Low
- **Status:** Fixed
- **Retest:** It now reads "Razorpay Payment Gateway".
- **Description:** The capitalisation differs from the provider's own logo on the same page.
- **Steps:** 1) Open any ticket form. 2) Look under Pay Using.
- **Expected:** Razorpay
- **Actual:** RazorPay
- **Evidence:** [Student form](evidence/empty-form.png)

### BUG-16: Social share description has missing spaces

- **Severity:** Low
- **Status:** Fixed
- **Retest:** It now reads "Le Méridien Kochi, 22 & 23 January 2027".
- **Description:** This text can appear when the link is shared.
- **Steps:** 1) Open /auth/register. 2) View the page source and find `og:description`.
- **Expected:** Le Méridien Kochi, 22 & 23 January 2027
- **Actual:** Le Méridien Kochi,22,23 January 2027
- **Evidence:** page source, TC-56

## Grammar and wording

These nine items are still open. The Razorpay name, share description and phone error have been corrected.

| Page | Existing text | Corrected text |
| --- | --- | --- |
| Student form | The tickets 0 name must be at least 3 characters. | The student name must be at least 3 characters. |
| Student form | The tickets 0 email format is invalid. | Please enter a valid email address. |
| Category page, Summit Premium | B2B access, stall entry, 2 lunches + evening tea + dinner, 2-day cultural event access. | B2B access, stall entry, 2 lunches, evening tea, dinner and 2-day cultural programme access. |
| Category page, Summit Plus | Cultural program (1 day) | Cultural programme (1 day), to match "Organisation" and the Summit Premium text |
| Category page, Stall Entry Only | Stall entry only | Access to the exhibition stalls only. |
| Terms, section 1 | Online payment platform charges shall attract transaction processing fees which will reflect on the payment page | Online payments may incur transaction processing fees, which will be shown on the payment page. |
| Terms, section 11 | All disputes shall be subject to the exclusive jurisdiction. | All disputes shall be subject to the exclusive jurisdiction of the courts in \[city\]. |
| Refund policy | Refund initiation will be possible only till 1 week prior to the event, after which your registration can only be considered for the next event in case of absence this time. | Refunds can be requested up to one week before the event. After that, if you cannot attend, your registration may be transferred to the next event. |
| Hidden default error | Some error occured | An error occurred |

The last item is in the page code and did not appear during testing. The organiser should confirm the meaning of the Terms and refund wording before changing it.

## Suggestions, not bugs

- Show the event date and venue as text on the page. They currently appear only inside the logo image.
- Turn off the developer toolbar at the bottom of the page before launch. It shows technical details to every visitor.
- Replace the test keys for Razorpay and the Cloudflare human check before launch.
- Check the server under load. The site stopped responding after three simultaneous page requests and later refused connections. It ran normally after it came back, and the cause was not confirmed.

## What works

- All seven student fields are required, and an empty form shows an error under each one.
- Bad emails, short text, invalid phone numbers, non-image files and files over 5 MB are rejected.
- Typed Indian numbers and a UAE number chosen through the country list are accepted.
- All five categories open the right form with the advertised total.
- Invalid coupons are refused without changing the total.
- Policy links work, and nothing overflowed sideways at the four screen sizes.
- A valid student registration reaches the Razorpay window with the correct ₹2,000 amount.
