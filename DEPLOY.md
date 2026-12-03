# TaproCloud — running it online

This is the complete TaproCloud preview: public marketing site, 20-game catalogue,
7-family VPS catalogue, customer console, admin workspace, discount codes and a
free-tier plan publisher.

It runs on **Node.js with zero runtime dependencies** — no `npm install` needed
to run it. Node 18+ is required.

---

## 1. Run it locally first (2 minutes)

```bash
unzip taprocloud.zip
cd taprocloud

cp .env.example .env
node server.js
```

Open **http://localhost:4173**.

Sign in to the admin workspace at `http://localhost:4173/#/login`:

| Email | Password |
| --- | --- |
| `TaproCloudadmin@devloper.com` | `Tapro.adminDev` |

> **Change that password before you expose this to the internet.** The seed value
> is public. Edit `ADMIN_PASSWORD` in `.env` **and** delete `data/store.json`
> before the first production start, because the saved password hash in the
> store wins over the environment variable.

The first run creates `data/store.json` with the seeded catalogue: 91 products
(60 game tiers + 25 VPS plans + core plans), 20 games, 7 VPS families, and one
sample discount code `WELCOME15`.

---

## 2. Put it online — pick one

### Option A · Your own VPS (recommended)

This is what TaproCloud actually is: a hosting platform. Run the console on a
VPS you control, behind Nginx, with a real domain and a real TLS certificate.
The public URL is then yours forever and never rotates.

**Step 1 — get the code onto the server**

```bash
# on your laptop
scp taprocloud.zip user@your-server:/home/user/

# on the server
apt update && apt install -y nodejs nginx unzip certbot python3-certbot-nginx
unzip /home/user/taprocloud.zip -d /opt/taprocloud
cd /opt/taprocloud
```

**Step 2 — create a dedicated (non-root) user**

```bash
adduser --system --group --home /opt/taprocloud tapro
chown -R tapro:tapro /opt/taprocloud
```

**Step 3 — write the environment file**

```bash
nano /opt/taprocloud/.env
```

```ini
PORT=4173
NODE_ENV=production

# The single administrator account.
ADMIN_EMAIL=you@yourdomain.com
ADMIN_PASSWORD=<generate-a-long-random-one>

# Provider placeholders - leave blank until you connect real providers.
PROVISIONER_DRIVER=
BILLING_PROVIDER=
PAYMENT_PROVIDER=
MONITORING_PROVIDER=
GAME_HOSTING_DRIVER=
```

Generate a strong password with:

```bash
openssl rand -base64 24
```

**Step 4 — run it as a systemd service**

```bash
nano /etc/systemd/system/taprocloud.service
```

```ini
[Unit]
Description=TaproCloud preview console
After=network.target

[Service]
Type=simple
User=tapro
Group=tapro
WorkingDirectory=/opt/taprocloud
ExecStart=/usr/bin/node /opt/taprocloud/server.js
Restart=always
RestartSec=5
Environment=NODE_ENV=production

# Hardening
NoNewPrivileges=true
PrivateTmp=true
ProtectSystem=strict
ProtectHome=true
ReadWritePaths=/opt/taprocloud/data

[Install]
WantedBy=multi-user.target
```

```bash
systemctl daemon-reload
systemctl enable --now taprocloud
systemctl status taprocloud
```

**Step 5 — Nginx + HTTPS**

```bash
nano /etc/nginx/sites-available/taprocloud
```

```nginx
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;

    location / {
        proxy_pass http://127.0.0.1:4173;
        proxy_http_version 1.1;
        proxy_set_header Host              $host;
        proxy_set_header X-Real-IP         $remote_addr;
        proxy_set_header X-Forwarded-For   $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header Upgrade           $http_upgrade;
        proxy_set_header Connection        "upgrade";
    }
}
```

```bash
ln -s /etc/nginx/sites-available/taprocloud /etc/nginx/sites-enabled/
nginx -t && systemctl reload nginx
certbot --nginx -d yourdomain.com -d www.yourdomain.com
```

Now visit **https://yourdomain.com**. Certbot rewrites the Nginx config to
redirect HTTP → HTTPS and renews the certificate automatically.

**Step 6 — open the firewall**

```bash
ufw allow OpenSSH
ufw allow 'Nginx Full'
ufw enable
```

> Only port 80/443 should be public. The Node server keeps listening on 4173
> but only Nginx talks to it, over `127.0.0.1`.

**Step 7 — keep the store safe**

`data/store.json` holds accounts, orders and pricing. Back it up and keep it
off the public web root:

```bash
# nightly backup
cat > /etc/cron.daily/taprocloud-backup <<'EOF'
#!/bin/sh
mkdir -p /var/backups/taprocloud
cp /opt/taprocloud/data/store.json /var/backups/taprocloud/store-$(date +%F).json
find /var/backups/taprocloud -name 'store-*.json' -mtime +14 -delete
EOF
chmod +x /etc/cron.daily/taprocloud-backup
```

The Nginx config above only proxies `/`, and `data/` is outside `public/`, so it
is never served over HTTP.

---

### Option B · Cloudflare Tunnel with your own Cloudflare account (free, stable hostname)

This gives you a permanent `*.trycloudflare.com`-style hostname of your own
without opening any port on a server. Use this if you have a Cloudflare
account and a domain already on it.

**Step 1 — install cloudflared on the machine running the app**

```bash
curl -fsSL https://pkg.cloudflare.com/cloudflare-main.gpg \
  | sudo tee /usr/share/keyrings/cloudflare-main.gpg >/dev/null
echo "deb [signed-by=/usr/share/keyrings/cloudflare-main.gpg] https://pkg.cloudflare.com/cloudflared any main" \
  | sudo tee /etc/apt/sources.list.d/cloudflared.list
sudo apt update && sudo apt install -y cloudflared
```

**Step 2 — create a named tunnel**

```bash
cloudflared tunnel login                 # opens a browser for your account
cloudflared tunnel create taprocloud    # note the Tunnel ID it prints
```

**Step 3 — point it at the app**

```bash
sudo nano /etc/cloudflared/config.yml
```

```yaml
tunnel: <your-tunnel-id>
credentials-file: /etc/cloudflared/<your-tunnel-id>.json

ingress:
  - hostname: preview.yourdomain.com
    service: http://127.0.0.1:4173
  - service: http_status:404
```

**Step 4 — route DNS and run it as a service**

```bash
cloudflared tunnel route dns taprocloud preview.yourdomain.com

sudo cloudflared service install
sudo systemctl enable --now cloudflared
```

**Step 5 — TLS on your origin**

Cloudflare connects to your origin over HTTPS. In the same `config.yml`, add:

```yaml
  - hostname: preview.yourdomain.com
    service: https://127.0.0.1:4173
    originRequest:
      noTLSVerify: true
```

> Or terminate TLS at Nginx (Option A step 5) and use `http://127.0.0.1:4173`.

Visit **https://preview.yourdomain.com**.

**Keeping the token out of chat:** `cloudflared service install` writes the
credentials file as root-readable `0600` on the server. Never paste the tunnel
token or the credentials JSON into a chat window, a commit, or a `.env` that
you might share.

---

### Option C · Platform as a service (Railway / Render / Fly.io)

Works, but each has a catch worth knowing:

- **The app has no build step and no dependencies**, so set the build command
  to a no-op and the start command to `node server.js`.
- **You must make `data/` writable.** The store is written at runtime. On
  Render/Railway the filesystem is ephemeral and `data/` is lost on every
  deploy — the catalogue reseeds each time and all orders and accounts vanish.
  For a real deployment use a persistent disk (Railway: add a volume mounted at
  `/opt/taprocloud/data`) or move the store to a managed database.
- **Set the same env vars** as `.env` — `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `PORT`.
- `PORT` must match the platform's injected port.

---

### Option D · Tunnel links from this sandbox (what you have now)

`tools/tunnel.sh` keeps rotating free tunnels alive:

```bash
bash tools/tunnel.sh 4173
cat TUNNEL_URL.txt      # the current preferred public link
cat TUNNEL_URLS.txt     # every healthy link
```

| Provider | What a visitor sees |
| --- | --- |
| Cloudflare quick tunnel | The site directly — no click. But free quick tunnels have **no uptime guarantee** and Cloudflare rate-limits creating them, so the hostname rotates and occasionally fails. |
| Serveo | One click on "Continue to Site". |
| Pinggy | One click on "Enter site". |

These are fine for demos and reviews. **Do not use them for anything real** —
the hostname rotates, the links expire, and the provider sees all traffic.

---

## 3. Before you take real money

The preview is honest about this: **no payment is taken, nothing is
provisioned, and monitoring only measures this one app server.** The UI says so
on every order screen. To make it real you need:

| Slot | Environment variable | What it needs |
| --- | --- | --- |
| Provisioning | `PROVISIONER_DRIVER` | Your hypervisor API (Proxmox, Virtualizor, vSphere…) |
| Billing | `BILLING_PROVIDER` | Invoice/tax/proration rules |
| Payments | `PAYMENT_PROVIDER` | A gateway plus **signed webhook verification** |
| Monitoring | `MONITORING_PROVIDER` | Probe agents in each real region |
| Game hosting | `GAME_HOSTING_DRIVER` | Pterodactyl, Nodecraft, or similar panel API |

`integrations.js` defines the adapter slots and their readiness states. Setting
a provider *name* does not connect it — the admin **Integrations** screen will
show "Provider selected · adapter pending" until a real driver is registered.
Keep every secret server-side; never send a provider credential to the browser
or commit one.

Also before launch: rotate the seeded admin password, add MFA and password
reset, move the JSON store to a real database with backups, add CSRF/origin
protection and a strict CSP, and define exactly which measurements back any
uptime promise you make.

---

## 4. Project layout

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
tools/audit.js     Browser audit of every public route, gate-aware
tools/tunnel.sh    Tunnel supervisor for demo links
tools/make_art.py  Deterministic SVG poster generator
data/store.json    Generated local data (created on first run, not committed)
```

## 5. Tests

```bash
node --check server.js && node --check public/app.js

# route regression — needs jsdom
npm install --no-save jsdom
node tools/dom_check.js

# full browser audit against a live host
npm install --no-save puppeteer
BASE=https://yourdomain.com node tools/audit.js
```

## 6. Where the content lives

- **Game catalogue** — `games.json`. Add an entry, restart, and the server
  seeds the matching products and the site picks it up automatically.
- **Game and VPS images** — `public/img/games/<slug>` and
  `public/img/vps/<family>`. The server tries `.jpg`, then `.png`, then `.svg`,
  so you can drop a real photo in later without touching any code.
  `tools/make_art.py` regenerates the vector fallbacks.
- **VPS families and plans** — the `VPS_FAMILIES` and `VPS_PRODUCTS` tables in
  `server.js`.
- **Prices** — edit them in the admin workspace (`/#/admin/games`,
  `/#/admin/vps`, `/#/admin/catalog`); they are saved to `data/store.json`.
