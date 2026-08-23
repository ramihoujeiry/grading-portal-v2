// Verify new features render in the built preview app.
import { chromium } from 'playwright';

const base = 'http://localhost:4173/student-grading-portal-web/';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
const errors = [];
page.on('pageerror', e => errors.push('pageerror: ' + e.message));
page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });

await page.goto(base, { waitUntil: 'networkidle' }).catch(e => errors.push('goto: ' + e.message));
await page.waitForTimeout(4000);

const body = await page.evaluate(() => document.body.innerText);
const checks = {
  'app mounted': body.length > 100,
  'Settings tab present': await page.locator('.tab-btn', { hasText: 'Settings' }).count() > 0,
  'Dashboard widgets': /Class Readiness|Recent Evaluations|Maneuver Difficulty/.test(body),
};

// Open Settings tab and check its cards
const settingsBtn = page.locator('.tab-btn', { hasText: 'Settings' }).first();
if (await settingsBtn.count()) {
  await settingsBtn.click();
  await page.waitForTimeout(800);
  const sBody = await page.evaluate(() => document.body.innerText);
  checks['Theme toggle'] = /Dark/.test(sBody) && /Light/.test(sBody);
  checks['Density toggle'] = /Comfortable|Compact/.test(sBody);
  checks['Backup export'] = /Export backup/.test(sBody);
  checks['Clear local data'] = /Clear local analytics/.test(sBody);
}

for (const [k, v] of Object.entries(checks)) console.log((v ? 'PASS' : 'FAIL') + ': ' + k);
if (errors.length) { console.log('JS ERRORS:'); errors.slice(0, 5).forEach(e => console.log('  ' + e)); }
else console.log('NO JS ERRORS');
await browser.close();
process.exit(Object.values(checks).every(Boolean) && !errors.length ? 0 : 1);
