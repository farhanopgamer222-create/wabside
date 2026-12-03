'use strict';
// Full-surface browser audit: every public route, every game page, every VPS page,
// through the live tunnel. Fails loudly on any HTTP >= 400 or console error.
const puppeteer = require('puppeteer');

const BASE = process.env.BASE || 'https://displayed-revision-girls-pros.trycloudflare.com';

const ROUTES = [
  '/', '/games', '/pricing', '/compare', '/services', '/locations', '/network', '/status',
  '/docs', '/login', '/register', '/vps', '/vps/kvm', '/vps/lxc', '/vps/docker', '/vps/free',
  '/vps/bare-metal', '/vps/storage', '/rdp'
];

const GAME_SLUGS = [
  'minecraft-java', 'minecraft-bedrock', 'palworld', 'valheim', 'rust',
  'ark-survival-evolved', 'ark-survival-ascended', 'counter-strike-2', 'fivem', 'terraria',
  '7-days-to-die', 'project-zomboid', 'garrys-mod', 'satisfactory', 'factorio',
  'enshrouded', 'dayz', 'dont-starve-together', 'unturned', 'team-fortress-2'
];

(async () => {
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage']
  });
  let failures = 0;
  let checked = 0;

  const visit = async (route) => {
    const page = await browser.newPage();
    const problems = [];
    page.on('response', (r) => { if (r.status() >= 400) problems.push(`${r.status()} ${r.url()}`); });
    page.on('console', (m) => { if (m.type() === 'error') problems.push(`console: ${m.text()}`); });
    page.on('pageerror', (e) => problems.push(`pageerror: ${e.message}`));
    await page.setViewport({ width: 1280, height: 900 });
    await page.evaluateOnNewDocument(() => window.sessionStorage.setItem('tc_welcomed', '1'));
    try {
      const resp = await page.goto(`${BASE}/#${route}`, { waitUntil: 'networkidle2', timeout: 45000 });
      await new Promise((r) => setTimeout(r, 1300));
      // Free tunnel services show a one-click interstitial to browsers.
      const gate = await page.evaluate(() => {
        const t = document.title || '';
        if (!/caution|tunnel website ahead|serveo - warning|pinggy/i.test(t)) return 'none';
        const btn = Array.from(document.querySelectorAll('a,button,input[type=submit]'))
          .find((e) => /continue to site|enter site|click to continue/i.test(e.textContent || e.value || ''));
        if (!btn) return 'no-button';
        btn.click();
        return 'clicked';
      });
      if (gate === 'clicked') {
        await page.reload({ waitUntil: 'networkidle2', timeout: 45000 }).catch(() => {});
        await new Promise((r) => setTimeout(r, 1800));
      }
      const h1 = await page.evaluate(() => document.querySelector('h1')?.textContent?.trim() || '(none)');
      const cards = await page.evaluate(() => document.querySelectorAll('.plan-card, .game-card, .family-card, .price-card').length);
      checked += 1;
      if (resp.status() !== 200 || !h1 || h1 === '(none)') {
        failures += 1;
        console.log(`FAIL ${route} status=${resp.status()} h1=${h1}`);
      } else {
        console.log(`OK   ${route.padEnd(26)} h1="${h1}" cards=${cards}`);
      }
      if (problems.length) {
        failures += 1;
        console.log(`     problems: ${problems.join(' | ')}`);
      }
    } catch (error) {
      failures += 1;
      console.log(`FAIL ${route} ${error.message}`);
    }
    await page.close();
  };

  for (const route of ROUTES) await visit(route);
  for (const slug of GAME_SLUGS) await visit(`/games/${slug}`);

  await browser.close();
  console.log(`\nchecked ${checked} routes · failures ${failures}`);
  console.log(failures ? 'AUDIT FAILED' : 'AUDIT PASSED');
  process.exit(failures ? 1 : 0);
})();
