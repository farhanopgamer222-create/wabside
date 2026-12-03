'use strict';

const app = document.getElementById('app');
const toastRoot = document.getElementById('toast-root');
const DEMO_PRODUCTS = [
  { id:'vm-starter', name:'Cloud VM Starter', category:'Virtual machine', description:'A dependable first server for APIs, sites, and small projects.', priceMonthly:4.5, vcpu:2, memoryGb:2, diskGb:40, bandwidthTb:2, badge:'Good for getting started', active:true },
  { id:'vm-compute', name:'Cloud VM Compute', category:'Virtual machine', description:'More headroom for busy applications and production workloads.', priceMonthly:9.9, vcpu:4, memoryGb:8, diskGb:100, bandwidthTb:5, badge:'Popular', active:true },
  { id:'lxc-flex', name:'LXC Flex', category:'LXC container', description:'Lightweight Linux compute with a fast path from idea to runtime.', priceMonthly:3.2, vcpu:2, memoryGb:4, diskGb:50, bandwidthTb:2, badge:'Lightweight', active:true },
  { id:'game-node', name:'Game Node', category:'Game hosting', description:'Responsive compute for community servers and multiplayer worlds.', priceMonthly:7.5, vcpu:4, memoryGb:8, diskGb:80, bandwidthTb:4, badge:'Low-latency ready', active:true },
  { id:'web-start', name:'Web & Bot Starter', category:'App hosting', description:'A tidy home for a website, worker, or always-on bot.', priceMonthly:2.8, vcpu:1, memoryGb:2, diskGb:25, bandwidthTb:1, badge:'Simple and small', active:true }
];
const ICONS = {
  grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/>',
  server:'<rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="14" width="18" height="7" rx="2"/><path d="M7 7.5h.01M7 17.5h.01M11 7.5h6M11 17.5h6"/>',
  layers:'<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5M3 16l9 5 9-5"/>',
  cart:'<path d="M3 4h2l2.1 11.2a2 2 0 0 0 2 1.6h8.8a2 2 0 0 0 1.9-1.4L22 8H6"/><circle cx="10" cy="20" r="1"/><circle cx="18" cy="20" r="1"/>',
  activity:'<path d="M3 12h4l2.5-7 4.5 14 2.5-7H21"/>',
  users:'<path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="10" cy="7" r="4"/><path d="M20 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
  settings:'<circle cx="12" cy="12" r="3"/><path d="m19.4 15 .1.1 1.2 1-1.2 2.1-1.5-.6a7.7 7.7 0 0 1-1.7 1l-.3 1.6h-2.4l-.3-1.6a7.7 7.7 0 0 1-1.7-1l-1.5.6-1.2-2.1 1.2-1a7.2 7.2 0 0 1 0-2l-1.2-1 1.2-2.1 1.5.6a7.7 7.7 0 0 1 1.7-1l.3-1.6h2.4l.3 1.6a7.7 7.7 0 0 1 1.7 1l1.5-.6 1.2 2.1-1.2 1a7.2 7.2 0 0 1 0 2Z"/>',
  globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
  cpu:'<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 9h6v6H9zM9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>',
  shield:'<path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z"/><path d="m9 12 2 2 4-4"/>',
  bolt:'<path d="m13 2-3 8h7l-6 12 1-9H6l7-11Z"/>',
  storage:'<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v6c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 11v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/>',
  code:'<path d="m8 8-4 4 4 4M16 8l4 4-4 4M14 5l-4 14"/>',
  arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>',
  check:'<path d="m5 12 4 4L19 6"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
  refresh:'<path d="M20 7v5h-5M4 17v-5h5"/><path d="M5.5 9A7 7 0 0 1 18 6l2 6M4 12l2 6a7 7 0 0 0 12.5-3"/>',
  link:'<path d="M10 13a5 5 0 0 0 7.1 0l3-3A5 5 0 0 0 13 2.9l-1.7 1.7M14 11a5 5 0 0 0-7.1 0l-3 3A5 5 0 0 0 11 21.1l1.7-1.7"/>',
  menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',
  close:'<path d="m18 6-12 12M6 6l12 12"/>',
  monitor:'<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>',
  mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  lock:'<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/>',
  terminal:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="m7 9 3 3-3 3M13 15h4"/>',
  spark:'<path d="m12 2 1.7 6.3L20 10l-6.3 1.7L12 18l-1.7-6.3L4 10l6.3-1.7L12 2Z"/><path d="m19 16 .8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16Z"/>',
  box:'<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="M3 8v8l9 5 9-5V8M12 13v8"/>',
  cloud:'<path d="M20 16.2A4.5 4.5 0 0 0 18.5 7.5h-1.2A7 7 0 0 0 4 9a4.5 4.5 0 0 0 .5 9h13"/><path d="m10 13-2 2 2 2M14 13l2 2-2 2"/>',
  wallet:'<rect x="3" y="5" width="18" height="15" rx="2"/><path d="M3 8h18M16 14h2"/>',
  closeCircle:'<circle cx="12" cy="12" r="9"/><path d="m15 9-6 6m0-6 6 6"/>',
  file:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h8"/>'
};
function icon(name, extraClass='') { return `<span class="icon ${extraClass}"><svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[name] || ICONS.spark}</svg></span>`; }
function escapeHtml(value) { return String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[char]); }
function money(value) { return `$${Number(value || 0).toFixed(2)}`; }
function prettyDate(value) { if (!value) return '—'; const date = new Date(value); return Number.isNaN(date.getTime()) ? '—' : date.toLocaleDateString(undefined, { month:'short', day:'numeric', year:'numeric' }); }
function prettyTime(value) { if (!value) return 'Not checked'; const date = new Date(value); return Number.isNaN(date.getTime()) ? 'Not checked' : date.toLocaleString(undefined, { month:'short', day:'numeric', hour:'numeric', minute:'2-digit' }); }
function initials(name) { return String(name || 'TC').split(/\s+/).filter(Boolean).slice(0,2).map((part) => part[0]).join('').toUpperCase() || 'TC'; }
function showToast(message, type='success') {
  const node = document.createElement('div');
  node.className = `toast${type === 'error' ? ' error' : ''}`;
  node.textContent = message;
  toastRoot.appendChild(node);
  window.setTimeout(() => node.remove(), 3800);
}
async function api(path, options={}) {
  const headers = { ...(options.headers || {}) };
  if (options.body && !headers['Content-Type']) headers['Content-Type'] = 'application/json';
  const response = await fetch(path.startsWith('/api') ? path : `/api${path}`, { credentials:'same-origin', cache:'no-store', ...options, headers });
  let data;
  try { data = await response.json(); } catch { data = {}; }
  if (!response.ok) throw new Error(data.error || `Request failed (${response.status}).`);
  return data;
}
function getRoute() { const hash = window.location.hash.slice(1) || '/'; return (hash.split('?')[0].split('#')[0] || '/').replace(/\/$/, '') || '/'; }
function getHashQuery() { const hash = window.location.hash.slice(1); const index = hash.indexOf('?'); return new URLSearchParams(index >= 0 ? hash.slice(index + 1) : ''); }
function setHash(route) { window.location.hash = route; }
function siteBrand() { return `<a href="#/" class="brand" aria-label="TaproCloud home"><span class="brand-mark"><span></span><span></span><span></span></span><span class="brand-name">TaproCloud<small>cloud infrastructure</small></span></a>`; }

function siteHeader(active='') {
  const links = [['/vps','VPS'],['/games','Games'],['/rdp','Windows RDP'],['/pricing','Pricing'],['/locations','Locations'],['/network','Network'],['/status','Status'],['/docs','Docs']];
  return `<header class="site-nav"><div class="nav-inner">${siteBrand()}<nav class="nav-links" aria-label="Main navigation">${links.map(([href,label]) => `<a class="${active===href?'active':''}" href="#${href}">${label}</a>`).join('')}</nav><div class="nav-actions">${currentUser ? `<a class="btn btn-ghost nav-login" href="${currentUser.role==='admin'?'#/admin':'#/console'}">Console</a>` : `<a class="btn btn-ghost nav-login" href="#/login">Log in</a>`}<a class="btn btn-primary" href="${currentUser ? (currentUser.role==='admin'?'#/admin':'#/console') : '#/register'}">${currentUser?'Open console':'Get started'} ${icon('arrow')}</a><button class="btn btn-ghost nav-mobile-toggle" type="button" data-action="mobile-nav" aria-label="Open navigation">${icon('menu')}</button></div></div><div class="mobile-nav" id="mobileNav" hidden>${links.map(([href,label]) => `<a href="#${href}">${label}</a>`).join('')}<a href="#/login">Log in</a></div></header>`;
}
function siteFooter() {
  return `<footer class="site-footer"><div class="footer-inner"><div class="footer-top"><div class="footer-brand">${siteBrand()}<p>Cloud compute made clear. Explore plans, configure a service request, and keep an eye on the essentials from one clean console.</p></div><div class="footer-col"><strong>Platform</strong><a href="#/vps">All VPS</a><a href="#/services">Services</a><a href="#/pricing">Pricing</a><a href="#/compare">Compare plans</a></div><div class="footer-col"><strong>VPS</strong><a href="#/vps/kvm">KVM VPS</a><a href="#/vps/lxc">LXC VPS</a><a href="#/vps/docker">Docker VPS</a><a href="#/vps/free">Free VPS</a><a href="#/rdp">Windows RDP</a></div><div class="footer-col"><strong>Game servers</strong><a href="#/games">All games</a><a href="#/games/minecraft-java">Minecraft Java</a><a href="#/games/rust">Rust</a><a href="#/games/palworld">Palworld</a></div><div class="footer-col"><strong>Resources</strong><a href="#/network">Network test</a><a href="#/status">Platform status</a><a href="#/docs">Documentation</a><a href="#/docs#integrations">Integrations</a></div><div class="footer-col"><strong>Account</strong><a href="#/register">Create account</a><a href="#/login">Sign in</a><a href="#/admin/integrations">Admin panel</a></div></div><div class="footer-bottom"><span>© ${new Date().getFullYear()} TaproCloud · Preview build</span><span>Demo mode: no payments are collected and no servers are provisioned.</span></div></div></footer>`;
}
function pageHero(eyebrow, title, description, active) {
  return `${siteHeader(active)}<section class="page-hero"><div class="page-hero-inner"><div class="page-title"><div class="eyebrow light">${escapeHtml(eyebrow)}</div><h1>${title}</h1><p>${description}</p></div></div></section>`;
}
function productPlanCard(product, index=0, compact=false) {
  const featured = product.id === 'vm-compute' || index === 1;
  return `<article class="plan-card tilt-card ${featured?'featured':''}" data-tilt="6" data-reveal>${product.badge ? `<span class="plan-badge">${escapeHtml(product.badge)}</span>` : ''}<h3>${escapeHtml(product.name)}</h3><div class="plan-category">${escapeHtml(product.category)}</div><div class="price-line"><strong>${money(product.priceMonthly)}</strong><span>USD / mo</span></div><div class="billing-note">Indicative preview pricing · billed monthly after integration</div><ul class="plan-specs"><li><span>vCPU</span><strong>${product.vcpu} cores</strong></li><li><span>Memory</span><strong>${product.memoryGb} GB</strong></li><li><span>NVMe disk</span><strong>${product.diskGb} GB</strong></li>${compact?'':`<li><span>Included transfer</span><strong>${product.bandwidthTb} TB</strong></li>`}</ul><button class="btn ${featured?'btn-dark':'btn-outline'} btn-wide" type="button" data-action="open-order" data-product-id="${escapeHtml(product.id)}">Configure plan ${icon('arrow')}</button></article>`;
}
function renderHome(products, games=[], families=[]) {
  const serviceCards = [
    ['server','Virtual machines','Full virtual servers with flexible AMD / Intel compute, NVMe storage, and root access.','/services'],
    ['layers','LXC containers','Lightweight Linux environments for fast deployments and efficient workloads.','/services'],
    ['cloud','Cloud VPS','Scalable virtual compute with simple controls and a straight-forward path to growth.','/pricing'],
    ['bolt','Game hosting','Low-latency-ready compute for multiplayer servers and gaming communities.','/games'],
    ['globe','Website hosting','A simple starting point for sites, WordPress, and small online projects.','/services'],
    ['code','Bot & app hosting','Keep bots, workers, and little services running around the clock.','/services']
  ];
  const preview = products.filter((p) => p.active && p.category!=='Game hosting').slice(0,3);
  const featuredGames = games.slice(0,6);
  return `${siteHeader()}<main>
    <section class="hero"><div class="hero-inner"><div class="hero-copy"><span class="pill"><i class="pulse-dot"></i> Cloud infrastructure · preview console</span><h1>Power your next <em>big idea.</em></h1><p>High-performance virtual machines, lightweight containers, and simple hosting — brought together in one clear, easy-to-use platform.</p><div class="hero-buttons"><a class="btn btn-primary" href="#/pricing">Explore plans ${icon('arrow')}</a><a class="btn btn-ghost" href="${currentUser?(currentUser.role==='admin'?'#/admin':'#/console'):'#/register'}">${currentUser?'Open console':'Create an account'}</a></div><ul class="hero-trust"><li><span class="checkmark">✓</span> NVMe-ready plans</li><li><span class="checkmark">✓</span> Flexible configurations</li><li><span class="checkmark">✓</span> Clear service controls</li></ul><div class="hero-disclaimer"><span class="info-symbol">ⓘ</span><span>Preview build: connect billing and a server provider before taking payments or provisioning live services.</span></div></div><div class="hero-visual"><div class="globe-wrap"><canvas id="globeCanvas" aria-label="Animated 3D globe with illustrative network links"></canvas></div><div class="globe-badge top"><span class="badge-label">Browser → preview edge</span><strong><span data-ping-value>--</span><em>ms</em></strong><small>Live round-trip check</small></div><div class="globe-badge bottom"><span class="badge-label">Network fabric</span><strong><i class="pulse-dot"></i> Preview online</strong><small>Illustrative node map</small></div></div></div><div class="hero-scroll">Scroll to explore</div></section>
    <section class="stats-band"><div class="stats-grid"><div class="stat-band-item"><span class="stat-band-icon">${icon('cpu')}</span><div><strong>AMD / Intel</strong><span>Flexible compute choices</span></div></div><div class="stat-band-item"><span class="stat-band-icon">${icon('storage')}</span><div><strong>NVMe storage</strong><span>Fast, responsive disks</span></div></div><div class="stat-band-item"><span class="stat-band-icon">${icon('shield')}</span><div><strong>Secure by design</strong><span>Account access controls</span></div></div><div class="stat-band-item"><span class="stat-band-icon">${icon('activity')}</span><div><strong>Live network test</strong><span>Measure this console edge</span></div></div></div></section>
    <section class="section"><div class="section-inner"><div class="section-head" data-reveal><div><div class="section-tag">One cloud. Every kind of project.</div><h2>Choose your platform.</h2></div><p>Explore the building blocks for your next project. Start with a small instance, then grow into the shape your workload needs.</p></div><div class="service-grid" data-flip-in="left">${serviceCards.map(([ico,title,description,href],index)=>`<a class="service-card tilt-card" data-tilt="8" href="#${href}" style="--reveal-delay:${index*70}ms" data-reveal><span class="service-icon">${icon(ico)}</span><h3>${title}</h3><p>${description}</p><span class="card-link">Explore service <span class="card-arrow">↗</span></span></a>`).join('')}</div></div></section>
    <section class="section feature-section"><div class="section-inner feature-grid"><div class="feature-visual" data-reveal><div class="terminal-card"><div class="terminal-bar"><span></span><span></span><span></span></div><div class="terminal-row"><span>Compute</span><strong>AMD / Intel options</strong></div><div class="terminal-row"><span>Storage</span><strong>NVMe-ready plans</strong></div><div class="terminal-row"><span>Account</span><strong class="terminal-status">Console available</strong></div><div class="terminal-row"><span>Provisioning</span><strong>Connect provider</strong></div></div></div><div class="feature-copy" data-reveal><div class="section-tag">Built for clarity</div><h2>Your cloud, without the clutter.</h2><p>Manage the important parts in one place — service requests, order history, uptime checks, and account settings. The admin console keeps a clear view of customers, orders, and integration readiness.</p><div class="feature-list"><div class="feature-item"><span class="feature-item-icon">${icon('cart')}</span><div><strong>Orders you can follow</strong><p>Configure a plan, submit a request, and track the review status in your console.</p></div></div><div class="feature-item"><span class="feature-item-icon">${icon('activity')}</span><div><strong>Monitoring at a glance</strong><p>Run live browser-to-app RTT checks and manual HTTPS checks for saved monitors.</p></div></div><div class="feature-item"><span class="feature-item-icon">${icon('settings')}</span><div><strong>An admin view that helps</strong><p>Review customers, manage catalog visibility, and see what still needs connecting.</p></div></div></div><a class="btn btn-dark" href="#/docs">See how the console works ${icon('arrow')}</a></div></div></section>
    ${featuredGames.length?`<section class="section games-preview"><div class="section-inner"><div class="section-head" data-reveal><div><div class="section-tag">Game server hosting</div><h2>${games.length} games, each with its own page and price.</h2></div><p>Minecraft, Rust, Palworld, Counter-Strike 2, FiveM and more — every title gets a dedicated spec sheet and three pricing tiers.</p></div><div class="game-grid" data-flip-in="push">${featuredGames.map(gameCard).join('')}</div><div style="display:flex;justify-content:center;margin-top:26px"><a class="btn btn-dark" href="#/games">Browse all ${games.length} games ${icon('arrow')}</a></div></div></section>`:''}
    <section class="section starter-plans"><div class="section-inner">
      <div class="section-head" data-reveal><div><div class="section-tag">Starter plans</div><h2>Start small, scale when it works.</h2></div><p>Entry VPS plans and the cheapest tier of every game, so you can begin without a big commitment.</p></div>
      <div class="starter-tabs" id="starterTabs"><button class="filter-chip active" type="button" data-starter="vps">VPS starters</button><button class="filter-chip" type="button" data-starter="games">Game starters</button><button class="filter-chip" type="button" data-starter="free">Free tier</button></div>
      <div class="plan-grid" id="starterGrid" data-flip-in="push"></div>
      <div style="display:flex;justify-content:center;margin-top:24px"><a class="btn btn-outline" href="#/compare">Compare all plans ${icon('arrow')}</a></div>
    </div></section>
    <section class="section pricing-preview"><div class="section-inner"><div class="section-head" data-reveal><div><div class="section-tag">Simple monthly plans</div><h2>Find your starting point.</h2></div><p>Preview pricing is editable from the admin catalog. Final availability and billing should come from your connected provider.</p></div><div class="plan-grid">${preview.length?preview.map(productPlanCard).join(''):'<div class="empty-state">No plans are available right now.</div>'}</div></section>
    <section class="section" style="padding-top:72px"><div class="section-inner"><div class="section-head" data-reveal><div><div class="section-tag">Ready to grow with you</div><h2>Built for a connected world.</h2></div><p>Regions shown below are product placeholders for this preview. Connect a provisioning partner to publish live locations and verified availability.</p></div><div class="region-grid">${regionCards()}</div></div></section>
    <section class="section" style="background:#ffffff;padding-top:75px"><div class="section-inner"><div class="section-tag">Need to know</div><h2 style="font-size:clamp(30px,4vw,42px);letter-spacing:-.06em;margin:12px 0 0">Frequently asked questions.</h2><div class="faq-list"><details class="faq-item"><summary>Can I select AMD Ryzen or Intel processors?</summary><p>The catalog is designed for CPU and plan choices. Actual processor models and availability must be confirmed by the server provider connected to the admin panel.</p></details><details class="faq-item"><summary>Are these prices final?</summary><p>No. These are editable preview prices in USD. Connect your billing system and update the catalog before accepting paid orders.</p></details><details class="faq-item"><summary>Does the ping test measure production regions?</summary><p>The live RTT test measures the round trip between your browser and this app server. It does not represent geographic cloud regions until regional probe agents are connected.</p></details><details class="faq-item"><summary>Will an order create a real server?</summary><p>Not in this preview. Orders are saved for review; there is no payment gateway or provisioning provider connected yet.</p></details></div></div></section>
    <section class="cta-band"><div class="cta-inner"><div><h2>Ready to launch?</h2><p>Start in the console, explore the controls, and connect providers when you’re ready.</p></div><div class="cta-actions"><a class="btn btn-primary" href="#/register">Create your account ${icon('arrow')}</a><a class="btn btn-ghost" href="#/network">Test your connection</a></div></div></section>
  </main>${siteFooter()}`;
}
function regionCards() {
  const regions = [
    ['◉','Asia Pacific','Regional deployment slot','Preview only · no live node connected'],
    ['◌','Europe','Regional deployment slot','Preview only · no live node connected'],
    ['◎','North America','Regional deployment slot','Preview only · no live node connected']
  ];
  return regions.map(([mark,title,copy,note],index)=>`<article class="region-card" data-reveal style="--reveal-delay:${index*80}ms"><div class="region-top"><span class="region-flag">${mark}</span><span class="region-state"><i class="pulse-dot"></i> Preview</span></div><h3>${title}</h3><p>${copy}</p><div class="region-demo">${note}</div></article>`).join('');
}
function renderPricing(products, games=[]) {
  const core=products.filter(p=>p.active&&p.category!=='Game hosting');
  return `${pageHero('Pricing','Straightforward plans. Clear choices.','Pick a starting plan for a VM, container, app, or game server. These demo prices are editable in the admin catalog and are not a live quote.','/pricing')}<main class="page-content"><div class="page-head-row"><div><h2>Plan catalogue</h2><p>Preview catalog · USD per month · provider availability not connected.</p></div><div class="tab-row" id="priceFilters"><button class="filter-chip active" type="button" data-filter="all">All plans</button><button class="filter-chip" type="button" data-filter="Virtual machine">Virtual machines</button><button class="filter-chip" type="button" data-filter="LXC container">LXC</button><button class="filter-chip" type="button" data-filter="App hosting">App hosting</button><a class="filter-chip" href="#/games">Game hosting →</a></div></div><div class="plan-grid" id="pricingCards">${core.map(productPlanCard).join('') || '<div class="empty-state">No active plans.</div>'}</div><div class="console-note warning" style="margin-top:22px"><span>ⓘ</span><span><strong>Preview pricing only.</strong> Connect a billing provider, tax settings, and server inventory before accepting payments.</span></div>${games.length?`<div class="section-head" style="margin:46px 0 18px"><div><div class="section-tag">Game server tiers</div><h2>${games.length} games with their own pricing.</h2></div><a class="btn btn-outline btn-sm" href="#/games">Open the game catalogue ${icon('arrow')}</a></div>${gamePriceTable(games)}`:''}<div class="faq-list" data-reveal><details class="faq-item"><summary>How are resources provisioned?</summary><p>Provisioning is intentionally disabled until you connect a VM control plane, such as your chosen hypervisor or hosting provider, and validate its API credentials.</p></details><details class="faq-item"><summary>Can an administrator update a plan?</summary><p>Yes. The admin catalog includes visibility controls and monthly price editing for the sample plans. Updates are saved in the app's JSON store.</p></details></div></main>${siteFooter()}`;
}
function renderServices(products) {
  const items = [
    { icon:'server', title:'Virtual machines', text:'Full virtual servers with flexible CPU, memory, storage, and OS configuration.', filter:'Virtual machine' },
    { icon:'layers', title:'LXC containers', text:'Lightweight isolated Linux environments for efficient services and development.', filter:'LXC container' },
    { icon:'bolt', title:'Game hosting', text:'Compute designed as a starting point for multiplayer worlds and community servers.', filter:'Game hosting' },
    { icon:'globe', title:'Website & bot hosting', text:'A simple home for websites, small apps, workers, and always-on bots.', filter:'App hosting' }
  ];
  return `${pageHero('Platform','One cloud. Every kind of project.','Choose a service shape that fits your workload. Configure a preview order in the customer console, then connect a real provider before provisioning.','/services')}<main class="page-content"><div class="service-grid">${items.map((item,index)=>{const p=products.find(x=>x.category===item.filter);return `<article class="service-card tilt-card" data-tilt="8" style="--reveal-delay:${index*70}ms" data-reveal><span class="service-icon">${icon(item.icon)}</span><h3>${item.title}</h3><p>${item.text}</p><span class="card-link">${p?`From ${money(p.priceMonthly)} / mo`:'Plan coming soon'}<button class="icon-button" type="button" data-action="open-order" data-product-id="${p?escapeHtml(p.id):''}" aria-label="Configure ${item.title}">${icon('arrow')}</button></span></article>`}).join('')}</div><div class="section-head" style="margin:58px 0 24px"><div><div class="section-tag">Get started with a plan</div><h2>Ready for your first instance?</h2></div><p>Preview plans are managed in the admin panel. Submit a request to see the full order workflow.</p></div><div class="plan-grid">${products.filter(p=>p.active).slice(0,3).map(productPlanCard).join('')}</div></main>${siteFooter()}`;
}
const GAME_ICONS = {
  '⛏':'<path d="M14 4 20 10M20 10l-9 9M20 10l-4 1-1 4M11 13l-6 6v3h3l6-6"/>',
  '◈':'<path d="m12 3 9 9-9 9-9-9 9-9Z"/><path d="m12 8 4 4-4 4-4-4 4-4Z"/>',
  '✦':'<path d="M12 3v18M3 12h18M6 6l12 12M18 6 6 18"/>',
  'ᚠ':'<path d="M12 3 5 21M12 3l7 18M7.5 14h9"/>',
  '⌁':'<path d="M4 18 8 6l4 8 4-8 4 12"/>',
  '◉':'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/>',
  '◎':'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.2"/><path d="M12 4V2M12 22v-2M4 12H2M22 12h-2"/>',
  '✧':'<path d="m12 3 2.4 6.6L21 12l-6.6 2.4L12 21l-2.4-6.6L3 12l6.6-2.4L12 3Z"/>',
  '☼':'<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9 17 7M7 17l-2.1 2.1"/>',
  '☠':'<circle cx="12" cy="12" r="8"/><path d="M9 10h.01M15 10h.01M9.5 14.5c1.5 1.5 3.5 1.5 5 0M8 4 5 8M16 4l3 4"/>',
  '☣':'<circle cx="12" cy="12" r="7"/><path d="M12 9v6M9 12h6M12 2v3M12 19v3M2 12h3M19 12h3"/>',
  '◌':'<circle cx="12" cy="12" r="8" stroke-dasharray="3 3"/><circle cx="12" cy="12" r="3"/>',
  '⚙':'<circle cx="12" cy="12" r="3.2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M19.1 4.9 17 7M7 17l-2.1 2.1"/>',
  '⚒':'<path d="m14 6 4 4M4 20l7-7M6 12l6 6M14 6l4 4-3 3-4-4 3-3Z"/>',
  '✺':'<path d="M12 4v16M4 12h16M6.3 6.3l11.4 11.4M17.7 6.3 6.3 17.7"/><circle cx="12" cy="12" r="3"/>',
  '⌖':'<circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="8.5" stroke-dasharray="2 3"/>',
  '☾':'<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z"/>',
  '✚':'<path d="M12 4v16M4 12h16"/><rect x="4" y="4" width="16" height="16" rx="4"/>',
  '✪':'<path d="m12 3 2.6 6.4L21 12l-6.4 2.6L12 21l-2.6-6.4L3 12l6.4-2.6L12 3Z"/>'
};
function gameIcon(game, extraClass='') {
  const path=GAME_ICONS[game.icon] || GAME_ICONS['◈'];
  return `<span class="game-svg ${extraClass}" aria-hidden="true"><svg viewBox="0 0 24 24">${path}</svg></span>`;
}

/* ---------- VPS families ---------- */
let vpsFamilies=[];
function vpsFamily(slug) { return vpsFamilies.find((family) => family.slug === slug) || null; }
function familyFor(families, slug) { return (families||[]).find((family) => family.slug === slug) || null; }
function vpsPlanCard(plan) {
  return `<article class="plan-card tilt-card vps-plan" data-tilt="6" data-reveal>
    <span class="plan-badge">${escapeHtml(plan.badge||'')}</span>
    <h3>${escapeHtml(plan.name)}</h3>
    <div class="plan-category">${escapeHtml(plan.category)}</div>
    <div class="price-line"><strong>${plan.priceMonthly>0?money(plan.priceMonthly):'Free'}</strong><span>${plan.priceMonthly>0?'USD / mo':'forever'}</span></div>
    <div class="billing-note">${plan.freeTier?escapeHtml(plan.limits||'Fair use only'):'Indicative preview pricing · billed monthly after integration'}</div>
    <ul class="plan-specs"><li><span>vCPU</span><strong>${plan.vcpu} cores</strong></li><li><span>Memory</span><strong>${plan.memoryGb} GB</strong></li><li><span>NVMe disk</span><strong>${plan.diskGb} GB</strong></li><li><span>Included transfer</span><strong>${plan.bandwidthTb} TB</strong></li></ul>
    <button class="btn btn-outline btn-wide" type="button" data-action="open-order" data-product-id="${escapeHtml(plan.id)}">${plan.freeTier?'Claim free plan':'Configure plan'} ${icon('arrow')}</button>
  </article>`;
}
function familyHero(family) {
  return `<section class="page-hero vps-hero" style="--accent:${escapeHtml(family.accent)}">
    <div class="page-hero-inner vps-hero-inner">
      <div class="page-title"><div class="eyebrow light">${escapeHtml(family.category)}</div><h1>${escapeHtml(family.name)}</h1><p>${escapeHtml(family.description)}</p>
        <ul class="feature-list vps-feature-list">${family.features.map((feature)=>`<li>${icon('check')}<span>${escapeHtml(feature)}</span></li>`).join('')}</ul>
        <div class="hero-buttons"><a class="btn btn-primary" href="#plans">See plans ${icon('arrow')}</a><a class="btn btn-ghost" href="#/vps">All VPS families</a></div>
      </div>
      <div class="vps-hero-media" data-parallax="0.06"><img src="${escapeHtml(family.image)}" alt="${escapeHtml(family.name)} servers" loading="lazy"></div>
    </div>
  </section>`;
}
function renderVpsOverview(families) {
  const heroImage=(families.find((f)=>f.slug==='kvm')||families[0]||{}).image || '/img/vps/kvm.svg';
  return `${siteHeader('/vps')}<main>
    ${familyHero({ slug:'all', name:'Virtual Private Servers', category:'VPS', tagline:'Every kind of server, one clear catalogue.', description:'KVM for full isolation, LXC for speed, Docker for containers, bare metal when nothing else fits — and a genuinely free tier to start on.', accent:'#ff4d4d', image:heroImage, features:['Dedicated vCPU allocation','NVMe storage on every plan','Hourly-friendly upgrades','Free tier available','Root access','Snapshot friendly'] })}
    <section class="section" id="plans"><div class="section-inner">
      <div class="section-head" data-flip-in="left" data-reveal><div><div class="section-tag">VPS families</div><h2>Pick the server that fits.</h2></div><p>Each family has its own page, its own spec sheet, and its own pricing.</p></div>
      <div class="family-grid" data-flip-in="left">${families.map((family)=>`<a class="family-card tilt-card" data-tilt="9" href="#/vps/${escapeHtml(family.slug)}" style="--accent:${escapeHtml(family.accent)}" data-reveal>
        <div class="family-card-media"><img src="${escapeHtml(family.image)}" alt="${escapeHtml(family.name)}" loading="lazy"></div>
        <div class="family-card-body"><h3>${escapeHtml(family.name)}</h3><p>${escapeHtml(family.tagline)}</p>
          <div class="family-card-foot"><span>${family.plans.length} plan${family.plans.length===1?'':'s'}</span><strong>${family.plans.length?money(Math.min(...family.plans.map((p)=>p.priceMonthly))):'—'}${family.plans.some((p)=>p.priceMonthly===0)?' · free tier':''} <em>/mo</em></strong></div>
        </div>
      </a>`).join('')}</div>
    </div></section>
    <section class="section" style="background:#fff"><div class="section-inner content-grid">
      <div class="info-card"><div class="section-tag">Not sure yet?</div><h3 style="margin-top:9px">Compare every plan side by side.</h3><p>The comparison table puts all cloud and VPS plans on one page, including every game tier.</p><a class="btn btn-dark btn-sm" href="#/compare">Open comparison ${icon('arrow')}</a></div>
      <div class="info-card"><div class="section-tag">Free tier</div><h3 style="margin-top:9px">Start at zero cost.</h3><p>The free tier is a real instance, not a countdown trial. Claim it, learn the console, and upgrade when your project grows.</p><a class="btn btn-outline btn-sm" href="#/vps/free">Free VPS ${icon('arrow')}</a></div>
    </div></section>
  </main>${siteFooter()}`;
}
function renderVpsFamily(family, families) {
  const others=families.filter((entry)=>entry.slug!==family.slug);
  return `${siteHeader('/vps')}<main>
    ${familyHero(family)}
    <section class="section" id="plans"><div class="section-inner">
      <div class="section-head" data-reveal><div><div class="section-tag">${escapeHtml(family.category)} plans</div><h2>Choose your configuration.</h2></div><p>Prices are editable from the admin catalogue. Nothing is provisioned until a provider is connected.</p></div>
      <div class="plan-grid" data-flip-in="push">${family.plans.map(vpsPlanCard).join('')||'<div class="empty-state">No plans listed for this family yet.</div>'}</div>
      <div class="console-note warning" style="margin-top:22px"><span>ⓘ</span><span><strong>Preview pricing only.</strong> These are indicative monthly prices in USD and no server is created by ordering.</span></div>
    </div></section>
    <section class="section" style="background:#fff"><div class="section-inner content-grid">
      <div class="info-card"><div class="section-tag">Specification</div><h3 style="margin-top:9px">How ${escapeHtml(family.shortName)} differs.</h3><div class="table-wrap" style="margin-top:14px"><table class="data-table"><tbody>${family.compare.map((row)=>`<tr><td><strong>${escapeHtml(row[0])}</strong></td><td>${escapeHtml(row[1])}</td></tr>`).join('')}</tbody></table></div></div>
      <div class="info-card"><div class="section-tag">Included</div><h3 style="margin-top:9px">Every plan ships with.</h3><ul class="feature-list" style="margin-top:18px">${family.features.map((feature)=>`<div class="feature-item"><span class="feature-item-icon">${icon('check')}</span><div><strong>${escapeHtml(feature)}</strong><p>Included as standard on every ${escapeHtml(family.shortName)} instance.</p></div></div>`).join('')}</ul></div>
    </div></section>
    <section class="section"><div class="section-inner"><div class="section-head" data-reveal><div><div class="section-tag">Other families</div><h2>Compare the rest.</h2></div><a class="btn btn-outline btn-sm" href="#/vps">All VPS ${icon('arrow')}</a></div><div class="family-grid">${others.slice(0,4).map((entry)=>`<a class="family-card tilt-card" data-tilt="9" href="#/vps/${escapeHtml(entry.slug)}" style="--accent:${escapeHtml(entry.accent)}" data-reveal><div class="family-card-media"><img src="${escapeHtml(entry.image)}" alt="${escapeHtml(entry.name)}" loading="lazy"></div><div class="family-card-body"><h3>${escapeHtml(entry.name)}</h3><p>${escapeHtml(entry.tagline)}</p></div></a>`).join('')}</div></div></section>
  </main>${siteFooter()}`;
}

function gameCard(game) {
  const lowest = game.plans[0] || {};
  const art=game.image||`/img/games/${game.slug}.jpg`;
  return `<a class="game-card tilt-card" href="#/games/${escapeHtml(game.slug)}" style="--accent:${escapeHtml(game.accent)}" data-reveal>
    <div class="game-card-media"><img src="${escapeHtml(art)}" alt="${escapeHtml(game.name)}" loading="lazy"><span class="game-icon">${gameIcon(game)}</span></div>
    <div class="game-card-top"><span class="game-genre">${escapeHtml(game.genre)}</span></div>
    <h3>${escapeHtml(game.name)}</h3>
    <p>${escapeHtml(game.tagline)}</p>
    <div class="game-card-foot"><div class="game-price"><strong>${money(lowest.priceMonthly)}</strong><span>/mo</span></div><span class="game-slots">${escapeHtml(game.players)} players</span></div>
    <span class="card-link">View plans <span class="card-arrow">↗</span></span>
  </a>`;
}
function renderGames(games) {
  const genres = [...new Set(games.map((game) => game.genre))].sort();
  const cheapest = games.reduce((low, game) => (game.plans[0].priceMonthly < low ? game.plans[0].priceMonthly : low), Infinity);
  return `${siteHeader('/games')}<main>
    <section class="page-hero games-hero"><div class="page-hero-inner"><div class="page-title"><div class="eyebrow light">Game server hosting</div><h1>Twenty games. One platform.</h1><p>Every title gets its own page, its own spec sheet, and its own pricing. Pick the game, pick the plan that fits your player count, and keep the whole thing in one console.</p></div><div class="games-hero-stats"><div><strong>${games.length}</strong><span>titles live</span></div><div><strong>${money(cheapest)}</strong><span>starting / mo</span></div><div><strong>3</strong><span>tiers each</span></div></div></div></section>
    <section class="section"><div class="section-inner"><div class="section-head"><div><div class="section-tag">Browse the catalogue</div><h2>Choose your game.</h2></div><p>Filter by genre or scan the full list. Every card opens a dedicated page with detailed specs and tier pricing.</p></div>
      <div class="tab-row" id="gameFilters"><button class="filter-chip active" type="button" data-genre="all">All ${games.length} games</button>${genres.map((genre)=>`<button class="filter-chip" type="button" data-genre="${escapeHtml(genre)}">${escapeHtml(genre)}</button>`).join('')}</div>
      <div class="game-grid" id="gameGrid" data-flip-in="push">${games.map(gameCard).join('')}</div>
    </div></section>
    <section class="section" style="background:#fff"><div class="section-inner"><div class="section-head"><div><div class="section-tag">How game hosting works</div><h2>From lobby to live server.</h2></div><p>Orders follow the same review workflow as every other TaproCloud service request.</p></div>
      <div class="docs-steps" data-reveal><div class="docs-step"><span>01</span><div><strong>Pick your title and tier</strong><p>Each game page lists Starter, Performance, and Pro plans with player slots, memory, and storage.</p></div></div><div class="docs-step"><span>02</span><div><strong>Configure the request</strong><p>Set a region, choose your slot count, and note any mod pack you need.</p></div></div><div class="docs-step"><span>03</span><div><strong>Review and deploy</strong><p>An admin reviews the request. Real deployment waits for a connected game-server provider.</p></div></div></div>
      <div class="console-note warning" style="margin-top:22px"><span>ⓘ</span><span><strong>Preview pricing only.</strong> Game servers are not provisioned and no payment is taken until a provider and billing system are connected.</span></div>
    </div></section>
  </main>${siteFooter()}`;
}
function gameTierCard(game, plan, index) {
  const featured = index === 1;
  return `<article class="plan-card tier-card ${featured?'featured':''}" style="--accent:${escapeHtml(game.accent)}" data-reveal>
    <span class="plan-badge">${escapeHtml(plan.label)}</span>
    <div class="tier-meta">${gameIcon(game)}<strong>${escapeHtml(game.shortName)}</strong></div>
    <div class="price-line"><strong>${money(plan.priceMonthly)}</strong><span>USD / mo</span></div>
    <div class="billing-note">Indicative preview pricing · ${escapeHtml(game.edition)}</div>
    <ul class="plan-specs"><li><span>Player slots</span><strong>${plan.slots}</strong></li><li><span>Memory</span><strong>${plan.memoryGb} GB</strong></li><li><span>NVMe disk</span><strong>${plan.diskGb} GB</strong></li><li><span>vCPU</span><strong>${plan.vcpu} cores</strong></li><li><span>Transfer</span><strong>${plan.bandwidthTb} TB</strong></li></ul>
    <button class="btn ${featured?'btn-dark':'btn-outline'} btn-wide" type="button" data-action="open-order" data-product-id="${escapeHtml(plan.productId)}">Deploy ${escapeHtml(plan.label)} ${icon('arrow')}</button>
  </article>`;
}
function renderGameDetail(game, games) {
  const related = games.filter((entry) => entry.slug !== game.slug).slice(0, 4);
  return `${siteHeader('/games')}<main>
    <section class="page-hero game-hero" style="--accent:${escapeHtml(game.accent)}"><div class="page-hero-inner game-hero-inner">
      <div class="page-title"><div class="eyebrow light">${escapeHtml(game.genre)} · ${escapeHtml(game.edition)}</div><h1>${escapeHtml(game.name)}</h1><p>${escapeHtml(game.description)}</p>
        <div class="game-hero-chips"><span><i class="pulse-dot"></i>${escapeHtml(game.players)} players</span><span>${escapeHtml(game.edition)}</span><span>From ${money(game.plans[0].priceMonthly)} / mo</span></div>
        <div class="hero-buttons"><a class="btn btn-primary" href="#game-plans">See plans ${icon('arrow')}</a><a class="btn btn-ghost" href="#/games">All games</a></div>
      </div>
      <div class="game-hero-visual" data-parallax="0.05"><div class="game-hero-art"><img src="${escapeHtml(game.image||`/img/games/${game.slug}.jpg`)}" alt="${escapeHtml(game.name)}" loading="lazy"></div><div class="game-orb tilt-card" style="--accent:${escapeHtml(game.accent)}"><span class="orb-ring"></span><span class="orb-ring two"></span><span class="orb-core">${gameIcon(game,"orb-svg")}</span></div></div>
    </div></section>
    <section class="section" id="game-plans"><div class="section-inner"><div class="section-head"><div><div class="section-tag">Pricing</div><h2>Three tiers, one game.</h2></div><p>Every tier is priced separately for ${escapeHtml(game.name)} so you only pay for the capacity your community actually needs.</p></div>
      <div class="plan-grid" data-flip-in="push">${game.plans.map((plan,index)=>gameTierCard(game,plan,index)).join('')}</div>
      <div class="console-note warning" style="margin-top:22px"><span>ⓘ</span><span>These are preview prices in USD per month. Deploying a real game server requires a connected game-hosting provider.</span></div>
    </div></section>
    <section class="section" style="background:#fff"><div class="section-inner content-grid">
      <div class="info-card"><div class="section-tag">What you get</div><h3 style="margin-top:9px">Built for ${escapeHtml(game.shortName)} communities.</h3><ul class="feature-list" style="margin-top:18px">${game.features.map((feature)=>`<div class="feature-item"><span class="feature-item-icon">${icon('check')}</span><div><strong>${escapeHtml(feature)}</strong><p>Included with every ${escapeHtml(game.shortName)} plan in this preview catalogue.</p></div></div>`).join('')}</ul></div>
      <div class="info-card"><div class="section-tag">Configuration</div><h3 style="margin-top:9px">Tune the request.</h3><p>When you open a plan you can pick a preview region, set a hostname, and note the slot count and mod pack your server needs.</p><div class="code-box">Slots · Mod pack · Region · Hostname</div><p style="font-size:9px;margin-top:10px">The admin panel receives every field so it can be checked before any deployment.</p></div>
    </div></section>
    <section class="section"><div class="section-inner"><div class="section-head"><div><div class="section-tag">Keep exploring</div><h2>Other games.</h2></div><a class="btn btn-outline btn-sm" href="#/games">All ${games.length} titles ${icon('arrow')}</a></div><div class="game-grid" data-flip-in="right">${related.map(gameCard).join('')}</div></div></section>
  </main>${siteFooter()}`;
}
function gamePriceTable(games) {
  return `<div class="table-wrap"><table class="data-table game-price-table"><thead><tr><th>Game</th><th>Genre</th><th>Starter</th><th>Performance</th><th>Pro</th><th></th></tr></thead><tbody>${games.map((game)=>`<tr><td><strong>${escapeHtml(game.shortName)}</strong><span class="table-sub">${escapeHtml(game.edition)}</span></td><td>${escapeHtml(game.genre)}</td>${game.plans.map((plan)=>`<td><strong>${money(plan.priceMonthly)}</strong><span class="table-sub">${plan.slots} slots</span></td>`).join('')}<td><a class="btn btn-outline btn-sm" href="#/games/${escapeHtml(game.slug)}">Open ${icon('arrow')}</a></td></tr>`).join('')}</tbody></table></div>`;
}
function renderCompare(products, games) {
  const core = products.filter((product) => product.category !== 'Game hosting' && product.active);
  const rows = [
    ['vCPU cores','vcpu',(value)=>`${value} cores`],
    ['Memory','memoryGb',(value)=>`${value} GB`],
    ['NVMe disk','diskGb',(value)=>`${value} GB`],
    ['Transfer','bandwidthTb',(value)=>`${value} TB`]
  ];
  return `${siteHeader('/compare')}<main class="page-content"><div class="page-head-row"><div><h1>Compare cloud plans</h1><p>Core compute plans side by side. Game server tiers live on each game page.</p></div><a class="btn btn-outline btn-sm" href="#/games">Game servers ${icon('arrow')}</a></div>
    <div class="table-wrap"><table class="data-table compare-table"><thead><tr><th>Specification</th>${core.map((product)=>`<th><strong>${escapeHtml(product.name)}</strong><span class="table-sub">${escapeHtml(product.category)}</span></th>`).join('')}</tr></thead><tbody>
      <tr><td><strong>Monthly price</strong></td>${core.map((product)=>`<td><strong>${money(product.priceMonthly)}</strong><span class="table-sub">USD</span></td>`).join('')}</tr>
      ${rows.map(([label,key,format])=>`<tr><td><strong>${label}</strong></td>${core.map((product)=>`<td>${format(product[key])}</td>`).join('')}</tr>`).join('')}
      <tr><td></td>${core.map((product)=>`<td><button class="btn btn-outline btn-sm" type="button" data-action="open-order" data-product-id="${escapeHtml(product.id)}">Configure ${icon('arrow')}</button></td>`).join('')}</tr>
    </tbody></table></div>
    <div class="section-head" style="margin:52px 0 18px"><div><div class="section-tag">Game server tiers</div><h2>All ${games.length} titles at a glance.</h2></div><p>Each game keeps its own pricing. Open a title for the full spec sheet.</p></div>
    ${gamePriceTable(games)}
  </main>${siteFooter()}`;
}
function renderStatus() {
  const services = [['Console application','up'],['Order intake API','up'],['Preview edge network','up'],['HTTPS monitor runner','limited'],['Payment gateway','off'],['Provisioning API','off']];
  const statusMap={up:['Operational','ok'],limited:['Limited','warn'],off:['Not connected','neutral']};
  return `${siteHeader('/status')}<main class="page-content"><div class="page-head-row"><div><h1>Platform status</h1><p>What this preview build actually does today. Unconnected services are shown honestly.</p></div><span class="edge-label" style="border:1px solid var(--line);border-radius:30px;padding:7px 12px"><i class="pulse-dot"></i> Preview app online</span></div>
    <div class="status-board">${services.map(([name,state])=>{const [label,kind]=statusMap[state];return `<div class="status-row" data-reveal><strong>${name}</strong>${statusText(state==='up'?'up':state==='limited'?'degraded':'not_checked')}<span class="status-label">${label}</span></div>`}).join('')}</div>
    <div class="content-grid" style="margin-top:22px"><div class="info-card"><h3>About these statuses</h3><p>Operational means the component runs inside this preview app. Limited means it works in a reduced way, such as a single HTTPS check from one host. Not connected means a real provider still has to be wired in before it can be honest.</p></div><div class="info-card"><h3>Want live uptime?</h3><p>Connect a monitoring provider or deploy probe agents in your real regions. Then this page can publish genuine multi-location availability.</p><a class="btn btn-outline btn-sm" href="#/docs#integrations">Integration checklist ${icon('arrow')}</a></div></div>
  </main>${siteFooter()}`;
}
function renderLocations() {
  return `${pageHero('Global network','Place your workload closer.','A global location selector is part of the experience. The cards below are preview slots only; connect your provider to replace them with real stock and verified region health.','/locations')}<main class="page-content"><div class="page-head-row"><div><h2>Regions in the product preview</h2><p>Not live regions. Use the admin integrations page to connect actual provider locations.</p></div><a class="btn btn-outline btn-sm" href="#/admin/integrations">View integrations ${icon('arrow')}</a></div><div class="region-grid">${regionCards()}</div><div class="content-grid" style="margin-top:22px"><div class="info-card"><h3>Bring your own locations</h3><p>When your provisioning backend is connected, this page can display region names, node capacity, supported plans, and availability from the provider API. Until then, no location is advertised as orderable.</p><div class="docs-steps"><div class="docs-step"><span>01</span><div><strong>Choose a control plane</strong><p>Set up your virtual machine or container provider.</p></div></div><div class="docs-step"><span>02</span><div><strong>Map provider regions</strong><p>Connect inventory, location IDs, and plan availability.</p></div></div><div class="docs-step"><span>03</span><div><strong>Publish verified capacity</strong><p>Only list locations with working provisioning and monitoring.</p></div></div></div></div><div class="info-card"><h3>Need a quick connection check?</h3><p>Run a live browser-to-console round-trip test. It measures this preview's endpoint—not any cloud region.</p><a class="btn btn-dark btn-sm" href="#/network">Open network test ${icon('arrow')}</a></div></div></main>${siteFooter()}`;
}
function pingWidget(side=true) {
  return `<div class="ping-layout ${side?'':'solo'}"><div class="ping-card"><div style="display:flex;justify-content:space-between;gap:12px;align-items:flex-start"><div><h3>Live round-trip test</h3><p>Browser to this TaproCloud preview server · repeated HTTP check</p></div><span class="ping-status"><i class="pulse-dot"></i><span data-ping-status>Measuring</span></span></div><div class="ping-big"><strong data-ping-value>--</strong><span>ms</span></div><div class="ping-stat-row"><div class="ping-stat">Minimum<strong><span data-ping-min>—</span> ms</strong></div><div class="ping-stat">Average<strong><span data-ping-avg>—</span> ms</strong></div><div class="ping-stat">Maximum<strong><span data-ping-max>—</span> ms</strong></div></div><div class="sparkline-wrap"><svg data-ping-chart viewBox="0 0 800 100" preserveAspectRatio="none" aria-label="Recent ping latency chart"></svg></div><div class="ping-foot"><span>Updates every 2.5 seconds while active</span><button type="button" class="btn btn-outline btn-sm" data-action="toggle-ping"><span data-ping-label>Pause test</span></button></div></div>${side?`<aside class="ping-side"><span class="section-tag" style="color:#f19d98">Network diagnostics</span><h3>Know what this test tells you.</h3><p>The round trip is measured in your browser against the live app endpoint. It is useful for checking your connection to this console, but it is not ICMP ping and does not represent production regions.</p><div class="ping-location"><span class="mini-globe">${icon('globe')}</span><div><strong>TaproCloud preview edge</strong><small>Current app host · one measurement point</small></div></div><a class="btn btn-primary btn-wide" href="#/docs#monitoring">How monitoring works ${icon('arrow')}</a></aside>`:''}</div>`;
}
function renderNetwork() {
  return `${pageHero('Network diagnostics','A clearer view of your connection.','Run a live round-trip test to the current console host. For real regional latency, connect probe agents from each of your actual hosting locations.','/network')}<main class="page-content"><div class="console-note warning"><span>ⓘ</span><span><strong>Honest by design.</strong> This live test measures the browser-to-preview-server RTT. It does not simulate or claim cloud-region ping.</span></div>${pingWidget(true)}<div class="content-grid" style="margin-top:20px"><div class="info-card"><h3>What is measured?</h3><p>Each sample records the elapsed time from a browser fetch to the app's own lightweight ping endpoint and back. The API responds with a timestamp and does not contact a hosting node.</p></div><div class="info-card"><h3>What is still needed?</h3><p>Regional agents or a monitoring provider must be connected before the dashboard can show genuine multi-location latency and uptime.</p><a class="btn btn-outline btn-sm" href="#/docs#integrations">Integration notes ${icon('arrow')}</a></div></div></main>${siteFooter()}`;
}
function renderDocs() {
  return `${pageHero('Documentation','A practical start for your cloud platform.','This starter includes customer accounts, protected admin routes, an order workflow, an editable catalog, saved HTTPS monitors, and integration slots.','/docs')}<main class="page-content"><div class="content-grid"><div class="info-card"><div class="section-tag">Quick start</div><h2 style="font-size:25px;letter-spacing:-.05em;margin:8px 0">Try the console in a minute.</h2><div class="docs-steps"><div class="docs-step"><span>1</span><div><strong>Sign in to the administrator</strong><p>Only the configured administrator account can open the admin workspace. Credentials are never displayed on this site.</p></div></div><div class="docs-step"><span>2</span><div><strong>Create a customer account</strong><p>Use the sign-up page, open a plan, and submit a preview order.</p></div></div><div class="docs-step"><span>3</span><div><strong>Review it as an admin</strong><p>Open Orders, update review status, or edit plan visibility from the catalog.</p></div></div><div class="docs-step"><span>4</span><div><strong>Connect real providers</strong><p>Use the integration checklist below before accepting payments or provisioning.</p></div></div></div><a class="btn btn-dark" href="#/register" style="margin-top:22px">Create a customer account ${icon('arrow')}</a></div><div class="info-card"><div class="section-tag">API surface</div><h3 style="margin-top:9px">Small, readable endpoints.</h3><p>The Node server exposes JSON routes for authentication, orders, products, monitors, and admin views. Customer data is scoped to the signed-in account.</p><div class="code-box">GET&nbsp; /api/products<br>POST /api/auth/register<br>POST /api/auth/login<br>GET&nbsp; /api/orders<br>POST /api/orders<br>GET&nbsp; /api/monitors<br>POST /api/monitors<br>GET&nbsp; /api/admin/overview</div><p style="font-size:9px">See README.md for local run instructions and security limitations.</p></div></div><div class="info-card" id="integrations" style="margin-top:16px"><div class="section-tag">Integration checklist</div><h2 style="font-size:24px;letter-spacing:-.05em;margin:9px 0 6px">Before going live.</h2><div class="docs-steps"><div class="docs-step"><span>${icon('wallet')}</span><div><strong>Billing & payments</strong><p>Choose a billing system, payment processor, tax rules, webhook verification, refunds, and invoice lifecycle.</p></div></div><div class="docs-step"><span>${icon('server')}</span><div><strong>Provisioning</strong><p>Choose your hypervisor/provider, map plan IDs and regions, validate quotas, and securely store API credentials server-side.</p></div></div><div class="docs-step"><span>${icon('activity')}</span><div><strong>Monitoring</strong><p>Add distributed probe agents, uptime scheduling, alert routing, metric retention, and incident history.</p></div></div><div class="docs-step"><span>${icon('lock')}</span><div><strong>Production security</strong><p>Rotate the seeded administrator password, use HTTPS, external database/session store, CSRF protection, backups, audit logs, and secret management.</p></div></div></div></div></main>${siteFooter()}`;
}

function authTemplate(register=false) {
  const title = register ? 'Create your account.' : 'Welcome back.';
  const intro = register ? 'Start exploring the TaproCloud console.' : 'Sign in to your TaproCloud console.';
  const formFields = register ? `<div class="form-field"><label for="authName">Full name</label><input id="authName" name="name" type="text" placeholder="Alex Morgan" required minlength="2" autocomplete="name"></div>` : '';
  return `<main class="auth-shell"><section class="auth-brand-panel">${siteBrand()}<div class="auth-panel-content"><div class="eyebrow light">TaproCloud · customer console</div><h1>Cloud control, <em>made simple.</em></h1><p>One place for service requests, order tracking, live connection checks, and the everyday essentials.</p>${!register?`<div class="auth-demo-hint"><strong>Secure sign-in</strong>Your account email and password are the only credentials accepted here. Admin tools unlock automatically for the administrator account.</div>`:''}<div class="auth-proof"><span class="proof-circle">${icon('shield')}</span><span>Secure sessions · private customer orders · role-protected admin tools</span></div></div><div class="auth-panel-bottom">© ${new Date().getFullYear()} TaproCloud · Prototype build</div></section><section class="auth-form-panel"><a class="auth-back" href="#/">← Back to site</a><div class="auth-card">${siteBrand()}<h2>${title}</h2><p>${intro}</p><form data-form="${register?'register':'login'}">${formFields}<div class="form-field"><label for="authEmail">Email address</label><input id="authEmail" name="email" type="email" placeholder="you@example.com" required autocomplete="email"></div><div class="form-field"><label for="authPassword">Password</label><input id="authPassword" name="password" type="password" placeholder="${register?'At least 10 characters':'Enter your password'}" required ${register?'minlength="10"':''} autocomplete="${register?'new-password':'current-password'}"></div>${register?'<div class="terms-copy">By creating an account, you understand this is a preview: no real payment is collected and no service is provisioned.</div>':''}<div class="form-error" role="alert"></div><button class="btn btn-dark btn-wide" type="submit" style="margin-top:8px">${register?'Create account':'Sign in'} ${icon('arrow')}</button></form><div class="auth-switch">${register?'Already have an account? <a href="#/login">Sign in</a>':'New to TaproCloud? <a href="#/register">Create an account</a>'}</div></div></section></main>`;
}

const CLIENT_NAV = [
  ['overview','Overview','grid','/console'],['services','Services','server','/console/services'],['vps','My VPS','server','/console/vps'],['games','Game servers','bolt','/console/games'],['orders','Orders','cart','/console/orders'],['monitoring','Monitoring','activity','/console/monitoring'],['settings','Account settings','settings','/console/settings']
];
const ADMIN_NAV = [
  ['overview','Overview','grid','/admin'],['orders','Orders','cart','/admin/orders'],['customers','Customers','users','/admin/customers'],['games','Game pricing','bolt','/admin/games'],['vps','VPS pricing','server','/admin/vps'],['discounts','Discount codes','wallet','/admin/discounts'],['freeplans','Free VPS plans','plus','/admin/freeplans'],['monitoring','Monitoring','activity','/admin/monitoring'],['integrations','Integrations','link','/admin/integrations'],['catalog','Plan catalog','layers','/admin/catalog']
];
function sidebarLink([id,label,ico,href],active,count) {
  return `<a class="sidebar-link ${active===id?'active':''}" href="#${href}">${icon(ico)}<span>${label}</span>${count&&id==='orders'?`<span class="nav-count">${count}</span>`:''}</a>`;
}
function consoleShell(user,admin,section,body,orderCount=0) {
  const nav = admin ? ADMIN_NAV : CLIENT_NAV;
  const active = section==='overview' && (admin?'/admin':'/console') ? 'overview' : section;
  const navItems = nav.map((item)=>sidebarLink(item,active,orderCount)).join('');
  const routeName = nav.find(item=>item[0]===active)?.[1] || 'Overview';
  return `<div class="console-shell"><aside class="sidebar"><a href="#/" class="brand"><span class="brand-mark"><span></span><span></span><span></span></span><span class="brand-name">TaproCloud<small>${admin?'admin workspace':'customer console'}</small></span></a><div class="sidebar-caption">${admin?'Administration':'Workspace'}</div><nav class="sidebar-nav">${navItems}</nav><div class="sidebar-spacer"></div><div class="sidebar-footer"><div class="sidebar-user"><span class="avatar">${escapeHtml(initials(user.name))}</span><div><strong>${escapeHtml(user.name)}</strong><small>${admin?'Administrator':'Customer account'}</small></div></div><div class="sidebar-bottom-actions"><a href="#/">Visit website</a><button type="button" data-action="logout">Sign out</button></div></div></aside><div class="console-main"><header class="console-topbar"><div class="breadcrumbs"><span>${admin?'Admin':'Console'}</span><span>›</span><strong>${escapeHtml(routeName)}</strong></div><div class="console-top-actions"><span class="edge-label"><i class="pulse-dot"></i> Preview app online</span><span class="avatar">${escapeHtml(initials(user.name))}</span></div></header><main class="console-content">${body}</main></div></div>`;
}
function consolePageHeader(title,subtitle,actions='') {
  return `<div class="console-page-header"><div><h1>${title}</h1><p>${subtitle}</p></div>${actions?`<div class="header-buttons">${actions}</div>`:''}</div>`;
}
function noteDemo(warning=false) {
  return `<div class="console-note ${warning?'warning':''}"><span>ⓘ</span><span><strong>${warning?'Preview mode:':'Heads up:'}</strong> Orders and catalog data are stored in this prototype. Payments and live server provisioning are not connected.</span></div>`;
}
function kpiCard(label,value,foot,ico,good=false) {
  return `<article class="kpi-card"><div class="kpi-label"><span>${label}</span><span class="kpi-icon">${icon(ico)}</span></div><div class="kpi-value">${value}</div><div class="kpi-foot ${good?'good':''}">${foot}</div></article>`;
}
function statusText(status) {
  const map={ awaiting_review:['Awaiting review','pending'], in_review:['In review','review'], approved:['Approved · manual','approved'], cancelled:['Cancelled','cancelled'], up:['Operational','ok'], degraded:['Degraded','warn'], down:['Down','bad'], not_checked:['Not checked','neutral'] };
  const [label,kind]=map[status] || [String(status||'Unknown').replace(/_/g,' '),'neutral'];
  return `<span class="status-chip ${kind}">${escapeHtml(label)}</span>`;
}
function orderTable(orders,admin=false) {
  if (!orders || !orders.length) return `<div class="empty-state"><span class="empty-icon">${icon('cart')}</span><strong>No orders yet</strong>${admin?'New customer requests will appear here.':'Explore the catalog to submit your first service request.'}</div>`;
  return `<div class="table-wrap"><table class="data-table"><thead><tr><th>Order</th>${admin?'<th>Customer</th>':''}<th>Plan</th><th>Region / config</th><th>Monthly</th><th>Created</th><th>Status</th>${admin?'<th>Review</th>':''}</tr></thead><tbody>${orders.map((order)=>{
    const game=order.game;
    const configLine=game?`${game.slotsRequested||game.slots} slots${order.config?.modPack&&order.config.modPack!=='Vanilla'?` · ${order.config.modPack}`:''}`:(order.config?.hostname||order.config?.os||'—');
    return `<tr><td><strong>#${escapeHtml(String(order.id).slice(-8).toUpperCase())}</strong><span class="table-sub">${escapeHtml(order.id)}</span></td>${admin?`<td><strong>${escapeHtml(order.customerName||'Customer')}</strong><span class="table-sub">${escapeHtml(order.customerEmail||'')}</span></td>`:''}<td><strong>${escapeHtml(order.productName)}</strong><span class="table-sub">${game?`Game server · ${escapeHtml(game.tierLabel||game.tier||'')}`:escapeHtml(order.category||'Cloud service')}</span></td><td><strong>${escapeHtml(order.config?.region||'—')}</strong><span class="table-sub">${escapeHtml(configLine)}</span></td><td><strong>${money(order.priceMonthly)}</strong><span class="table-sub">USD / month</span></td><td>${prettyDate(order.createdAt)}</td><td>${statusText(order.status)}</td>${admin?`<td><div class="table-actions"><select class="table-select" data-order-status="${escapeHtml(order.id)}"><option value="awaiting_review" ${order.status==='awaiting_review'?'selected':''}>Awaiting review</option><option value="in_review" ${order.status==='in_review'?'selected':''}>In review</option><option value="approved" ${order.status==='approved'?'selected':''}>Approved</option><option value="cancelled" ${order.status==='cancelled'?'selected':''}>Cancelled</option></select><button class="btn btn-outline btn-sm" type="button" data-action="save-order-status" data-order-id="${escapeHtml(order.id)}">Save</button></div></td>`:''}</tr>`;
  }).join('')}</tbody></table></div>`;
}
function chartForOrders(orders) {
  const days=[]; const today=new Date();
  for(let i=6;i>=0;i--){const d=new Date(today);d.setDate(today.getDate()-i);d.setHours(0,0,0,0);days.push(d);}
  const values=days.map((d)=>orders.filter((o)=>{const x=new Date(o.createdAt);return x.toDateString()===d.toDateString();}).length);
  const max=Math.max(1,...values); const left=32, top=16, width=455, height=118;
  const points=values.map((v,i)=>`${left+i*(width/6)},${top+height-(v/max)*(height-10)}`);
  const path=`M ${points.join(' L ')}`;
  const area=`${path} L ${left+width},${top+height} L ${left},${top+height} Z`;
  const labels=days.map((d,i)=>`<text class="chart-label" x="${left+i*(width/6)}" y="154" text-anchor="middle">${d.toLocaleDateString(undefined,{weekday:'short'}).slice(0,2)}</text>`).join('');
  return `<svg class="chart-svg" viewBox="0 0 510 165" role="img" aria-label="Order requests over the last seven days"><defs><linearGradient id="areaFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#ca6157" stop-opacity=".28"/><stop offset="1" stop-color="#ca6157" stop-opacity="0"/></linearGradient></defs><path class="chart-gridline" d="M32 30H487M32 70H487M32 110H487M32 134H487"/><path class="chart-area" d="${area}"/><path class="chart-line" d="${path}"/>${values.map((v,i)=>`<circle cx="${left+i*(width/6)}" cy="${top+height-(v/max)*(height-10)}" r="3" fill="#d85841"/>`).join('')}${labels}</svg>`;
}
function activityPanel(events) {
  if(!events?.length) return `<div class="empty-state" style="padding:25px 10px"><strong>No recent activity</strong>Admin and customer actions will show here.</div>`;
  return `<div class="activity-list">${events.map((event)=>`<div class="activity-row"><span class="activity-point"></span><div><strong>${escapeHtml(event.detail)}</strong><small>${prettyTime(event.createdAt)}</small></div></div>`).join('')}</div>`;
}
function integrationMini() {
  return `<div class="panel integration-mini"><div class="panel-head"><div><h3>Integration readiness</h3><p>Connect these before launch</p></div><a href="#/admin/integrations">Manage →</a></div><div class="integration-mini-row"><strong>Provisioning</strong><span class="integration-state">Not connected</span></div><div class="integration-mini-row"><strong>Billing & payments</strong><span class="integration-state">Not connected</span></div><div class="integration-mini-row"><strong>Regional monitors</strong><span class="integration-state">Not connected</span></div></div>`;
}
async function renderAdmin(user, section) {
  let data={}, orderCount=0, body='';
  try {
    if(section==='overview') data=await api('/admin/overview');
    else if(section==='orders') data=await api('/admin/orders');
    else if(section==='customers') data=await api('/admin/users');
    else if(section==='monitoring') data=await api('/admin/monitoring');
    else if(section==='games') data=await api('/games');
    else if(section==='vps') data=await api('/vps');
    else if(section==='discounts') data=await api('/admin/discounts');
    else if(section==='freeplans') data=await api('/vps');
    else if(section==='integrations') data=await api('/admin/integrations');
    else if(section==='catalog') data=await api('/admin/catalog');
  } catch(error) { showToast(error.message,'error'); }
  if(section==='overview') orderCount=data.stats?.awaitingReview||0;
  if(section==='orders') orderCount=(data.orders||[]).filter(o=>o.status==='awaiting_review').length;
  if(section==='overview') {
    const stats=data.stats||{customers:0,orders:0,awaitingReview:0,monitors:0,monitorsUp:0};
    const orders=data.recentOrders||[];
    body = `${consolePageHeader('Good day, '+escapeHtml(user.name.split(' ')[0])+'.','Here is the current state of your TaproCloud preview.')} ${noteDemo(true)}<div class="kpi-grid">${kpiCard('Customer accounts',stats.customers,'Registered customer profiles','users')}${kpiCard('Order requests',stats.orders,'Saved in this preview','cart')}${kpiCard('Awaiting review',stats.awaitingReview,'Need an admin decision','clock')}${kpiCard('Saved monitors',stats.monitors,`${stats.monitorsUp} last reported up`,'activity',stats.monitorsUp>0)}</div><div class="admin-layout-grid"><section class="panel chart-panel"><div class="panel-head"><div><h3>Order activity</h3><p>Requests received in the last seven days</p></div><span class="chart-legend"><i class="legend-dot"></i> Requests</span></div>${chartForOrders(data.chartOrders||orders)}</section><section class="panel"><div class="panel-head"><div><h3>Platform checks</h3><p>Preview runtime status</p></div></div><div class="quick-list"><div class="quick-row"><strong>Console application</strong>${statusText('up')}</div><div class="quick-row"><strong>Payment gateway</strong>${statusText('not_checked')}</div><div class="quick-row"><strong>Provisioning API</strong>${statusText('not_checked')}</div><div class="quick-row"><strong>Regional probes</strong>${statusText('not_checked')}</div></div><div style="padding:0 17px 15px"><a class="btn btn-outline btn-sm btn-wide" href="#/admin/integrations">Review integrations ${icon('arrow')}</a></div></section></div><div class="panel orders-panel"><div class="panel-head"><div><h3>Recent orders</h3><p>Most recent customer requests</p></div><a href="#/admin/orders">View all →</a></div>${orderTable(orders,true)}</div><div class="dashboard-lower">${integrationMini()}<section class="panel"><div class="panel-head"><div><h3>Recent activity</h3><p>Latest account and order events</p></div></div>${activityPanel(data.recentEvents||[])}</section></div>`;
  } else if(section==='orders') {
    const orders=data.orders||[];
    body=`${consolePageHeader('Orders','Review new requests, check configurations, and update their manual review status.')}<div class="console-note warning"><span>ⓘ</span><span>Approving an order here does not charge a customer or provision a server. Connect billing and your control plane first.</span></div><section class="panel"><div class="panel-head"><div><h3>All order requests</h3><p>${orders.length} total · ${orders.filter(o=>o.status==='awaiting_review').length} awaiting review</p></div></div>${orderTable(orders,true)}</section>`;
  } else if(section==='customers') {
    const users=data.users||[];
    body=`${consolePageHeader('Customers','Accounts created in the TaproCloud customer console.')}<section class="panel"><div class="panel-head"><div><h3>Customer accounts</h3><p>${users.filter(u=>u.role==='customer').length} customers · passwords are never exposed</p></div></div>${users.length?`<div class="table-wrap"><table class="data-table"><thead><tr><th>Customer</th><th>Role</th><th>Joined</th><th>Orders</th><th>Monitors</th></tr></thead><tbody>${users.map((u)=>`<tr><td><strong>${escapeHtml(u.name)}</strong><span class="table-sub">${escapeHtml(u.email)}</span></td><td>${u.role==='admin'?'<span class="status-chip review">Administrator</span>':'Customer'}</td><td>${prettyDate(u.createdAt)}</td><td><strong>${u.orderCount}</strong></td><td><strong>${u.monitorCount}</strong></td></tr>`).join('')}</tbody></table></div>`:`<div class="empty-state"><strong>No accounts yet</strong>New sign-ups will appear here.</div>`}</section>`;
  } else if(section==='monitoring') {
    const monitors=data.monitors||[];
    body=`${consolePageHeader('Monitoring','A single view of customer HTTPS monitors. Checks run from this app host only.')}<div class="console-note warning"><span>ⓘ</span><span>These are manual single-run checks—not scheduled regional probes. Add a monitoring provider before promising uptime SLAs.</span></div><section class="panel"><div class="panel-head"><div><h3>Customer monitors</h3><p>${monitors.length} saved targets</p></div></div>${monitors.length?`<div class="table-wrap"><table class="data-table"><thead><tr><th>Monitor</th><th>Customer</th><th>Status</th><th>Last check</th><th>Latency</th></tr></thead><tbody>${monitors.map((m)=>`<tr><td><strong>${escapeHtml(m.name)}</strong><span class="table-sub">${escapeHtml(m.url)}</span></td><td><strong>${escapeHtml(m.customer?.name||'Unknown')}</strong><span class="table-sub">${escapeHtml(m.customer?.email||'')}</span></td><td>${statusText(m.status)}</td><td>${prettyTime(m.lastCheck?.checkedAt)}</td><td>${m.lastCheck?.latencyMs?`${m.lastCheck.latencyMs} ms`:'—'}</td></tr>`).join('')}</tbody></table></div>`:`<div class="empty-state"><strong>No monitors configured</strong>Customer-created HTTPS checks will show here.</div>`}</section>`;
  } else if(section==='games') {
    const games=data.games||[];
    const activeGames=games.filter((game)=>game.plans.some((plan)=>plan.active)).length;
    body=`${consolePageHeader('Game pricing','Change the price of every tier on every one of the '+games.length+' game pages.','<a class="btn btn-outline btn-sm" href="#/games">Public game pages '+icon('arrow')+'</a>')}<div class="console-note warning"><span>ⓘ</span><span>Prices edited here appear on the public game pages, the comparison table and the customer console. Game servers are not provisioned until a provider is connected.</span></div><section class="panel"><div class="panel-head"><div><h3>All titles and tiers</h3><p>${activeGames} of ${games.length} titles listed</p></div></div><div class="price-editor-list">${games.map((game)=>`<div class="price-editor"><div class="price-editor-head"><div><strong>${escapeHtml(game.shortName)}</strong><span>${escapeHtml(game.genre)} · ${escapeHtml(game.edition)}</span></div><a class="btn btn-outline btn-sm" href="#/games/${escapeHtml(game.slug)}">Open page ${icon('arrow')}</a></div><div class="price-editor-grid">${game.plans.map((plan)=>`<form data-form="product-price" data-product-id="${escapeHtml(plan.productId)}" class="price-editor-item"><label>${escapeHtml(plan.label)}<small>${plan.slots} slots · ${plan.memoryGb} GB</small></label><div class="price-editor-input"><span>$</span><input name="priceMonthly" type="number" step="0.01" min="0" value="${Number(plan.priceMonthly).toFixed(2)}" required></div><button class="btn btn-outline btn-sm" type="submit">Save</button><div class="form-error span-all" role="alert"></div></form>`).join('')}</div></div>`).join('')}</div></section>`;
  } else if(section==='vps') {
    const families=data.families||[];
    const allPlans=families.flatMap((family)=>family.plans.map((plan)=>({ ...plan, familyName:family.name })));
    body=`${consolePageHeader('VPS pricing','Change the price of every KVM, LXC, Docker, bare metal, storage and Windows RDP plan.','<a class="btn btn-outline btn-sm" href="#/vps">Public VPS pages '+icon('arrow')+'</a>')}<div class="console-note warning"><span>ⓘ</span><span>Free-tier plans stay at $0.00. Price edits affect new preview orders only.</span></div>${families.map((family)=>`<section class="panel" style="margin-top:15px"><div class="panel-head"><div><h3>${escapeHtml(family.name)}</h3><p>${family.plans.length} plan${family.plans.length===1?'':'s'} · ${escapeHtml(family.tagline)}</p></div><a class="btn btn-outline btn-sm" href="#/vps/${escapeHtml(family.slug)}">Public page ${icon('arrow')}</a></div><div class="price-editor-list padded">${family.plans.map((plan)=>`<form data-form="product-price" data-product-id="${escapeHtml(plan.id)}" class="price-editor-item horizontal"><label>${escapeHtml(plan.name)}<small>${plan.vcpu} vCPU · ${plan.memoryGb} GB · ${plan.diskGb} GB</small></label><div class="price-editor-input"><span>$</span><input name="priceMonthly" type="number" step="0.01" min="0" value="${Number(plan.priceMonthly).toFixed(2)}" ${plan.freeTier?'disabled':''}></div><button class="btn btn-outline btn-sm" type="submit" ${plan.freeTier?'disabled':''}>${plan.freeTier?'Free tier':'Save'}</button><div class="form-error span-all" role="alert"></div></form>`).join('')}</div></section>`).join('')}`;
  } else if(section==='discounts') {
    const discounts=data.discounts||[];
    body=`${consolePageHeader('Discount codes','Create codes that customers apply in the order dialog.','<a class="btn btn-outline btn-sm" href="#/pricing">Pricing page '+icon('arrow')+'</a>')}<div class="console-note warning"><span>ⓘ</span><span>Discount codes reduce the monthly price of a new order. No payment is processed in this preview.</span></div><section class="panel"><div class="panel-head"><div><h3>Create a discount code</h3><p>Percentage off the monthly plan price</p></div></div><div style="padding:0 17px 17px"><form data-form="discount-create" class="inline-form two-col"><div class="form-field"><label for="discountCode">Code</label><input id="discountCode" name="code" type="text" placeholder="WELCOME10" required minlength="3" maxlength="24" style="text-transform:uppercase"></div><div class="form-field"><label for="discountPercent">Percent off</label><input id="discountPercent" name="percent" type="number" min="1" max="100" step="1" value="10" required></div><div class="form-field"><label for="discountUses">Max uses (0 = unlimited)</label><input id="discountUses" name="maxUses" type="number" min="0" step="1" value="0"></div><div class="form-field"><label for="discountExpiry">Expires (optional)</label><input id="discountExpiry" name="expiresAt" type="date"></div><div class="span-all"><button class="btn btn-dark btn-sm" type="submit">Create discount ${icon('plus')}</button></div><div class="form-error span-all" role="alert"></div></form></div></section><section class="panel" style="margin-top:15px"><div class="panel-head"><div><h3>Active codes</h3><p>${discounts.length} code${discounts.length===1?'':'s'}</p></div></div>${discounts.length?`<div class="table-wrap"><table class="data-table"><thead><tr><th>Code</th><th>Discount</th><th>Used</th><th>Limit</th><th>Expires</th><th>Status</th><th></th></tr></thead><tbody>${discounts.map((item)=>`<tr><td><strong>${escapeHtml(item.code)}</strong></td><td><strong>${item.percent}% off</strong></td><td>${item.used||0}</td><td>${item.maxUses?item.maxUses:'∞'}</td><td>${item.expiresAt?prettyDate(item.expiresAt):'Never'}</td><td>${statusText(item.active?'up':'not_checked')}</td><td><div class="table-actions"><button class="btn btn-outline btn-sm" type="button" data-action="toggle-discount" data-code="${escapeHtml(item.code)}" data-active="${item.active}">${item.active?'Pause':'Activate'}</button><button class="btn btn-outline btn-sm" type="button" data-action="delete-discount" data-code="${escapeHtml(item.code)}">Delete</button></div></td></tr>`).join('')}</tbody></table></div>`:'<div class="empty-state"><strong>No discount codes yet</strong>Create one above and it becomes available in the order dialog.</div>'}</section>`;
  } else if(section==='freeplans') {
    const families=data.families||[];
    const freeFamily=familyFor(families,'free');
    const freePlans=freeFamily?freeFamily.plans:[];
    body=`${consolePageHeader('Free VPS plans','Add free-tier instances that appear on the public Free VPS page.','<a class="btn btn-outline btn-sm" href="#/vps/free">Public Free VPS page '+icon('arrow')+'</a>')}<div class="console-note warning"><span>ⓘ</span><span>Free plans are always listed at $0.00 and are limited to one active instance per customer account.</span></div><section class="panel"><div class="panel-head"><div><h3>Add a free plan</h3><p>It appears instantly on the Free VPS page</p></div></div><div style="padding:0 17px 17px"><form data-form="free-plan" class="inline-form two-col"><div class="form-field"><label for="freeName">Plan name</label><input id="freeName" name="name" type="text" placeholder="Free Community" required minlength="2" maxlength="60"></div><div class="form-field"><label for="freeVcpu">vCPU cores</label><input id="freeVcpu" name="vcpu" type="number" min="1" max="32" step="1" value="1" required></div><div class="form-field"><label for="freeMemory">Memory (GB)</label><input id="freeMemory" name="memoryGb" type="number" min="0.25" max="64" step="0.25" value="1" required></div><div class="form-field"><label for="freeDisk">NVMe disk (GB)</label><input id="freeDisk" name="diskGb" type="number" min="5" max="2000" step="5" value="25" required></div><div class="form-field"><label for="freeBandwidth">Transfer (TB)</label><input id="freeBandwidth" name="bandwidthTb" type="number" min="0.05" max="10" step="0.05" value="0.25" required></div><div class="form-field"><label for="freeRegion">Region</label><select id="freeRegion" name="region"><option>Auto · nearest node</option><option>Asia Pacific</option><option>Europe</option><option>North America</option></select></div><div class="span-all"><button class="btn btn-dark btn-sm" type="submit">Publish free plan ${icon('plus')}</button></div><div class="form-error span-all" role="alert"></div></form></div></section><section class="panel" style="margin-top:15px"><div class="panel-head"><div><h3>Live free plans</h3><p>${freePlans.length} published</p></div></div>${freePlans.length?`<div class="table-wrap"><table class="data-table"><thead><tr><th>Plan</th><th>vCPU</th><th>Memory</th><th>Disk</th><th>Transfer</th><th>Price</th><th></th></tr></thead><tbody>${freePlans.map((plan)=>`<tr><td><strong>${escapeHtml(plan.name)}</strong><span class="table-sub">${escapeHtml(plan.badge||'')}</span></td><td>${plan.vcpu}</td><td>${plan.memoryGb} GB</td><td>${plan.diskGb} GB</td><td>${plan.bandwidthTb} TB</td><td><strong>Free</strong></td><td><button class="btn btn-outline btn-sm" type="button" data-action="toggle-product" data-product-id="${escapeHtml(plan.id)}" data-active="${plan.active}">${plan.active?'Pause':'List'}</button></td></tr>`).join('')}</tbody></table></div>`:'<div class="empty-state"><strong>No free plans published</strong>Add one above.</div>'}</section>`;
  } else if(section==='integrations') {
    const list=data.integrations||[];
    const integrationIcon={provisioning:'server',billing:'wallet',payments:'lock',monitoring:'activity'};
    body=`${consolePageHeader('Integrations','Connect the systems that turn this preview into a real cloud service.')}<div class="console-note warning"><span>ⓘ</span><span>Provider names can be set in the environment, but credentials are intentionally not collected in this demo UI. Store secrets in a secure server-side secret manager.</span></div><div class="integration-grid">${list.map((item)=>`<article class="integration-card"><div class="integration-card-top"><div><h3>${escapeHtml(item.title)}</h3><p>${escapeHtml(item.detail)}</p></div><span class="integration-icon">${icon(integrationIcon[item.id]||'link')}</span></div><div class="integration-foot"><span class="status-chip ${item.state==='configured'?'ok':(item.state==='limited'||item.state==='adapter_pending')?'warn':'neutral'}">${item.state==='configured'?'Connected':item.state==='limited'?'Limited':item.state==='adapter_pending'?'Provider selected · adapter pending':'Not configured'}</span><code>${escapeHtml(item.env)}</code></div></article>`).join('')}</div><div class="info-card" style="margin-top:15px"><h3>Recommended order of operations</h3><p>Connect one provider at a time, verify credentials server-side, test against a staging account, then enable the matching UI actions only after provisioning, billing, cancellation, and webhook flows have passed end-to-end tests.</p><a class="btn btn-outline btn-sm" href="#/docs#integrations">Read integration checklist ${icon('arrow')}</a></div>`;
  } else {
    const products=data.products||[];
    body=`${consolePageHeader('Plan catalog','Manage plan visibility and preview monthly pricing.')}<div class="console-note warning"><span>ⓘ</span><span>Price edits affect new preview orders only. Sync the catalog with your real billing and provider inventory before launch.</span></div><div class="catalog-grid">${products.map((p)=>`<article class="catalog-card"><div class="catalog-card-top"><div><h3>${escapeHtml(p.name)}</h3><p>${escapeHtml(p.category)} · ${escapeHtml(p.badge||'')}</p></div>${p.active?'<span class="status-chip ok">Listed</span>':'<span class="status-chip neutral">Paused</span>'}</div><div class="catalog-specs"><span>${p.vcpu} vCPU</span><span>${p.memoryGb} GB RAM</span><span>${p.diskGb} GB NVMe</span></div><div class="catalog-card-foot"><div class="catalog-price">${money(p.priceMonthly)} <small>USD / mo</small></div><button class="toggle ${p.active?'on':''}" type="button" aria-label="Toggle plan sales" aria-pressed="${p.active}" data-action="toggle-product" data-product-id="${escapeHtml(p.id)}" data-active="${p.active}"></button></div><form data-form="product-price" data-product-id="${escapeHtml(p.id)}" class="inline-form" style="grid-template-columns:1fr auto;align-items:end;margin-top:13px"><div class="form-field"><label>Monthly price (USD)</label><input name="priceMonthly" type="number" step="0.01" min="0" value="${Number(p.priceMonthly).toFixed(2)}" required></div><button class="btn btn-outline btn-sm" type="submit">Save price</button><div class="form-error span-all" role="alert"></div></form></article>`).join('')}</div>`;
  }
  const html=consoleShell(user,true,section,body,orderCount);
  app.innerHTML=html;
  processPendingOrder();
}
async function renderCustomer(user,section) {
  let orders=[], monitors=[];
  const products=await safeProducts(); window.__products=products; currentProducts=products;
  try {
    const result=await api('/orders'); orders=result.orders||[];
    if(section==='monitoring'||section==='overview') { const m=await api('/monitors'); monitors=m.monitors||[]; }
  } catch(error) { showToast(error.message,'error'); }
  const awaiting=orders.filter(o=>o.status==='awaiting_review'||o.status==='in_review').length;
  const approved=orders.filter(o=>o.status==='approved').length;
  if(section==='overview') {
    const estimated=orders.filter(o=>o.status!=='cancelled').reduce((sum,o)=>sum+Number(o.priceMonthly||0),0);
    const body=`${consolePageHeader(`Welcome, ${escapeHtml(user.name.split(' ')[0])}.`,'A quick look at your TaproCloud account.',`<button class="btn btn-primary" type="button" data-action="open-order">Order a service ${icon('plus')}</button>`)}${noteDemo(true)}<div class="kpi-grid">${kpiCard('Open requests',awaiting,'Awaiting a manual review','clock')}${kpiCard('Approved requests',approved,'Not provisioned in preview','server')}${kpiCard('Saved monitors',monitors.length,'Manual HTTPS checks available','activity')}${kpiCard('Monthly estimate',money(estimated),'USD · excludes cancelled requests','wallet')}</div><div class="admin-layout-grid"><section class="panel"><div class="panel-head"><div><h3>Recent orders</h3><p>Track the status of your requests</p></div><a href="#/console/orders">View all →</a></div>${orderTable(orders.slice(0,5),false)}</section><section class="panel"><div class="panel-head"><div><h3>Network check</h3><p>Browser round-trip to this console host</p></div></div><div style="padding:0 18px 18px"><div class="monitor-rtt"><span data-ping-value>--</span><small> ms</small></div><div class="monitor-mini-chart"><svg data-ping-chart viewBox="0 0 800 100" preserveAspectRatio="none"></svg></div><div class="ping-foot"><span><i class="pulse-dot"></i> Live edge RTT</span><a href="#/console/monitoring" style="color:#d1432b;font-weight:700">Open monitoring →</a></div></div></section></div><div class="dashboard-lower"><section class="panel"><div class="panel-head"><div><h3>Start with a plan</h3><p>Choose a service to request</p></div><a href="#/pricing">Compare →</a></div><div class="quick-list">${products.slice(0,3).map(p=>`<div class="quick-row"><strong>${escapeHtml(p.name)}</strong><span>${money(p.priceMonthly)} / mo</span><button class="icon-button" type="button" data-action="open-order" data-product-id="${escapeHtml(p.id)}">${icon('arrow')}</button></div>`).join('')}</div></section><section class="panel"><div class="panel-head"><div><h3>Saved monitors</h3><p>Current app-host checks only</p></div><a href="#/console/monitoring">Manage →</a></div>${monitors.length?`<div class="quick-list">${monitors.slice(0,3).map(m=>`<div class="quick-row"><strong>${escapeHtml(m.name)}</strong>${statusText(m.status)}</div>`).join('')}</div>`:`<div class="empty-state" style="padding:21px"><strong>No monitors yet</strong>Add an HTTPS target from Monitoring.</div>`}</section></div>`;
    app.innerHTML=consoleShell(user,false,section,body,awaiting);
    startPingLoop(3200);
    processPendingOrder();
  } else if(section==='orders') {
    const body=`${consolePageHeader('Your orders','See service requests and follow their manual review status.',`<button class="btn btn-primary" type="button" data-action="open-order">New service request ${icon('plus')}</button>`)}<div class="console-note warning"><span>ⓘ</span><span>Orders are stored as preview requests. There is no payment checkout or live service provisioning in this build.</span></div><section class="panel"><div class="panel-head"><div><h3>Order history</h3><p>${orders.length} request${orders.length===1?'':'s'}</p></div></div>${orderTable(orders,false)}</section>`;
    app.innerHTML=consoleShell(user,false,section,body,awaiting); processPendingOrder();
  } else if(section==='services') {
    const available=products;
    const body=`${consolePageHeader('Services','Your requested services and the plans available to you.',`<button class="btn btn-primary" type="button" data-action="open-order">Order a service ${icon('plus')}</button>`)}<div class="console-note warning"><span>ⓘ</span><span>Service cards are available in preview. Orders will not become running instances until a server provider is connected.</span></div><section class="panel"><div class="panel-head"><div><h3>Your requests</h3><p>Submitted service plans</p></div></div>${orderTable(orders,false)}</section><div class="section-head" style="margin:34px 0 17px"><div><div class="section-tag">Available preview plans</div><h2 style="font-size:24px">Choose your next service.</h2></div><a href="#/pricing" class="btn btn-outline btn-sm">Full catalog ${icon('arrow')}</a></div><div class="plan-grid">${available.slice(0,3).map(productPlanCard).join('')}</div>`;
    app.innerHTML=consoleShell(user,false,section,body,awaiting); processPendingOrder();
  } else if(section==='vps') {
    const families=await loadVps();
    const vpsOrders=orders.filter((order)=>order.category&&/VPS|Bare Metal|RDP|Container/.test(order.category));
    const body=`${consolePageHeader('My VPS','Track your server requests and browse every VPS family available to you.','<button class="btn btn-primary" type="button" data-action="open-order">New server request '+icon('plus')+'</button>')}${noteDemo(true)}<section class="panel"><div class="panel-head"><div><h3>Your server requests</h3><p>${vpsOrders.length} request${vpsOrders.length===1?'':'s'}</p></div></div>${orderTable(vpsOrders,false)}</section><div class="section-head" style="margin:32px 0 16px"><div><div class="section-tag">VPS families</div><h2 style="font-size:24px">Pick the right server type.</h2></div><a href="#/vps" class="btn btn-outline btn-sm">All VPS ${icon('arrow')}</a></div><div class="family-grid console-family-grid">${families.map((family)=>`<a class="family-card tilt-card" data-tilt="8" href="#/vps/${escapeHtml(family.slug)}" style="--accent:${escapeHtml(family.accent)}" data-reveal><div class="family-card-media"><img src="${escapeHtml(family.image)}" alt="${escapeHtml(family.name)}" loading="lazy"></div><div class="family-card-body"><h3>${escapeHtml(family.name)}</h3><p>${escapeHtml(family.tagline)}</p><div class="family-card-foot"><span>${family.plans.length} plans</span><strong>${family.plans.length?money(Math.min(...family.plans.map((p)=>p.priceMonthly))):'—'}${family.plans.some((p)=>p.priceMonthly===0)?' · free':''} <em>/mo</em></strong></div></div></a>`).join('')}</div>`;
    app.innerHTML=consoleShell(user,false,section,body,awaiting); processPendingOrder();
  } else if(section==='games') {
    const games=await loadGames();
    const gameOrders=orders.filter((order)=>order.game);
    const body=`${consolePageHeader('Game servers','Request a dedicated server for any of the '+games.length+' supported titles.','<button class="btn btn-primary" type="button" data-action="open-order">New game request '+icon('plus')+'</button>')}${noteDemo(true)}<section class="panel"><div class="panel-head"><div><h3>Your game server requests</h3><p>${gameOrders.length} game request${gameOrders.length===1?'':'s'}</p></div></div>${orderTable(gameOrders,false)}</section><div class="section-head" style="margin:32px 0 16px"><div><div class="section-tag">Catalogue</div><h2 style="font-size:24px">Pick a title and a tier.</h2></div><a href="#/games" class="btn btn-outline btn-sm">Open game pages ${icon('arrow')}</a></div><div class="game-grid console-game-grid">${games.map(gameCard).join('')}</div>`;
    app.innerHTML=consoleShell(user,false,section,body,awaiting); processPendingOrder();
  } else if(section==='monitoring') {
    const body=`${consolePageHeader('Monitoring','Measure this console edge and run manual HTTPS checks for your own endpoints.')}${noteDemo(true)}${pingWidget(false)}<div class="panel orders-panel"><div class="panel-head"><div><h3>Saved HTTPS monitors</h3><p>Manual checks from this app server · public HTTPS targets only</p></div></div><div style="padding:0 17px 16px"><form data-form="monitor" class="monitor-target-form"><input name="name" type="text" placeholder="Monitor name (e.g. Main website)" required minlength="2" maxlength="60"><input name="url" type="text" placeholder="https://example.com" required><button class="btn btn-dark btn-sm" type="submit">Add monitor ${icon('plus')}</button></form><p style="font-size:8px;color:#9b9696;margin:8px 0 0">Only public HTTPS domains on port 443 are allowed. Checks are manual, single-run HEAD requests; no scheduled or regional probes.</p></div>${monitors.length?`<div class="monitor-list">${monitors.map((m)=>`<div class="monitor-row"><span class="monitor-icon">${icon('globe')}</span><div class="monitor-row-main"><strong>${escapeHtml(m.name)}</strong><small>${escapeHtml(m.url)} · ${m.lastCheck?.checkedAt?`checked ${prettyTime(m.lastCheck.checkedAt)}`:'not checked yet'}</small></div><div class="monitor-row-right">${statusText(m.status)}${m.lastCheck?.latencyMs?`<small style="font-size:8px;color:#8d8989">${m.lastCheck.latencyMs} ms</small>`:''}</div><div class="monitor-actions"><button class="icon-button" type="button" data-action="check-monitor" data-monitor-id="${escapeHtml(m.id)}" aria-label="Run check">${icon('refresh')}</button><button class="icon-button" type="button" data-action="delete-monitor" data-monitor-id="${escapeHtml(m.id)}" aria-label="Delete monitor">${icon('close')}</button></div></div>`).join('')}</div>`:`<div class="empty-state"><span class="empty-icon">${icon('activity')}</span><strong>No saved monitors</strong>Add a public HTTPS endpoint to run a manual check.</div>`}</div>`;
    app.innerHTML=consoleShell(user,false,section,body,awaiting); startPingLoop(2500); processPendingOrder();
  } else {
    const body=`${consolePageHeader('Account settings','Manage your profile and account password.')}<div class="content-grid"><section class="panel" style="padding:20px"><h3 style="margin:0 0 17px;font-size:13px">Profile details</h3><form data-form="profile"><div class="form-field"><label for="profileName">Name</label><input id="profileName" name="name" type="text" value="${escapeHtml(user.name)}" required minlength="2"></div><div class="form-field"><label>Email address</label><input type="email" value="${escapeHtml(user.email)}" disabled></div><div class="form-error" role="alert"></div><button class="btn btn-dark btn-sm" type="submit">Save profile</button></form></section><section class="panel" style="padding:20px"><h3 style="margin:0 0 17px;font-size:13px">Change password</h3><form data-form="password"><div class="form-field"><label for="currentPassword">Current password</label><input id="currentPassword" name="oldPassword" type="password" required autocomplete="current-password"></div><div class="form-field"><label for="newPassword">New password</label><input id="newPassword" name="newPassword" type="password" minlength="10" required autocomplete="new-password"></div><div class="form-error" role="alert"></div><button class="btn btn-outline btn-sm" type="submit">Update password</button></form></section></div><div class="console-note warning" style="margin-top:15px"><span>ⓘ</span><span>For production, use an external session store, HTTPS-only cookies, CSRF protection, multi-factor authentication, password reset flows, and an audit trail.</span></div>`;
    app.innerHTML=consoleShell(user,false,section,body,awaiting); processPendingOrder();
  }
}
/* ------------------------------------------------------------------
   Motion system: scroll reveals, 3D tilt, button effects, welcome intro
   ------------------------------------------------------------------ */
let revealObserver=null;
function observeReveals(root=document) {
  const nodes=(root||document).querySelectorAll('[data-reveal]:not(.revealed)');
  if(!nodes.length)return;
  if(!('IntersectionObserver' in window)) { nodes.forEach((node)=>node.classList.add('revealed')); return; }
  if(!revealObserver) {
    revealObserver=new IntersectionObserver((entries)=>{
      entries.forEach((entry)=>{
        if(!entry.isIntersecting)return;
        const delay=Number(entry.target.dataset.revealDelay||0);
        setTimeout(()=>entry.target.classList.add('revealed'),delay);
        revealObserver.unobserve(entry.target);
      });
    },{threshold:0.12,rootMargin:'0px 0px -8% 0px'});
  }
  nodes.forEach((node)=>revealObserver.observe(node));
}
function initTilt() {
  document.querySelectorAll('[data-tilt]:not([data-tilt-ready])').forEach((card)=>{
    card.setAttribute('data-tilt-ready','1');
    const strength=Number(card.dataset.tilt||10);
    let frame=null;
    card.addEventListener('pointermove',(event)=>{
      if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
      const rect=card.getBoundingClientRect();
      const x=(event.clientX-rect.left)/rect.width-0.5;
      const y=(event.clientY-rect.top)/rect.height-0.5;
      if(frame)cancelAnimationFrame(frame);
      frame=requestAnimationFrame(()=>{
        card.style.setProperty('--tilt-x',`${(-y*strength).toFixed(2)}deg`);
        card.style.setProperty('--tilt-y',`${(x*strength).toFixed(2)}deg`);
        card.style.setProperty('--glow-x',`${((x+0.5)*100).toFixed(1)}%`);
        card.style.setProperty('--glow-y',`${((y+0.5)*100).toFixed(1)}%`);
      });
    });
    card.addEventListener('pointerleave',()=>{
      card.style.setProperty('--tilt-x','0deg');
      card.style.setProperty('--tilt-y','0deg');
    });
  });
}
function initButtonFx() {
  document.querySelectorAll('.btn:not([data-fx-ready])').forEach((button)=>{
    button.setAttribute('data-fx-ready','1');
    button.addEventListener('pointerdown',(event)=>{
      const rect=button.getBoundingClientRect();
      const size=Math.max(rect.width,rect.height)*1.4;
      const ripple=document.createElement('span');
      ripple.className='btn-ripple';
      ripple.style.width=`${size}px`;
      ripple.style.height=`${size}px`;
      ripple.style.left=`${event.clientX-rect.left-size/2}px`;
      ripple.style.top=`${event.clientY-rect.top-size/2}px`;
      button.appendChild(ripple);
      setTimeout(()=>ripple.remove(),700);
    });
  });
}
function initCounters() {
  document.querySelectorAll('[data-count]:not([data-counted])').forEach((node)=>{
    node.setAttribute('data-counted','1');
    const target=Number(node.dataset.count||0);
    const suffix=node.dataset.countSuffix||'';
    const duration=1100;
    const started=performance.now();
    const tick=(now)=>{
      const progress=Math.min(1,(now-started)/duration);
      const eased=1-Math.pow(1-progress,3);
      node.textContent=`${Math.round(target*eased).toLocaleString()}${suffix}`;
      if(progress<1)requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}
function initScroll3d() {
  const flipNodes=document.querySelectorAll('[data-flip-in]');
  if(!flipNodes.length)return;
  if(!('IntersectionObserver' in window)){ flipNodes.forEach((node)=>node.classList.add('revealed')); return; }
  const observer=new IntersectionObserver((entries)=>{
    entries.forEach((entry)=>{
      if(!entry.isIntersecting)return;
      const delay=Number(entry.target.dataset.revealDelay||0);
      setTimeout(()=>entry.target.classList.add('revealed'),delay);
      observer.unobserve(entry.target);
    });
  },{threshold:0.16,rootMargin:'0px 0px -6% 0px'});
  flipNodes.forEach((node)=>observer.observe(node));
}
function initDepthParallax() {
  const layers=document.querySelectorAll('[data-depth]');
  if(!layers.length)return;
  let ticking=false;
  const update=()=>{
    const vh=window.innerHeight||1;
    layers.forEach((layer)=>{
      const rect=layer.getBoundingClientRect();
      const progress=(rect.top+rect.height/2-vh/2)/vh;
      const depth=Number(layer.dataset.depth||0.1);
      layer.style.setProperty('--depth-base',`${(progress*depth*-160).toFixed(1)}px`);
    });
    ticking=false;
  };
  window.addEventListener('scroll',()=>{ if(!ticking){ ticking=true; requestAnimationFrame(update); } },{passive:true});
  window.addEventListener('resize',update);
  update();
}
function initParallax() {
  const layers=document.querySelectorAll('[data-parallax]');
  if(!layers.length)return;
  let ticking=false;
  const update=()=>{
    const scrollY=window.scrollY;
    layers.forEach((layer)=>{
      const speed=Number(layer.dataset.parallax||0.1);
      layer.style.transform=`translate3d(0,${(scrollY*speed).toFixed(1)}px,0)`;
    });
    ticking=false;
  };
  window.addEventListener('scroll',()=>{ if(!ticking){ ticking=true; requestAnimationFrame(update); } },{passive:true});
  update();
}
function initMotion() {
  observeReveals();
  initScroll3d();
  initDepthParallax();
  initTilt();
  initButtonFx();
  initCounters();
  initParallax();
}
async function safeProducts() { try { const result=await api('/products'); return result.products||[]; } catch { return DEMO_PRODUCTS; } }
async function loadVps() {
  try { const result=await api('/vps'); vpsFamilies=result.families||[]; }
  catch { vpsFamilies=[]; }
  window.__vps=vpsFamilies;
  return vpsFamilies;
}
async function loadGames() {
  try { const result=await api('/games'); window.__games=result.games||[]; }
  catch { window.__games=[]; }
  return window.__games||[];
}

/* ---------- home starter plans ---------- */
function starterCards(kind) {
  if(kind==='games') {
    return (window.__games||[]).slice(0,6).map((game)=>{
      const plan=game.plans[0];
      return `<article class="plan-card tilt-card" data-tilt="6" data-reveal>
        <span class="plan-badge">${escapeHtml(game.genre)}</span>
        <h3>${escapeHtml(game.shortName)}</h3>
        <div class="plan-category">Starter tier · ${plan.slots} player slots</div>
        <div class="price-line"><strong>${money(plan.priceMonthly)}</strong><span>USD / mo</span></div>
        <div class="billing-note">${escapeHtml(game.edition)}</div>
        <ul class="plan-specs"><li><span>Memory</span><strong>${plan.memoryGb} GB</strong></li><li><span>NVMe disk</span><strong>${plan.diskGb} GB</strong></li><li><span>Player slots</span><strong>${plan.slots}</strong></li></ul>
        <button class="btn btn-outline btn-wide" type="button" data-action="open-order" data-product-id="${escapeHtml(plan.productId)}">Deploy starter ${icon('arrow')}</button>
      </article>`;
    });
  }
  const families=window.__vps||[];
  if(kind==='free') {
    const free=familyFor(families,'free');
    return (free?free.plans:[]).map((plan)=>`<article class="plan-card tilt-card" data-tilt="6" data-reveal>
      <span class="plan-badge">${escapeHtml(plan.badge||'Free')}</span>
      <h3>${escapeHtml(plan.name)}</h3>
      <div class="plan-category">Free tier · no card required</div>
      <div class="price-line"><strong>Free</strong><span>forever</span></div>
      <div class="billing-note">${escapeHtml(plan.limits||'Fair use only')}</div>
      <ul class="plan-specs"><li><span>vCPU</span><strong>${plan.vcpu} cores</strong></li><li><span>Memory</span><strong>${plan.memoryGb} GB</strong></li><li><span>NVMe disk</span><strong>${plan.diskGb} GB</strong></li></ul>
      <button class="btn btn-primary btn-wide" type="button" data-action="open-order" data-product-id="${escapeHtml(plan.id)}">Claim free plan ${icon('arrow')}</button>
    </article>`);
  }
  const starters=families.filter((family)=>family.slug!=='free').flatMap((family)=>family.plans.map((plan)=>({ ...plan, familyName:family.name, accent:family.accent })));
  const cheapest=new Map();
  for(const plan of starters){ const key=plan.familyName; const current=cheapest.get(key); if(!current||plan.priceMonthly<current.priceMonthly) cheapest.set(key,plan); }
  return [...cheapest.values()].slice(0,6).map((plan)=>`<article class="plan-card tilt-card" data-tilt="6" data-reveal>
    <span class="plan-badge">${escapeHtml(plan.badge||'')}</span>
    <h3>${escapeHtml(plan.name)}</h3>
    <div class="plan-category">${escapeHtml(plan.familyName)}</div>
    <div class="price-line"><strong>${money(plan.priceMonthly)}</strong><span>USD / mo</span></div>
    <div class="billing-note">Indicative preview pricing · billed monthly after integration</div>
    <ul class="plan-specs"><li><span>vCPU</span><strong>${plan.vcpu} cores</strong></li><li><span>Memory</span><strong>${plan.memoryGb} GB</strong></li><li><span>NVMe disk</span><strong>${plan.diskGb} GB</strong></li></ul>
    <button class="btn btn-outline btn-wide" type="button" data-action="open-order" data-product-id="${escapeHtml(plan.id)}">Configure plan ${icon('arrow')}</button>
  </article>`);
}
function initStarterTabs() {
  const tabs=document.getElementById('starterTabs');
  const grid=document.getElementById('starterGrid');
  if(!tabs||!grid)return;
  const draw=(kind)=>{ grid.innerHTML=starterCards(kind).join('')||'<div class="empty-state">No plans in this group yet.</div>'; observeReveals(grid); initTilt(); initButtonFx(); };
  tabs.addEventListener('click',(event)=>{
    const button=event.target.closest('[data-starter]'); if(!button)return;
    tabs.querySelectorAll('.filter-chip').forEach((item)=>item.classList.toggle('active',item===button));
    draw(button.dataset.starter);
  });
  draw('vps');
}

function initGameFilters() {
  const container=document.getElementById('gameFilters');
  const grid=document.getElementById('gameGrid');
  if(!container||!grid)return;
  container.addEventListener('click',(event)=>{
    const button=event.target.closest('[data-genre]'); if(!button)return;
    container.querySelectorAll('.filter-chip').forEach((item)=>item.classList.toggle('active',item===button));
    const genre=button.dataset.genre;
    const list=genre==='all'?window.__games:window.__games.filter((game)=>game.genre===genre);
    grid.innerHTML=list.map(gameCard).join('')||'<div class="empty-state">No games in this genre yet.</div>';
    observeReveals(grid);
  });
}

function openOrderModal(productId) {
  const products=(window.__products&&window.__products.length?window.__products:DEMO_PRODUCTS);
  const product=productId ? (products.find(p=>p.id===productId) || DEMO_PRODUCTS.find(p=>p.id===productId)) : products[0];
  if(!currentUser) { sessionStorage.setItem('pendingProductId',product?.id||'vm-starter'); setHash('/login'); return; }
  if(!product) { showToast('No plan is available yet.','error'); return; }
  if(document.getElementById('orderModal')) return;
  const isGame=Boolean(product.gameSlug);
  const gameFields=isGame?`<div class="form-field"><label for="orderSlots">Player slots</label><input id="orderSlots" name="slots" type="number" min="1" max="500" value="${Number(product.slots)||10}"><span class="form-hint">This tier includes ${product.slots} slots by default. Extra slots are reviewed manually.</span></div><div class="form-field"><label for="orderModPack">Mod pack (optional)</label><input id="orderModPack" name="modPack" type="text" placeholder="Vanilla" maxlength="60"><span class="form-hint">Name the mod pack so the admin can check availability before deployment.</span></div>`:'';
  const osField=isGame?`<div class="form-field"><label for="orderOs">Server build</label><select id="orderOs" name="os"><option>${escapeHtml(product.edition||'Dedicated server')}</option><option>${escapeHtml(product.edition||'Dedicated server')} · reviewed build</option><option>Custom (review required)</option></select></div>`:`<div class="form-field"><label for="orderOs">Operating system</label><select id="orderOs" name="os"><option>Ubuntu</option><option>Debian</option><option>AlmaLinux</option><option>Custom (review required)</option></select></div>`;
  const modal=document.createElement('div');
  modal.className='modal-backdrop'; modal.id='orderModal'; modal.innerHTML=`<section class="modal-card" role="dialog" aria-modal="true" aria-labelledby="orderTitle"><div class="modal-head"><div><h2 id="orderTitle">Configure your request</h2><p>${isGame?'Set your slots and mod pack, then submit a preview game server request.':'Review your plan, then submit a preview order.'}</p></div><button type="button" class="modal-close" data-action="close-order" aria-label="Close">×</button></div><div class="modal-summary"><div><strong>${escapeHtml(product.name)}</strong><small class="modal-price-note" data-base-price>${money(product.priceMonthly)} USD / month</small></div><span data-order-total>${money(product.priceMonthly)} USD / month</span></div>
    <div class="discount-row"><input name="discountCode" type="text" placeholder="Discount code" maxlength="24" autocomplete="off"><button class="btn btn-outline btn-sm" type="button" data-action="apply-discount">Apply</button><small data-discount-message></small></div><form data-form="order" data-product-id="${escapeHtml(product.id)}"><div class="form-field"><label for="orderRegion">Preview location</label><select id="orderRegion" name="region"><option>Asia Pacific · preview</option><option>Europe · preview</option><option>North America · preview</option></select><span class="form-hint">Regions are placeholders until a provider is connected.</span></div>${gameFields}<div class="form-field"><label for="orderHostname">Hostname (optional)</label><input id="orderHostname" name="hostname" type="text" placeholder="app-node-01" maxlength="63"></div>${osField}<div class="modal-notice">No payment is taken. This saves a request for admin review; it will not create a server.</div><div class="form-error" role="alert"></div><button class="btn btn-dark btn-wide" type="submit">Submit preview request ${icon('arrow')}</button></form></section>`;
  modal.dataset.basePrice=String(Number(product.priceMonthly)||0);
  modal.dataset.finalPrice=String(Number(product.priceMonthly)||0);
  app.appendChild(modal); document.body.style.overflow='hidden';
  setTimeout(()=>modal.querySelector('select')?.focus(),50);
}
function closeOrderModal() { document.getElementById('orderModal')?.remove(); document.body.style.overflow=''; }
function processPendingOrder() {
  const id=sessionStorage.getItem('openOrderAfterLogin') || sessionStorage.getItem('pendingProductId');
  if(!id) return;
  sessionStorage.removeItem('openOrderAfterLogin'); sessionStorage.removeItem('pendingProductId');
  window.setTimeout(()=>openOrderModal(id),130);
}

let currentUser=null;
let pingInterval=null;
let pingSamples=[];
let pingRunning=true;
let pingBusy=false;
let globeAnimation=null;
let currentProducts=DEMO_PRODUCTS;
let routeToken=0;
async function route() {
  const token=++routeToken;
  if(pingInterval){clearInterval(pingInterval);pingInterval=null;}
  pingRunning=true; pingBusy=false; pingSamples=[];
  if(globeAnimation){cancelAnimationFrame(globeAnimation);globeAnimation=null;}
  const path=getRoute();
  try { const result=await api('/me'); if(token!==routeToken)return; currentUser=result.user; } catch { currentUser=null; }
  if(path==='/login') { app.innerHTML=authTemplate(false); return; }
  if(path==='/register') { app.innerHTML=authTemplate(true); return; }
  if(path.startsWith('/admin')) {
    if(!currentUser) { setHash('/login'); return; }
    if(currentUser.role!=='admin') { showToast('Admin access is required.','error'); setHash('/console'); return; }
    const allowed=['orders','customers','monitoring','integrations','catalog','games','vps','discounts','freeplans'];
    const part=path.split('/')[2]||'overview';
    await renderAdmin(currentUser,allowed.includes(part)?part:'overview');
    initMotion();
    return;
  }
  if(path.startsWith('/console')) {
    if(!currentUser) { setHash('/login'); return; }
    if(currentUser.role==='admin') { setHash('/admin'); return; }
    const allowed=['services','vps','games','orders','monitoring','settings'];
    const part=path.split('/')[2]||'overview';
    await renderCustomer(currentUser,allowed.includes(part)?part:'overview');
    initMotion();
    return;
  }
  let products=DEMO_PRODUCTS;
  try { const data=await api('/products'); products=data.products||DEMO_PRODUCTS; } catch {}
  currentProducts=products; window.__products=products;
  const games=await loadGames();
  const families=await loadVps();
  if(path==='/vps') app.innerHTML=renderVpsOverview(families);
  else if(path.startsWith('/vps/')) {
    const slug=path.slice('/vps/'.length).replace(/\/$/,'');
    const family=vpsFamily(slug);
    if(family) app.innerHTML=renderVpsFamily(family,families);
    else app.innerHTML=renderVpsOverview(families);
  }
  else if(path==='/rdp') {
    const rdp=familyFor(families,'rdp');
    app.innerHTML=rdp?renderVpsFamily(rdp,families):renderVpsOverview(families);
  }
  else if(path==='/pricing') app.innerHTML=renderPricing(products,games);
  else if(path==='/services') app.innerHTML=renderServices(products);
  else if(path==='/locations') app.innerHTML=renderLocations();
  else if(path==='/network') { app.innerHTML=renderNetwork(); startPingLoop(2500); }
  else if(path==='/status') app.innerHTML=renderStatus();
  else if(path==='/compare') app.innerHTML=renderCompare(products,games);
  else if(path==='/games') { app.innerHTML=renderGames(games); initGameFilters(); }
  else if(path.startsWith('/games/')) {
    const slug=path.slice('/games/'.length).replace(/\/$/,'');
    const game=games.find((entry)=>entry.slug===slug);
    if(game) app.innerHTML=renderGameDetail(game,games);
    else { app.innerHTML=renderGames(games); initGameFilters(); }
  }
  else if(path==='/docs') app.innerHTML=renderDocs();
  else { app.innerHTML=renderHome(products,games,families); initGlobe(); startPingLoop(4200); initStarterTabs(); }
  if(path==='/pricing') initPricingFilters();
  initMotion();
}
function initPricingFilters() {
  const container=document.getElementById('priceFilters');
  if(!container)return;
  container.addEventListener('click',(event)=>{
    const button=event.target.closest('[data-filter]'); if(!button)return;
    container.querySelectorAll('.filter-chip').forEach(item=>item.classList.toggle('active',item===button));
    const filter=button.dataset.filter;
    const list=filter==='all'?currentProducts.filter(p=>p.active):currentProducts.filter(p=>p.active&&p.category===filter);
    const grid=document.getElementById('pricingCards');
    grid.innerHTML=list.map(productPlanCard).join('') || '<div class="empty-state">No plans in this category.</div>';
  });
}
function startPingLoop(period=2500) {
  if(!app.querySelector('[data-ping-value]'))return;
  pingRunning=true;
  updatePingControls();
  samplePing();
  if(pingInterval)clearInterval(pingInterval);
  pingInterval=setInterval(()=>{if(pingRunning)samplePing();},period);
}
async function samplePing() {
  if(pingBusy||!pingRunning)return;
  pingBusy=true;
  const started=performance.now();
  try {
    const response=await fetch(`/api/ping?sample=${Date.now()}`,{cache:'no-store',credentials:'same-origin'});
    if(!response.ok)throw new Error('Ping endpoint not available');
    await response.json();
    const ms=Math.max(1,Math.round(performance.now()-started));
    pingSamples.push(ms); pingSamples=pingSamples.slice(-24); updatePingUI();
  } catch {
    const status=app.querySelector('[data-ping-status]'); if(status)status.textContent='Unavailable';
  } finally { pingBusy=false; }
}
function updatePingUI() {
  const latest=pingSamples.at(-1);
  if(latest===undefined)return;
  const min=Math.min(...pingSamples), max=Math.max(...pingSamples), avg=Math.round(pingSamples.reduce((a,b)=>a+b,0)/pingSamples.length);
  app.querySelectorAll('[data-ping-value]').forEach(el=>el.textContent=String(latest));
  app.querySelectorAll('[data-ping-min]').forEach(el=>el.textContent=String(min));
  app.querySelectorAll('[data-ping-max]').forEach(el=>el.textContent=String(max));
  app.querySelectorAll('[data-ping-avg]').forEach(el=>el.textContent=String(avg));
  app.querySelectorAll('[data-ping-status]').forEach(el=>el.textContent='Measuring');
  app.querySelectorAll('[data-ping-chart]').forEach(svg=>{
    const w=800,h=100,pad=8; const lo=Math.min(...pingSamples), hi=Math.max(...pingSamples); const range=Math.max(8,hi-lo);
    const pts=pingSamples.map((v,i)=>`${pingSamples.length===1?w/2:pad+i*((w-pad*2)/(pingSamples.length-1))},${h-pad-((v-lo)/range)*(h-pad*2)}`);
    const d=`M ${pts.join(' L ')}`;
    svg.innerHTML=`<defs><linearGradient id="pingFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#ca6157" stop-opacity=".24"/><stop offset="1" stop-color="#ca6157" stop-opacity="0"/></linearGradient></defs><path d="${d} L ${w-pad},${h} L ${pad},${h} Z" fill="url(#pingFill)"/><path d="${d}" fill="none" stroke="#d85641" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
  });
}
function updatePingControls() {
  app.querySelectorAll('[data-ping-label]').forEach(el=>el.textContent=pingRunning?'Pause test':'Resume test');
  app.querySelectorAll('[data-action="toggle-ping"]').forEach(button=>button.setAttribute('aria-pressed',String(pingRunning)));
}
function togglePing() {
  pingRunning=!pingRunning; updatePingControls();
  if(pingRunning) { samplePing(); showToast('Live test resumed.'); }
  else showToast('Live test paused.');
}

function initGlobe() {
  const canvas=document.getElementById('globeCanvas'); if(!canvas)return;
  const ctx=canvas.getContext('2d'); if(!ctx)return;
  let width=0,height=0,dpr=1,rotation=-0.45,last=performance.now(),dragging=false,lastX=0;
  const stars=Array.from({length:46},(_,i)=>({x:((i*73+19)%101)/100,y:((i*43+11)%95)/100,r:.35+((i*7)%10)/20,a:.18+((i*9)%45)/100}));
  const land=[
    [[-168,70],[-151,73],[-136,66],[-128,58],[-116,56],[-106,49],[-95,50],[-83,46],[-69,49],[-56,52],[-63,43],[-75,37],[-82,27],[-96,18],[-108,22],[-117,31],[-126,43],[-143,54],[-157,59],[-168,70]],
    [[-53,82],[-31,82],[-21,71],[-39,59],[-52,61],[-60,70],[-53,82]],
    [[-80,12],[-67,10],[-54,4],[-45,-8],[-48,-20],[-55,-32],[-66,-54],[-73,-47],[-78,-24],[-81,-6],[-80,12]],
    [[-12,36],[-7,44],[1,51],[10,55],[22,58],[32,52],[39,44],[29,36],[16,35],[7,41],[-1,37],[-12,36]],
    [[-17,35],[1,37],[22,33],[35,30],[49,12],[42,-5],[34,-21],[26,-34],[15,-35],[7,-27],[-1,-11],[-9,1],[-16,15],[-17,35]],
    [[31,34],[42,44],[54,51],[69,58],[87,61],[104,59],[122,54],[141,49],[153,58],[169,61],[179,53],[164,42],[151,34],[137,28],[126,20],[116,9],[104,5],[96,15],[83,8],[75,20],[64,25],[54,29],[43,35],[31,34]],
    [[68,24],[79,28],[89,22],[89,9],[78,6],[72,13],[68,24]],
    [[96,20],[110,18],[121,10],[130,5],[125,-6],[113,-9],[104,0],[96,5],[96,20]],
    [[112,-11],[129,-10],[145,-15],[153,-25],[146,-39],[132,-43],[116,-35],[112,-22],[112,-11]],
    [[47,-13],[51,-19],[49,-25],[45,-23],[47,-13]]
  ];
  const nodes=[[-74,40],[2,49],[30,31],[55,25],[103,1],[139,36],[67,24]];
  const nodeLinks=[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,0],[1,4]];
  function resize(){
    const rect=canvas.getBoundingClientRect(); if(!rect.width||!rect.height)return;
    width=rect.width;height=rect.height;dpr=Math.min(window.devicePixelRatio||1,2);
    canvas.width=Math.floor(width*dpr);canvas.height=Math.floor(height*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);
  }
  function isLand(lon,lat){
    for(const poly of land){let inside=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){
      const xi=poly[i][0],yi=poly[i][1],xj=poly[j][0],yj=poly[j][1];
      const intersects=((yi>lat)!==(yj>lat))&&(lon<(xj-xi)*(lat-yi)/(yj-yi+1e-7)+xi);
      if(intersects)inside=!inside;
    }if(inside)return true;}return false;
  }
  function project(lon,lat,cx,cy,r,angle){
    const la=lat*Math.PI/180,lo=(lon*Math.PI/180)+angle;
    const cl=Math.cos(la);return{x:cx+r*cl*Math.sin(lo),y:cy-r*Math.sin(la),z:cl*Math.cos(lo)};
  }
  function drawGridLine(points, color, lineWidth){
    ctx.beginPath();let active=false;
    for(const point of points){if(point.z>0.015){if(!active){ctx.moveTo(point.x,point.y);active=true;}else ctx.lineTo(point.x,point.y);}else active=false;}
    ctx.strokeStyle=color;ctx.lineWidth=lineWidth;ctx.stroke();
  }
  function frame(now){
    if(!canvas.isConnected)return;
    const dt=Math.min(40,now-last);last=now;
    if(!dragging)rotation+=dt*.000045;
    ctx.clearRect(0,0,width,height);
    for(const star of stars){ctx.globalAlpha=star.a;ctx.fillStyle='#ffd9d6';ctx.beginPath();ctx.arc(star.x*width,star.y*height,star.r,0,Math.PI*2);ctx.fill();}
    ctx.globalAlpha=1;
    const cx=width*.5,cy=height*.5,r=Math.min(width,height)*.345;
    const shadow=ctx.createRadialGradient(cx,cy+r*.93,r*.03,cx,cy+r*.93,r*.82);shadow.addColorStop(0,'rgba(0, 0, 0, 0.45)');shadow.addColorStop(1,'rgba(0, 0, 0, 0)');
    ctx.fillStyle=shadow;ctx.beginPath();ctx.ellipse(cx,cy+r*.94,r*.92,r*.24,0,0,Math.PI*2);ctx.fill();
    const glow=ctx.createRadialGradient(cx-r*.35,cy-r*.48,r*.05,cx,cy,r*1.18);glow.addColorStop(0,'rgba(255, 90, 80, 0.24)');glow.addColorStop(.62,'rgba(120, 30, 30, 0.08)');glow.addColorStop(1,'rgba(120, 30, 30, 0)');ctx.fillStyle=glow;ctx.beginPath();ctx.arc(cx,cy,r*1.18,0,Math.PI*2);ctx.fill();
    const sphere=ctx.createRadialGradient(cx-r*.36,cy-r*.43,r*.03,cx+r*.12,cy+r*.16,r*1.2);sphere.addColorStop(0,'#8c1f19');sphere.addColorStop(.4,'#4a1210');sphere.addColorStop(.78,'#2c0b0b');sphere.addColorStop(1,'#1c0608');ctx.fillStyle=sphere;ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.fill();
    ctx.save();ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.clip();
    // soft atmospheric shading
    const shade=ctx.createLinearGradient(cx-r,cy-r,cx+r,cy+r);shade.addColorStop(0,'rgba(255, 150, 140, 0.12)');shade.addColorStop(.55,'rgba(20, 10, 10, 0)');shade.addColorStop(1,'rgba(0, 0, 0, 0.46)');ctx.fillStyle=shade;ctx.fillRect(cx-r,cy-r,2*r,2*r);
    for(let latitude=-60;latitude<=75;latitude+=15){const pts=[];for(let lon=-180;lon<=180;lon+=3)pts.push(project(lon,latitude,cx,cy,r,rotation));drawGridLine(pts,'rgba(255, 170, 165, 0.13)',.65);}
    for(let longitude=-180;longitude<180;longitude+=20){const pts=[];for(let lat=-88;lat<=88;lat+=3)pts.push(project(longitude,lat,cx,cy,r,rotation));drawGridLine(pts,'rgba(255, 190, 184, 0.13)',.65);}
    for(let lat=-57;lat<=72;lat+=3.6){for(let lon=-177;lon<=177;lon+=4){if(!isLand(lon,lat))continue;const p=project(lon,lat,cx,cy,r,rotation);if(p.z<=.015)continue;const size=.8+Math.max(0,p.z)*.75;ctx.globalAlpha=.3+Math.max(0,p.z)*.5;ctx.fillStyle=p.z>.66?'#ffb0a8':'#e8726a';ctx.beginPath();ctx.arc(p.x,p.y,size,0,Math.PI*2);ctx.fill();}}
    ctx.globalAlpha=1;
    const projected=nodes.map(([lon,lat])=>project(lon,lat,cx,cy,r,rotation));
    ctx.lineWidth=1;
    for(const [a,b] of nodeLinks){const p1=projected[a],p2=projected[b];if(p1.z<.03||p2.z<.03)continue;const mx=(p1.x+p2.x)*.5,my=(p1.y+p2.y)*.5;const cpX=cx+(mx-cx)*.74,cpY=cy+(my-cy)*.72-r*.15;ctx.beginPath();ctx.moveTo(p1.x,p1.y);ctx.quadraticCurveTo(cpX,cpY,p2.x,p2.y);ctx.strokeStyle='rgba(255, 90, 77, 0.5)';ctx.setLineDash([3,5]);ctx.stroke();ctx.setLineDash([]);}
    projected.forEach((p,i)=>{if(p.z<=.02)return;const pulse=(Math.sin(now*.003+i)+1)*.5;ctx.beginPath();ctx.arc(p.x,p.y,4+pulse*3,0,Math.PI*2);ctx.strokeStyle=`rgba(255,160,150,${.24+pulse*.2})`;ctx.lineWidth=1;ctx.stroke();ctx.beginPath();ctx.arc(p.x,p.y,2.1,0,Math.PI*2);ctx.fillStyle='#ff9c97';ctx.fill();});
    ctx.restore();
    ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.strokeStyle='rgba(255, 120, 110, 0.42)';ctx.lineWidth=1;ctx.stroke();
    const rim=ctx.createRadialGradient(cx-r*.47,cy-r*.55,r*.65,cx,cy,r*1.05);rim.addColorStop(0,'rgba(255, 150, 140, 0)');rim.addColorStop(.86,'rgba(255, 140, 130, 0)');rim.addColorStop(1,'rgba(255, 140, 130, 0.26)');ctx.fillStyle=rim;ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.fill();
    globeAnimation=requestAnimationFrame(frame);
  }
  resize();
  const observer=new ResizeObserver(resize);observer.observe(canvas);
  canvas.addEventListener('pointerdown',(event)=>{dragging=true;lastX=event.clientX;canvas.setPointerCapture(event.pointerId);});
  canvas.addEventListener('pointermove',(event)=>{if(!dragging)return;rotation+=(event.clientX-lastX)*.006;lastX=event.clientX;});
  canvas.addEventListener('pointerup',()=>{dragging=false;});
  canvas.addEventListener('pointercancel',()=>{dragging=false;});
  globeAnimation=requestAnimationFrame(frame);
}

app.addEventListener('click', async (event) => {
  const target=event.target.closest('[data-action]'); if(!target)return;
  const action=target.dataset.action;
  if(action==='open-order') { openOrderModal(target.dataset.productId||null); return; }
  if(action==='apply-discount') {
    const modal=document.getElementById('orderModal'); if(!modal)return;
    const input=modal.querySelector('[name="discountCode"]');
    const message=modal.querySelector('[data-discount-message]');
    const code=String(input?.value||'').trim();
    if(!code){ if(message){message.textContent='Enter a code first.';message.className='discount-error';} return; }
    if(message){ message.textContent='Checking…'; message.className=''; }
    try {
      const result=await api('/discount/validate',{method:'POST',body:JSON.stringify({code})});
      if(result.valid){
        modal.dataset.discountCode=result.code;
        modal.dataset.discountPercent=String(result.percent);
        const base=Number(modal.dataset.basePrice||0);
        const discounted=Math.round(base*(1-result.percent/100)*100)/100;
        modal.dataset.finalPrice=String(discounted);
        const total=modal.querySelector('[data-order-total]');
        if(total) total.textContent=`${money(discounted)} USD / month`;
        if(message){ message.textContent=result.message; message.className='discount-ok'; }
        showToast(`Discount ${result.code} applied — ${result.percent}% off.`);
      } else {
        delete modal.dataset.discountCode;
        if(message){ message.textContent=result.message; message.className='discount-error'; }
      }
    } catch(error){ if(message){ message.textContent=error.message; message.className='discount-error'; } }
    return;
  }
  if(action==='close-order') { closeOrderModal(); return; }
  if(action==='mobile-nav') { const nav=document.getElementById('mobileNav'); if(nav)nav.hidden=!nav.hidden; return; }
  if(action==='toggle-ping') { togglePing(); return; }
  if(action==='logout') {
    try { await api('/auth/logout',{method:'POST'}); } catch {}
    currentUser=null; closeOrderModal(); showToast('Signed out.'); setHash('/'); return;
  }
  if(action==='save-order-status') {
    const id=target.dataset.orderId;const select=app.querySelector(`[data-order-status="${CSS.escape(id)}"]`);if(!select)return;
    target.disabled=true;
    try { await api(`/admin/orders/${encodeURIComponent(id)}`,{method:'PATCH',body:JSON.stringify({status:select.value})}); showToast('Order review status updated.'); await route(); }
    catch(error){showToast(error.message,'error');target.disabled=false;}return;
  }
  if(action==='toggle-product') {
    const id=target.dataset.productId;const active=target.dataset.active!=='true';target.disabled=true;
    try{await api(`/admin/catalog/${encodeURIComponent(id)}`,{method:'PATCH',body:JSON.stringify({active})});showToast(active?'Plan is now listed.':'Plan sales paused.');await route();}
    catch(error){showToast(error.message,'error');target.disabled=false;}return;
  }
  if(action==='toggle-discount') {
    const code=target.dataset.code;const active=target.dataset.active!=='true';target.disabled=true;
    try{await api(`/admin/discounts/${encodeURIComponent(code)}`,{method:'PATCH',body:JSON.stringify({active})});showToast(active?'Discount activated.':'Discount paused.');await route();}
    catch(error){showToast(error.message,'error');target.disabled=false;}return;
  }
  if(action==='delete-discount') {
    const code=target.dataset.code;
    if(!window.confirm(`Delete the discount code ${code}?`))return;
    try{await api(`/admin/discounts/${encodeURIComponent(code)}`,{method:'DELETE'});showToast('Discount deleted.');await route();}
    catch(error){showToast(error.message,'error');}return;
  }
  if(action==='check-monitor') {
    target.disabled=true;
    try{const result=await api(`/monitors/${encodeURIComponent(target.dataset.monitorId)}/check`,{method:'POST'});const r=result.result;showToast(r.ok?`Check complete · ${r.latencyMs} ms`:`Check failed · ${r.error||'target unavailable'}`,r.ok?'success':'error');await route();}
    catch(error){showToast(error.message,'error');target.disabled=false;}return;
  }
  if(action==='delete-monitor') {
    if(!window.confirm('Delete this monitor?'))return;
    try{await api(`/monitors/${encodeURIComponent(target.dataset.monitorId)}`,{method:'DELETE'});showToast('Monitor deleted.');await route();}
    catch(error){showToast(error.message,'error');}return;
  }
  if(action==='dismiss-modal') closeOrderModal();
});
app.addEventListener('submit', async (event) => {
  const form=event.target.closest('form[data-form]'); if(!form)return;
  event.preventDefault();
  const kind=form.dataset.form;const errorBox=form.querySelector('.form-error');if(errorBox)errorBox.textContent='';
  const button=form.querySelector('[type="submit"]');if(button)button.disabled=true;
  const values=Object.fromEntries(new FormData(form).entries());
  const showFormError=(error)=>{if(errorBox)errorBox.textContent=error.message||String(error);else showToast(error.message||String(error),'error');};
  try {
    if(kind==='login'||kind==='register') {
      const result=await api(kind==='login'?'/auth/login':'/auth/register',{method:'POST',body:JSON.stringify(values)});
      currentUser=result.user;
      const pending=sessionStorage.getItem('pendingProductId');
      if(pending)sessionStorage.setItem('openOrderAfterLogin',pending);
      if(kind==='register')showToast('Your account is ready.');else showToast('Welcome back.');
      setHash(pending?'/console/services':(currentUser.role==='admin'?'/admin':'/console'));
    } else if(kind==='order') {
      const payload={...values,productId:form.dataset.productId};
      const modal=document.getElementById('orderModal');
      const appliedCode=modal?.dataset.discountCode;
      if(appliedCode) payload.discountCode=appliedCode;
      if(values.slots||values.modPack){ payload.gameOptions={slots:Number(values.slots)||undefined,modPack:values.modPack||''}; delete payload.slots; delete payload.modPack; }
      const result=await api('/orders',{method:'POST',body:JSON.stringify(payload)});
      closeOrderModal();showToast(`Request ${String(result.order.id).slice(-6).toUpperCase()} submitted for review.`);setHash('/console/orders');
    } else if(kind==='monitor') {
      await api('/monitors',{method:'POST',body:JSON.stringify(values)});showToast('HTTPS monitor saved. Run a manual check when ready.');await route();
    } else if(kind==='profile') {
      const result=await api('/auth/profile',{method:'POST',body:JSON.stringify(values)});currentUser=result.user;showToast('Profile updated.');await route();
    } else if(kind==='password') {
      await api('/auth/password',{method:'POST',body:JSON.stringify(values)});form.reset();showToast('Password updated.');
    } else if(kind==='product-price') {
      const id=form.dataset.productId;await api(`/admin/catalog/${encodeURIComponent(id)}`,{method:'PATCH',body:JSON.stringify({priceMonthly:Number(values.priceMonthly)})});showToast('Plan price updated.');await route();
    } else if(kind==='discount-create') {
      const result=await api('/admin/discounts',{method:'POST',body:JSON.stringify({code:values.code,percent:Number(values.percent),maxUses:Number(values.maxUses)||0,expiresAt:values.expiresAt?new Date(values.expiresAt).toISOString():null})});
      showToast(`Discount ${result.discount.code} created (${result.discount.percent}% off).`);await route();
    } else if(kind==='free-plan') {
      const result=await api('/admin/free-plans',{method:'POST',body:JSON.stringify(values)});
      showToast(`Free plan "${result.product.name}" published.`);await route();
    }
  } catch(error) { showFormError(error);if(button)button.disabled=false; }
});
app.addEventListener('click', (event) => {
  if(event.target.classList.contains('modal-backdrop') && event.target.id==='orderModal')closeOrderModal();
});
window.addEventListener('hashchange',route);
window.addEventListener('keydown',(event)=>{if(event.key==='Escape')closeOrderModal();});
route();
