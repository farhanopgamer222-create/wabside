# TaproCloud — cloud hosting website & console preview

A responsive TaproCloud cloud hosting site with a customer console, admin workspace, saved service orders, an editable sample catalog, HTTPS monitor checks, a **20-title game server catalogue with a dedicated page and pricing for every game**, a **seven-family VPS catalogue with 25 plans**, a **discount-code engine**, and a hand-built animated 3D globe. The project uses Node.js built-ins and vanilla HTML/CSS/JavaScript; no dependency install or build step is required.

## Run locally

```bash
cp .env.example .env
# Edit .env and set a unique ADMIN_PASSWORD before first run.
node server.js
```

Open `http://localhost:4173` (or set `PORT`). The first startup creates `data/store.json` and seeds one admin account. The store file is written locally and should not be committed.

`server.js` reads `.env` itself at startup (`loadEnvFile()`), so plain `node server.js` is enough — `--env-file` is optional. Existing shell environment variables always win over `.env` values.

### Administrator access

A single administrator account is supported. The seeded account is:

- Email: `TaproCloudadmin@devloper.com`
- Password: `Tapro.adminDev`

Any other administrator found in an older store file is demoted to a regular customer on startup, so only this account can reach `/admin/*` and the admin API. The credentials are **not** displayed anywhere in the public UI — the sign-in screen shows only a generic secure-login notice. **Never deploy with the seeded password.** Set `ADMIN_EMAIL` and a unique `ADMIN_PASSWORD` before the first production run; if the store already exists, changing the environment value does not change the saved password.

## What works in this preview

### Public site
- Marketing pages: home, platform/services, **games hub**, pricing, **plan comparison**, locations, network diagnostics, **platform status**, and docs.
- **Game catalogue:** 20 titles (Minecraft Java & Bedrock, Palworld, Valheim, Rust, both ARK games, Counter-Strike 2, FiveM, Terraria, 7 Days to Die, Project Zomboid, Garry's Mod, Satisfactory, Factorio, Enshrouded, DayZ, Don't Starve Together, Unturned, Team Fortress 2). Every game has **its own page** at `#/games/<slug>` with its own copy, spec sheet, player-slot counts, and **three separately priced tiers** (Starter / Performance / Pro).
- **VPS catalogue:** `#/vps` overview plus a dedicated page per family — `#/vps/kvm`, `#/vps/lxc`, `#/vps/docker`, `#/vps/free`, `#/vps/bare-metal`, `#/vps/storage` — and `#/rdp` for Windows RDP. 25 seeded plans across the seven families, each with its own spec sheet and price.
- **Home starter plans:** tabbed starter picks on the homepage for VPS, game servers, and the free tier.
- Genre filtering on the games hub, a full price matrix on `#/compare`, and cross-links from every game page to four related titles.
- Game order requests capture **player slots** and **mod pack** alongside region and hostname.
- Responsive marketing pages across mobile, tablet, and desktop breakpoints.

### Accounts and console
- Customer registration and sign-in with scrypt-hashed passwords, HTTP-only session cookies, role checks, and a basic in-memory sign-in throttle.
- Customer console for plan requests, a dedicated **Game servers** section, a **My VPS** section, order history, profile/password settings, and saved monitors.
- Orders, users, catalog, discounts, and monitor data persist in `data/store.json`.
- A live browser-to-app HTTP round-trip measurement on `/api/ping`.
- Manual HTTPS `HEAD` checks for customer-saved public hostnames. Private/local targets and non-standard ports are blocked. These checks run from this one app server only.

### Admin workspace
- Order review, customer list, and an editable **Plan catalog**.
- **Game pricing** panel — change the price of all 60 game tiers (every title's Starter / Performance / Pro).
- **VPS pricing** panel — change the price of every VPS plan across all seven families.
- **Discount codes** panel — create a code (percentage or fixed amount, optional expiry and max redemptions), activate/deactivate it, delete it, and watch redemptions in use.
- **Free VPS plans** panel — publish a new plan directly into the public Free VPS family.
- **Monitoring** and **Integrations** readiness screens.

### Discount codes
- Customers enter a code in the order modal or on the checkout panel; the server validates it case-insensitively against active codes.
- The server recalculates the order total itself, so a client cannot send its own discounted price.
- Codes are applied to the **server-side** line total, and the order records the code, the discount amount, and the pre-discount price for reporting.

### Motion and 3D
- **Scroll-linked 3D reveals**: sections flip in on a 3D axis via `IntersectionObserver` with staggered per-item delays.
- **Depth and parallax layers** on hero panels, the network globe, and the game/VPS art cards.
- **3D tilt cards**: pointer-tracked `rotateX`/`rotateY` on plan, service, and game cards with a radial cursor-follow glow.
- **Button animation**: shine sweep on hover, pointer-anchored ripple on press, lift-and-scale motion, and icon nudges.
- Animated 3D orb with counter-rotating rings on each game page, plus the Canvas globe with a shaded spinning sphere, dotted landmasses, animated links, and pointer drag.
- `prefers-reduced-motion` is respected for the scroll reveals and 3D transforms.

## API surface

| Method | Route | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Liveness probe |
| GET | `/api/ping` | Round-trip sample endpoint |
| GET | `/api/products` | Active catalog (core plans + 60 game tiers + 25 VPS plans) |
| GET | `/api/games` | Game catalogue with per-tier pricing |
| GET | `/api/games/:slug` | One game with its three tiers |
| GET | `/api/vps` · `/api/vps/:family` | VPS families and plans with pricing |
| POST | `/api/auth/register` · `/api/auth/login` · `/api/auth/logout` | Accounts |
| GET/POST | `/api/orders` | Customer service + game requests (server-side discount pricing) |
| POST | `/api/discounts/validate` | Validate a code and preview its effect |
| GET/POST/DELETE | `/api/monitors`, `/api/monitors/:id/check` | Saved HTTPS checks |
| GET/POST/PATCH/DELETE | `/api/admin/discounts` | Discount code management |
| GET/POST | `/api/admin/vps/free` | Free VPS plan publishing |
| GET | `/api/admin/overview` · `/orders` · `/users` · `/monitoring` · `/games` · `/vps` · `/catalog` · `/integrations` | Admin views |
| PATCH | `/api/admin/orders/:id`, `/api/admin/catalog/:id` | Review status, price and visibility |

## Important limitations

This is a **working preview/prototype**, not a production hosting or billing system:

- No payment processor, invoices, refunds, or tax calculation are connected. An order is a saved request; no payment is taken and nothing is auto-provisioned.
- No hypervisor, VPS provider, or game-hosting provider is connected. An approved request does not provision an instance or a game server.
- All 20 game pages, all 25 VPS plans, their player-slot counts, and their prices are **illustrative seed data** for the catalogue structure. They are not quotes from any provider.
- The regions and nodes in the globe are illustrative placeholders. The RTT test measures only the visitor browser to this app server, not a cloud region or ICMP ping.
- Saved HTTPS monitors are manual single-run checks from this server. There is no scheduler, multi-region probe, alerting, SLA reporting, or historical metrics backend.
- Session storage is in-memory and resets on server restart; use a shared persistent session store for production.
- The JSON store is suitable for a single-process prototype only. Use a database, backups, migrations, and a deployment-safe concurrency strategy for real customer data.

## Integration path

The admin **Integrations** screen and `integrations.js` define server-side adapter slots for:

1. Provisioning (for example, your chosen Proxmox / Virtualizor / provider API)
2. Billing and invoices
3. Payment gateway and signed webhooks
4. Monitoring agents / regional probes
5. Game server provisioning (a fifth slot is the natural place for a Pterodactyl, Nodecraft, or similar panel API)

Environment variable names in `.env.example` are labels/placeholders only. Setting a provider name does not connect it; the admin UI will show **adapter pending** until a real driver is registered. Provider secrets should be stored server-side in a secret manager and must never be sent to the browser or committed to source control. Once the provider stack is selected, implement and test each adapter against staging before enabling customer actions.

The game catalogue lives in `games.json`. Each entry defines the title, genre, edition, player-slot tiers, memory, and disk. Adding a game means adding an entry there; the server seeds the matching products and the site picks it up automatically on the next start.

Game and VPS artwork lives under `public/img/games/` and `public/img/vps/`. The server resolves an image by trying `.jpg`, then `.png`, then `.svg`, so a title can be given a photo later without touching the catalogue entry. `tools/make_art.py` regenerates the bespoke vector poster fallbacks.

## Production readiness checklist

Before public launch, at minimum:

- Replace the seeded admin password; add an admin bootstrap flow, MFA, password reset, and audit logging.
- Serve behind HTTPS; configure secure cookies, CSRF/origin protection, CSP, and stricter request throttling.
- Move users, orders, sessions, monitors, discounts, and catalog data to a managed database.
- Implement tested billing, payment webhooks, provisioning, cancellation, suspension, and reconciliation workflows.
- Replace the seeded game and VPS catalogues with real provider inventory, per-region pricing, and stock checks.
- Add scheduled, distributed probes and alerts; clearly define which measurements back any uptime promises.
- Review privacy, terms, tax, refunds, abuse handling, backups, rate limits, and incident response for your jurisdiction and provider agreements.

## Project layout

```text
server.js          Node HTTP server and JSON API
integrations.js    Server-side provider adapter slots
games.json         Game catalogue seed data (20 titles, 3 tiers each)
public/index.html  App shell
public/style.css   Core responsive UI styles (red/white theme)
public/motion.css  Motion system: reveals, 3D depth, game/VPS art, admin editors
public/app.js      Pages, router, console UI, admin UI, globe, interactions
public/img/games/  Game photography plus bespoke SVG poster fallbacks
public/img/vps/    Bespoke SVG posters for each VPS family
tools/dom_check.js Headless render test for every route (needs jsdom)
tools/audit.js     Browser audit over the live tunnel: all routes, no 4xx/5xx
tools/shots.js     Puppeteer visual-QA capture harness
tools/shots_admin.js   Authenticated admin + discount-flow captures
tools/shots_starter.js Starter-tab and VPS-family captures
tools/make_art.py  Deterministic SVG poster generator
data/store.json    Generated local prototype data (not committed)
```

## Testing

```bash
node --check server.js && node --check public/app.js
node tools/dom_check.js   # headless render check for every route (requires jsdom)
node tools/audit.js       # browser audit of every public route (BASE=... to target a host)
```
