#!/usr/bin/env bash
# Tunnel supervisor for the TaproCloud preview server.
#
# WHY THIS EXISTS
#   Cloudflare's account-less "quick tunnel" (the trycloudflare.com link the
#   brief asked for) has no uptime guarantee. Observed in this sandbox:
#     * the edge reaps a live tunnel -> "Unauthorized: Tunnel not found"
#     * the provisioning API returns 429 "Tunnelstore request failed" when too
#       many quick tunnels are requested from one source IP. Hammering that
#       endpoint keeps the window open, so attempts are spaced widely.
#
#   Providers and what a visitor sees:
#     1. Cloudflare quick tunnel -> the site, no interstitial (but 429-limited)
#     2. Serveo SSH tunnel       -> one click on "Continue to Site"
#     3. Pinggy SSH tunnel       -> one click on "Enter site"
#
#   LocalTunnel was dropped: its interstitial now demands the host IP be typed
#   in by hand. localhost.run was dropped: it hangs in real browsers.
#
#   Fresh hostnames need a moment to appear in DNS, so every tunnel gets a
#   grace period before it may be judged unhealthy.
#
# PUBLISHED FILES
#   TUNNEL_URL.txt    the preferred public URL
#   TUNNEL_URLS.txt   every currently-healthy public URL, one per line
#
# Usage:  bash tools/tunnel.sh [port]
set -u

PORT="${1:-4173}"
CF_BIN="${CLOUDFLARED_BIN:-/tmp/cloudflared}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PREFERRED_FILE="$ROOT/TUNNEL_URL.txt"
ALL_FILE="$ROOT/TUNNEL_URLS.txt"
LOG="$ROOT/tunnel.log"
APP_URL="http://127.0.0.1:${PORT}"

mkdir -p "$ROOT"

log() { printf '%s %s\n' "$(date -u '+%Y-%m-%dT%H:%M:%SZ')" "$*" >> "$LOG"; }
now()  { date +%s; }

http_ok() {
  local code
  code=$(curl -s -o /dev/null -w '%{http_code}' --max-time 12 "$1/api/health" 2>/dev/null)
  [[ "$code" == "200" ]]
}

publish() {
  local list=() preferred=""
  for name in CF SV PG; do
    local url_var="${name}_URL"
    local url="${!url_var:-}"
    [[ -z "$url" ]] && continue
    if http_ok "$url"; then
      list+=("$url")
      [[ -z "$preferred" ]] && preferred="$url"
    fi
  done
  printf '%s\n' "${list[@]:-}" | grep -v '^$' | sort -u > "$ALL_FILE"
  if [[ -n "$preferred" ]]; then printf '%s\n' "$preferred" > "$PREFERRED_FILE"; fi
}

# ---------------------------------------------------------------- Cloudflare
start_cloudflare() {
  CF_RAW="$ROOT/.tunnel.cf.raw"; : > "$CF_RAW"
  "$CF_BIN" tunnel --url "$APP_URL" --no-autoupdate >> "$CF_RAW" 2>&1 &
  CF_PID=$!
  local url=""
  for _ in $(seq 1 25); do
    sleep 1
    url=$(grep -oE 'https://[a-z0-9-]+\.trycloudflare\.com' "$CF_RAW" 2>/dev/null \
          | grep -v '^https://api\.trycloudflare\.com$' | head -n1)
    [[ -n "$url" ]] && break
    kill -0 "$CF_PID" 2>/dev/null || break
  done
  if [[ -z "$url" ]]; then CF_URL=""; return 1; fi
  CF_URL="$url"; CF_BORN=$(now)
  log "cloudflare tunnel provisioned: $url"
  return 0
}
stop_cloudflare() {
  [[ -n "${CF_PID:-}" ]] && kill "$CF_PID" 2>/dev/null
  sleep 1; [[ -n "${CF_PID:-}" ]] && kill -9 "$CF_PID" 2>/dev/null
  CF_PID=""; CF_URL=""
}

# -------------------------------------------------------------------- Serveo
start_serveo() {
  SV_RAW="$ROOT/.tunnel.sv.raw"; : > "$SV_RAW"
  ssh -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null \
      -o ServerAliveInterval=30 -o ServerAliveCountMax=100 \
      -R 80:localhost:"$PORT" serveo.net > "$SV_RAW" 2>&1 &
  SV_PID=$!
  local url=""
  for _ in $(seq 1 30); do
    sleep 1
    url=$(grep -oE 'https://[a-z0-9-]+\.serveousercontent\.com' "$SV_RAW" 2>/dev/null | head -n1)
    [[ -n "$url" ]] && break
    kill -0 "$SV_PID" 2>/dev/null || break
  done
  if [[ -z "$url" ]]; then SV_URL=""; return 1; fi
  SV_URL="$url"; SV_BORN=$(now)
  log "serveo tunnel provisioned: $url"
  return 0
}
stop_serveo() {
  [[ -n "${SV_PID:-}" ]] && kill "$SV_PID" 2>/dev/null
  sleep 1; [[ -n "${SV_PID:-}" ]] && kill -9 "$SV_PID" 2>/dev/null
  SV_PID=""; SV_URL=""
}

# -------------------------------------------------------------------- Pinggy
start_pinggy() {
  PG_RAW="$ROOT/.tunnel.pg.raw"; : > "$PG_RAW"
  ssh -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null \
      -o ServerAliveInterval=30 -o ServerAliveCountMax=100 \
      -o ExitOnForwardFailure=yes -p 443 -R0:localhost:"$PORT" a.pinggy.io \
      > "$PG_RAW" 2>&1 &
  PG_PID=$!
  local url=""
  for _ in $(seq 1 30); do
    sleep 1
    url=$(grep -oE 'https://[a-z0-9-]+\.run\.pinggy-free\.link' "$PG_RAW" 2>/dev/null | head -n1)
    [[ -n "$url" ]] && break
    kill -0 "$PG_PID" 2>/dev/null || break
  done
  if [[ -z "$url" ]]; then PG_URL=""; return 1; fi
  PG_URL="$url"; PG_BORN=$(now)
  log "pinggy tunnel provisioned: $url"
  return 0
}
stop_pinggy() {
  [[ -n "${PG_PID:-}" ]] && kill "$PG_PID" 2>/dev/null
  sleep 1; [[ -n "${PG_PID:-}" ]] && kill -9 "$PG_PID" 2>/dev/null
  PG_PID=""; PG_URL=""
}

cleanup() {
  log "supervisor stopping"
  stop_cloudflare; stop_serveo; stop_pinggy
  rm -f "$PREFERRED_FILE" "$ALL_FILE"
  exit 0
}
trap cleanup INT TERM

CF_URL=""; CF_PID=""; CF_BORN=0
SV_URL=""; SV_PID=""; SV_BORN=0
PG_URL=""; PG_PID=""; PG_BORN=0

CF_GRACE=45; SV_GRACE=150; PG_GRACE=240

# Cloudflare is rate limited, so its attempts are spaced far apart: retrying
# every few minutes just keeps the 429 window open.
CF_RETRY_AT=0

log "supervisor starting for $APP_URL"

while true; do
  t=$(now)

  # ---- Serveo: one-click, instant provisioning ----
  if [[ -n "${SV_PID:-}" ]] && ! kill -0 "$SV_PID" 2>/dev/null; then
    log "serveo ssh exited"; SV_PID=""; SV_URL=""
  fi
  if [[ -z "${SV_URL:-}" ]]; then
    start_serveo || log "serveo provisioning failed"
  fi

  # ---- Pinggy: second one-click fallback ----
  if [[ -n "${PG_PID:-}" ]] && ! kill -0 "$PG_PID" 2>/dev/null; then
    log "pinggy ssh exited"; PG_PID=""; PG_URL=""
  fi
  if [[ -z "${PG_URL:-}" ]]; then
    start_pinggy || log "pinggy provisioning failed"
  fi

  # ---- Cloudflare: no interstitial, so it is worth spacing out for ----
  if [[ -n "${CF_PID:-}" ]] && ! kill -0 "$CF_PID" 2>/dev/null; then
    log "cloudflared exited"; CF_PID=""; CF_URL=""
  fi
  if [[ -z "${CF_URL:-}" ]] && (( t >= CF_RETRY_AT )); then
    if start_cloudflare; then
      CF_RETRY_AT=$(( t + 600 ))
    else
      log "cloudflare provisioning failed (rate limited); next attempt in 600s"
      CF_RETRY_AT=$(( t + 600 ))
    fi
  fi

  publish

  sleep 20
  t=$(now)

  if [[ -n "${CF_URL:-}" ]] && (( t - CF_BORN > CF_GRACE )) && ! http_ok "$CF_URL"; then
    log "cloudflare unhealthy; replacing"; stop_cloudflare; CF_RETRY_AT=0
  fi
  if [[ -n "${SV_URL:-}" ]] && (( t - SV_BORN > SV_GRACE )) && ! http_ok "$SV_URL"; then
    log "serveo unhealthy; replacing"; stop_serveo
  fi
  if [[ -n "${PG_URL:-}" ]] && (( t - PG_BORN > PG_GRACE )) && ! http_ok "$PG_URL"; then
    log "pinggy unhealthy; replacing"; stop_pinggy
  fi
done
