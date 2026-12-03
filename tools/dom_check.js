'use strict';
// Headless DOM smoke test: loads the real frontend against the live server and
// checks that every route renders without throwing and without missing content.
const { JSDOM, VirtualConsole } = require('jsdom');

const BASE = process.env.BASE || 'http://127.0.0.1:4173';
const PUBLIC_ROUTES = ['/', '/games', '/games/rust', '/games/minecraft-java', '/games/palworld',
  '/games/fivem', '/games/7-days-to-die', '/pricing', '/compare', '/services', '/locations',
  '/network', '/status', '/docs', '/login', '/register',
  '/vps', '/vps/kvm', '/vps/lxc', '/vps/docker', '/vps/free', '/vps/bare-metal', '/vps/storage', '/rdp'];
const ADMIN_ROUTES = ['/admin', '/admin/orders', '/admin/customers', '/admin/games',
  '/admin/vps', '/admin/discounts', '/admin/freeplans',
  '/admin/monitoring', '/admin/integrations', '/admin/catalog'];
const CUSTOMER_ROUTES = ['/console', '/console/services', '/console/vps', '/console/games', '/console/orders',
  '/console/monitoring', '/console/settings'];

const errors = [];
const virtualConsole = new VirtualConsole();
virtualConsole.on('jsdomError', (error) => errors.push(error.message));
virtualConsole.on('error', (...args) => errors.push(args.join(' ')));

function makeWindow(html) {
  const dom = new JSDOM(html, {
    url: `${BASE}/`, runScripts: 'outside-only', pretendToBeVisual: true, virtualConsole
  });
  const { window } = dom;
  window.fetch = (input, init) => fetch(new URL(input, BASE).toString(), init);
  window.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {} });
  window.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
  window.requestAnimationFrame = (cb) => setTimeout(() => cb(Date.now()), 16);
  window.cancelAnimationFrame = (id) => clearTimeout(id);
  window.scrollTo = () => {};
  window.HTMLCanvasElement.prototype.getContext = () => ({
    createRadialGradient: () => ({ addColorStop() {} }),
    createLinearGradient: () => ({ addColorStop() {} }),
    beginPath() {}, moveTo() {}, lineTo() {}, arc() {}, ellipse() {}, fill() {}, stroke() {},
    clip() {}, fillRect() {}, fillText() {}, save() {}, restore() {}, setTransform() {},
    quadraticCurveTo() {}, clearRect() {}, translate() {}, rotate() {}, scale() {},
    setLineDash() {}, measureText: () => ({ width: 10 })
  });
  return window;
}

async function checkRoutes(window, routes, label) {
  const results = [];
  for (const route of routes) {
    const before = errors.length;
    window.location.hash = route;
    await new Promise((resolve) => setTimeout(resolve, 420));
    const app = window.document.getElementById('app');
    const text = (app && app.textContent || '').trim();
    results.push({
      route,
      rendered: Boolean(app) && app.innerHTML.length > 400,
      length: text.length,
      heading: (app && app.querySelector('h1') && app.querySelector('h1').textContent.trim().slice(0, 44)) || '(none)',
      errors: errors.length - before
    });
  }
  console.log(`\n=== ${label} ===`);
  for (const row of results) {
    const flag = row.rendered && row.errors === 0 ? 'OK  ' : 'FAIL';
    console.log(`${flag} ${row.route.padEnd(26)} len=${String(row.length).padStart(5)}  h1="${row.heading}"  errors=${row.errors}`);
  }
  return results;
}

async function login(window, email, password) {
  const response = await fetch(`${BASE}/api/auth/login`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  const cookie = (response.headers.getSetCookie ? response.headers.getSetCookie() : [response.headers.get('set-cookie')]).join('; ');
  const original = window.fetch;
  window.fetch = (input, init) => {
    const options = { ...(init || {}) };
    options.headers = { ...(options.headers || {}), cookie };
    return original(input, options);
  };
  return response.ok;
}

async function run() {
  const html = await (await fetch(`${BASE}/`)).text();
  const source = await (await fetch(`${BASE}/app.js`)).text();

  // --- public site ---
  const window = makeWindow(html);
  window.sessionStorage.setItem('tc_welcomed', '1');
  window.eval(source);
  const publicResults = await checkRoutes(window, PUBLIC_ROUTES, 'PUBLIC ROUTES');

  // --- the 3D loading overlay must be gone ---
  const overlayWindow = makeWindow(html);
  overlayWindow.eval(source);
  await new Promise((r) => setTimeout(r, 800));
  const overlay = overlayWindow.document.querySelector('.welcome-overlay');
  console.log(`\n=== 3D LOADING OVERLAY REMOVED ===`);
  console.log(`overlay absent: ${overlay ? 'FAIL' : 'OK'}`);
  const flipNodes = overlayWindow.document.querySelectorAll('[data-flip-in]').length;
  console.log(`3D scroll-flip elements on home: ${flipNodes}`);

  // --- admin console ---
  const adminWindow = makeWindow(html);
  adminWindow.sessionStorage.setItem('tc_welcomed', '1');
  adminWindow.eval(source);
  const adminOk = await login(adminWindow, process.env.ADMIN_EMAIL || 'TaproCloudadmin@devloper.com', process.env.ADMIN_PASSWORD || 'Tapro.adminDev');
  const adminResults = adminOk ? await checkRoutes(adminWindow, ADMIN_ROUTES, 'ADMIN ROUTES') : [];

  // --- customer console ---
  const customerEmail = `qa.dom.${Date.now()}@example.com`;
  await fetch(`${BASE}/api/auth/register`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'QA Customer', email: customerEmail, password: 'TestPass!2026x' })
  });
  const customerWindow = makeWindow(html);
  customerWindow.sessionStorage.setItem('tc_welcomed', '1');
  customerWindow.eval(source);
  const customerOk = await login(customerWindow, customerEmail, 'TestPass!2026x');
  const customerResults = customerOk ? await checkRoutes(customerWindow, CUSTOMER_ROUTES, 'CUSTOMER ROUTES') : [];

  // --- game order modal on a game page ---
  customerWindow.location.hash = '/games/rust';
  await new Promise((r) => setTimeout(r, 600));
  const deploy = customerWindow.document.querySelector('[data-action="open-order"][data-product-id^="game-"]');
  let modalOk = false;
  let submitted = 'not attempted';
  if (deploy) {
    deploy.dispatchEvent(new customerWindow.MouseEvent('click', { bubbles: true }));
    await new Promise((r) => setTimeout(r, 250));
    const modal = customerWindow.document.getElementById('orderModal');
    const slots = modal && modal.querySelector('[name="slots"]');
    const modPack = modal && modal.querySelector('[name="modPack"]');
    modalOk = Boolean(slots && modPack);
    if (modalOk) {
      slots.value = '55';
      modPack.value = 'Harness Pack';
      modal.querySelector('form[data-form="order"]').dispatchEvent(new customerWindow.Event('submit', { bubbles: true, cancelable: true }));
      await new Promise((r) => setTimeout(r, 900));
      submitted = customerWindow.location.hash;
    }
  }
  console.log(`\n=== GAME ORDER FLOW ===`);
  console.log(`modal shows slots + mod pack: ${modalOk ? 'OK' : 'FAIL'} | submit route: ${submitted}`);

  const all = [...publicResults, ...adminResults, ...customerResults];
  const failed = all.filter((row) => !row.rendered || row.errors > 0);
  console.log(`\ntotal console errors: ${errors.length}`);
  if (errors.length) console.log(errors.slice(0, 8).join('\n'));
  console.log(failed.length ? `FAILED ROUTES: ${failed.map((f) => f.route).join(', ')}` : 'ALL ROUTES RENDER CLEAN');
  process.exit(failed.length || errors.length || !modalOk ? 1 : 0);
}

run().catch((error) => { console.error('HARNESS ERROR:', error); process.exit(1); });
