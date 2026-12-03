# One-off expansion scripts

These are the scripts that generated the current feature set. They are kept for
reference and for re-running parts of the build. They are **not** needed to run
the site, and they are not idempotent — running them again would re-apply
edits to `server.js` and `public/app.js`.

| Script | What it did |
| --- | --- |
| `backend_v2.py` | New admin account, 7 VPS families + 25 plans, discount APIs and order pricing, free-plan creation |
| `frontend_v2.py` | Removed the demo-credential hint and the 3D welcome overlay; added VPS renderers and navigation |
| `frontend_v3.py` | Added `/vps`, `/vps/:slug` and `/rdp` routes, game/VPS imagery, discount validation and discounted order payloads |
| `frontend_v4.py` | Added the VPS, discount and free-plan admin panels plus customer-console navigation |
| `frontend_v5.py` | Added the form handlers, discount actions, customer "My VPS" page and the home starter-plan tabs |
