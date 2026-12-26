# Bug Report – Revoke Approval & Decline Email

**Issue ID:** REG-EMAIL-001

**Module:** Admin Panel – Registration Management

**Issue Type:** Functional / Email Template Issue

**Title:** Incorrect Email Template Sent When Revoking an Approved Registration

## Description

When an admin approves a registration and later selects the already-approved registrant's record and clicks the **"Revoke Approval & Decline"** action, the system sends an email containing the same message used for a normal registration decline.

However, revoking an existing approval is different from declining a registration initially. The registrant has already received an approval confirmation, so the email should clearly communicate that the previous approval has been revoked.

## Steps to Reproduce

1. Log in to the application as an admin.
2. Navigate to the registration management section.
3. Approve a registrant's application.
4. Locate the same approved registrant.
5. Open the action menu.
6. Select **"Revoke Approval & Decline"**.
7. Check the email received by the registrant.

## Actual Result

The system sends the same email content used for a normal registration decline.

## Expected Result

A separate email template should be triggered when an admin revokes an existing approval.

The email should:
- Acknowledge that the registration was previously approved.
- Clearly inform the registrant that the previous approval has been revoked.
- Include an appropriate apology.
- Provide any relevant explanation or next steps.
- Use different content from the standard registration decline email.

## Recommendation

Implement a dedicated email template for the **"Revoke Approval & Decline"** action to ensure clear and appropriate communication with previously approved registrants.

**Priority:** Medium

**Severity:** Functional / Communication Issue

**Status:** Reported / Suggested