import { chromium } from 'playwright';
const browser = await chromium.launch();
const page = await browser.newPage();
const errs = [];
page.on('pageerror', e => errs.push(e.message));
await page.goto('http://localhost:4173/student-grading-portal-web/', { waitUntil: 'networkidle' }).catch(()=>{});
await page.waitForTimeout(2500);
// register a throwaway test account
await page.fill('input[type=email]', 'ktest-t30f@verify.local');
await page.fill('input[type=password]', 'Verify!2345');
await page.click('button:has-text("Register")').catch(e=>console.log('reg click fail'));
await page.waitForTimeout(6000);
const txt = await page.evaluate(() => document.body.innerText);
console.log('LEN:', txt.length);
console.log(txt.slice(0, 1200));
console.log('PAGEERRORS:', errs.slice(0,3));
await browser.close();
