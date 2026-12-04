#!/usr/bin/env node
// Fenn illustrations and the brand banners, built from the icon geometry.
// Writes docs/assets/fenn/*.svg (inlined in the site by the docs build) and
// assets/*.svg, the sources of assets/banner-dark.png, banner-light.png,
// social-preview.png and docs/og.png. The PNGs are screenshots of these SVGs
// at 1x in any headless browser.
//
//   npm run build && npm run art

import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const gf = await import(pathToFileURL(join(root, 'packages', 'glyphfox', 'dist', 'index.js')).href);
const G = await import(pathToFileURL(join(root, 'packages', 'glyphfox', 'dist', 'core', 'geometry.js')).href);

const ACCENT = '#ff7a1a';
const r2 = (v) => Math.round(v * 100) / 100;

/** Path data of a node, moved and scaled (baked, no transforms). */
function bake(node, s, ox, oy) {
  return G.serializePath(G.transformSegments(G.shapeToSegments(node), [s, 0, 0, s, ox, oy]), 2);
}

/** Fenn's head from the icon set, placed with its top left grid corner at (ox, oy). */
function head(ox, oy, s = 1, { fill = true } = {}) {
  const icon = gf.getIcon('fenn');
  const nodes = gf.parseBody(icon.body);
  let out = '';
  for (const n of nodes) {
    const d = bake(n, s, ox, oy);
    if (n[1].class === 'gf-secondary') {
      if (fill) out += `<path class="fill" d="${d}" fill="${ACCENT}" stroke="none" opacity=".28"/>`;
    } else out += `<path d="${d}"/>`;
  }
  return out;
}

/** Any icon of the set, baked at a position and scale, with a matching stroke. */
function icon(name, ox, oy, s, { strokeWidth = 2, cls = '' } = {}) {
  const ic = gf.getIcon(name);
  if (!ic) return '';
  const nodes = gf.parseBody(ic.body).filter((n) => n[1].class !== 'gf-secondary');
  return `<g class="${cls}" stroke-width="${r2(strokeWidth)}">${nodes.map((n) => `<path d="${bake(n, s, ox, oy)}"/>`).join('')}</g>`;
}

const open = (w, h, label) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="${label}">`;

const art = {};

/**
 * Drawing context for the illustrations: poses are designed in their own
 * coordinates and placed with a scale, an offset and an optional mirror, so
 * one pose serves several scenes. Every stroke keeps the icon weight.
 */
function pen({ s = 1, ox = 0, oy = 0, flip = false, w = 0 } = {}) {
  const X = (x) => ox + s * (flip ? w - x : x);
  const Y = (y) => oy + s * y;
  const d = (pts, close) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${r2(X(x))} ${r2(Y(y))}`).join('') + (close ? 'Z' : '');
  const m = [flip ? -s : s, 0, 0, s, ox + (flip ? s * w : 0), oy];
  const curve = (src) => G.serializePath(G.transformSegments(G.shapeToSegments(['path', { d: src }]), m), 2);
  return {
    X,
    Y,
    path: (src, extra = '') => `<path d="${curve(src)}"${extra}/>`,
    fill: (src, opacity) => `<path class="fill" d="${curve(src)}" fill="${ACCENT}" stroke="none" opacity="${opacity}"/>`,
    line: (pts, extra = '') => `<path d="${d(pts)}"${extra}/>`,
    shape: (pts, extra = '') => `<path d="${d(pts, true)}"${extra}/>`,
    facet: (pts, opacity) => `<path class="fill" d="${d(pts, true)}" fill="${ACCENT}" stroke="none" opacity="${opacity}"/>`,
    shadow: (cx, cy, rx, ry) => `<ellipse class="fill" cx="${r2(X(cx))}" cy="${r2(Y(cy))}" rx="${r2(rx * s)}" ry="${r2(ry * s)}" fill="${ACCENT}" stroke="none" opacity=".1"/>`,
    head: (cx, cy, scale, rot = 0) => headAt(X(cx), Y(cy), scale * s, flip ? -rot : rot),
  };
}

/** Fenn's head from the icon set, centered on (cx, cy), scaled and turned (baked). */
function headAt(cx, cy, k, rot = 0) {
  const a = (rot * Math.PI) / 180;
  const c = Math.cos(a) * k;
  const n = Math.sin(a) * k;
  const m = [c, n, -n, c, cx - (c * 12 - n * 12), cy - (n * 12 + c * 12)];
  let fill = '';
  let lines = '';
  for (const node of gf.parseBody(gf.getIcon('fenn').body)) {
    const d = G.serializePath(G.transformSegments(G.shapeToSegments(node), m), 2);
    if (node[1].class === 'gf-secondary') fill += `<path class="fill" d="${d}" fill="${ACCENT}" stroke="none" opacity=".3"/>`;
    else lines += `<path d="${d}"/>`;
  }
  return fill + lines;
}

/** Any icon of the set, centered on (cx, cy), scaled and turned (baked). */
function iconAt(name, cx, cy, k, rot = 0, extra = '') {
  const a = (rot * Math.PI) / 180;
  const c = Math.cos(a) * k;
  const n = Math.sin(a) * k;
  const m = [c, n, -n, c, cx - (c * 12 - n * 12), cy - (n * 12 + c * 12)];
  const nodes = gf.parseBody(gf.getIcon(name).body).filter((node) => node[1].class !== 'gf-secondary');
  return `<g${extra}>${nodes.map((node) => `<path d="${G.serializePath(G.transformSegments(G.shapeToSegments(node), m), 2)}"/>`).join('')}</g>`;
}

const LIGHT = ' stroke-opacity=".5"';

/**
 * Fenn sitting, facing left, in a 96 by 96 design box: one continuous
 * outline in the curves of the fox icon, a round haunch and the tail curled
 * up the back with a light tip. With `raised`, a front paw is lifted.
 */
function sittingPose(p, { raised = false } = {}) {
  const body = 'M23 25.5C19.5 31 16 42 18 53L19 88H56C68 88 74 78 72 66C70 50 60 36 45 24.6';
  const tail = 'M56 88C74 90 90 82 91 64C92 52 86 44 79 41C82 52 81 66 70 74';
  let out = p.shadow(54, 89.5, 40, 2.4);
  out += p.fill(body + 'L37.5 27.75 33 35.25 28.5 27.75Z', 0.16);
  out += p.fill('M42 88C40 77 46 67 58 63C66 60 70.5 61.5 72 66C74 78 68 88 56 88Z', 0.3);
  out += p.fill('M56 88C74 90 90 82 91 64L90.4 56.5L81.2 51.5C82 60 79 68 70 74C66 80 62 86 56 88Z', 0.3);
  out += p.path(tail);
  out += p.path('M90.4 56.5L81.2 51.5');
  out += p.path(body);
  out += p.path('M27 57V88');
  out += p.path('M42 88C40 77 46 67 58 63');
  out += p.path('M21.5 40l3.5 3 3.5-3', LIGHT);
  if (raised) out += p.path('M21 49C15 51 10 49 7 43');
  out += p.head(33, 21, 1.5);
  return out;
}

// Fenn sitting.
art.sitting = () => open(96, 96, 'Fenn the fox sitting') + sittingPose(pen()) + '</svg>\n';

// Fenn in a flying gallop to the right: the legs reach forward and back in
// pairs, the tail streams behind and the head leans into the run.
art.running = () => {
  const p = pen();
  const body = 'M99 27C96 37 89 45 78 46C69 47 62 44 54 44C45 44 38 43 35 37C32 30 38 23 50 22C63 21 78 22 92 15';
  const tail = 'M36 29C27 21 15 17 3 20C10 28 22 33 35 36';
  let out = open(128, 80, 'Fenn the fox running');
  out += p.shadow(64, 72, 44, 2.4);
  out += p.fill(body + 'Z', 0.16);
  out += p.fill('M36 29C29 23 20 19 12 18.5L9 25C15 30 24 33 35 36Z', 0.3);
  // Far legs behind the body, lighter; near legs in front, every joint drawn.
  out += p.line([[79, 45], [84, 54], [94, 58]], ' stroke-opacity=".5"');
  out += p.line([[50, 44], [43, 54], [31, 58]], ' stroke-opacity=".5"');
  out += p.path(tail);
  out += p.path('M12 18.5L9 25');
  out += p.path(body);
  out += p.path('M52 23.5C56.5 30 56 38 50 44', LIGHT);
  out += p.line([[84, 44], [92, 50.5], [104, 51]]);
  out += p.line([[44, 43.5], [34, 48.5], [22, 47.5]]);
  out += p.path('M0 38H8M3 46H15M1 54H9', ' stroke-opacity=".4"');
  out += p.head(104, 20, 1.5, 10);
  return out + '</svg>\n';
};

// Fenn drawing a heart on a 24 grid board with the pencil from the icon set.
art.drawing = () => {
  const p = pen({ flip: true, w: 96, ox: 0 });
  const bx = 88;
  const by = 12;
  const bw = 36;
  const bh = 46;
  let grid = '';
  for (let i = 1; i < 6; i++) grid += `<path d="M${r2(bx + (i * bw) / 6)} ${by}v${bh}" stroke-width=".6" stroke-opacity=".2"/>`;
  for (let i = 1; i < 8; i++) grid += `<path d="M${bx} ${r2(by + (i * bh) / 8)}h${bw}" stroke-width=".6" stroke-opacity=".2"/>`;
  let out = open(128, 96, 'Fenn the fox drawing an icon');
  out += `<path d="M${bx + 9} ${by + bh}L${bx + 5} 90M${bx + bw - 9} ${by + bh}L${bx + bw - 5} 90"/>`;
  out += `<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="4"/>` + grid;
  out += iconAt('heart', bx + bw / 2, by + bh / 2 + 1, 1.05, 0, ` stroke="${ACCENT}" class="accent"`);
  out += sittingPose(p, { raised: true });
  out += iconAt('pencil', p.X(7) + 5.2, p.Y(43) - 5.2, 0.7, 180);
  return out + '</svg>\n';
};

// Fenn surrounded by orbiting icons.
art.orbit = () => {
  const names = ['star', 'heart', 'bell', 'cloud', 'music', 'camera', 'sparkles', 'gift'].filter((n) => gf.getIcon(n));
  const cx = 48;
  const cy = 48;
  let ring = '';
  names.forEach((n, i) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / names.length;
    const x = cx + Math.cos(a) * 38;
    const y = cy + Math.sin(a) * 38;
    ring += `<circle cx="${r2(x)}" cy="${r2(y)}" r="9" stroke-width="1" stroke-opacity=".25"/>`;
    ring += iconAt(n, x, y, 0.5, 0, i % 3 === 0 ? ` stroke="${ACCENT}" class="accent" stroke-width="1.6"` : ' stroke-width="1.6"');
  });
  return (
    open(96, 96, 'Fenn the fox surrounded by orbiting icons') +
    `<circle cx="48" cy="48" r="38" stroke-width="1" stroke-dasharray="2 4" stroke-opacity=".45"/>` +
    `<circle cx="48" cy="48" r="24" fill="${ACCENT}" stroke="none" opacity=".08" class="fill"/>` +
    `<g stroke-width="2.2">${headAt(48, 48, 1.5)}</g>` +
    ring +
    '</svg>\n'
  );
};

function write(file, text) {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, text);
}

for (const [name, fn] of Object.entries(art)) write(join(root, 'docs', 'assets', 'fenn', `${name}.svg`), fn());

// Banners: README (1280 x 400, dark and light), social preview (1280 x 640)
// and the site preview (1200 x 630).
const FIELD = ['home', 'search', 'heart', 'bell', 'camera', 'cloud', 'lock', 'folder', 'star', 'mail', 'user', 'settings', 'music', 'image', 'calendar', 'sun', 'moon', 'zap', 'gift', 'globe', 'compass', 'terminal', 'package', 'sparkles', 'map-pin', 'shopping-cart', 'message-circle', 'download', 'send', 'bookmark', 'shield', 'key', 'wifi', 'battery', 'code', 'database', 'cpu', 'headphones', 'video', 'mic'].filter((n) => gf.getIcon(n));

// The banners follow the riso print shop of the site (docs/DESIGN.md): a
// poster on newsprint (light) or black stock (dark) with the headline in two
// plates, Fenn as a cut paper print over a halftone sun and stamped icons.
const INK = {
  dark: { paper: '#141217', sheet: '#1e1b23', ink: '#f4efe6', muted: '#c9c2d2', orange: '#ff7a2a', pink: '#ff6db3', blue: '#8199ff', sun: '#ffd04a', blend: 'screen' },
  light: { paper: '#f1ebdf', sheet: '#f8f4ec', ink: '#1c1a22', muted: '#45404f', orange: '#ff6a13', pink: '#f2479b', blue: '#2f4fd8', sun: '#ffc21a', blend: 'multiply' },
};
const FONTS = "@import url('https://fonts.googleapis.com/css2?family=Hanken+Grotesk:wght@500;600&family=Martian+Mono:wdth,wght@75..100,500&family=Syne:wght@800&display=block');";
const FENN_D = 'M4 2.5 9 7 15 7 20 2.5 20.5 9.5 22 13.5 15 16.5 12 21.5 9 16.5 2 13.5 3.5 9.5Z';

function banner(w, h, theme) {
  const c = INK[theme];
  const scale = h / 400;
  const ts = Math.min(scale, 1.35);
  const twoLines = scale > 1.2;
  const tx = 72 * ts;
  const cy = h / 2;
  // Fenn and the sun on the right third.
  const fs = Math.min(h * 0.58, w * 0.25);
  const fx = w - fs - 110 * Math.min(scale, 1.2);
  const fy = cy - fs * 0.52;
  const k = fs / 24;
  const sunR = fs * 0.62;
  const sunX = fx + fs * 0.56;
  const sunY = cy - fs * 0.04;
  // Rubber stamp icons around Fenn.
  let stamps = '';
  const spots = [
    [-0.3, -0.02, 'heart', c.pink, -8],
    [-0.22, 0.78, 'star', c.blue, 6],
    [1.02, -0.02, 'zap', c.orange, 10],
    [1.08, 0.58, 'bell', c.blue, -6],
    [0.1, 0.98, 'sparkles', c.orange, -4],
    [0.62, 1.0, 'leaf', c.pink, 8],
  ];
  for (const [ux, uy, name, color, rot] of spots) {
    if (!gf.getIcon(name)) continue;
    const size = fs * 0.2;
    const x = fx + ux * fs;
    const y = fy + uy * fs;
    const body = gf.toSvg(name, { weight: 2.2 }).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
    stamps += `<g transform="translate(${r2(x)} ${r2(y)}) rotate(${rot})"><rect x="${r2(-size * 0.08)}" y="${r2(-size * 0.08)}" width="${r2(size * 1.16)}" height="${r2(size * 1.16)}" rx="${r2(size * 0.12)}" fill="${c.sheet}" stroke="${color}" stroke-width="${r2(2 * scale)}"/><g transform="scale(${r2(size / 24)})" fill="none" stroke="${color}" color="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${body}</g></g>`;
  }
  const fenn = `<g style="mix-blend-mode:${theme === 'light' ? c.blend : 'normal'}">
<path d="${FENN_D}" transform="translate(${r2(fx + 6 * scale)} ${r2(fy - 4 * scale)}) scale(${r2(k)})" fill="${c.pink}" opacity=".9"/>
<path d="${FENN_D}" transform="translate(${r2(fx)} ${r2(fy)}) scale(${r2(k)})" fill="${c.orange}" opacity=".95"/>
</g>
<g transform="translate(${r2(fx - 3 * scale)} ${r2(fy + 2 * scale)}) scale(${r2(k)})" fill="none" stroke="${c.blue}" stroke-width=".55" stroke-linecap="round" stroke-linejoin="round"><path d="${FENN_D}"/></g>
<g transform="translate(${r2(fx)} ${r2(fy)}) scale(${r2(k)})" stroke="${c.ink}" stroke-linecap="round"><path d="M9 12h.01M15 12h.01" stroke-width="1.6"/></g>`;
  const marks = [
    [24, 24, 1, 1],
    [w - 24, 24, -1, 1],
    [24, h - 24, 1, -1],
    [w - 24, h - 24, -1, -1],
  ]
    .map(([x, y, sx, sy]) => `<path d="M${x} ${y + sy * 14}v${-sy * 10}M${x + sx * 14} ${y}h${-sx * 10}" stroke="${c.muted}" stroke-width="1.2" fill="none"/>`)
    .join('');
  const bar = [c.orange, c.pink, c.blue, c.sun, c.ink]
    .map((col, i) => `<rect x="${r2(tx + i * 22 * ts)}" y="${r2(h - 56 * scale)}" width="${r2(22 * ts)}" height="${r2(12 * scale)}" fill="${col}"/>`)
    .join('');
  const word = `font-family="Syne, Segoe UI, system-ui, sans-serif" font-size="${r2((twoLines ? 64 : 92) * ts)}" font-weight="800" letter-spacing="${r2(-3 * ts)}"`;
  const wy = cy - (twoLines ? 40 : 18) * ts;
  const tagline = 'Icons that move, morph and fuse.';
  const subText = twoLines
    ? [`${gf.iconNames.length} ORIGINAL ICONS / VARIABLE AXES / MORPH / FUSION`, 'REACT, VUE, SVELTE, ANGULAR, WEB COMPONENTS, TAILWIND, CLI']
    : [`${gf.iconNames.length} ORIGINAL ICONS / REACT, VUE, SVELTE, ANGULAR, WEB, TAILWIND, CLI`];
  const sub = subText
    .map((t, i) => `<text x="${r2(tx)}" y="${r2(wy + (98 + i * 24) * ts)}" font-family="Martian Mono, Consolas, monospace" font-stretch="87.5%" font-size="${r2((twoLines ? 10.5 : 12.5) * ts)}" font-weight="500" letter-spacing="${r2(0.6 * ts)}" fill="${c.muted}">${t}</text>`)
    .join('\n');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="glyphfox: icons that move, morph and fuse">
<style><![CDATA[${FONTS}]]></style>
<defs>
<filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="3" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 ${theme === 'dark' ? 1 : 0.1} 0 0 0 0 ${theme === 'dark' ? 1 : 0.1} 0 0 0 0 ${theme === 'dark' ? 1 : 0.12} 0 0 0 ${theme === 'dark' ? 0.07 : 0.1} 0"/></filter>
<pattern id="dots" width="${r2(11 * scale)}" height="${r2(11 * scale)}" patternUnits="userSpaceOnUse" patternTransform="rotate(18)"><circle cx="${r2(5.5 * scale)}" cy="${r2(5.5 * scale)}" r="${r2(2.6 * scale)}" fill="${c.pink}"/></pattern>
<radialGradient id="fade"><stop offset=".45" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<mask id="sunmask"><circle cx="${r2(sunX)}" cy="${r2(sunY)}" r="${r2(sunR * 1.35)}" fill="url(#fade)"/></mask>
</defs>
<rect width="${w}" height="${h}" fill="${c.paper}"/>
<rect width="${w}" height="${h}" filter="url(#grain)"/>
<rect x="0" y="0" width="${w}" height="${r2(8 * scale)}" fill="${c.orange}"/><rect x="${r2(w / 3)}" y="0" width="${r2(w / 3)}" height="${r2(8 * scale)}" fill="${c.pink}"/><rect x="${r2((2 * w) / 3)}" y="0" width="${r2(w / 3 + 1)}" height="${r2(8 * scale)}" fill="${c.blue}"/>
${marks}
<g mask="url(#sunmask)"><circle cx="${r2(sunX)}" cy="${r2(sunY)}" r="${r2(sunR * 1.35)}" fill="url(#dots)"/></g>
<circle cx="${r2(sunX + 10 * scale)}" cy="${r2(sunY - 8 * scale)}" r="${r2(sunR * 0.72)}" fill="${c.sun}" style="mix-blend-mode:${c.blend}"/>
${stamps}
${fenn}
<text x="${r2(tx + 5 * ts)}" y="${r2(wy + 4 * ts)}" ${word} fill="${c.pink}" opacity=".7">glyphfox</text>
<text x="${r2(tx)}" y="${r2(wy)}" ${word} fill="${c.ink}">glyph<tspan fill="${c.orange}">fox</tspan></text>
<rect x="${r2(tx)}" y="${r2(wy + 30 * ts)}" width="${r2((twoLines ? 400 : 470) * ts)}" height="${r2(20 * ts)}" fill="${c.orange}" opacity=".9"/>
<text x="${r2(tx + 6 * ts)}" y="${r2(wy + 47 * ts)}" font-family="Hanken Grotesk, Segoe UI, system-ui, sans-serif" font-size="${r2((twoLines ? 25 : 29) * ts)}" font-weight="600" letter-spacing="${r2(-0.4 * ts)}" fill="${c.ink}">${tagline}</text>
${sub}
${bar}
</svg>
`;
}

write(join(root, 'assets', 'banner-dark.svg'), banner(1280, 400, 'dark'));
write(join(root, 'assets', 'banner-light.svg'), banner(1280, 400, 'light'));
write(join(root, 'assets', 'social-preview.svg'), banner(1280, 640, 'dark'));
write(join(root, 'assets', 'og.svg'), banner(1200, 630, 'dark'));
console.log(`wrote ${Object.keys(art).length} illustrations and 4 banners`);
