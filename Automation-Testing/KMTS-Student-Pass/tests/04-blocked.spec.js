// Cases that need a completed payment, admin access or a working coupon.
const { test } = require('@playwright/test');
for (const t of ['SP-69 success and confirmation message after payment', 'SP-70 event date on the confirmation page, ticket and email', 'SP-71 registered details are saved correctly', 'SP-72 duplicate email registration is prevented', 'SP-73 duplicate mobile registration is prevented', 'SP-74 a valid coupon lowers the total correctly']) test.skip(`${t} (BLOCKED)`, () => {});
