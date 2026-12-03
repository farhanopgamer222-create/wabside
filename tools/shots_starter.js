'use strict';
// Visual QA for the home starter-plan tabs and the public VPS pages.
const puppeteer = require('puppeteer');
const path = require('path');
const fs = require('fs');

const BASE = process.env.BASE || 'http://127.0.0.1:4173';
const OUT = path.join(__dirname, '..', 'shots');
fs.mkdirSync(OUT, { recursive: true });

const SHOTS = [
  { name: '40-home-starters', route: '/', scroll: 2100, wait: 2200 },
  { name: '41-home-starters-games', route: '/', scroll: 2100, wait: 2200, tab: 'games' },
  { name: '42-home-starters-free', route: '/', scroll: 2100, wait: 2200, tab: 'free' },
  { name: '43-vps-free', route: '/vps/free', wait: 1900 },
  { name: '44-vps-lxc', route: '/vps/lxc', wait: 1900 },
  { name: '45-vps-docker', route: '/vps/docker', wait: 1900 },
  { name: '46-vps-storage', route: '/vps/storage', wait: 1900 },
  { name: '47-vps-bare-metal', route: '/vps/bare-metal', wait: 1900 },
  { name: '48-rdp', route: '/rdp', wait: 1900 },
  { name: '49-games-hub', route: '/games', wait: 1900 },
  { name: '50-game-counterstrike', route: '/games/counter-strike-2', wait: 1900 },
  { name: '51-game-ark-survival', route: '/games/ark-survival-evolved', wait: 1900 }
];

(async () => {
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage']
  });
  const errors = [];
  for (const shot of SHOTS) {
    const page = await browser.newPage();
    page.on('console', (m) => { if (m.type() === 'error') errors.push(`${shot.name}: ${m.text()}`); });
    page.on('pageerror', (e) => errors.push(`${shot.name}: ${e.message}`));
    await page.setViewport({ width: 1440, height: 950 });
    await page.evaluateOnNewDocument(() => window.sessionStorage.setItem('tc_welcomed', '1'));
    await page.goto(`${BASE}/#${shot.route}`, { waitUntil: 'networkidle2' });
    await new Promise((r) => setTimeout(r, shot.wait));
    if (shot.tab) {
      const clicked = await page.evaluate((label) => {
        const hit = document.querySelector(`[data-starter="${label.toLowerCase()}"]`);
        if (hit) { hit.click(); return hit.textContent.trim(); }
        return 'not-found:' + Array.from(document.querySelectorAll('[data-starter]')).map((b) => b.dataset.starter).join('|');
      }, shot.tab);
      console.log(`  tab "${shot.tab}" ->`, clicked);
      await new Promise((r) => setTimeout(r, 1100));
    }
    if (shot.scroll) {
      await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), shot.scroll);
      await new Promise((r) => setTimeout(r, 1100));
    }
    await page.screenshot({ path: path.join(OUT, `${shot.name}.png`) });
    console.log('captured', shot.name);
    await page.close();
  }
  await browser.close();
  if (errors.length) { console.log('\nCONSOLE ERRORS:'); console.log(errors.join('\n')); }
  else console.log('\nno console errors');
})();
