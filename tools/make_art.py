#!/usr/bin/env python3
"""Generate procedural SVG poster art for every catalogue image that has no photo yet.

Real generated photography is preferred (public/img/**.jpg). This script fills the
gaps with layered, deterministic vector art so no card or page ever renders empty.
"""
import hashlib
import json
import os
import re

GAMES = json.load(open('games.json', encoding='utf-8'))
GAME_DIR = 'public/img/games'
VPS_DIR = 'public/img/vps'

PALETTES = [
    ('#ff4d4d', '#7a1210', '#1a0a0b'),
    ('#ff6b57', '#8c2410', '#1c0b09'),
    ('#e0392e', '#6d1010', '#18090a'),
    ('#ff8f7a', '#94240f', '#1f0c09'),
    ('#c0271f', '#5e0f0c', '#160809'),
    ('#ff3d68', '#7c0f26', '#190a0e'),
    ('#f2564b', '#84150f', '#1a0909'),
    ('#d6484f', '#6b1116', '#17090b'),
]


def seed_of(name):
    return int(hashlib.sha256(name.encode()).hexdigest()[:8], 16)


def pick_palette(name):
    return PALETTES[seed_of(name) % len(PALETTES)]


def game_svg(slug, icon_path, label):
    accent, deep, dark = pick_palette(slug)
    s = seed_of(slug)
    angle = 20 + (s % 70)
    cx = 26 + (s >> 3) % 50
    cy = 22 + (s >> 7) % 44
    rings = 3 + (s >> 11) % 3
    bars = 5 + (s >> 13) % 5
    gid = re.sub(r'[^a-z0-9]', '', slug)

    parts = []
    parts.append(f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450" width="800" height="450" role="img" aria-label="{label}">
<defs>
  <linearGradient id="bg{gid}" x1="0" y1="0" x2="1" y2="1" gradientTransform="rotate({angle} .5 .5)">
    <stop offset="0" stop-color="{dark}"/><stop offset="0.55" stop-color="{deep}"/><stop offset="1" stop-color="{dark}"/>
  </linearGradient>
  <radialGradient id="glow{gid}" cx="{cx}%" cy="{cy}%" r="62%">
    <stop offset="0" stop-color="{accent}" stop-opacity="0.42"/><stop offset="0.55" stop-color="{accent}" stop-opacity="0.10"/><stop offset="1" stop-color="{accent}" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="edge{gid}" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="{accent}" stop-opacity="0"/><stop offset="0.5" stop-color="{accent}" stop-opacity="0.85"/><stop offset="1" stop-color="{accent}" stop-opacity="0"/>
  </linearGradient>
  <pattern id="grid{gid}" width="34" height="34" patternUnits="userSpaceOnUse">
    <path d="M34 0H0V34" fill="none" stroke="{accent}" stroke-opacity="0.09" stroke-width="1"/>
  </pattern>
  <filter id="soft{gid}" x="-30%" y="-30%" width="160%" height="160%">
    <feGaussianBlur stdDeviation="16"/>
  </filter>
</defs>
<rect width="800" height="450" fill="url(#bg{gid})"/>
<rect width="800" height="450" fill="url(#glow{gid})"/>
<rect width="800" height="450" fill="url(#grid{gid})"/>''')

    # Concentric rings
    for i in range(rings):
        r = 90 + i * 58 + (s >> (i + 3)) % 22
        parts.append(f'<circle cx="{400 + ((s >> (i + 5)) % 160) - 80}" cy="{(225 + ((s >> (i + 7)) % 90) - 45)}" r="{r}" fill="none" stroke="{accent}" stroke-opacity="{0.26 - i * 0.05:.2f}" stroke-width="1.4"/>')

    # Diagonal light bars
    for i in range(bars):
        x = 30 + i * (740 // bars)
        w = 8 + (s >> (i + 9)) % 26
        parts.append(f'<rect x="{x}" y="0" width="{w}" height="450" fill="{accent}" opacity="0.055" transform="skewX(-18)"/>')

    # Mountain silhouette
    peaks = ''
    base = 340
    for i in range(7):
        px = i * 128 - 40
        ph = 70 + ((s >> (i + 2)) % 90)
        peaks += f'<path d="M{px} {base} L{px + 64} {base - ph} L{px + 128} {base} Z" fill="{dark}" opacity="0.55"/>'
    parts.append(f'<g>{peaks}</g>')
    parts.append(f'<rect x="0" y="{base}" width="800" height="{450 - base}" fill="{dark}" opacity="0.85"/>')
    parts.append(f'<rect x="0" y="{base}" width="800" height="2" fill="url(#edge{gid})"/>')

    # Centre glyph
    parts.append(f'''<g transform="translate(400 205)" opacity="0.95">
  <circle r="96" fill="{dark}" opacity="0.55"/>
  <circle r="96" fill="none" stroke="{accent}" stroke-opacity="0.5" stroke-width="1.5"/>
  <g transform="translate(-34 -34) scale(2.833)" stroke="{accent}" fill="none" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round">{icon_path}</g>
</g>''')

    # Bottom accent bar
    parts.append(f'<rect x="0" y="440" width="800" height="10" fill="{accent}" opacity="0.75"/>')
    parts.append('</svg>')
    return '\n'.join(parts)


def vps_svg(slug, label, motif):
    accent, deep, dark = pick_palette(slug)
    s = seed_of(slug)
    gid = re.sub(r'[^a-z0-9]', '', slug)
    parts = [f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450" width="800" height="450" role="img" aria-label="{label}">
<defs>
  <linearGradient id="bg{gid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="{dark}"/><stop offset="0.6" stop-color="{deep}"/><stop offset="1" stop-color="{dark}"/></linearGradient>
  <radialGradient id="gl{gid}" cx="42%" cy="30%" r="70%"><stop offset="0" stop-color="{accent}" stop-opacity="0.4"/><stop offset="1" stop-color="{accent}" stop-opacity="0"/></radialGradient>
  <pattern id="gr{gid}" width="30" height="30" patternUnits="userSpaceOnUse"><path d="M30 0H0V30" fill="none" stroke="{accent}" stroke-opacity="0.08"/></pattern>
</defs>
<rect width="800" height="450" fill="url(#bg{gid})"/>
<rect width="800" height="450" fill="url(#gl{gid})"/>
<rect width="800" height="450" fill="url(#gr{gid})"/>''']

    if motif == 'server':
        for i in range(5):
            y = 130 + i * 46
            w = 300 + ((s >> (i + 2)) % 180)
            parts.append(f'<rect x="{(800 - w) // 2}" y="{y}" width="{w}" height="30" rx="8" fill="{dark}" opacity="0.8" stroke="{accent}" stroke-opacity="0.35"/>')
            parts.append(f'<circle cx="{(800 - w) // 2 + 22}" cy="{y + 15}" r="4.5" fill="{accent}" opacity="0.9"/>')
            parts.append(f'<rect x="{(800 - w) // 2 + 42}" y="{y + 12}" width="{w // 3}" height="6" rx="3" fill="{accent}" opacity="0.28"/>')
    elif motif == 'container':
        for row in range(3):
            for col in range(6):
                x = 190 + col * 72
                y = 140 + row * 66
                parts.append(f'<rect x="{x}" y="{y}" width="62" height="54" rx="7" fill="{dark}" opacity="0.82" stroke="{accent}" stroke-opacity="{0.24 + ((s >> (row + col)) % 3) * 0.14:.2f}"/>')
                parts.append(f'<rect x="{x + 10}" y="{y + 10}" width="42" height="5" rx="2.5" fill="{accent}" opacity="0.35"/>')
                parts.append(f'<rect x="{x + 10}" y="{y + 22}" width="26" height="5" rx="2.5" fill="{accent}" opacity="0.2"/>')
    elif motif == 'speed':
        for i in range(9):
            y = 60 + i * 40
            w = 180 + ((s >> i) % 460)
            parts.append(f'<rect x="{(800 - w) // 2}" y="{y}" width="{w}" height="16" rx="8" fill="{accent}" opacity="{0.05 + (i % 4) * 0.05:.2f}"/>')
        parts.append(f'<ellipse cx="400" cy="225" rx="250" ry="150" fill="{accent}" opacity="0.1"/>')
    elif motif == 'stack':
        for i in range(4):
            y = 120 + i * 62
            w = 420 - i * 60
            parts.append(f'<rect x="{(800 - w) // 2}" y="{y}" width="{w}" height="50" rx="10" fill="{dark}" opacity="0.85" stroke="{accent}" stroke-opacity="0.4"/>')
            parts.append(f'<rect x="{(800 - w) // 2 + 18}" y="{y + 20}" width="{w - 60}" height="9" rx="4.5" fill="{accent}" opacity="0.4"/>')
    elif motif == 'free':
        for i in range(4):
            r = 70 + i * 52
            parts.append(f'<circle cx="400" cy="225" r="{r}" fill="none" stroke="{accent}" stroke-opacity="{0.32 - i * 0.06:.2f}" stroke-width="1.5"/>')
        parts.append(f'<circle cx="400" cy="225" r="34" fill="{accent}" opacity="0.85"/>')
        for i in range(12):
            a = (s >> i) % 360
            parts.append(f'<circle cx="{400 + int(160 * (i % 4) * 0.9)}" cy="{120 + (i * 27) % 220}" r="3" fill="{accent}" opacity="0.5"/>')
    elif motif == 'desktop':
        parts.append(f'<rect x="230" y="110" width="340" height="210" rx="14" fill="{dark}" opacity="0.85" stroke="{accent}" stroke-opacity="0.45"/>')
        for i in range(5):
            parts.append(f'<rect x="256" y="{136 + i * 34}" width="{120 + ((s >> i) % 150)}" height="9" rx="4.5" fill="{accent}" opacity="{0.42 - i * 0.06:.2f}"/>')
        parts.append(f'<rect x="330" y="330" width="140" height="14" rx="7" fill="{accent}" opacity="0.5"/>')
        parts.append(f'<rect x="380" y="344" width="40" height="22" rx="6" fill="{accent}" opacity="0.28"/>')
    else:  # disk
        for i in range(3):
            parts.append(f'<ellipse cx="400" cy="{170 + i * 70}" rx="{150 - i * 26}" ry="{38 - i * 6}" fill="none" stroke="{accent}" stroke-opacity="{0.42 - i * 0.1:.2f}" stroke-width="2"/>')
        parts.append(f'<circle cx="400" cy="225" r="52" fill="{accent}" opacity="0.16"/>')
        parts.append(f'<circle cx="400" cy="225" r="22" fill="{accent}" opacity="0.8"/>')

    parts.append('<rect x="0" y="440" width="800" height="10" fill="' + accent + '" opacity="0.75"/></svg>')
    return '\n'.join(parts)


# game glyph paths (same set used by the frontend)
ICONS = {
    '⛏': '<path d="M14 4 20 10M20 10l-9 9M20 10l-4 1-1 4M11 13l-6 6v3h3l6-6"/>',
    '◈': '<path d="m12 3 9 9-9 9-9-9 9-9Z"/><path d="m12 8 4 4-4 4-4-4 4-4Z"/>',
    '✦': '<path d="M12 3v18M3 12h18M6 6l12 12M18 6 6 18"/>',
    'ᚠ': '<path d="M12 3 5 21M12 3l7 18M7.5 14h9"/>',
    '⌁': '<path d="M4 18 8 6l4 8 4-8 4 12"/>',
    '◉': '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/>',
    '◎': '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.2"/><path d="M12 4V2M12 22v-2M4 12H2M22 12h-2"/>',
    '✧': '<path d="m12 3 2.4 6.6L21 12l-6.6 2.4L12 21l-2.4-6.6L3 12l6.6-2.4L12 3Z"/>',
    '☼': '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9 17 7M7 17l-2.1 2.1"/>',
    '☠': '<circle cx="12" cy="12" r="8"/><path d="M9 10h.01M15 10h.01M9.5 14.5c1.5 1.5 3.5 1.5 5 0M8 4 5 8M16 4l3 4"/>',
    '☣': '<circle cx="12" cy="12" r="7"/><path d="M12 9v6M9 12h6M12 2v3M12 19v3M2 12h3M19 12h3"/>',
    '◌': '<circle cx="12" cy="12" r="8" stroke-dasharray="3 3"/><circle cx="12" cy="12" r="3"/>',
    '⚙': '<circle cx="12" cy="12" r="3.2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M19.1 4.9 17 7M7 17l-2.1 2.1"/>',
    '⚒': '<path d="m14 6 4 4M4 20l7-7M6 12l6 6M14 6l4 4-3 3-4-4 3-3Z"/>',
    '✺': '<path d="M12 4v16M4 12h16M6.3 6.3l11.4 11.4M17.7 6.3 6.3 17.7"/><circle cx="12" cy="12" r="3"/>',
    '⌖': '<circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="8.5" stroke-dasharray="2 3"/>',
    '☾': '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z"/>',
    '✚': '<path d="M12 4v16M4 12h16"/><rect x="4" y="4" width="16" height="16" rx="4"/>',
    '✪': '<path d="m12 3 2.6 6.4L21 12l-6.4 2.6L12 21l-2.6-6.4L3 12l6.4-2.6L12 3Z"/>',
}

VPS_MOTIFS = {
    'kvm': 'server', 'lxc': 'speed', 'docker': 'container',
    'free': 'free', 'bare-metal': 'stack', 'storage': 'disk', 'rdp': 'desktop',
}
VPS_LABELS = {
    'kvm': 'KVM VPS', 'lxc': 'LXC VPS', 'docker': 'Docker VPS',
    'free': 'Free VPS', 'bare-metal': 'Bare Metal VPS', 'storage': 'Storage VPS', 'rdp': 'Windows RDP',
}

os.makedirs(GAME_DIR, exist_ok=True)
os.makedirs(VPS_DIR, exist_ok=True)

made = 0
for game in GAMES:
    jpg = os.path.join(GAME_DIR, f"{game['slug']}.jpg")
    svg = os.path.join(GAME_DIR, f"{game['slug']}.svg")
    if os.path.exists(jpg):
        continue
    path = ICONS.get(game['icon'], ICONS['◈'])
    with open(svg, 'w', encoding='utf-8') as handle:
        handle.write(game_svg(game['slug'], path, game['name']))
    made += 1

for slug, label in VPS_LABELS.items():
    jpg = os.path.join(VPS_DIR, f"{slug}.jpg")
    svg = os.path.join(VPS_DIR, f"{slug}.svg")
    if os.path.exists(jpg):
        continue
    with open(svg, 'w', encoding='utf-8') as handle:
        handle.write(vps_svg(slug, label, VPS_MOTIFS.get(slug, 'server')))
    made += 1

print(f'generated {made} vector poster(s) for catalogue entries without photography')
