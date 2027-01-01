// Cases that need a completed payment or access QA does not have.
const { test } = require('@playwright/test');
for (const t of ['TC-71 success and confirmation message after payment', 'TC-72 event date on the confirmation page, ticket and email', 'TC-73 registered details are saved correctly', 'TC-74 duplicate email registration is prevented', 'TC-75 duplicate mobile registration is prevented'])
  test.skip(`${t} (BLOCKED: needs a completed payment)`, () => {});
