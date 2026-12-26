# Manual Test Cases – Registration Approval Revocation Email

**Module:** Admin Panel – Registration Management

**Testing Type:** Manual Testing | Functional Testing | Email Validation

## Test Cases

| Test Case ID | Test Scenario | Test Steps | Expected Result |
|---|---|---|---|
| TC_EMAIL_001 | Verify normal registration approval email | Approve a pending registrant. | The registrant should receive an approval confirmation email. |
| TC_EMAIL_002 | Verify normal registration decline email | Decline a pending registrant. | The registrant should receive the standard decline email. |
| TC_EMAIL_003 | Verify revoke approval action | Approve a registrant, then select Revoke Approval & Decline. | The system should revoke the existing approval and update the registration status. |
| TC_EMAIL_004 | Verify revoke approval email delivery | Revoke an already-approved registration. | An email notification should be sent to the registrant. |
| TC_EMAIL_005 | Verify dedicated revocation email template | Revoke an approved registration and inspect the received email. | A dedicated revocation email template should be used instead of the normal decline template. |
| TC_EMAIL_006 | Verify email content | Inspect the revocation email content. | The email should clearly explain that the previous approval has been revoked. |
| TC_EMAIL_007 | Verify apology message | Inspect the revocation email. | An appropriate apology should be included in the message. |
| TC_EMAIL_008 | Compare normal decline and revocation emails | Trigger both actions and compare their email content. | The two email templates should have different and appropriate messages. |
| TC_EMAIL_009 | Verify recipient email address | Revoke an approved registration and check the recipient. | The notification should be sent to the correct registrant email address. |
| TC_EMAIL_010 | Verify email formatting | Open the revocation email. | The subject, message body, and formatting should be displayed correctly. |

## Test Execution Summary

| Metric | Result |
|---|---|
| Total Test Cases | 10 |
| Passed | Not Executed |
| Failed | Not Executed |
| Blocked | Not Executed |
| Testing Status | Not Executed |

**Note:** Execute these test cases after the dedicated revocation email template is implemented. Record actual results during testing.