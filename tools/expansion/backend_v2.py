#!/usr/bin/env python3
"""Backend expansion: VPS families, discount codes, free-tier plans, new admin account."""
import re

path = 'server.js'
text = open(path, encoding='utf-8').read()

# ---------------------------------------------------------------- 1. admin account
old_admin = """  const adminEmail = normalizeEmail(process.env.ADMIN_EMAIL || 'admin@taprocloud.site');
  let admin = store.users.find((u) => u.email === adminEmail);
  if (!admin) {
    const salt = crypto.randomBytes(16).toString('hex');
    const password = process.env.ADMIN_PASSWORD || 'TaproDemo!2026';
    admin = {
      id: makeId('usr'), name: 'TaproCloud Admin', email: adminEmail, role: 'admin',
      salt, passwordHash: await passwordHash(password, salt), createdAt: nowIso()
    };
    store.users.push(admin);
    await persist();
    console.log(`Demo admin created: ${adminEmail} / ${password}`);
    console.log('Set ADMIN_EMAIL and ADMIN_PASSWORD before using this outside the prototype.');
  }"""
new_admin = """  const adminEmail = normalizeEmail(process.env.ADMIN_EMAIL || DEFAULT_ADMIN_EMAIL);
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
  }"""
assert old_admin in text
text = text.replace(old_admin, new_admin, 1)

# ---------------------------------------------------------------- 2. constants
old_const = "const GAME_CATALOG = require('./games.json');"
new_const = """const GAME_CATALOG = require('./games.json');

const DEFAULT_ADMIN_EMAIL = 'TaproCloudadmin@devloper.com';
const DEFAULT_ADMIN_PASSWORD = 'Tapro.adminDev';"""
assert old_const in text
text = text.replace(old_const, new_const, 1)

# ---------------------------------------------------------------- 3. VPS catalogue
old_base = "const BASE_PRODUCTS = ["
vps_block = """const VPS_FAMILIES = [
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
  image: `/img/vps/${product.family}.jpg`
}));

const BASE_PRODUCTS = ["""
assert old_base in text
text = text.replace(old_base, vps_block, 1)

# ---------------------------------------------------------------- 4. seed products
old_seed = "const SEED_PRODUCTS = [...BASE_PRODUCTS, ...buildGameProducts()];"
new_seed = "const SEED_PRODUCTS = [...BASE_PRODUCTS, ...VPS_PRODUCTS, ...buildGameProducts()];"
assert old_seed in text
text = text.replace(old_seed, new_seed, 1)

# ---------------------------------------------------------------- 5. store shape
old_store = "  return { users: [], orders: [], monitors: [], products: SEED_PRODUCTS.map((p) => ({ ...p })), events: [] };"
new_store = "  return { users: [], orders: [], monitors: [], products: SEED_PRODUCTS.map((p) => ({ ...p })), discounts: [], events: [] };"
assert old_store in text
text = text.replace(old_store, new_store, 1)

old_keys = "      for (const key of ['users', 'orders', 'monitors', 'products', 'events']) {"
new_keys = "      for (const key of ['users', 'orders', 'monitors', 'products', 'discounts', 'events']) {"
assert old_keys in text
text = text.replace(old_keys, new_keys, 1)

# ---------------------------------------------------------------- 6. discount helpers
old_helpers = "function nowIso() { return new Date().toISOString(); }"
new_helpers = """function normalizeDiscountCode(value) {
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
function nowIso() { return new Date().toISOString(); }"""
assert old_helpers in text
text = text.replace(old_helpers, new_helpers, 1)

# ---------------------------------------------------------------- 7. games API exposes image
old_games = """function gameSummary(game) {
  return {
    slug: game.slug, name: game.name, shortName: game.shortName, genre: game.genre,"""
new_games = """function gameSummary(game) {
  return {
    slug: game.slug, name: game.name, shortName: game.shortName, genre: game.genre,
    image: `/img/games/${game.slug}.jpg`,"""
assert old_games in text
text = text.replace(old_games, new_games, 1)

# ---------------------------------------------------------------- 8. API routes
old_api = """  if (method === 'GET' && pathname === '/api/me') {"""
new_api = """  if (method === 'GET' && pathname === '/api/vps') {
    const families = VPS_FAMILIES.map((family) => ({
      ...family,
      plans: store.products.filter((product) => product.family === family.slug && product.active)
        .map((product) => ({ ...product }))
    }));
    return json(res, 200, { families });
  }

  if (method === 'POST' && pathname === '/api/discount/validate') {
    const body = await readJson(req);
    const entry = findDiscount(body.code);
    const state = discountState(entry);
    if (!state.valid) return json(res, 200, { valid: false, message: state.message });
    return json(res, 200, { valid: true, code: entry.code, percent: entry.percent, message: state.message });
  }

  if (method === 'GET' && pathname === '/api/me') {"""
assert old_api in text
text = text.replace(old_api, new_api, 1)

# ---------------------------------------------------------------- 9. order: apply discount
old_order = """    const gameOptions = body.gameOptions && typeof body.gameOptions === 'object' ? body.gameOptions : {};
    const order = {"""
new_order = """    const gameOptions = body.gameOptions && typeof body.gameOptions === 'object' ? body.gameOptions : {};
    const discount = findDiscount(body.discountCode);
    const discountStatus = discountState(discount);
    const discountPercent = discountStatus.valid ? Number(discount.percent) : 0;
    const basePrice = Number(product.priceMonthly || 0);
    const discountedPrice = Math.round(basePrice * (1 - discountPercent / 100) * 100) / 100;
    if (discountStatus.valid) {
      discount.used = (discount.used || 0) + 1;
      addEvent('discount.applied', `${discount.code} applied to ${product.name}`, user.id);
    }
    const order = {"""
assert old_order in text
text = text.replace(old_order, new_order, 1)

old_price = "      priceMonthly: product.priceMonthly,\n      game: product.gameSlug ? {"
new_price = """      priceMonthly: discountedPrice,
      listPrice: basePrice,
      discount: discountStatus.valid ? { code: discount.code, percent: discountPercent, amount: Math.round((basePrice - discountedPrice) * 100) / 100 } : null,
      game: product.gameSlug ? {"""
assert old_price in text
text = text.replace(old_price, new_price, 1)

old_note = "    return json(res, 201, { order, note: 'Demo order saved. No payment was taken and no service was provisioned.' });"
new_note = "    return json(res, 201, { order, note: 'Demo order saved. No payment was taken and no service was provisioned.' });"
assert old_note in text

# ---------------------------------------------------------------- 10. admin routes
old_admin_api = """  if (method === 'GET' && pathname === '/api/admin/integrations') {"""
new_admin_api = """  if (method === 'GET' && pathname === '/api/admin/discounts') {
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

  const adminDiscount = pathname.match(/^\\/api\\/admin\\/discounts\\/([^/]+)$/);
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
      image: '/img/vps/free.jpg',
      limits: '1 instance per account · fair use only',
      freeTier: true,
      active: true
    };
    store.products.push(plan);
    addEvent('catalog.updated', `${admin.name} added the free plan ${name}`, admin.id);
    await persist();
    return json(res, 201, { product: plan });
  }

  if (method === 'GET' && pathname === '/api/admin/integrations') {"""
assert old_admin_api in text
text = text.replace(old_admin_api, new_admin_api, 1)

open(path, 'w', encoding='utf-8').write(text)
print('server.js expanded: VPS families, discounts, free plans, new admin account')
