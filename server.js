'use strict';

// TaproCloud prototype server. Built with Node's standard library so it runs without a build step.
// Before any public deployment, replace demo credentials, add TLS, persistent session storage,
// payment/provisioning providers, and an operational monitoring agent.
const http = require('node:http');
const https = require('node:https');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const dns = require('node:dns').promises;
const net = require('node:net');
const { promisify } = require('node:util');
const { URL } = require('node:url');
const { getIntegrationCards } = require('./integrations');
const GAME_CATALOG = require('./games.json');

const DEFAULT_ADMIN_EMAIL = 'TaproCloudadmin@devloper.com';
const DEFAULT_ADMIN_PASSWORD = 'Tapro.adminDev';

function loadEnvFile() {
  const envPath = path.join(__dirname, '.env');
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const split = trimmed.indexOf('=');
    if (split < 1) continue;
    const key = trimmed.slice(0, split).trim();
    const value = trimmed.slice(split + 1).trim().replace(/^(['"])(.*)\1$/, '$2');
    if (!(key in process.env)) process.env[key] = value;
  }
}
loadEnvFile();

const PORT = Number(process.env.PORT || 4173);
const HOST = '0.0.0.0';
const ROOT = __dirname;
const PUBLIC_DIR = path.join(ROOT, 'public');
const IMAGE_DIR = path.join(PUBLIC_DIR, 'img');
const DATA_DIR = path.join(ROOT, 'data');
const FAVICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="18" fill="#1a1012"/><path d="M18 22h28M32 22v24M22 45h20" stroke="#ff4d4d" stroke-width="5" stroke-linecap="round"/></svg>`;

const STORE_PATH = path.join(DATA_DIR, 'store.json');
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const scrypt = promisify(crypto.scrypt);
const sessions = new Map();
const rateLimits = new Map();
let writeQueue = Promise.resolve();

const VPS_FAMILIES = [
  {
    slug: 'kvm', name: 'KVM VPS', shortName: 'KVM', category: 'KVM VPS',
    tagline: 'Full hardware virtualization with full root access.',
    description: 'Dedicated KVM guests with isolated CPU, RAM and NVMe storage. A real hypervisor boundary, full root, and no oversold shared cores.',
    accent: '#ff4d4d', image: '/img/vps/kvm.jpg', featured: true,
    features: ['Full virtualization (KVM)', 'Root access and custom kernels', 'Dedicated vCPU allocation', 'NVMe-backed storage'],
    compare: [
      ['Virtualization', 'KVM / hardware-assisted'],
      ['Isolation', 'Dedicated guest'],
      ['Root access', 'Yes'],
      ['Typical use', 'Production apps, databases, panels']
    ]
  },
  {
    slug: 'lxc', name: 'LXC VPS', shortName: 'LXC', category: 'LXC VPS',
    tagline: 'Container performance with a real operating system.',
    description: 'Lightweight Linux containers sharing the host kernel. They boot in seconds and run at close-to-bare-metal speed while staying fully manageable.',
    accent: '#ff6b57', image: '/img/vps/lxc.jpg', featured: true,
    features: ['Second-level boot times', 'Low memory overhead', 'Per-container resource caps', 'Easy template cloning'],
    compare: [
      ['Virtualization', 'LXC / container'],
      ['Isolation', 'Namespace + cgroup'],
      ['Root access', 'Yes'],
      ['Typical use', 'Web stacks, workers, dev boxes']
    ]
  },
  {
    slug: 'docker', name: 'Docker VPS', shortName: 'Docker', category: 'Docker VPS',
    tagline: 'A pre-tuned host for container fleets.',
    description: 'Docker-optimized servers with the daemon, compose and common registries pre-configured, so you can ship your first container the same hour.',
    accent: '#e0392e', image: '/img/vps/docker.jpg', featured: true,
    features: ['Docker Engine pre-installed', 'Compose and Swarm ready', 'Private registry mirrors', 'CI/CD friendly images'],
    compare: [
      ['Virtualization', 'KVM guest'],
      ['Isolation', 'Container runtime'],
      ['Root access', 'Yes'],
      ['Typical use', 'Microservices, CI runners']
    ]
  },
  {
    slug: 'free', name: 'Free VPS', shortName: 'Free', category: 'Free VPS',
    tagline: 'Start at no cost. Upgrade when you outgrow it.',
    description: 'A genuinely free starter instance for learning, testing and personal projects. No card, no trial clock on the entry tier, and an upgrade path when you need more.',
    accent: '#ff8f7a', image: '/img/vps/free.jpg', featured: true,
    features: ['No payment method required', 'Small but real resources', 'Upgrade to any paid tier', 'Same console and API'],
    compare: [
      ['Virtualization', 'LXC / shared'],
      ['Isolation', 'Process + namespace'],
      ['Root access', 'Yes'],
      ['Typical use', 'Learning, testing, hobby projects']
    ]
  },
  {
    slug: 'bare-metal', name: 'Bare Metal VPS', shortName: 'Bare Metal', category: 'Bare Metal',
    tagline: 'No hypervisor between you and the hardware.',
    description: 'Dedicated physical servers with the hardware assigned to you alone. For workloads that cannot tolerate a neighbour on the same socket.',
    accent: '#c0271f', image: '/img/vps/bare-metal.jpg', featured: false,
    features: ['Physical CPU and RAM', 'Hardware RAID support', 'IPMI / out-of-band management', 'Custom provisioning options'],
    compare: [
      ['Virtualization', 'None (physical)'],
      ['Isolation', 'Full hardware'],
      ['Root access', 'Yes'],
      ['Typical use', 'Databases, rendering, heavy builds']
    ]
  },
  {
    slug: 'storage', name: 'Storage VPS', shortName: 'Storage', category: 'Storage VPS',
    tagline: 'Large NVMe volumes with cheap, fast access.',
    description: 'Compute-light servers built around high-capacity NVMe arrays — ideal for backups, media libraries, archives and object storage nodes.',
    accent: '#f2564b', image: '/img/vps/storage.jpg', featured: false,
    features: ['Up to 8 TB NVMe volume', 'Snapshot and restore', 'S3-compatible endpoints', 'High IOPS profile'],
    compare: [
      ['Virtualization', 'KVM guest'],
      ['Isolation', 'Dedicated guest'],
      ['Root access', 'Yes'],
      ['Typical use', 'Backups, media, object storage']
    ]
  },
  {
    slug: 'rdp', name: 'Windows RDP', shortName: 'Windows RDP', category: 'Windows RDP',
    tagline: 'Full Windows desktops over remote desktop.',
    description: 'Windows Server instances with Remote Desktop enabled for admin work, legacy applications, and anything that needs a real desktop environment.',
    accent: '#d6484f', image: '/img/vps/rdp.jpg', featured: true,
    features: ['Windows Server with RDP', 'Administrator credentials', 'Full desktop environment', 'Office and app support'],
    compare: [
      ['Virtualization', 'KVM guest'],
      ['Isolation', 'Dedicated guest'],
      ['Root access', 'Administrator'],
      ['Typical use', 'Legacy apps, MS SQL, admin work']
    ]
  }
];

const VPS_PRODUCTS = [
  // KVM
  { id: 'kvm-vps-1', name: 'KVM VPS 1', family: 'kvm', category: 'KVM VPS', priceMonthly: 4.99, vcpu: 1, memoryGb: 1, diskGb: 25, bandwidthTb: 1, badge: 'Entry KVM', active: true },
  { id: 'kvm-vps-2', name: 'KVM VPS 2', family: 'kvm', category: 'KVM VPS', priceMonthly: 9.99, vcpu: 2, memoryGb: 2, diskGb: 50, bandwidthTb: 2, badge: 'Popular', active: true },
  { id: 'kvm-vps-4', name: 'KVM VPS 4', family: 'kvm', category: 'KVM VPS', priceMonthly: 19.99, vcpu: 4, memoryGb: 4, diskGb: 100, bandwidthTb: 4, badge: 'Production', active: true },
  { id: 'kvm-vps-8', name: 'KVM VPS 8', family: 'kvm', category: 'KVM VPS', priceMonthly: 34.99, vcpu: 8, memoryGb: 8, diskGb: 200, bandwidthTb: 8, badge: 'High traffic', active: true },
  // LXC
  { id: 'lxc-nano', name: 'LXC Nano', family: 'lxc', category: 'LXC VPS', priceMonthly: 1.99, vcpu: 1, memoryGb: 0.5, diskGb: 10, bandwidthTb: 0.5, badge: 'Cheapest', active: true },
  { id: 'lxc-starter', name: 'LXC Starter', family: 'lxc', category: 'LXC VPS', priceMonthly: 3.49, vcpu: 1, memoryGb: 1, diskGb: 25, bandwidthTb: 1, badge: 'Fast boot', active: true },
  { id: 'lxc-plus', name: 'LXC Plus', family: 'lxc', category: 'LXC VPS', priceMonthly: 5.99, vcpu: 2, memoryGb: 2, diskGb: 50, bandwidthTb: 2, badge: 'Popular', active: true },
  { id: 'lxc-pro', name: 'LXC Pro', family: 'lxc', category: 'LXC VPS', priceMonthly: 9.99, vcpu: 4, memoryGb: 4, diskGb: 100, bandwidthTb: 4, badge: 'Room to grow', active: true },
  // Docker
  { id: 'docker-micro', name: 'Docker Micro', family: 'docker', category: 'Docker VPS', priceMonthly: 6.99, vcpu: 2, memoryGb: 2, diskGb: 40, bandwidthTb: 2, badge: 'Compose ready', active: true },
  { id: 'docker-standard', name: 'Docker Standard', family: 'docker', category: 'Docker VPS', priceMonthly: 12.99, vcpu: 4, memoryGb: 4, diskGb: 80, bandwidthTb: 4, badge: 'Popular', active: true },
  { id: 'docker-elite', name: 'Docker Elite', family: 'docker', category: 'Docker VPS', priceMonthly: 22.99, vcpu: 6, memoryGb: 8, diskGb: 160, bandwidthTb: 8, badge: 'CI friendly', active: true },
  { id: 'docker-swarm', name: 'Docker Swarm Node', family: 'docker', category: 'Docker VPS', priceMonthly: 38.99, vcpu: 12, memoryGb: 16, diskGb: 320, bandwidthTb: 16, badge: 'Cluster grade', active: true },
  // Free tier
  { id: 'free-trail', name: 'Free Trail', family: 'free', category: 'Free VPS', priceMonthly: 0, vcpu: 1, memoryGb: 0.5, diskGb: 10, bandwidthTb: 0.1, badge: 'Free forever', active: true, freeTier: true, limits: '1 instance per account · fair use only' },
  { id: 'free-starter', name: 'Free Starter', family: 'free', category: 'Free VPS', priceMonthly: 0, vcpu: 1, memoryGb: 1, diskGb: 25, bandwidthTb: 0.25, badge: 'Free forever', active: true, freeTier: true, limits: '1 instance per account · fair use only' },
  { id: 'free-plus', name: 'Free Plus', family: 'free', category: 'Free VPS', priceMonthly: 0, vcpu: 2, memoryGb: 2, diskGb: 50, bandwidthTb: 0.5, badge: 'Free forever', active: true, freeTier: true, limits: '1 instance per account · fair use only' },
  // Bare metal
  { id: 'bare-metal-1', name: 'Bare Metal 8 Core', family: 'bare-metal', category: 'Bare Metal', priceMonthly: 49.99, vcpu: 8, memoryGb: 32, diskGb: 500, bandwidthTb: 10, badge: 'Dedicated', active: true },
  { id: 'bare-metal-2', name: 'Bare Metal 16 Core', family: 'bare-metal', category: 'Bare Metal', priceMonthly: 89.99, vcpu: 16, memoryGb: 64, diskGb: 1000, bandwidthTb: 20, badge: 'Heavy workload', active: true },
  { id: 'bare-metal-3', name: 'Bare Metal 32 Core', family: 'bare-metal', category: 'Bare Metal', priceMonthly: 149.99, vcpu: 32, memoryGb: 128, diskGb: 2000, bandwidthTb: 40, badge: 'Maximum', active: true },
  // Storage
  { id: 'storage-1', name: 'Storage 1 TB', family: 'storage', category: 'Storage VPS', priceMonthly: 7.99, vcpu: 2, memoryGb: 1, diskGb: 1000, bandwidthTb: 5, badge: '1 TB NVMe', active: true },
  { id: 'storage-2', name: 'Storage 4 TB', family: 'storage', category: 'Storage VPS', priceMonthly: 14.99, vcpu: 2, memoryGb: 2, diskGb: 4000, bandwidthTb: 10, badge: '4 TB NVMe', active: true },
  { id: 'storage-3', name: 'Storage 8 TB', family: 'storage', category: 'Storage VPS', priceMonthly: 29.99, vcpu: 4, memoryGb: 4, diskGb: 8000, bandwidthTb: 20, badge: '8 TB NVMe', active: true },
  // Windows RDP
  { id: 'rdp-basic', name: 'Windows RDP Basic', family: 'rdp', category: 'Windows RDP', priceMonthly: 6.49, vcpu: 2, memoryGb: 2, diskGb: 40, bandwidthTb: 1, badge: 'Administrator', active: true },
  { id: 'rdp-standard', name: 'Windows RDP Standard', family: 'rdp', category: 'Windows RDP', priceMonthly: 11.99, vcpu: 4, memoryGb: 4, diskGb: 80, bandwidthTb: 3, badge: 'Popular', active: true },
  { id: 'rdp-pro', name: 'Windows RDP Pro', family: 'rdp', category: 'Windows RDP', priceMonthly: 19.99, vcpu: 6, memoryGb: 8, diskGb: 160, bandwidthTb: 6, badge: 'MS SQL ready', active: true },
  { id: 'rdp-power', name: 'Windows RDP Power', family: 'rdp', category: 'Windows RDP', priceMonthly: 32.99, vcpu: 12, memoryGb: 16, diskGb: 320, bandwidthTb: 12, badge: 'Multi-user', active: true }
].map((product) => ({
  ...product,
  description: product.description || `${product.name} — ${VPS_FAMILIES.find((f) => f.slug === product.family).name} instance with ${product.vcpu} vCPU, ${product.memoryGb} GB RAM and ${product.diskGb} GB NVMe storage.`,
  image: resolveImage('vps', product.family)
}));

const BASE_PRODUCTS = [
  {
    id: 'vm-starter', name: 'Cloud VM Starter', category: 'Virtual machine', description: 'A dependable first server for APIs, sites, and small projects.',
    priceMonthly: 4.5, vcpu: 2, memoryGb: 2, diskGb: 40, bandwidthTb: 2, badge: 'Good for getting started', active: true
  },
  {
    id: 'vm-compute', name: 'Cloud VM Compute', category: 'Virtual machine', description: 'More headroom for busy applications and production workloads.',
    priceMonthly: 9.9, vcpu: 4, memoryGb: 8, diskGb: 100, bandwidthTb: 5, badge: 'Popular', active: true
  },
  {
    id: 'lxc-flex', name: 'LXC Flex', category: 'LXC container', description: 'Lightweight Linux compute with a fast path from idea to runtime.',
    priceMonthly: 3.2, vcpu: 2, memoryGb: 4, diskGb: 50, bandwidthTb: 2, badge: 'Lightweight', active: true
  },
  {
    id: 'game-node', name: 'Game Node', category: 'Game hosting', description: 'Responsive compute for community servers and multiplayer worlds.',
    priceMonthly: 7.5, vcpu: 4, memoryGb: 8, diskGb: 80, bandwidthTb: 4, badge: 'Low-latency ready', active: true
  },
  {
    id: 'web-start', name: 'Web & Bot Starter', category: 'App hosting', description: 'A tidy home for a website, worker, or always-on bot.',
    priceMonthly: 2.8, vcpu: 1, memoryGb: 2, diskGb: 25, bandwidthTb: 1, badge: 'Simple and small', active: true
  }
];

const GAME_TIER_DEFS = [
  { tier: 'starter', label: 'Starter', memoryKey: 'memoryGb', diskKey: 'diskGb', slotsKey: 'starterSlots', priceKey: 'starterPrice', bandwidthTb: 3 },
  { tier: 'standard', label: 'Performance', memoryKey: 'standardMemoryGb', diskKey: 'standardDiskGb', slotsKey: 'standardSlots', priceKey: 'standardPrice', bandwidthTb: 6 },
  { tier: 'pro', label: 'Pro', memoryKey: 'proMemoryGb', diskKey: 'proDiskGb', slotsKey: 'proSlots', priceKey: 'proPrice', bandwidthTb: 12 }
];

function buildGameProducts() {
  const products = [];
  for (const game of GAME_CATALOG) {
    for (const def of GAME_TIER_DEFS) {
      products.push({
        id: `game-${game.slug}-${def.tier}`,
        name: `${game.shortName} · ${def.label}`,
        category: 'Game hosting',
        description: `${game.name} ${def.label} server for up to ${game[def.slotsKey]} players — ${game[def.memoryKey]} GB RAM and ${game[def.diskKey]} GB NVMe.`,
        priceMonthly: game[def.priceKey],
        vcpu: game.vcpu,
        memoryGb: game[def.memoryKey],
        diskGb: game[def.diskKey],
        bandwidthTb: def.bandwidthTb,
        badge: `${game[def.slotsKey]} player slots`,
        active: true,
        gameSlug: game.slug,
        tier: def.tier,
        tierLabel: def.label,
        slots: game[def.slotsKey],
        edition: game.edition,
        accent: game.accent
      });
    }
  }
  return products;
}

function gamePlanList(game) {
  return GAME_TIER_DEFS.map((def) => ({
    tier: def.tier,
    label: def.label,
    productId: `game-${game.slug}-${def.tier}`,
    priceMonthly: game[def.priceKey],
    memoryGb: game[def.memoryKey],
    diskGb: game[def.diskKey],
    slots: game[def.slotsKey],
    vcpu: game.vcpu,
    bandwidthTb: def.bandwidthTb
  }));
}

function resolveImage(folder, slug) {
  for (const ext of ['.jpg', '.png', '.svg']) {
    const candidate = path.join(IMAGE_DIR, folder, `${slug}${ext}`);
    if (fs.existsSync(candidate)) return `/img/${folder}/${slug}${ext}`;
  }
  return `/img/${folder}/${slug}.svg`;
}
function gameSummary(game) {
  return {
    slug: game.slug, name: game.name, shortName: game.shortName, genre: game.genre,
    image: resolveImage('games', game.slug),
    players: game.players, edition: game.edition, icon: game.icon, accent: game.accent,
    tagline: game.tagline, description: game.description, features: game.features,
    startingPrice: game.starterPrice, plans: gamePlanList(game)
  };
}

const SEED_PRODUCTS = [...BASE_PRODUCTS, ...VPS_PRODUCTS, ...buildGameProducts()];

function normalizeDiscountCode(value) {
  return String(value || '').trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 24);
}
function findDiscount(code) {
  const wanted = normalizeDiscountCode(code);
  if (!wanted) return null;
  return (store.discounts || []).find((entry) => entry.code === wanted) || null;
}
function discountState(entry) {
  if (!entry) return { valid: false, message: 'That discount code was not found.' };
  if (!entry.active) return { valid: false, message: 'That discount code is no longer active.' };
  if (entry.expiresAt && Date.parse(entry.expiresAt) < Date.now()) return { valid: false, message: 'That discount code has expired.' };
  if (typeof entry.maxUses === 'number' && entry.maxUses > 0 && (entry.used || 0) >= entry.maxUses) {
    return { valid: false, message: 'That discount code has reached its usage limit.' };
  }
  return { valid: true, message: `${entry.percent}% off applied.` };
}
function nowIso() { return new Date().toISOString(); }
function makeId(prefix = 'id') { return `${prefix}_${crypto.randomBytes(9).toString('hex')}`; }
function normalizeEmail(value) { return String(value || '').trim().toLowerCase(); }
function publicUser(user) {
  if (!user) return null;
  return { id: user.id, name: user.name, email: user.email, role: user.role, createdAt: user.createdAt };
}
function defaultStore() {
  return { users: [], orders: [], monitors: [], products: SEED_PRODUCTS.map((p) => ({ ...p })), discounts: [], events: [] };
}

let store = defaultStore();

async function persist() {
  const snapshot = JSON.stringify(store, null, 2);
  writeQueue = writeQueue.then(async () => {
    await fs.promises.mkdir(DATA_DIR, { recursive: true, mode: 0o700 });
    const temp = `${STORE_PATH}.${process.pid}.tmp`;
    await fs.promises.writeFile(temp, snapshot, { mode: 0o600 });
    await fs.promises.rename(temp, STORE_PATH);
  });
  return writeQueue;
}

async function passwordHash(password, salt) {
  const result = await scrypt(password, salt, 64, { N: 16384, r: 8, p: 1 });
  return Buffer.from(result).toString('hex');
}
async function verifyPassword(password, salt, expectedHex) {
  const actual = Buffer.from(await passwordHash(password, salt), 'hex');
  const expected = Buffer.from(expectedHex, 'hex');
  return actual.length === expected.length && crypto.timingSafeEqual(actual, expected);
}

async function initialize() {
  await fs.promises.mkdir(DATA_DIR, { recursive: true, mode: 0o700 });
  if (fs.existsSync(STORE_PATH)) {
    try {
      const parsed = JSON.parse(await fs.promises.readFile(STORE_PATH, 'utf8'));
      store = { ...defaultStore(), ...parsed };
      for (const key of ['users', 'orders', 'monitors', 'products', 'discounts', 'events']) {
        if (!Array.isArray(store[key])) store[key] = [];
      }
      if (!store.products.length) store.products = SEED_PRODUCTS.map((p) => ({ ...p }));
      // Seed any catalogue entries that are missing so new games appear without wiping admin edits.
      const knownIds = new Set(store.products.map((item) => item.id));
      let added = 0;
      for (const seed of SEED_PRODUCTS) {
        if (!knownIds.has(seed.id)) { store.products.push({ ...seed }); added += 1; }
      }
      if (added) console.log(`Seeded ${added} new catalogue plan(s).`);
    } catch (error) {
      console.error('Could not read data/store.json:', error.message);
      throw error;
    }
  }
  const adminEmail = normalizeEmail(process.env.ADMIN_EMAIL || DEFAULT_ADMIN_EMAIL);
  const adminPassword = process.env.ADMIN_PASSWORD || DEFAULT_ADMIN_PASSWORD;

  // Exactly one account may hold the admin role: the configured admin address.
  let demoted = 0;
  for (const user of store.users) {
    if (user.role === 'admin' && user.email !== adminEmail) {
      user.role = 'customer';
      demoted += 1;
    }
  }
  if (demoted) console.log(`Demoted ${demoted} previous admin account(s).`);

  let admin = store.users.find((u) => u.email === adminEmail);
  if (!admin) {
    const salt = crypto.randomBytes(16).toString('hex');
    admin = {
      id: makeId('usr'), name: 'TaproCloud Admin', email: adminEmail, role: 'admin',
      salt, passwordHash: await passwordHash(adminPassword, salt), createdAt: nowIso()
    };
    store.users.push(admin);
    await persist();
    console.log(`Admin account created: ${adminEmail}`);
  } else if (admin.role !== 'admin') {
    admin.role = 'admin';
    await persist();
  }
  console.log(`TaproCloud prototype listening on http://${HOST}:${PORT}`);
}

function json(res, status, data, extraHeaders = {}) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    ...extraHeaders
  });
  res.end(body);
}
function fail(res, status, message, extra = {}) { return json(res, status, { error: message, ...extra }); }

async function readJson(req, maxBytes = 64 * 1024) {
  let raw = '';
  for await (const chunk of req) {
    raw += chunk;
    if (Buffer.byteLength(raw) > maxBytes) {
      const error = new Error('Request body is too large.');
      error.status = 413;
      throw error;
    }
  }
  if (!raw.trim()) return {};
  try { return JSON.parse(raw); }
  catch { const error = new Error('Please send valid JSON.'); error.status = 400; throw error; }
}
function cookies(req) {
  const output = {};
  for (const part of String(req.headers.cookie || '').split(';')) {
    const index = part.indexOf('=');
    if (index < 0) continue;
    const key = part.slice(0, index).trim();
    const value = part.slice(index + 1).trim();
    try { output[key] = decodeURIComponent(value); } catch { output[key] = value; }
  }
  return output;
}
function getSessionUser(req) {
  const token = cookies(req).tc_session;
  if (!token) return null;
  const session = sessions.get(token);
  if (!session || session.expiresAt <= Date.now()) {
    sessions.delete(token);
    return null;
  }
  session.expiresAt = Date.now() + SESSION_TTL_MS;
  const user = store.users.find((u) => u.id === session.userId);
  return user || null;
}
function sessionCookie(token) {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  return `tc_session=${encodeURIComponent(token)}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${Math.floor(SESSION_TTL_MS / 1000)}${secure}`;
}
function clearSessionCookie() {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  return `tc_session=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0${secure}`;
}
function allowRateLimit(key, maxAttempts = 10, windowMs = 60_000) {
  const now = Date.now();
  const recent = (rateLimits.get(key) || []).filter((stamp) => now - stamp < windowMs);
  if (recent.length >= maxAttempts) {
    rateLimits.set(key, recent);
    return false;
  }
  recent.push(now);
  rateLimits.set(key, recent);
  return true;
}
function clientKey(req) { return String(req.socket.remoteAddress || 'unknown').replace(/^::ffff:/, ''); }
function requireUser(req, res) {
  const user = getSessionUser(req);
  if (!user) { fail(res, 401, 'Please sign in to continue.'); return null; }
  return user;
}
function requireAdmin(req, res) {
  const user = requireUser(req, res);
  if (!user) return null;
  if (user.role !== 'admin') { fail(res, 403, 'Admin access is required.'); return null; }
  return user;
}
function addEvent(type, detail, userId = null) {
  store.events.unshift({ id: makeId('evt'), type, detail, userId, createdAt: nowIso() });
  store.events = store.events.slice(0, 80);
}

function normalizeHttpsUrl(input) {
  let raw = String(input || '').trim();
  if (!raw) throw new Error('Enter a public HTTPS URL or domain.');
  if (!/^https?:\/\//i.test(raw)) raw = `https://${raw}`;
  let url;
  try { url = new URL(raw); } catch { throw new Error('That URL does not look valid.'); }
  if (url.protocol !== 'https:') throw new Error('Only public HTTPS endpoints are allowed.');
  if (url.username || url.password) throw new Error('URLs with embedded credentials are not allowed.');
  if (url.port && url.port !== '443') throw new Error('Only the standard HTTPS port is supported.');
  const hostname = url.hostname.replace(/\.$/, '').toLowerCase();
  if (!hostname || hostname === 'localhost' || hostname.endsWith('.localhost') || hostname.endsWith('.local')) {
    throw new Error('Private and local network targets are not allowed.');
  }
  if (net.isIP(hostname)) throw new Error('Use a public DNS hostname rather than an IP address.');
  if (!hostname.includes('.') || hostname.length > 253) throw new Error('Enter a fully qualified public hostname.');
  url.hostname = hostname;
  url.hash = '';
  return url.toString();
}
function isPublicIPv4(address) {
  const parts = address.split('.').map(Number);
  if (parts.length !== 4 || parts.some((part) => !Number.isInteger(part) || part < 0 || part > 255)) return false;
  const [a, b, c] = parts;
  if (a === 0 || a === 10 || a === 127 || a >= 224) return false;
  if (a === 100 && b >= 64 && b <= 127) return false;
  if (a === 169 && b === 254) return false;
  if (a === 172 && b >= 16 && b <= 31) return false;
  if (a === 192 && (b === 168 || (b === 0 && c <= 2) || (b === 88 && c === 99))) return false;
  if (a === 198 && (b === 18 || b === 19 || (b === 51 && c === 100))) return false;
  if (a === 203 && b === 0 && c === 113) return false;
  return true;
}
async function checkHttpsTarget(rawUrl) {
  const url = new URL(normalizeHttpsUrl(rawUrl));
  const hostname = url.hostname;
  const records = await dns.lookup(hostname, { all: true, family: 4, verbatim: true });
  if (!records.length || records.some((record) => !isPublicIPv4(record.address))) {
    throw new Error('This hostname does not resolve only to public IPv4 addresses.');
  }
  const pinnedAddress = records[0].address;
  const started = performance.now();
  return new Promise((resolve, reject) => {
    let settled = false;
    const finish = (error, result) => {
      if (settled) return;
      settled = true;
      if (error) reject(error); else resolve(result);
    };
    const request = https.request({
      protocol: 'https:', hostname, servername: hostname, port: 443,
      path: `${url.pathname || '/'}${url.search || ''}`, method: 'HEAD', agent: false,
      timeout: 5000,
      headers: { 'User-Agent': 'TaproCloud-Monitor/0.1', 'Accept': '*/*' },
      lookup: (_host, _options, callback) => callback(null, pinnedAddress, 4)
    }, (response) => {
      const result = {
        ok: response.statusCode >= 200 && response.statusCode < 500,
        statusCode: response.statusCode || 0,
        latencyMs: Math.max(1, Math.round(performance.now() - started)),
        checkedAt: nowIso()
      };
      response.resume();
      finish(null, result);
    });
    request.on('timeout', () => request.destroy(new Error('The request timed out after five seconds.')));
    request.on('error', (error) => finish(new Error(error.message || 'Could not reach that host.')));
    request.end();
  });
}

async function handleApi(req, res, url) {
  const method = req.method || 'GET';
  const pathname = url.pathname;

  if (method === 'GET' && pathname === '/api/health') return json(res, 200, { ok: true, time: nowIso() });
  if (method === 'GET' && pathname === '/api/ping') return json(res, 200, { ok: true, ts: Date.now(), edge: 'TaproCloud preview server' });
  if (method === 'GET' && pathname === '/api/products') {
    return json(res, 200, { products: store.products.filter((product) => product.active) });
  }
  if (method === 'GET' && pathname === '/api/games') {
    const games = GAME_CATALOG.map((game) => {
      const summary = gameSummary(game);
      summary.plans = summary.plans.map((plan) => {
        const live = store.products.find((item) => item.id === plan.productId);
        return live
          ? { ...plan, priceMonthly: live.priceMonthly, active: live.active, badge: live.badge }
          : { ...plan, active: false };
      });
      summary.startingPrice = summary.plans.length ? summary.plans[0].priceMonthly : summary.startingPrice;
      return summary;
    });
    return json(res, 200, { games });
  }

  const gameDetail = pathname.match(/^\/api\/games\/([^/]+)$/);
  if (method === 'GET' && gameDetail) {
    const game = GAME_CATALOG.find((entry) => entry.slug === decodeURIComponent(gameDetail[1]));
    if (!game) return fail(res, 404, 'That game is not in the catalogue.');
    const summary = gameSummary(game);
    const plans = summary.plans.map((plan) => {
      const live = store.products.find((item) => item.id === plan.productId);
      return live
        ? { ...plan, priceMonthly: live.priceMonthly, active: live.active, badge: live.badge }
        : { ...plan, active: false };
    });
    return json(res, 200, { game: { ...summary, plans } });
  }

  if (method === 'GET' && pathname === '/api/vps') {
    const families = VPS_FAMILIES.map((family) => ({
      ...family,
      image: resolveImage('vps', family.slug),
      plans: store.products.filter((product) => product.family === family.slug && product.active)
        .map((product) => ({ ...product }))
    }));
    return json(res, 200, { families });
  }

  const vpsFamilyMatch = pathname.match(/^\/api\/vps\/([^/]+)$/);
  if (method === 'GET' && vpsFamilyMatch) {
    const slug = decodeURIComponent(vpsFamilyMatch[1]).toLowerCase();
    const family = VPS_FAMILIES.find((item) => item.slug === slug);
    if (!family) return json(res, 404, { error: 'VPS family not found.' });
    return json(res, 200, {
      family: {
        ...family,
        image: resolveImage('vps', family.slug),
        plans: store.products.filter((product) => product.family === family.slug && product.active)
          .map((product) => ({ ...product }))
      }
    });
  }

  if (method === 'POST' && pathname === '/api/discount/validate') {
    const body = await readJson(req);
    const entry = findDiscount(body.code);
    const state = discountState(entry);
    if (!state.valid) return json(res, 200, { valid: false, message: state.message });
    return json(res, 200, { valid: true, code: entry.code, percent: entry.percent, message: state.message });
  }

  if (method === 'GET' && pathname === '/api/me') {
    return json(res, 200, { user: publicUser(getSessionUser(req)) });
  }

  if (method === 'POST' && pathname === '/api/auth/register') {
    if (!allowRateLimit(`register:${clientKey(req)}`, 6)) return fail(res, 429, 'Too many sign-up attempts. Please wait a minute.');
    const body = await readJson(req);
    const name = String(body.name || '').trim().slice(0, 70);
    const email = normalizeEmail(body.email);
    const password = String(body.password || '');
    if (name.length < 2) return fail(res, 400, 'Please enter your name.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail(res, 400, 'Please enter a valid email address.');
    if (password.length < 10 || password.length > 200) return fail(res, 400, 'Use a password between 10 and 200 characters.');
    if (store.users.some((user) => user.email === email)) return fail(res, 409, 'An account with that email already exists.');
    const salt = crypto.randomBytes(16).toString('hex');
    const user = { id: makeId('usr'), name, email, role: 'customer', salt, passwordHash: await passwordHash(password, salt), createdAt: nowIso() };
    store.users.push(user);
    addEvent('customer.created', `${name} created an account`, user.id);
    await persist();
    const token = crypto.randomBytes(32).toString('hex');
    sessions.set(token, { userId: user.id, expiresAt: Date.now() + SESSION_TTL_MS });
    return json(res, 201, { user: publicUser(user) }, { 'Set-Cookie': sessionCookie(token) });
  }

  if (method === 'POST' && pathname === '/api/auth/login') {
    if (!allowRateLimit(`login:${clientKey(req)}`, 10)) return fail(res, 429, 'Too many sign-in attempts. Please wait a minute.');
    const body = await readJson(req);
    const email = normalizeEmail(body.email);
    const user = store.users.find((entry) => entry.email === email);
    if (!user || !(await verifyPassword(String(body.password || ''), user.salt, user.passwordHash))) {
      return fail(res, 401, 'Email or password is incorrect.');
    }
    const token = crypto.randomBytes(32).toString('hex');
    sessions.set(token, { userId: user.id, expiresAt: Date.now() + SESSION_TTL_MS });
    addEvent('auth.login', `${user.name} signed in`, user.id);
    await persist();
    return json(res, 200, { user: publicUser(user) }, { 'Set-Cookie': sessionCookie(token) });
  }

  if (method === 'POST' && pathname === '/api/auth/logout') {
    const token = cookies(req).tc_session;
    if (token) sessions.delete(token);
    return json(res, 200, { ok: true }, { 'Set-Cookie': clearSessionCookie() });
  }

  if (method === 'POST' && pathname === '/api/auth/profile') {
    const user = requireUser(req, res); if (!user) return;
    const body = await readJson(req);
    const name = String(body.name || '').trim().slice(0, 70);
    if (name.length < 2) return fail(res, 400, 'Name must be at least two characters.');
    user.name = name;
    addEvent('customer.updated', `${user.name} updated their profile`, user.id);
    await persist();
    return json(res, 200, { user: publicUser(user) });
  }

  if (method === 'POST' && pathname === '/api/auth/password') {
    const user = requireUser(req, res); if (!user) return;
    const body = await readJson(req);
    const oldPassword = String(body.oldPassword || '');
    const newPassword = String(body.newPassword || '');
    if (!(await verifyPassword(oldPassword, user.salt, user.passwordHash))) return fail(res, 400, 'Current password is incorrect.');
    if (newPassword.length < 10 || newPassword.length > 200) return fail(res, 400, 'Use a new password between 10 and 200 characters.');
    user.salt = crypto.randomBytes(16).toString('hex');
    user.passwordHash = await passwordHash(newPassword, user.salt);
    await persist();
    return json(res, 200, { ok: true });
  }

  if (method === 'GET' && pathname === '/api/orders') {
    const user = requireUser(req, res); if (!user) return;
    const orders = store.orders.filter((order) => order.userId === user.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return json(res, 200, { orders });
  }

  if (method === 'POST' && pathname === '/api/orders') {
    const user = requireUser(req, res); if (!user) return;
    const body = await readJson(req);
    const product = store.products.find((item) => item.id === String(body.productId) && item.active);
    if (!product) return fail(res, 404, 'That plan is not currently available.');
    const region = String(body.region || 'Region selection pending').slice(0, 80);
    const hostname = String(body.hostname || '').trim().slice(0, 63);
    if (hostname && !/^[a-zA-Z0-9][a-zA-Z0-9-]{0,61}[a-zA-Z0-9]?$/.test(hostname)) return fail(res, 400, 'Hostname can use letters, numbers, and hyphens.');
    const gameOptions = body.gameOptions && typeof body.gameOptions === 'object' ? body.gameOptions : {};
    const discount = findDiscount(body.discountCode);
    const discountStatus = discountState(discount);
    const discountPercent = discountStatus.valid ? Number(discount.percent) : 0;
    const basePrice = Number(product.priceMonthly || 0);
    const discountedPrice = Math.round(basePrice * (1 - discountPercent / 100) * 100) / 100;
    if (discountStatus.valid) {
      discount.used = (discount.used || 0) + 1;
      addEvent('discount.applied', `${discount.code} applied to ${product.name}`, user.id);
    }
    const order = {
      id: makeId('ord'), userId: user.id, customerName: user.name, customerEmail: user.email,
      productId: product.id, productName: product.name, category: product.category,
      priceMonthly: discountedPrice,
      listPrice: basePrice,
      discount: discountStatus.valid ? { code: discount.code, percent: discountPercent, amount: Math.round((basePrice - discountedPrice) * 100) / 100 } : null,
      game: product.gameSlug ? {
        slug: product.gameSlug, tier: product.tier, tierLabel: product.tierLabel,
        slots: product.slots, edition: product.edition,
        slotsRequested: Math.max(1, Math.min(500, Number(gameOptions.slots) || product.slots || 10))
      } : null,
      config: {
        region, hostname: hostname || null,
        os: String(body.os || (product.gameSlug ? product.edition : 'Ubuntu')).slice(0, 40),
        modPack: product.gameSlug ? String(gameOptions.modPack || 'Vanilla').slice(0, 60) : null
      },
      status: 'awaiting_review', createdAt: nowIso(), updatedAt: nowIso()
    };
    store.orders.push(order);
    addEvent('order.created', `${user.name} requested ${product.name}`, user.id);
    await persist();
    return json(res, 201, { order, note: 'Demo order saved. No payment was taken and no service was provisioned.' });
  }

  if (method === 'GET' && pathname === '/api/monitors') {
    const user = requireUser(req, res); if (!user) return;
    const monitors = store.monitors.filter((monitor) => monitor.userId === user.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return json(res, 200, { monitors });
  }

  if (method === 'POST' && pathname === '/api/monitors') {
    const user = requireUser(req, res); if (!user) return;
    const body = await readJson(req);
    const name = String(body.name || '').trim().slice(0, 60);
    if (name.length < 2) return fail(res, 400, 'Give this monitor a name.');
    let targetUrl;
    try { targetUrl = normalizeHttpsUrl(body.url); } catch (error) { return fail(res, 400, error.message); }
    const existing = store.monitors.find((m) => m.userId === user.id && m.url === targetUrl);
    if (existing) return fail(res, 409, 'You already have a monitor for that URL.');
    const monitor = { id: makeId('mon'), userId: user.id, name, url: targetUrl, status: 'not_checked', lastCheck: null, createdAt: nowIso() };
    store.monitors.push(monitor);
    addEvent('monitor.created', `${user.name} added ${name}`, user.id);
    await persist();
    return json(res, 201, { monitor });
  }

  const monitorDelete = pathname.match(/^\/api\/monitors\/([^/]+)$/);
  if (method === 'DELETE' && monitorDelete) {
    const user = requireUser(req, res); if (!user) return;
    const monitor = store.monitors.find((m) => m.id === decodeURIComponent(monitorDelete[1]) && m.userId === user.id);
    if (!monitor) return fail(res, 404, 'Monitor not found.');
    store.monitors = store.monitors.filter((m) => m.id !== monitor.id);
    await persist();
    return json(res, 200, { ok: true });
  }

  const monitorCheck = pathname.match(/^\/api\/monitors\/([^/]+)\/check$/);
  if (method === 'POST' && monitorCheck) {
    const user = requireUser(req, res); if (!user) return;
    const monitor = store.monitors.find((m) => m.id === decodeURIComponent(monitorCheck[1]) && m.userId === user.id);
    if (!monitor) return fail(res, 404, 'Monitor not found.');
    try {
      const result = await checkHttpsTarget(monitor.url);
      monitor.status = result.ok ? 'up' : 'degraded';
      monitor.lastCheck = result;
      await persist();
      return json(res, 200, { monitor, result, source: 'single HTTPS check from this app server' });
    } catch (error) {
      monitor.status = 'down';
      monitor.lastCheck = { ok: false, statusCode: 0, latencyMs: null, checkedAt: nowIso(), error: error.message };
      await persist();
      return json(res, 200, { monitor, result: monitor.lastCheck, source: 'single HTTPS check from this app server' });
    }
  }

  if (method === 'GET' && pathname === '/api/admin/overview') {
    const user = requireAdmin(req, res); if (!user) return;
    const orders = [...store.orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    const recentEvents = store.events.slice(0, 8).map((event) => ({ ...event }));
    const activeMonitors = store.monitors.filter((m) => m.status === 'up').length;
    return json(res, 200, {
      stats: {
        customers: store.users.filter((u) => u.role === 'customer').length,
        orders: store.orders.length,
        awaitingReview: store.orders.filter((o) => o.status === 'awaiting_review').length,
        monitors: store.monitors.length,
        monitorsUp: activeMonitors
      },
      recentOrders: orders.slice(0, 6),
      chartOrders: orders.filter((order) => Date.parse(order.createdAt) >= Date.now() - 7 * 24 * 60 * 60 * 1000),
      recentEvents
    });
  }

  if (method === 'GET' && pathname === '/api/admin/orders') {
    const user = requireAdmin(req, res); if (!user) return;
    const orders = [...store.orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return json(res, 200, { orders });
  }

  const adminOrder = pathname.match(/^\/api\/admin\/orders\/([^/]+)$/);
  if (method === 'PATCH' && adminOrder) {
    const user = requireAdmin(req, res); if (!user) return;
    const body = await readJson(req);
    const allowed = new Set(['awaiting_review', 'in_review', 'approved', 'cancelled']);
    if (!allowed.has(body.status)) return fail(res, 400, 'Unsupported order status.');
    const order = store.orders.find((item) => item.id === decodeURIComponent(adminOrder[1]));
    if (!order) return fail(res, 404, 'Order not found.');
    order.status = body.status;
    order.updatedAt = nowIso();
    addEvent('order.updated', `Order ${order.id} moved to ${body.status}`, user.id);
    await persist();
    return json(res, 200, { order });
  }

  if (method === 'GET' && pathname === '/api/admin/users') {
    const user = requireAdmin(req, res); if (!user) return;
    const users = [...store.users].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).map((entry) => ({
      ...publicUser(entry), orderCount: store.orders.filter((o) => o.userId === entry.id).length,
      monitorCount: store.monitors.filter((m) => m.userId === entry.id).length
    }));
    return json(res, 200, { users });
  }

  if (method === 'GET' && pathname === '/api/admin/monitoring') {
    const user = requireAdmin(req, res); if (!user) return;
    const monitors = store.monitors.map((monitor) => ({ ...monitor, customer: publicUser(store.users.find((u) => u.id === monitor.userId)) }));
    return json(res, 200, { monitors });
  }

  if (method === 'GET' && pathname === '/api/admin/catalog') {
    const user = requireAdmin(req, res); if (!user) return;
    return json(res, 200, { products: store.products });
  }

  if (method === 'GET' && pathname === '/api/admin/games') {
    const user = requireAdmin(req, res); if (!user) return;
    const games = GAME_CATALOG.map((game) => {
      const summary = gameSummary(game);
      const plans = summary.plans.map((plan) => {
        const live = store.products.find((item) => item.id === plan.productId);
        return live
          ? { ...plan, productId: live.id, name: live.name, priceMonthly: live.priceMonthly, active: live.active }
          : { ...plan, priceMonthly: null, active: false };
      });
      return { slug: game.slug, name: game.name, genre: game.genre, plans };
    });
    return json(res, 200, { games });
  }

  if (method === 'GET' && pathname === '/api/admin/vps') {
    const user = requireAdmin(req, res); if (!user) return;
    const families = VPS_FAMILIES.map((family) => ({
      slug: family.slug,
      name: family.name,
      plans: store.products
        .filter((product) => product.family === family.slug)
        .map((product) => ({ ...product }))
    }));
    return json(res, 200, { families });
  }

  const adminProduct = pathname.match(/^\/api\/admin\/catalog\/([^/]+)$/);
  if (method === 'PATCH' && adminProduct) {
    const user = requireAdmin(req, res); if (!user) return;
    const body = await readJson(req);
    const product = store.products.find((item) => item.id === decodeURIComponent(adminProduct[1]));
    if (!product) return fail(res, 404, 'Plan not found.');
    if (typeof body.active === 'boolean') product.active = body.active;
    if (body.priceMonthly !== undefined) {
      const price = Number(body.priceMonthly);
      if (!Number.isFinite(price) || price < 0 || price > 100000) return fail(res, 400, 'Enter a valid monthly price.');
      product.priceMonthly = Math.round(price * 100) / 100;
    }
    addEvent('catalog.updated', `${user.name} updated ${product.name}`, user.id);
    await persist();
    return json(res, 200, { product });
  }

  if (method === 'GET' && pathname === '/api/admin/discounts') {
    const admin = requireAdmin(req, res); if (!admin) return;
    return json(res, 200, { discounts: store.discounts || [] });
  }

  if (method === 'POST' && pathname === '/api/admin/discounts') {
    const admin = requireAdmin(req, res); if (!admin) return;
    const body = await readJson(req);
    const code = normalizeDiscountCode(body.code);
    const percent = Number(body.percent);
    if (code.length < 3) return fail(res, 400, 'Discount codes need at least three characters.');
    if (!Number.isFinite(percent) || percent <= 0 || percent > 100) return fail(res, 400, 'Enter a percentage between 1 and 100.');
    if (findDiscount(code)) return fail(res, 409, 'A discount with that code already exists.');
    const entry = {
      code,
      percent: Math.round(percent),
      maxUses: Math.max(0, Number(body.maxUses) || 0),
      used: 0,
      expiresAt: body.expiresAt || null,
      active: true,
      createdAt: nowIso()
    };
    store.discounts.push(entry);
    addEvent('discount.created', `${admin.name} created discount ${code}`, admin.id);
    await persist();
    return json(res, 201, { discount: entry });
  }

  const adminDiscount = pathname.match(/^\/api\/admin\/discounts\/([^/]+)$/);
  if (method === 'PATCH' && adminDiscount) {
    const admin = requireAdmin(req, res); if (!admin) return;
    const body = await readJson(req);
    const entry = store.discounts.find((item) => item.code === decodeURIComponent(adminDiscount[1]));
    if (!entry) return fail(res, 404, 'Discount not found.');
    if (typeof body.active === 'boolean') entry.active = body.active;
    if (body.maxUses !== undefined) entry.maxUses = Math.max(0, Number(body.maxUses) || 0);
    await persist();
    return json(res, 200, { discount: entry });
  }

  if (method === 'DELETE' && adminDiscount) {
    const admin = requireAdmin(req, res); if (!admin) return;
    const code = decodeURIComponent(adminDiscount[1]);
    const before = store.discounts.length;
    store.discounts = store.discounts.filter((item) => item.code !== code);
    if (store.discounts.length === before) return fail(res, 404, 'Discount not found.');
    await persist();
    return json(res, 200, { ok: true });
  }

  if (method === 'POST' && pathname === '/api/admin/free-plans') {
    const admin = requireAdmin(req, res); if (!admin) return;
    const body = await readJson(req);
    const name = String(body.name || '').trim().slice(0, 60);
    if (name.length < 2) return fail(res, 400, 'Give the free plan a name.');
    const vcpu = Math.max(1, Math.min(32, Number(body.vcpu) || 1));
    const memoryGb = Math.max(0.25, Math.min(64, Number(body.memoryGb) || 1));
    const diskGb = Math.max(5, Math.min(2000, Number(body.diskGb) || 10));
    const bandwidthTb = Math.max(0.05, Math.min(10, Number(body.bandwidthTb) || 0.1));
    const plan = {
      id: `free-${crypto.randomBytes(4).toString('hex')}`,
      name,
      family: 'free',
      category: 'Free VPS',
      priceMonthly: 0,
      vcpu, memoryGb, diskGb, bandwidthTb,
      badge: 'Free forever',
      description: `${name} — a no-cost instance with ${vcpu} vCPU, ${memoryGb} GB RAM and ${diskGb} GB NVMe storage.`,
      image: resolveImage('vps', 'free'),
      limits: '1 instance per account · fair use only',
      freeTier: true,
      active: true
    };
    store.products.push(plan);
    addEvent('catalog.updated', `${admin.name} added the free plan ${name}`, admin.id);
    await persist();
    return json(res, 201, { product: plan });
  }

  if (method === 'GET' && pathname === '/api/admin/integrations') {
    const user = requireAdmin(req, res); if (!user) return;
    return json(res, 200, { integrations: getIntegrationCards() });
  }

  return fail(res, 404, 'API route not found.');
}

const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.ico': 'image/x-icon', '.webmanifest': 'application/manifest+json'
};
async function serveStatic(req, res, url) {
  if (req.method !== 'GET' && req.method !== 'HEAD') return fail(res, 405, 'Method not allowed.');
  let requestPath = decodeURIComponent(url.pathname);
  if (requestPath === '/') requestPath = '/index.html';
  // Browsers request /favicon.ico even when the page declares an inline SVG
  // icon. Serve the same mark so the request never 404s.
  if (requestPath === '/favicon.ico') {
    res.writeHead(200, {
      'Content-Type': 'image/svg+xml',
      'Cache-Control': 'public, max-age=86400',
      'X-Content-Type-Options': 'nosniff'
    });
    return res.end(FAVICON_SVG);
  }
  const normalized = path.normalize(path.join(PUBLIC_DIR, requestPath));
  if (!normalized.startsWith(PUBLIC_DIR + path.sep) && normalized !== PUBLIC_DIR) return fail(res, 403, 'Forbidden.');
  let file = normalized;
  try {
    const stat = await fs.promises.stat(file);
    if (!stat.isFile()) throw new Error('Not a file');
    res.writeHead(200, {
      'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream',
      'Cache-Control': 'no-cache', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin-when-cross-origin',
      'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
      'Content-Security-Policy': "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'"
    });
    if (req.method === 'HEAD') return res.end();
    fs.createReadStream(file).pipe(res);
  } catch {
    return fail(res, 404, 'File not found.');
  }
}

const server = http.createServer(async (req, res) => {
  try {
    const host = req.headers.host || `localhost:${PORT}`;
    const url = new URL(req.url || '/', `http://${host}`);
    if (url.pathname.startsWith('/api/')) return await handleApi(req, res, url);
    return await serveStatic(req, res, url);
  } catch (error) {
    console.error('Request error:', error);
    if (!res.headersSent) return fail(res, error.status || 500, error.status ? error.message : 'Something went wrong.');
    res.destroy();
  }
});

initialize().then(() => {
  server.listen(PORT, HOST);
}).catch((error) => {
  console.error('Startup failed:', error);
  process.exit(1);
});

function shutdown() {
  server.close(async () => {
    try { await persist(); } catch (error) { console.error(error); }
    process.exit(0);
  });
}
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
