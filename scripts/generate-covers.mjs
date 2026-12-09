/**
 * NEXORA cover generator.
 *
 * Produces two ORIGINAL, code-drawn illustrations per project (a "cover" and a "blueprint"),
 * rendered to WebP at 480 / 960 / 1600 px wide, into public/images/projects/<slug>/.
 * They are illustrative artwork — NOT screenshots of the projects — and no AI image model is used.
 *
 * Usage:  node scripts/generate-covers.mjs            (needs `sharp`: npm i -D sharp)
 *         node scripts/generate-covers.mjs --write-data   (also writes cover/artwork into projects.json)
 *
 * Every project gets a glyph chosen from its real topic (see GLYPH_FOR) and a composition seeded
 * from its slug, so every image is different but the set shares one style.
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const require = createRequire(import.meta.url)
let sharp
for (const p of ['sharp', '/opt/npm-tools/node_modules/sharp']) {
  try { sharp = require(p); break } catch { /* try next */ }
}
if (!sharp) { console.error('sharp is required: npm i -D sharp'); process.exit(1) }

const dataPath = join(root, 'src/data/projects.json')
const data = JSON.parse(readFileSync(dataPath, 'utf8'))
const WIDTHS = [480, 960, 1600]
const W = 800, H = 500
const RED = '#e2453c'
const INK = 'rgba(242,238,231,'

/* ---------- deterministic randomness ---------- */
function hash(str) { let h = 2166136261; for (const c of str) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) } return h >>> 0 }
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }

/* ---------- tiny SVG helpers (glyph space: -100..100) ---------- */
const st = (acc, o = 0.8, w = 2.4) => `fill="none" stroke="${acc ? RED : INK + o + ')'}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`
const L = (x1, y1, x2, y2, acc, o, w) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${st(acc, o, w)}/>`
const R = (x, y, w, h, acc, o, rx = 3, fill) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" ${fill ? `fill="${fill}" stroke="none"` : st(acc, o)}/>`
const C = (x, y, r, acc, fill, o) => fill ? `<circle cx="${x}" cy="${y}" r="${r}" fill="${acc ? RED : INK + (o ?? 0.85) + ')'}"/>` : `<circle cx="${x}" cy="${y}" r="${r}" ${st(acc, o)}/>`
const P = (d, acc, o, w) => `<path d="${d}" ${st(acc, o, w)}/>`
const T = (x, y, s, size = 16, acc, anchor = 'middle') => `<text x="${x}" y="${y}" font-family="DejaVu Sans Mono, monospace" font-size="${size}" text-anchor="${anchor}" fill="${acc ? RED : INK + '.8)'}" font-weight="700">${esc(s)}</text>`
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))
const poly = (pts, acc, o) => `<polygon points="${pts.map((p) => p.join(',')).join(' ')}" ${st(acc, o)}/>`

/* ---------- glyph library: each returns SVG for a 200×200 box centred on 0,0 ---------- */
const G = {
  neural: (r) => { const ls = [3, 5, 5, 2], out = []; const pts = ls.map((n, i) => Array.from({ length: n }, (_, j) => [-78 + i * 52, (j - (n - 1) / 2) * 32])); pts.forEach((l, i) => i && pts[i - 1].forEach((a) => l.forEach((b) => out.push(L(a[0], a[1], b[0], b[1], false, 0.16, 1))))); pts.flat().forEach((p, i) => out.push(C(p[0], p[1], i % 7 === 3 ? 7 : 5, i % 7 === 3, true))); return out.join('') },
  browser: () => R(-90, -62, 180, 124, false, 0.8, 6) + L(-90, -36, 90, -36) + C(-76, -49, 3.5, true, true) + C(-64, -49, 3.5, false, true, 0.4) + C(-52, -49, 3.5, false, true, 0.4) + R(-76, -24, 70, 50, false, 0.5, 2) + R(2, -24, 74, 14, false, 0.4, 2) + R(2, -2, 54, 8, true, 1, 2) + R(2, 12, 74, 8, false, 0.4, 2) + R(-76, 34, 152, 14, false, 0.3, 2),
  chip: () => R(-48, -48, 96, 96, false, 0.85, 6) + R(-24, -24, 48, 48, true, 1, 3) + [-30, -10, 10, 30].map((v) => L(v, -48, v, -78) + L(v, 48, v, 78) + L(-48, v, -78, v) + L(48, v, 78, v)).join('') + [-30, 10].map((v) => C(v, -82, 3.5, false, true, 0.6) + C(82, v, 3.5, false, true, 0.6)).join(''),
  shield: () => P('M0 -84 L66 -58 V4 C66 46 36 70 0 86 C-36 70 -66 46 -66 4 V-58 Z') + R(-22, -6, 44, 36, true, 1, 4) + P('M-13 -6 V-20 a13 13 0 0 1 26 0 V-6', true) + C(0, 12, 4, false, true),
  terminal: () => R(-92, -62, 184, 124, false, 0.85, 6) + L(-92, -38, 92, -38) + P('M-70 -12 L-46 6 L-70 24', true, 1, 3) + L(-34, 26, 4, 26, false, 0.8, 3) + L(-70, 44, 40, 44, false, 0.25) + L(-34, 6, 20, 6, false, 0.3),
  tree: () => { const n = [[0, -70], [-48, -20], [48, -20], [-72, 38], [-24, 38], [24, 38], [72, 38]]; return [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6]].map(([a, b]) => L(n[a][0], n[a][1], n[b][0], n[b][1], false, 0.5)).join('') + n.map((p, i) => C(p[0], p[1], i === 4 ? 13 : 11, i === 4, false) + (i === 4 ? '' : '')).join('') + C(-24, 38, 5, true, true) },
  notes: () => R(-64, -80, 128, 160, false, 0.85, 5) + L(-40, -80, -40, 80, false, 0.3) + [-52, -30, -8, 14, 36].map((y, i) => L(-26, y, i === 4 ? 10 : 44, y, i === 1, i === 1 ? 1 : 0.4)).join('') + L(-64, -60, -76, -60, false, 0.5) + L(-64, -20, -76, -20, false, 0.5) + L(-64, 20, -76, 20, false, 0.5),
  gamepad: () => P('M-62 -34 H62 C84 -34 94 -8 88 20 C84 44 66 50 52 36 L36 20 H-36 L-52 36 C-66 50 -84 44 -88 20 C-94 -8 -84 -34 -62 -34 Z') + L(-58, -6, -34, -6, false, 0.9, 3) + L(-46, -18, -46, 6, false, 0.9, 3) + C(40, -14, 6, true, true) + C(58, 2, 6, false, true, 0.7) + C(22, 2, 6, false, true, 0.45),
  car: () => P('M-92 24 V4 L-70 -4 L-48 -40 H30 L58 -4 L88 6 V24 Z') + P('M-38 -32 H20 L38 -6 H-52 Z', true) + C(-52, 28, 18, false) + C(52, 28, 18, false) + C(-52, 28, 5, true, true) + C(52, 28, 5, true, true) + L(-100, 62, 100, 62, false, 0.25) + L(-70, 62, -44, 62, true, 1, 3),
  cell: () => C(0, 0, 70, false, false, 0.85) + C(0, 0, 36, true) + C(-22, -20, 8, false) + C(26, 22, 6, false) + C(18, -38, 5, false, true, 0.5) + C(-38, 34, 5, false, true, 0.5) + L(70, 0, 96, 0, false, 0.4) + L(-70, 0, -96, 0, false, 0.4) + L(0, -70, 0, -96, false, 0.4) + L(0, 70, 0, 96, false, 0.4),
  skin: () => poly([[0, -86], [74, -43], [74, 43], [0, 86], [-74, 43], [-74, -43]], false, 0.85) + poly([[0, -50], [43, -25], [43, 25], [0, 50], [-43, 25], [-43, -25]], false, 0.4) + C(0, 0, 18, true) + C(0, 0, 5, true, true) + L(-74, 0, -90, 0, false, 0.4) + L(74, 0, 90, 0, false, 0.4),
  recycle: () => [0, 120, 240].map((a) => `<g transform="rotate(${a})">${P('M-30 -62 L30 -62 L48 -30', a === 0, 0.9, 3.4)}${P('M38 -44 L48 -30 L32 -24', a === 0, 0.9, 3.4)}</g>`).join('') + C(0, 0, 8, true, true),
  mic: () => R(-24, -80, 48, 90, false, 0.9, 24) + P('M-48 -8 V6 a48 48 0 0 0 96 0 V-8') + L(0, 54, 0, 82) + L(-28, 82, 28, 82) + [-12, -34, -56].map((y, i) => L(-12, y, 12, y, i === 0, 0.35)).join(''),
  cart: () => P('M-92 -64 H-62 L-42 26 H62 L80 -34 H-52') + C(-26, 56, 11, false) + C(46, 56, 11, false) + L(-30, -10, 68, -10, true, 1) + L(-26, 6, 62, 6, false, 0.35),
  health: () => R(-70, -70, 140, 140, false, 0.4, 20) + R(-14, -50, 28, 100, true, 1, 4) + R(-50, -14, 100, 28, true, 1, 4) + C(0, 0, 90, false, false, 0.14),
  qr: (r) => { let o = ''; for (const [x, y] of [[-72, -72], [20, -72], [-72, 20]]) o += R(x, y, 52, 52, false, 0.9, 4) + R(x + 14, y + 14, 24, 24, x < 0 && y < 0, 1, 2, x < 0 && y < 0 ? RED : INK + '.85)'); for (let i = 0; i < 26; i++) { const x = 20 + Math.floor(r() * 5) * 11, y = 20 + Math.floor(r() * 5) * 11; o += `<rect x="${x}" y="${y}" width="9" height="9" fill="${INK}${0.4 + r() * 0.4})"/>` } return o },
  pin: () => P('M0 84 C-48 30 -62 6 -62 -22 a62 62 0 0 1 124 0 C62 6 48 30 0 84 Z') + C(0, -22, 22, true) + L(-84, 84, 84, 84, false, 0.25) + P('M-84 70 H-52 L-40 84', false, 0.45),
  cloud: () => P('M-58 40 a30 30 0 0 1 4 -60 a46 46 0 0 1 88 -10 a34 34 0 0 1 14 70 Z') + [-40, -10, 20].map((x, i) => L(x, 56, x - 10, 82, i === 1, i === 1 ? 1 : 0.45, 3)).join('') + C(58, -66, 14, true),
  quiz: () => R(-80, -64, 160, 128, false, 0.85, 8) + P('M-22 -26 a22 22 0 1 1 30 20 C0 -2 0 4 0 14', true, 1, 4) + C(0, 38, 4, true, true) + [-62, 62].map((x) => L(x, -40, x, 40, false, 0.18)).join(''),
  calc: () => R(-56, -84, 112, 168, false, 0.85, 8) + R(-40, -68, 80, 32, true, 1, 3) + [-30, 0, 30].flatMap((x) => [-14, 14, 42, 70].map((y, j) => R(x - 9, y - 9, 18, 18, x === 30 && j === 3, 0.55, 3))).join(''),
  receipt: () => P('M-52 -84 H52 V84 L40 74 L26 84 L13 74 L0 84 L-13 74 L-26 84 L-40 74 L-52 84 Z') + [-60, -38, -16, 6].map((y, i) => L(-34, y, 34, y, false, 0.4)).join('') + L(-34, 34, 34, 34, true, 1, 3) + T(0, 62, 'GST', 15, true),
  chart: () => L(-84, 70, 84, 70) + L(-84, -70, -84, 70) + [[-64, 26], [-34, 4], [-4, 30], [26, -24], [56, -48]].map(([x, h], i) => R(x - 9, 70 + (h > 0 ? -h : h), 18, Math.abs(h) > 0 ? Math.abs(h) : 0, false, 0.5, 2)).join('') + P('M-70 40 L-40 14 L-8 30 L22 -30 L58 -56', true, 1, 3.2) + C(58, -56, 6, true, true),
  calendar: () => R(-74, -64, 148, 132, false, 0.85, 8) + L(-74, -30, 74, -30) + L(-40, -82, -40, -48) + L(40, -82, 40, -48) + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => R(-58 + (i % 4) * 36, -14 + Math.floor(i / 4) * 28, 22, 18, i === 6, 0.4, 2, i === 6 ? RED : undefined)).join(''),
  keys: () => R(-92, -40, 184, 92, false, 0.85, 4) + [-62, -32, -2, 28, 58].map((x) => L(x, -40, x, 52, false, 0.45)).join('') + [-77, -47, 13, 43].map((x) => R(x - 8, -40, 16, 54, false, 0.9, 2, INK + '.75)')).join('') + R(-17, -40, 16, 54, true, 1, 2, RED) + P('M-92 -64 q92 -34 184 0', false, 0.3),
  bus: () => R(-88, -50, 176, 90, false, 0.85, 14) + L(-88, -14, 88, -14) + [-64, -24, 16, 56].map((x) => R(x - 12, -42, 24, 20, false, 0.4, 2)).join('') + R(-84, -42, 12, 20, true, 1, 2) + C(-52, 44, 14, false) + C(52, 44, 14, false) + L(-88, 18, -72, 18, true, 1, 3) + L(-70, 78, 70, 78, false, 0.2),
  plant: () => L(0, 82, 0, -20) + P('M0 40 C-50 40 -60 -4 -60 -4 C-10 -8 0 20 0 40', false, 0.8) + P('M0 10 C46 10 60 -34 60 -34 C14 -40 0 -14 0 10', true, 1) + P('M0 -20 C-28 -34 -30 -70 -30 -70 C6 -64 6 -40 0 -20', false, 0.6) + L(-60, 84, 60, 84, false, 0.4) + C(60, -66, 10, true),
  rfid: () => R(-34, 0, 68, 44, false, 0.85, 6) + C(-14, 22, 6, true, true) + [26, 50, 74].map((r, i) => P(`M${-r * 0.7} ${-r * 0.7 - 12} A${r} ${r} 0 0 1 ${r * 0.7} ${-r * 0.7 - 12}`, i === 0, i === 0 ? 1 : 0.7 - i * 0.18, 3)).join('') + C(0, -22, 6, true, true),
  rover: () => R(-62, -30, 124, 44, false, 0.85, 8) + C(-44, 30, 22, false) + C(44, 30, 22, false) + C(-44, 30, 6, true, true) + C(44, 30, 6, false, true) + L(0, -30, 0, -66) + C(0, -72, 7, true) + P('M-20 -80 a28 28 0 0 1 40 0', false, 0.5) + L(-96, 62, 96, 62, false, 0.25),
  form: () => R(-66, -80, 132, 160, false, 0.85, 6) + [-48, -8, 32].map((y, i) => R(-46, y, 92, 22, i === 1, i === 1 ? 1 : 0.4, 3)).join('') + R(-46, 62 - 8, 44, 14, true, 1, 3, RED) + L(-46, -56, 0, -56, false, 0.6, 3),
  db: () => [-52, -4, 44].map((y, i) => `<ellipse cx="0" cy="${y}" rx="68" ry="20" ${st(i === 0, 0.85)}/>`).join('') + L(-68, -52, -68, 44) + L(68, -52, 68, 44) + P('M-68 44 a68 20 0 0 0 136 0', false, 0.85) + C(46, -60, 4, true, true) + C(46, -12, 4, false, true, 0.5),
  pdf: () => P('M-52 -84 H20 L56 -48 V84 H-52 Z') + P('M20 -84 V-48 H56', false, 0.6) + T(0, 8, 'PDF', 28, true) + L(-34, 34, 36, 34, false, 0.4) + L(-34, 52, 20, 52, false, 0.4),
  profile: () => R(-92, -64, 184, 128, false, 0.85, 8) + C(-48, -14, 20, false) + P('M-80 40 a32 28 0 0 1 64 0', false, 0.6) + L(-12, -30, 62, -30, true, 1, 3) + L(-12, -8, 70, -8, false, 0.4) + L(-12, 14, 56, 14, false, 0.4) + R(-12, 32, 40, 14, false, 0.6, 7),
  play: () => R(-92, -58, 184, 116, false, 0.85, 10) + poly([[-20, -30], [-20, 30], [30, 0]], true) + [-80, 80].flatMap((x) => [-44, -14, 16, 44].map((y) => R(x - 5, y - 6, 10, 12, false, 0.3, 2))).join(''),
  gear: () => { let o = ''; for (let i = 0; i < 10; i++) o += `<g transform="rotate(${i * 36})">${R(-9, -78, 18, 22, false, 0.85, 2)}</g>`; return o + C(0, 0, 60, false) + C(0, 0, 24, true) + T(0, 8, 'Rs', 20, false) },
  json: () => P('M-30 -76 C-58 -76 -50 -40 -60 -20 C-66 -8 -76 -4 -76 0 C-76 4 -66 8 -60 20 C-50 40 -58 76 -30 76', false, 0.9, 4) + P('M30 -76 C58 -76 50 -40 60 -20 C66 -8 76 -4 76 0 C76 4 66 8 60 20 C50 40 58 76 30 76', false, 0.9, 4) + C(-14, 0, 5, true, true) + C(0, 0, 5, true, true) + C(14, 0, 5, true, true),
  key: () => C(-40, 0, 38, false) + C(-40, 0, 12, true) + L(-2, 0, 88, 0, false, 0.9, 3) + L(58, 0, 58, 24, false, 0.9, 3) + L(76, 0, 76, 18, false, 0.9, 3) + T(0, 58, '••••••••', 22, false),
  git: () => L(-44, -70, -44, 70, false, 0.8, 3) + P('M-44 -20 C-44 20 40 -10 40 -50', true, 1, 3) + C(-44, -70, 11, false) + C(-44, 70, 11, false) + C(40, -62, 11, true) + C(-44, -20, 6, false, true),
  puzzle: () => P('M-70 -70 H-14 a14 14 0 1 1 28 0 H70 V-14 a14 14 0 1 0 0 28 V70 H14 a14 14 0 1 0 -28 0 H-70 V14 a14 14 0 1 1 0 -28 Z') + C(0, 0, 14, true) + L(-50, -50, -30, -50, false, 0.4) + L(50, 50, 30, 50, false, 0.4),
  resume: () => R(-60, -84, 120, 168, false, 0.85, 5) + C(-26, -46, 14, true) + L(-2, -52, 40, -52, false, 0.7, 3) + L(-2, -38, 28, -38, false, 0.35) + [-8, 12, 32, 52].map((y, i) => L(-40, y, i % 2 ? 24 : 40, y, false, 0.35)).join('') + L(-40, -8, -40, 52, true, 0.9, 2),
  kolam: () => { let o = ''; const pts = []; for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) if ((Math.abs(i) + Math.abs(j)) % 2 === 0 && Math.abs(i) + Math.abs(j) <= 4) pts.push([i * 22, j * 22]); pts.forEach(([x, y]) => { o += C(x, y, 3, false, true, 0.6) }); o += P('M0 -66 C44 -66 66 -44 66 0 C66 44 44 66 0 66 C-44 66 -66 44 -66 0 C-66 -44 -44 -66 0 -66 Z', true, 1, 2.6) + P('M0 -44 L44 0 L0 44 L-44 0 Z', false, 0.8) + P('M-22 -22 L22 22 M22 -22 L-22 22', false, 0.4); return o },
  hospital: () => R(-76, -64, 152, 128, false, 0.85, 4) + R(-12, -44, 24, 56, true, 1, 2) + R(-28, -28, 56, 24, true, 1, 2) + [-60, -36, -12, 12, 36, 60].map((x, i) => C(x, 44, 7, i === 2, i === 2)).join('') + L(-76, 22, 76, 22, false, 0.3),
  career: () => P('M-84 66 C-40 66 -50 20 -4 20 C42 20 28 -34 56 -34 L84 -34', true, 1, 3.4) + [[-84, 66], [-4, 20], [56, -34]].map(([x, y]) => C(x, y, 9, false)).join('') + poly([[84, -34], [70, -44], [70, -24]], true) + L(-84, 84, 84, 84, false, 0.25) + P('M-84 66 V-70', false, 0.3),
  exam: () => R(-64, -80, 128, 160, false, 0.85, 5) + [-48, -14, 20, 54].map((y, i) => R(-44, y - 8, 16, 16, i === 1, 0.6, 3) + L(-14, y, 44, y, false, 0.35) + (i === 1 ? P(`M-41 ${y} l5 5 l9 -11`, true, 1, 3) : '')).join(''),
  vault: () => R(-76, -64, 152, 128, false, 0.85, 8) + C(0, 0, 38, false) + C(0, 0, 12, true) + [0, 60, 120, 180, 240, 300].map((a) => `<g transform="rotate(${a})">${L(0, -12, 0, -38, a === 0, 0.7, 3)}</g>`).join('') + L(-76, -34, -88, -34, false, 0.5) + L(-76, 34, -88, 34, false, 0.5) + L(-60, 64, -60, 78, false, 0.5) + L(60, 64, 60, 78, false, 0.5),
  bulb: () => P('M0 -80 C-38 -80 -58 -52 -58 -24 C-58 2 -36 14 -30 40 H30 C36 14 58 2 58 -24 C58 -52 38 -80 0 -80 Z') + L(-22, 54, 22, 54, false, 0.7, 3) + L(-14, 68, 14, 68, false, 0.7, 3) + P('M-18 -8 L0 -30 L18 -8', true, 1, 3) + L(0, -30, 0, 40, true, 0.8, 2.4),
  eraser: () => poly([[-70, 20], [-18, -44], [44, -44], [-8, 20]], false, 0.85) + poly([[-8, 20], [44, -44], [70, -20], [18, 44], [-44, 44]], true, 0.9) + [-80, -52, -24, 4, 32].map((x) => L(x, 64, x + 22, 64, false, 0.4, 3)).join(''),
  sign: () => R(-90, -50, 180, 100, false, 0.5, 4) + P('M-68 18 C-52 -32 -44 -32 -38 6 C-34 30 -22 -22 -8 -10 C4 0 6 24 24 6 C34 -4 40 -2 70 -6', true, 1, 3.2) + L(-70, 34, 70, 34, false, 0.3, 2) + T(-70, -32, 'x', 20, false, 'start'),
  flight: () => P('M-86 52 C-40 -30 40 -30 86 -48', false, 0.35, 2) + P('M-86 52 C-50 40 -20 10 20 -10 L86 -48', true, 1, 3) + C(-86, 52, 8, false, true, 0.7) + C(86, -48, 8, true, true) + C(-6, -2, 7, false) + P('M60 -2 L74 0 L60 6 L66 0 Z', false, 0.8),
  hanger: () => P('M0 -62 a12 12 0 1 1 12 12 V-34 L82 22 a10 10 0 0 1 -6 18 H-76 a10 10 0 0 1 -6 -18 L-12 -34 V-42', false, 0.9, 3.2) + L(-40, 40, -40, 70, true, 1, 3) + P('M-30 6 C-10 -4 10 -4 30 6', true, 0.8, 2),
  cut: () => R(-84, -62, 168, 124, false, 0.4, 4) + P('M-60 40 L-22 -12 L10 22 L34 -4 L60 40 Z', false, 0.75) + C(40, -32, 11, true) + `<line x1="-92" y1="0" x2="92" y2="0" stroke="${RED}" stroke-width="2.4" stroke-dasharray="8 7"/>` + C(-92, 0, 6, true, true),
  cap: () => poly([[0, -56], [92, -18], [0, 20], [-92, -18]], false, 0.9) + P('M-54 2 V40 C-54 58 54 58 54 40 V2', false, 0.8) + L(86, -14, 86, 40, true, 1, 3) + C(86, 46, 6, true, true),
  mark: (r) => { const n = 5 + Math.floor(r() * 3); let o = ''; for (let i = 0; i < n; i++) o += C(0, 0, 18 + i * 14, i === n - 1, false, 0.16 + i * 0.1); return o + C(0, 0, 5, true, true) },
  dsabars: () => [-64, -40, -16, 8, 32, 56].map((x, i) => R(x - 9, 60 - [30, 74, 48, 104, 20, 62][i], 18, [30, 74, 48, 104, 20, 62][i], i === 3, 0.6, 2)).join('') + L(-84, 62, 84, 62) + P('M-64 -46 l24 -18 M-40 -64 h0', false, 0.0),
  pulse: () => P('M-92 0 H-52 L-36 -48 L-8 54 L16 -30 L30 0 H92', true, 1, 3.4) + C(-8, 54, 5, false, true) + L(-92, 70, 92, 70, false, 0.2),
  trophy: () => P('M-40 -72 H40 V-28 C40 4 20 18 0 18 C-20 18 -40 4 -40 -28 Z') + P('M-40 -60 H-72 C-72 -20 -56 -8 -38 -8 M40 -60 H72 C72 -20 56 -8 38 -8', false, 0.7) + L(0, 18, 0, 50) + R(-30, 50, 60, 16, true, 1, 3) + C(0, -34, 10, true),
  house: () => P('M-84 -6 L0 -76 L84 -6') + R(-60, -6, 120, 76, false, 0.85, 2) + R(-14, 24, 28, 46, true, 1, 2) + R(-48, 8, 22, 20, false, 0.5, 2) + R(26, 8, 22, 20, false, 0.5, 2),
  heart: () => P('M0 70 C-90 10 -80 -62 -40 -62 C-18 -62 -4 -48 0 -36 C4 -48 18 -62 40 -62 C80 -62 90 10 0 70 Z') + P('M-60 0 H-26 L-14 -20 L2 26 L14 -4 H60', true, 1, 3),
  server: () => [-54, -6, 42].map((y, i) => R(-70, y, 140, 38, i === 1, i === 1 ? 1 : 0.8, 5) + C(-50, y + 19, 4, i === 1, true) + L(-30, y + 19, 40, y + 19, false, 0.3)).join(''),
  globe: () => C(0, 0, 72, false) + `<ellipse cx="0" cy="0" rx="30" ry="72" ${st(false, 0.5)}/>` + L(-72, 0, 72, 0, false, 0.5) + P('M-62 -34 H62 M-62 34 H62', false, 0.35) + C(40, -40, 9, true, true),
  traffic: () => R(-30, -82, 60, 128, false, 0.85, 14) + C(0, -52, 14, true, true) + C(0, -16, 14, false, true, 0.35) + C(0, 20, 14, false, true, 0.35) + L(0, 46, 0, 82, false, 0.7, 3) + L(-30, 82, 30, 82, false, 0.5, 3) + L(-30, -52, -58, -52, false, 0.5) + L(30, 20, 58, 20, false, 0.5),
  road: () => P('M-96 80 C-30 60 -70 0 -10 -20 C40 -36 20 -66 60 -84', false, 0.85, 3) + P('M-40 84 C20 66 -14 8 40 -12 C84 -28 66 -60 96 -84', false, 0.85, 3) + P('M-68 82 C-4 62 -42 4 14 -16 C60 -32 44 -64 78 -84', true, 0.9, 2.4) + C(-4, 6, 6, true, true),
  book: () => P('M0 -50 C-30 -64 -62 -62 -84 -54 V54 C-62 46 -30 44 0 58 C30 44 62 46 84 54 V-54 C62 -62 30 -64 0 -50 Z') + L(0, -50, 0, 58, false, 0.5) + [-30, -10, 10].map((y) => L(-68, y - 6, -14, y, false, 0.3)).join('') + L(18, -14, 68, -8, true, 1, 3),
}

/* ---------- per-project glyph mapping (chosen from each project's real topic) ---------- */
const GLYPH_FOR = {
  'pr-tracker': 'git', 'leetcode-grind': 'tree', 'gitpulse-github-companion': 'puzzle', 'yogendra-08': 'profile', 'roadrush-2d': 'car',
  'junosquest': 'exam', 'mehfil': 'calendar', 'leetcode-sql-practice-automation': 'db', 'dataviz-studio': 'chart', 'rbu-classlens': 'hospital',
  'sih25070-secure-data-wiping': 'eraser', 'arduino-rover': 'rover', 'compileandconquer': 'dsabars', 'securepass': 'key', 'jsonify': 'json',
  'rustguard': 'gear', 'smartattend-arduino': 'chip', 'silver-giggle': 'mark', 'trushine': 'heart', 'smartattend-rfid-esp32': 'rfid',
  'trafficai-smart-traffic-management-system': 'traffic', 'civicpulse-ai': 'pulse', 'bellman-ford-flight-planner': 'flight', 'lal-pari-nostalgia': 'bus',
  'signature-verification-lcs': 'sign', 'engineering-journey': 'cap', 'divyanghitay-foundation-web': 'house', 'first-contributions': 'git',
  'fresh-start': 'mark', 'weatherwise': 'cloud', 'thirteen-chronicles': 'book', 'blood-cancer-classification-webapp': 'cell',
  'web-harmonium': 'keys', 'blood-cancer-classification-training': 'cell', 'dermnet-skin-disease-classification': 'skin', 'deeptransfer-garbage-classification': 'recycle',
  'readme-studio': 'notes', 'trushna': 'mic', 'vastraverse-online-clothing-shopping-system': 'hanger', 'super-duper': 'mark', 'snapcut-bg': 'cut',
  'qr-code-generator-python': 'qr', 'sem-v': 'notes', 'ge-exam2-0': 'exam', 'pdf-mcq-exam-gui-py': 'pdf', 'crashcourse': 'terminal',
  'im-mcq-exam-app': 'exam', 'ge-civil': 'house', 'api-powered-quiz-app': 'quiz', 'alpha-04': 'hanger', 'trivia-quiz-stats-app': 'chart',
  'pretty': 'mark', 'medisafe-health-locker': 'vault', 'chasing-curves': 'road', 'quizapp': 'quiz', 'auto-pr-bot': 'git',
  'pyguess': 'quiz', 'py-project': 'terminal', 'bin-bash': 'terminal', 'weatherwise-2-0': 'cloud', 'medisafe-pro-v2': 'health',
  'saarthi-pwa': 'pin', 'healthbridge-portal': 'hospital', 'pdf2quiz': 'pdf', 'dept-hub': 'server', 'student-management': 'cap',
  'saarthi-app': 'pin', 'examify-ts': 'exam', 'tkinter-calculator': 'calc', 'localbill-gst-invoice-maker': 'receipt', 'kolam-artistry-hub': 'kolam',
  'ideas': 'bulb', 'yogi-portfolio': 'profile', 'streamhub-netflix-clone': 'play', 'the-project-vault': 'vault', 'rajya-bazaar': 'cart',
  'vaulthub': 'vault', 'smart-expense-tracker': 'chart', 'my-portfolio': 'profile', 'mediqueue-sih1620-opd-management': 'hospital', 'pathfinder-ai-sih1781': 'career',
  'rezoomai': 'resume', 'eventplanner': 'calendar', 'smart-farming-dashboard': 'plant', 'mini-ecommerce': 'cart', 'quiz-app': 'quiz',
  'feedback-form-flask': 'form', 'complaint-management-system': 'form', 'campusconnect': 'cap', 'python-tkinter-projects': 'calc', 'web-development-projects': 'browser',
  'python-mini-projects': 'terminal', 'database-projects': 'db', 'cpp-mini-project': 'dsabars', 'c-mini-project': 'dsabars', 'mini-portfolio-generator-flask': 'profile',
}
const GLYPH_NAMES = Object.keys(G)
for (const p of data.projects) {
  if (!GLYPH_FOR[p.slug]) throw new Error(`No glyph mapping for ${p.slug}`)
  if (!G[GLYPH_FOR[p.slug]]) throw new Error(`Unknown glyph ${GLYPH_FOR[p.slug]} for ${p.slug}`)
}

/* ---------- backgrounds (6 seeded variants) ---------- */
function background(kind, r, uid) {
  const g = []
  if (kind === 0) { for (let x = 20; x < W; x += 40) for (let y = 20; y < H; y += 40) g.push(`<circle cx="${x}" cy="${y}" r="1.3" fill="${INK}.16)"/>`) }
  if (kind === 1) { for (let i = -H; i < W; i += 36) g.push(`<line x1="${i}" y1="${H}" x2="${i + H}" y2="0" stroke="${INK}.06)" stroke-width="1"/>`) }
  if (kind === 2) { const cx = r() * W, cy = r() * H; for (let k = 1; k < 14; k++) g.push(`<circle cx="${cx}" cy="${cy}" r="${k * 46}" fill="none" stroke="${INK}.055)" stroke-width="1"/>`) }
  if (kind === 3) { const ph = r() * 6; for (let k = 0; k < 16; k++) { let d = ''; for (let x = 0; x <= W; x += 20) d += `${x ? 'L' : 'M'}${x} ${k * 34 + Math.sin(x / 90 + k * 0.45 + ph) * 22}`; g.push(`<path d="${d}" fill="none" stroke="${INK}.06)"/>`) } }
  if (kind === 4) { for (let row = 0; row < 8; row++) for (let col = 0; col < 12; col++) { const x = col * 74 + (row % 2) * 37, y = row * 64; g.push(`<polygon points="${[0, 1, 2, 3, 4, 5].map((i) => `${x + 28 * Math.cos(Math.PI / 3 * i)},${y + 28 * Math.sin(Math.PI / 3 * i)}`).join(' ')}" fill="none" stroke="${INK}.055)"/>`) } }
  if (kind === 5) { for (let x = 0; x <= W; x += 50) g.push(`<line x1="${x}" y1="0" x2="${x}" y2="${H}" stroke="${INK}.05)"/>`); for (let y = 0; y <= H; y += 50) g.push(`<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="${INK}.05)"/>`) }
  return g.join('')
}

const CAT_LABEL = { 'ai-ml': 'AI / ML', web: 'WEB', iot: 'IOT / HARDWARE', 'security-tools': 'TOOLS', 'python-automation': 'PYTHON', dsa: 'DSA', academic: 'ACADEMIC', 'games-creative': 'CREATIVE', other: 'ARCHIVE' }

/* ---------- compose one image ---------- */
function compose(p, variant) {
  const seed = hash(p.slug + (variant === 'blueprint' ? ':bp' : ':cv'))
  const r = rng(seed)
  const glyph = GLYPH_FOR[p.slug]
  const bgKind = variant === 'cover' ? hash(p.slug) % 6 : (hash(p.slug) + 3) % 6
  const gx = variant === 'cover' ? 400 + (r() - 0.5) * 120 : 300 + (r() - 0.5) * 50
  const gy = variant === 'cover' ? 240 + (r() - 0.5) * 30 : 250
  const sc = variant === 'cover' ? 1.45 + r() * 0.35 : 1.35
  const mirror = r() > 0.5 ? -1 : 1
  const rot = variant === 'cover' ? (r() - 0.5) * 8 : 0
  const lx = r() > 0.5 ? 0.22 : 0.78, ly = 0.12 + r() * 0.5
  const id = 'g' + (seed % 100000)
  let out = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
<defs>
<radialGradient id="${id}a" cx="${lx}" cy="${ly}" r="0.75"><stop offset="0" stop-color="${RED}" stop-opacity="${variant === 'cover' ? 0.34 : 0.22}"/><stop offset="1" stop-color="${RED}" stop-opacity="0"/></radialGradient>
<linearGradient id="${id}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0.07"/><stop offset="0.4" stop-color="#fff" stop-opacity="0"/></linearGradient>
<linearGradient id="${id}c" x1="0" y1="0.55" x2="0" y2="1"><stop offset="0" stop-color="#050506" stop-opacity="0"/><stop offset="1" stop-color="#050506" stop-opacity="0.85"/></linearGradient>
<filter id="${id}f" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="14"/></filter>
</defs>
<rect width="${W}" height="${H}" fill="#0b0b0d"/>
<rect width="${W}" height="${H}" fill="url(#${id}a)"/>
${background(bgKind, r, id)}
<rect width="${W}" height="${H}" fill="url(#${id}b)"/>`
  const gsvg = G[glyph](r)
  out += `<g transform="translate(${gx} ${gy}) rotate(${rot}) scale(${sc * mirror} ${sc})" filter="url(#${id}f)" opacity="0.35">${gsvg.replace(/stroke="rgba\(242,238,231,[.\d]+\)"/g, `stroke="${RED}"`)}</g>`
  out += `<g transform="translate(${gx} ${gy}) rotate(${rot}) scale(${sc * mirror} ${sc})">${gsvg}</g>`
  out += `<rect width="${W}" height="${H}" fill="url(#${id}c)"/>`
  // per-project signature: seeded constellation, tech chip, index number
  const idx = data.projects.indexOf(p) + 1
  const tech = (p.tags && p.tags[0] ? p.tags[0] : p.appType).toUpperCase().slice(0, 14)
  for (let i = 0; i < 7; i++) out += `<circle cx="${(30 + r() * (W - 60)).toFixed(0)}" cy="${(30 + r() * (H * 0.55)).toFixed(0)}" r="${(1.2 + r() * 2).toFixed(1)}" fill="${i % 4 === 0 ? RED : INK + '.35)'}"/>`
  const chipY = variant === 'cover' ? H - 66 : 30
  const cw = tech.length * 9 + 22
  out += `<rect x="${W - 36 - cw}" y="${chipY}" width="${cw}" height="26" rx="13" fill="rgba(11,11,13,.7)" stroke="${RED}" stroke-opacity=".6"/><text x="${W - 36 - cw / 2}" y="${chipY + 17}" font-family="DejaVu Sans Mono, monospace" font-size="12" font-weight="700" letter-spacing="1" text-anchor="middle" fill="#f2eee7">${esc(tech)}</text>`
  if (variant === 'blueprint') out += `<text x="36" y="52" font-family="DejaVu Sans Mono, monospace" font-size="13" letter-spacing="3" fill="${INK}.45)">N°${String(idx).padStart(3, '0')}</text>`
  const name = p.name.length > 30 ? p.name.slice(0, 29) + '…' : p.name
  if (variant === 'cover') {
    out += `<text x="36" y="${H - 38}" font-family="Archivo Black, Inter Display, sans-serif" font-size="30" letter-spacing="-1" fill="#f2eee7">${esc(name)}</text>`
    out += `<text x="36" y="${H - 16}" font-family="DejaVu Sans Mono, monospace" font-size="13" letter-spacing="2" fill="${RED}">${CAT_LABEL[p.category] || ''}</text>`
    out += `<text x="${W - 36}" y="${H - 16}" font-family="DejaVu Sans Mono, monospace" font-size="12" text-anchor="end" fill="${INK}.4)">${esc((p.tags || []).slice(0, 3).join(' · '))}</text>`
  } else {
    // blueprint: annotated schematic of the same glyph
    out += `<rect x="20" y="20" width="${W - 40}" height="${H - 40}" fill="none" stroke="${INK}.14)"/>`
    for (const [x, y] of [[20, 20], [W - 20, 20], [20, H - 20], [W - 20, H - 20]]) out += `<circle cx="${x}" cy="${y}" r="4" fill="${RED}"/>`
    out += `<line x1="${gx - 160}" y1="${gy}" x2="${gx + 160}" y2="${gy}" stroke="${RED}" stroke-opacity=".45" stroke-dasharray="4 6"/><line x1="${gx}" y1="${gy - 190}" x2="${gx}" y2="${gy + 190}" stroke="${RED}" stroke-opacity=".45" stroke-dasharray="4 6"/>`
    const rows = [['PROJECT', p.name], ['CATEGORY', CAT_LABEL[p.category]], ['TYPE', String(p.appType).toUpperCase()], ['STACK', (p.tags || []).slice(0, 3).join(', ') || '—']]
    rows.forEach(([k, v], i) => { out += `<text x="560" y="${150 + i * 54}" font-family="DejaVu Sans Mono, monospace" font-size="11" letter-spacing="2" fill="${INK}.4)">${k}</text><text x="560" y="${172 + i * 54}" font-family="DejaVu Sans Mono, monospace" font-size="16" font-weight="700" fill="${INK}.9)">${esc(String(v).length > 24 ? String(v).slice(0, 23) + '…' : String(v))}</text>` })
    out += `<text x="36" y="${H - 34}" font-family="DejaVu Sans Mono, monospace" font-size="11" letter-spacing="2" fill="${INK}.35)">ILLUSTRATIVE BLUEPRINT · NOT A SCREENSHOT</text>`
  }
  return out + '</svg>'
}

/* ---------- render ---------- */
const only = process.argv.find((a) => a.startsWith('--only='))?.split('=')[1]
let n = 0
const seen = new Set()
for (const p of data.projects) {
  if (only && p.slug !== only) continue
  const dir = join(root, 'public/images/projects', p.slug)
  mkdirSync(dir, { recursive: true })
  for (const variant of ['cover', 'blueprint']) {
    const svg = compose(p, variant)
    if (variant === 'cover') { if (seen.has(svg)) throw new Error('duplicate cover svg ' + p.slug); seen.add(svg) }
    for (const w of WIDTHS) {
      await sharp(Buffer.from(svg), { density: 96 * (w / W) }).resize(w).webp({ quality: variant === 'cover' ? 80 : 74, effort: 5 }).toFile(join(dir, `${variant}-${w}.webp`))
      n++
    }
  }
  p.cover = `/images/projects/${p.slug}/cover`
  p.artwork = [`/images/projects/${p.slug}/blueprint`]
}
if (process.argv.includes('--write-data')) {
  writeFileSync(dataPath, JSON.stringify(data, null, 2) + '\n')
  console.log('projects.json updated with cover/artwork')
}
console.log(`rendered ${n} files for ${data.projects.filter((p) => !only || p.slug === only).length} projects`)
