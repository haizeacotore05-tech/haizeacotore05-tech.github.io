// Objetos del taller y formas auxiliares, todos generados por código.
import { V } from './math.js';

export function lathe(prof, seg = 64) {
  const pos = [], nor = [], idx = [], n = prof.length;
  for (let i = 0; i < n; i++) { const a = prof[Math.max(0, i - 1)], b = prof[Math.min(n - 1, i + 1)]; let tx = b[0] - a[0], ty = b[1] - a[1]; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l; for (let s = 0; s <= seg; s++) { const t = s / seg * 2 * Math.PI, c = Math.cos(t), z = Math.sin(t); pos.push(prof[i][0] * c, prof[i][1], prof[i][0] * z); nor.push(ty * c, -tx, ty * z); } }
  for (let i = 0; i + 1 < n; i++) for (let s = 0; s < seg; s++) { const a = i * (seg + 1) + s, c = a + seg + 1; idx.push(a, c, a + 1, a + 1, c, c + 1); } return { pos, nor, idx };
}
/** Redondea esquinas y añade puntos a un perfil dibujado con pocas coordenadas. */
export function curve(p, k = 3) { let q = p; for (let r = 0; r < k; r++) { const o = [q[0]]; for (let i = 0; i + 1 < q.length; i++) { const a = q[i], b = q[i + 1]; o.push([a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25], [a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75]); } o.push(q[q.length - 1]); q = o; } return q; }
function box(x0, y0, z0, x1, y1, z1) { const pos = [], nor = [], idx = []; for (let a = 0; a < 3; a++) for (const s of [0, 1]) { const n = [0, 0, 0]; n[a] = s ? 1 : -1; const b = (a + 1) % 3, c = (a + 2) % 3, lo = [x0, y0, z0], hi = [x1, y1, z1], k = pos.length / 3; for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { const p = [0, 0, 0]; p[a] = s ? hi[a] : lo[a]; p[b] = u ? hi[b] : lo[b]; p[c] = v ? hi[c] : lo[c]; pos.push(...p); nor.push(...n); } s ? idx.push(k, k + 1, k + 2, k, k + 2, k + 3) : idx.push(k, k + 2, k + 1, k, k + 3, k + 2); } return { pos, nor, idx }; }
/** Perfil girado alrededor del eje X (mangos, rodillo). */
function rod(prof, seg = 24) { const m = lathe(prof, seg); for (const a of [m.pos, m.nor]) for (let i = 0; i < a.length; i += 3) { const x = a[i], y = a[i + 1]; a[i] = y; a[i + 1] = -x; } return m; }
function tube(pts, r, seg = 10) { const pos = [], nor = [], idx = []; for (let i = 0; i < pts.length; i++) { const t = V.norm(V.sub(pts[Math.min(pts.length - 1, i + 1)], pts[Math.max(0, i - 1)])), u = V.norm(V.cross(t, Math.abs(t[1]) > .9 ? [1, 0, 0] : [0, 1, 0])), w = V.cross(t, u); for (let s = 0; s <= seg; s++) { const a = s / seg * 2 * Math.PI, n = V.add(V.mul(u, Math.cos(a)), V.mul(w, Math.sin(a))); nor.push(...n); pos.push(...V.mad(pts[i], n, r)); } } for (let i = 0; i + 1 < pts.length; i++) for (let s = 0; s < seg; s++) { const a = i * (seg + 1) + s, c = a + seg + 1; idx.push(a, a + 1, c, a + 1, c + 1, c); } return { pos, nor, idx }; }
const blob = (a, b, c) => { const m = lathe(Array.from({ length: 19 }, (_, i) => { const t = -Math.PI / 2 + Math.PI * i / 18, s = Math.sign(Math.sin(t)); return [Math.pow(Math.cos(t), .45), s * Math.pow(Math.abs(Math.sin(t)), .6)]; }), 32); for (let i = 0; i < m.pos.length; i += 3) { m.pos[i] *= a; m.pos[i + 1] = m.pos[i + 1] * b + b; m.pos[i + 2] *= c; } return m; };

export function buildProps() {
  const ring = Array.from({ length: 25 }, (_, i) => { const a = -2.5 + 5 * i / 24; return [6.6 + 1.5 * Math.cos(a), 0, 1.05 * Math.sin(a)]; });
  return {
    table: lathe([[84, 0], [0, 0]], 72), board: box(-21, -1.3, -17, 21, -.004, 17),
    head: lathe([[0, -1.4], [15.4, -1.4], [16, -1.2], [16, -.15], [15.85, -.004], [0, -.004]], 96),
    pan: lathe(curve([[3, -5.1], [23, -5.1], [24.6, -4.4], [25, -.8], [24.6, -.2], [24, -.8], [23.6, -4], [22, -4.5], [3, -4.5]], 2), 80),
    bowl: lathe(curve([[0, .5], [3.2, .5], [3.2, 0], [3.9, 0], [4.1, .6], [7.4, 2.6], [8, 5.6], [7.7, 5.8], [7.3, 5.4], [6.6, 3], [3, 1.1], [0, 1]], 2), 64), water: lathe([[7, 0], [0, 0]], 48),
    sponge: blob(3.6, 1.35, 2.5), jar: lathe(curve([[0, 0], [4.2, 0], [5.6, 3], [5.8, 8], [4, 11], [4.4, 13], [4.1, 13], [3.6, 11], [5.2, 8], [5, 3], [3.6, .8], [0, .8]], 2), 56),
    stick: rod([[0, -9], [.12, -8.6], [.42, -7], [.5, 0], [.42, 5], [.55, 7.5], [.3, 8.8], [0, 9]]), loopH: rod([[0, -8], [.4, -7.8], [.5, -2], [.42, 5], [.2, 5.6], [0, 5.6]]), loop: tube(ring, .07),
    // Herramientas en la mano: la punta está en el origen y el mango sube por +Y
    tStick: lathe([[0, 0], [.12, .12], [.3, 1.2], [.48, 4], [.5, 10], [.34, 14], [0, 14.4]], 20), tNeedle: lathe([[0, 0], [.035, .4], [.045, 4]], 10), tNeedleH: lathe([[0, 4], [.42, 4.1], [.5, 7], [.4, 12], [0, 12.3]], 20),
    tLoop: tube(Array.from({ length: 27 }, (_, i) => { const a = -2.65 + 5.3 * i / 26; return [Math.sin(a) * .85, 1.05 - Math.cos(a) * 1.05, 0]; }), .06), tLoopH: lathe([[0, 2], [.3, 2.05], [.5, 5], [.42, 12], [0, 12.4]], 20),
    tSponge: blob(1.9, 1.1, 1.5), tRib: (() => { const m = blob(3, 1.9, .07); return m; })(), tScraper: box(-1.9, 0, -.05, 1.9, 2.6, .05), tScraperH: lathe([[0, 2.4], [.55, 2.4], [.6, 5], [.45, 10], [0, 10.4]], 20), tBrush: lathe([[0, 0], [.16, .5], [.3, 1.5], [.3, 2]], 16), tBrushH: lathe([[.32, 2], [.36, 3.2], [.3, 3.4], [.38, 6], [.16, 15], [0, 15.2]], 16),
    roller: rod([[0, -17.5], [.7, -17.4], [.95, -16], [.7, -13.4], [.7, -13], [2.4, -12.9], [2.5, -12.5], [2.5, 12.5], [2.4, 12.9], [.7, 13], [.7, 13.4], [.95, 16], [.7, 17.4], [0, 17.5]], 40)
  };
}

/** Baldas con cerámica, pintadas en 2D y desenfocadas: fondo del taller. */
export function shelfImage() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const g = c.getContext('2d'); let s = 11; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const col = ['#b98a6a', '#d9cbb4', '#8d5f45', '#c7b294', '#6f7f78', '#e4dac8', '#a4714f', '#59493f'];
  const pot = (x, y, w, h, k, cc) => { const gr = g.createLinearGradient(x - w / 2, 0, x + w / 2, 0); gr.addColorStop(0, cc); gr.addColorStop(.3, cc); gr.addColorStop(1, '#3b2c22'); g.fillStyle = gr; g.beginPath(); const W = w / 2; g.moveTo(x - W * .55, y); if (k === 0) { g.bezierCurveTo(x - W * 1.5, y - h * .45, x - W * .9, y - h * .75, x - W * .4, y - h * .85); g.lineTo(x - W * .5, y - h); g.lineTo(x + W * .5, y - h); g.lineTo(x + W * .4, y - h * .85); g.bezierCurveTo(x + W * .9, y - h * .75, x + W * 1.5, y - h * .45, x + W * .55, y); } else if (k === 1) { g.bezierCurveTo(x - W, y - h * .2, x - W, y - h * .7, x - W, y - h); g.lineTo(x + W, y - h); g.bezierCurveTo(x + W, y - h * .7, x + W, y - h * .2, x + W * .55, y); } else { g.lineTo(x - W * .7, y - h); g.lineTo(x + W * .7, y - h); g.lineTo(x + W * .55, y); } g.fill(); };
  for (const [y, hh] of [[300, 120], [470, 140]]) { const x0 = 70, x1 = 590; for (let x = x0 + 40; x < x1 - 30;) { const w = 30 + rnd() * 52, h = Math.min(hh, w * (.6 + rnd() * 1.3)); pot(x + w / 2, y, w, h, Math.floor(rnd() * 3), col[Math.floor(rnd() * 8)]); x += w + 10 + rnd() * 34; } g.fillStyle = '#7b5638'; g.fillRect(x0, y, x1 - x0, 11); g.fillStyle = 'rgba(40,26,16,.35)'; g.fillRect(x0, y + 11, x1 - x0, 13); }
  // Reducir y volver a ampliar desenfoca igual en todos los navegadores
  const q = document.createElement('canvas'); q.width = 170; q.height = 85; const h = q.getContext('2d'); h.imageSmoothingQuality = 'high'; h.drawImage(c, 0, 0, 170, 85); return q;
}
