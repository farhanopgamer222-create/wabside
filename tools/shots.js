'use strict';
// Capture real browser screenshots of the TaproCloud prototype for visual review.
const puppeteer = require('puppeteer');
const path = require('path');
const fs = require('fs');

const BASE = process.env.BASE || 'http://127.0.0.1:4173';
const OUT = path.join(__dirname, '..', 'shots');
fs.mkdirSync(OUT, { recursive: true });

const SHOTS = [
  { name: '01-home', route: '/', wait: 2200 },
  { name: '02-home-scrolled', route: '/', wait: 2200, scroll: 1500 },
  { name: '02b-home-games', route: '/', wait: 2200, scroll: 2600 },
  { name: '03-games-hub', route: '/games', wait: 1600 },
  { name: '04-game-rust', route: '/games/rust', wait: 1600 },
  { name: '05-game-palworld', route: '/games/palworld', wait: 1600 },
  { name: '06-pricing', route: '/pricing', wait: 1400 },
  { name: '07-compare', route: '/compare', wait: 1400 },
  { name: '08-status', route: '/status', wait: 1200 },
  { name: '09-login', route: '/login', wait: 1200 },
  { name: '10-mobile-home', route: '/', wait: 2000, mobile: true },
  { name: '11-mobile-games', route: '/games', wait: 1400, mobile: true }
];

(async () => {
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage']
  });
  const consoleErrors = [];
  for (const shot of SHOTS) {
    const page = await browser.newPage();
    page.on('console', (msg) => { if (msg.type() === 'error') consoleErrors.push(`${shot.name}: ${msg.text()}`); });
    page.on('pageerror', (error) => consoleErrors.push(`${shot.name}: ${error.message}`));
    await page.setViewport(shot.mobile ? { width: 390, height: 844, deviceScaleFactor: 2 } : { width: 1440, height: 950, deviceScaleFactor: 1 });
    await page.evaluateOnNewDocument(() => { window.sessionStorage.setItem('tc_welcomed', '1'); });
    await page.goto(`${BASE}/#${shot.route}`, { waitUntil: 'networkidle2' });
    await new Promise((r) => setTimeout(r, shot.wait));
    if (shot.scroll) {
      await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), shot.scroll);
      await new Promise((r) => setTimeout(r, 900));
    }
    await page.screenshot({ path: path.join(OUT, `${shot.name}.png`) });
    console.log('captured', shot.name);
    await page.close();
  }
  // Capture the welcome overlay in a clean session.
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 950 });
  await page.goto(`${BASE}/`, { waitUntil: 'networkidle2' });
  await new Promise((r) => setTimeout(r, 1600));
  await page.screenshot({ path: path.join(OUT, '00-welcome-overlay.png') });
  console.log('captured 00-welcome-overlay');
  await page.close();
  await browser.close();
  if (consoleErrors.length) { console.log('\nCONSOLE ERRORS:'); console.log(consoleErrors.join('\n')); }
  else console.log('\nno console errors');
})();
