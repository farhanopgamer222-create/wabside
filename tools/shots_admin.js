'use strict';
// Authenticated visual QA for the admin workspace + customer order/discount flow.
const puppeteer = require('puppeteer');
const path = require('path');
const fs = require('fs');

const BASE = process.env.BASE || 'http://127.0.0.1:4173';
const OUT = path.join(__dirname, '..', 'shots');
fs.mkdirSync(OUT, { recursive: true });

const ADMIN = { email: 'TaproCloudadmin@devloper.com', password: 'Tapro.adminDev' };
const CUSTOMER = { email: `qa.shot.${Date.now()}@example.com`, password: 'QaShot!2026' };

async function login(page, creds, mode = 'login') {
  await page.goto(`${BASE}/#/${mode}`, { waitUntil: 'networkidle2' });
  await new Promise((r) => setTimeout(r, 900));
  return page.evaluate(async (creds, mode) => {
    const res = await fetch(`/api/auth/${mode}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(creds)
    });
    return res.status;
  }, creds, mode);
}

(async () => {
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage']
  });
  const errors = [];

  // --- Admin workspace ---
  const admin = await browser.newPage();
  admin.on('console', (m) => { if (m.type() === 'error') errors.push(`admin: ${m.text()}`); });
  admin.on('pageerror', (e) => errors.push(`admin: ${e.message}`));
  await admin.setViewport({ width: 1440, height: 1000 });
  await admin.evaluateOnNewDocument(() => window.sessionStorage.setItem('tc_welcomed', '1'));
  await login(admin, ADMIN);

  const adminShots = [
    { name: '30-admin-overview', route: '/admin', wait: 1600 },
    { name: '31-admin-games', route: '/admin/games', wait: 1800 },
    { name: '32-admin-vps', route: '/admin/vps', wait: 1800 },
    { name: '33-admin-discounts', route: '/admin/discounts', wait: 1600 },
    { name: '34-admin-freeplans', route: '/admin/freeplans', wait: 1600 },
    { name: '35-admin-catalog', route: '/admin/catalog', wait: 1800 }
  ];
  for (const s of adminShots) {
    await admin.goto(`${BASE}/#${s.route}`, { waitUntil: 'networkidle2' });
    await new Promise((r) => setTimeout(r, s.wait));
    await admin.screenshot({ path: path.join(OUT, `${s.name}.png`) });
    console.log('captured', s.name);
  }

  // Discount creation modal (admin)
  await admin.goto(`${BASE}/#/admin/discounts`, { waitUntil: 'networkidle2' });
  await new Promise((r) => setTimeout(r, 1600));
  const opened = await admin.evaluate(() => {
    const form = document.querySelector('[data-form="discount-create"]');
    if (!form) return 'no-form';
    form.querySelector('[name="code"]').value = 'LAUNCH20';
    form.querySelector('[name="percent"]').value = '20';
    form.scrollIntoView({ block: 'center' });
    return 'filled';
  });
  await new Promise((r) => setTimeout(r, 800));
  await admin.screenshot({ path: path.join(OUT, '36-admin-discount-form.png') });
  console.log('captured 36-admin-discount-form (', opened, ')');

  // --- Customer order modal with discount ---
  const cust = await browser.newPage();
  cust.on('console', (m) => { if (m.type() === 'error') errors.push(`customer: ${m.text()}`); });
  cust.on('pageerror', (e) => errors.push(`customer: ${e.message}`));
  await cust.setViewport({ width: 1440, height: 1000 });
  await cust.evaluateOnNewDocument(() => window.sessionStorage.setItem('tc_welcomed', '1'));
  const regStatus = await login(cust, { ...CUSTOMER, name: 'QA Customer' }, 'register');
  if (regStatus !== 200 && regStatus !== 201) await login(cust, CUSTOMER, 'login');
  console.log('customer session ready (register status', regStatus, ')');
  await cust.goto(`${BASE}/#/vps/kvm`, { waitUntil: 'networkidle2' });
  await new Promise((r) => setTimeout(r, 1800));
  const orderOpened = await cust.evaluate(() => {
    const btn = document.querySelector('[data-action="open-order"]');
    if (!btn) return 'no-button';
    btn.click();
    return 'clicked';
  });
  await new Promise((r) => setTimeout(r, 900));
  // apply the discount code inside the modal
  const applied = await cust.evaluate(async () => {
    const input = document.querySelector('#orderModal input[name="discountCode"]');
    if (!input) return 'no-input';
    input.value = 'WELCOME15';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    const apply = document.querySelector('#orderModal [data-action="apply-discount"]');
    if (apply) apply.click();
    return 'clicked';
  });
  await new Promise((r) => setTimeout(r, 1400));
  await cust.screenshot({ path: path.join(OUT, '37-customer-discount-order.png') });
  console.log('captured 37-customer-discount-order (order btn:', orderOpened, '| discount:', applied, ')');

  await cust.goto(`${BASE}/#/console/vps`, { waitUntil: 'networkidle2' });
  await new Promise((r) => setTimeout(r, 1600));
  await cust.screenshot({ path: path.join(OUT, '38-console-vps.png') });
  console.log('captured 38-console-vps');

  await browser.close();
  if (errors.length) { console.log('\nCONSOLE ERRORS:'); console.log(errors.join('\n')); }
  else console.log('\nno console errors');
})();
