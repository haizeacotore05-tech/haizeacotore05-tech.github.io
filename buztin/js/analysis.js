// Medidas reales de la pieza y su estabilidad.
import { clamp, sat, bell } from './math.js';

/** Cortes horizontales: área, perímetro y centro de cada nivel. */
export function slices(clay, n = 18) {
  const { pos, idx } = clay, b = clay.bounds(), H = b.max[1], out = [];
  for (let k = 0; k < n; k++) out.push({ y: H * (k + .5) / n, A: 0, per: 0, x: 0, z: 0 });
  for (let t = 0; t < idx.length; t += 3) {
    const a = idx[t] * 3, c = idx[t + 1] * 3, d = idx[t + 2] * 3, ya = pos[a + 1], yc = pos[c + 1], yd = pos[d + 1];
    const lo = Math.min(ya, yc, yd), hi = Math.max(ya, yc, yd);
    for (let k = Math.max(0, Math.ceil(lo / H * n - .5)); k < n && out[k].y < hi; k++) {
      const s = out[k], y = s.y, q = []; if (y <= lo) continue;
      for (const [i, j] of [[a, c], [c, d], [d, a]]) if ((pos[i + 1] < y) !== (pos[j + 1] < y)) { const f = (y - pos[i + 1]) / (pos[j + 1] - pos[i + 1]); q.push([pos[i] + (pos[j] - pos[i]) * f, pos[i + 2] + (pos[j + 2] - pos[i + 2]) * f, pos[i + 1] < y]); }
      if (q.length !== 2) continue;
      const [u, v] = q[0][2] ? q : [q[1], q[0]], cr = (u[0] * v[1] - u[1] * v[0]) / 2;
      s.A += cr; s.x += cr * (u[0] + v[0]) / 3; s.z += cr * (u[1] + v[1]) / 3; s.per += Math.hypot(u[0] - v[0], u[1] - v[1]);
    }
  }
  for (const s of out) { if (Math.abs(s.A) > 1e-6) { s.x /= s.A; s.z /= s.A; } s.A = Math.abs(s.A); }
  return { H, dy: H / n, s: out };
}

/** Riesgo de hundirse (>1 cede) y de volcar. firm: 1 muy húmedo … 6 cuero. */
export function stability(clay, firm) {
  const { H, dy, s } = slices(clay); let above = 0, risk = 0, y = 0, mx = 0, mz = 0, m = 0;
  for (let k = s.length - 1; k >= 0; k--) {
    const c = s[k]; if (c.A < .05) { above += c.A * dy; continue; }
    const t = 2 * c.A / Math.max(c.per, .1), up = H - c.y, q = (up / (52 * t * firm)) * (1 + above / (c.A * Math.max(up, 1)) * .8) * sat(up / 3);
    if (q > risk && k > 0) { risk = q; y = c.y; } above += c.A * dy; mx += c.x * c.A; mz += c.z * c.A; m += c.A;
  }
  const base = s[0], r = Math.sqrt(base.A / Math.PI) + base.per * .02, off = m ? Math.hypot(mx / m - base.x, mz / m - base.z) : 0;
  return { risk, y, tip: base.A > .1 ? off / Math.max(r, .3) : 0 };
}
/** La gravedad deforma: cede por la zona débil y lo de arriba baja con ella. */
export function slump(clay, yw, k) {
  const p = clay.pos, b = clay.bounds(), H = b.max[1], cx = (b.min[0] + b.max[0]) / 2, cz = (b.min[2] + b.max[2]) / 2;
  for (let j = 0; j < p.length; j += 3) { const y = p[j + 1]; if (y < .05) continue; const w = bell(((y - yw) / 2) ** 2); p[j] += (p[j] - cx) * k * .45 * w; p[j + 2] += (p[j + 2] - cz) * k * .45 * w; p[j + 1] = y * (1 - k * .6 * sat(y / yw)); }
  clay.normals(); return H;
}

/** Litros que caben: inunda el relieve visto desde arriba. */
export function capacity(clay, b) {
  const n = 64, w = Math.max(b.max[0] - b.min[0], b.max[2] - b.min[2]) * 1.04 + .2, c = w / n, ox = (b.min[0] + b.max[0] - w) / 2, oz = (b.min[2] + b.max[2] - w) / 2;
  const top = new Float32Array(n * n), { pos, idx, nor } = clay;
  for (let t = 0; t < idx.length; t += 3) {
    if (nor[idx[t] * 3 + 1] < -.3 && nor[idx[t + 1] * 3 + 1] < -.3) continue;
    const a = idx[t] * 3, d = idx[t + 1] * 3, e = idx[t + 2] * 3;
    const x0 = Math.min(pos[a], pos[d], pos[e]), x1 = Math.max(pos[a], pos[d], pos[e]), z0 = Math.min(pos[a + 2], pos[d + 2], pos[e + 2]), z1 = Math.max(pos[a + 2], pos[d + 2], pos[e + 2]), y = (pos[a + 1] + pos[d + 1] + pos[e + 1]) / 3;
    for (let i = Math.floor((x0 - ox) / c); i <= (x1 - ox) / c; i++) for (let k = Math.floor((z0 - oz) / c); k <= (z1 - oz) / c; k++) { const q = i + n * k; if (y > top[q]) top[q] = y; }
  }
  const lvl = new Float32Array(n * n).fill(1e9), heap = [], done = new Uint8Array(n * n);
  const push = (q, v) => { heap.push([v, q]); let i = heap.length - 1; while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
  const pop = () => { const r = heap[0], l = heap.pop(); if (heap.length) { heap[0] = l; let i = 0; for (;;) { let m = i, a = 2 * i + 1; if (a < heap.length && heap[a][0] < heap[m][0]) m = a; if (a + 1 < heap.length && heap[a + 1][0] < heap[m][0]) m = a + 1; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return r; };
  for (let i = 0; i < n; i++) for (const q of [i, i + n * (n - 1), i * n, i * n + n - 1]) { lvl[q] = top[q]; push(q, top[q]); }
  let ml = 0;
  while (heap.length) { const [v, q] = pop(); if (done[q]) continue; done[q] = 1; ml += (v - top[q]) * c * c; const x = q % n, z = (q / n) | 0; for (const [i, k] of [[x - 1, z], [x + 1, z], [x, z - 1], [x, z + 1]]) { if (i < 0 || k < 0 || i >= n || k >= n) continue; const r = i + n * k; if (done[r]) continue; const h = Math.max(v, top[r]); if (h < lvl[r]) { lvl[r] = h; push(r, h); } } }
  return ml;
}

export function measure(clay, wheel) {
  if (!clay.nv) return null;
  const b = clay.bounds(), H = b.max[1], out = { h: H, V: clay.volume(), w: b.max[0] - b.min[0], d: b.max[2] - b.min[2], b };
  out.dia = Math.max(out.w, out.d); out.cap = capacity(clay, b);
  if (wheel) {
    out.dia = wheel.radius * 2; const f = wheel.floor; out.hollow = wheel.open; out.base = out.hollow ? f : 0; const q = [];
    if (out.hollow) for (let k = 1; k <= 8; k++) { const [a, c] = wheel.wall(f + (wheel.height - f) * (.12 + .74 * k / 8)); if (a) q.push(c - a); }
    out.wall = q.length ? q.reduce((a, c) => a + c) / q.length : 0; out.wmin = q.length ? Math.min(...q) : 0; out.wmax = q.length ? Math.max(...q) : 0; return out;
  }
  const cx = (b.min[0] + b.max[0]) / 2, cz = (b.min[2] + b.max[2]) / 2;
  let base = 0; for (const [x, z] of [[0, 0], [.6, .3], [-.5, .6]]) { const h = clay.ray([cx + x, H + 5, cz + z], [0, -1, 0]); if (h) { const t = clay.thickness(h.p, [0, 1, 0]); if (t && (!base || t < base)) base = t; } }
  // Muestras repartidas por la pared, por encima del fondo: más abajo el rayo cruzaría la pieza de lado a lado
  const low = base && base < H * .85 ? base + .12 : 0;
  const q = [], step = Math.max(1, Math.floor(clay.nv / 700)), cand = [];
  for (let i = 0; i < clay.nv; i += step) { const j = i * 3, y = clay.pos[j + 1]; if (Math.abs(clay.nor[j + 1]) < .6 && y > Math.max(H * .22, low) && y < H * .92) cand.push(j); }
  for (let k = 0; k < 26 && cand.length; k++) { const j = cand[Math.floor((k + .5) / 26 * cand.length)], t = clay.thickness([clay.pos[j], clay.pos[j + 1], clay.pos[j + 2]], [clay.nor[j], clay.nor[j + 1], clay.nor[j + 2]]); if (t) q.push(t); }
  q.sort((a, c) => a - c);
  out.base = base; if (!base) out.cap = 0; const flat = H < out.dia * .16;
  out.hollow = !base || (out.cap > 6 && base < H * .85);
  if (q.length && (out.hollow || flat)) { out.wmin = q[Math.floor(q.length * .06)]; out.wmax = q[Math.floor(q.length * .9)]; out.wall = q[q.length >> 1]; }
  if (flat && !out.hollow) { out.wall = out.wmin = out.wmax = base || H; }
  return out;
}

/** Revisión antes de secar o cocer: qué le pasaría en un taller real. */
export function inspect(m, st, air) {
  const L = [];
  if (!m) return L;
  const f = v => v.toFixed(1).replace('.', ',');
  if (air) {
    if (!m.wall && Math.min(m.h, m.dia) > 2.5) L.push(['mal', 'Es maciza: por fuera seca y por dentro no, y se agrieta. Ponle dentro una bola de papel de aluminio, o ahuécala.']);
    if (m.wall && m.wmin < .55) L.push(['mal', `Hay zonas de ${f(m.wmin)} cm. Con barro al aire, por debajo de 0,6 cm se rompe con facilidad.`]);
    if (m.wall && m.wmax > 1.5) L.push(['ojo', `Hay zonas de ${f(m.wmax)} cm: tardarán varios días y encogerán más tarde que el resto.`]);
    if (m.wall && m.wmax / Math.max(.1, m.wmin) > 2.2) L.push(['ojo', `La pared va de ${f(m.wmin)} a ${f(m.wmax)} cm. Iguálala: las grietas nacen donde cambia el grosor.`]);
    if (st.tip > .8) L.push(['ojo', 'El peso cae casi fuera de la base: puede volcar.']);
    if (!L.length) L.push(['bien', 'Grosor parejo y suficiente. Debería secar sin problemas.']); return L;
  }
  if (!m.wall && Math.min(m.h, m.dia) > 2.5) L.push(['mal', `La pieza es maciza. En el horno, más de 2,5 cm de barro con humedad dentro puede reventar: ahuécala por debajo hasta dejar unos 0,8 cm.`]);
  if (m.wall) {
    if (m.wmin < .35) L.push(['mal', `Hay zonas de ${f(m.wmin)} cm: se deforman o se agrietan al secar. Busca al menos 0,5 cm.`]);
    if (m.wmax / Math.max(.1, m.wmin) > 2.2 && m.wmax > .8) L.push(['ojo', `La pared varía de ${f(m.wmin)} a ${f(m.wmax)} cm. Lo fino seca antes y tira de lo grueso: ahí nacen las grietas.`]);
    if (m.wmax > 1.6) L.push(['ojo', `Hay paredes de ${f(m.wmax)} cm. Seca muy despacio, tapada con plástico, al menos una semana.`]);
  }
  if (m.hollow && m.base > 1.4) L.push(['ojo', `El fondo mide ${f(m.base)} cm: retornea o vacía hasta 0,6–0,9 cm.`]);
  if (m.hollow && m.base && m.base < .4) L.push(['mal', `El fondo mide ${f(m.base)} cm: demasiado fino, se abriría en forma de S.`]);
  if (st.tip > .8) L.push(['ojo', 'El peso cae casi fuera de la base: puede volcar al secar o en el horno.']);
  if (!L.length) L.push(['bien', 'Grosor parejo y base correcta. En un taller, esta pieza llegaría sana al horno.']);
  return L;
}

/** Dónde se agrietaría al secar (0–1 por vértice): zonas finas, gruesas o con cambios bruscos de grosor. */
export function crackRisk(clay, k) {
  const P = clay.pos, N = clay.nor, S = [], st = Math.max(1, Math.floor(clay.nv / 380)); for (let i = 0; i < clay.nv; i += st) { const j = i * 3; if (P[j + 1] < .05) continue; const p = [P[j], P[j + 1], P[j + 2]], t = clay.thickness(p, [N[j], N[j + 1], N[j + 2]]); if (t) S.push([...p, t, 0]); }
  const near = (a, r, f) => { for (const b of S) if ((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2 < r * r) f(b); };
  const T = S.map(a => { let m = a[3]; near(a, 1, b => { m = Math.min(m, b[3]); }); return m; }); S.forEach((a, i) => { a[3] = T[i]; });
  for (const a of S) { let lo = 1e9, hi = 0; near(a, 2.2, b => { lo = Math.min(lo, b[3]); hi = Math.max(hi, b[3]); }); a[4] = clamp((sat((a[3] - 1.4) / 1.6) * .75 + sat((.52 - a[3]) / .22) * .9 + sat((hi / lo - 1.9) / 2) * .55) * k, 0, 1); }
  const R = new Float32Array(clay.nv); let sum = 0; for (let i = 0; i < clay.nv; i++) { const j = i * 3; let w = 0, v = 0; for (const a of S) { const d = 1 / ((P[j] - a[0]) ** 2 + (P[j + 1] - a[1]) ** 2 + (P[j + 2] - a[2]) ** 2 + .05) ** 2; w += d; v += d * a[4]; } R[i] = w ? v / w : 0; sum += R[i] > .22 ? 1 : 0; } return { R, part: sum / clay.nv };
}
/** Traduce la pieza a churros o a una plancha: para quien no tiene torno. */
export function byHand(clay, m, c) {
  if (!m.hollow || !m.base || m.h - m.base < 1.8 || !m.wall) return null; const L = [], d = clamp(m.wall * 1.45, .9, 1.5), st = d * .8, n = Math.max(1, Math.round((m.h - m.base) / st));
  for (let k = 0; k < n; k++) { const y = m.base + (m.h - m.base) * (k + .5) / n, q = []; for (let a = 0; a < 12; a++) { const e = [Math.cos(a * .5236), 0, Math.sin(a * .5236)], h = clay.ray([c[0], y, c[2]], e, 1); if (h && h.t < m.dia) q.push(h.t + clay.thickness(h.p, h.n) * 0 + m.wall / 2); } if (q.length < 7) continue; q.sort((a, b) => a - b); L.push({ y, r: q[q.length >> 1] }); }
  if (L.length < 2) return null; const R = L.map(l => l.r), mx = Math.max(...R), mn = Math.min(...R); return { d, coils: L.map(l => ({ y: l.y, len: 2 * Math.PI * l.r })), base: 2 * (L[0].r + m.wall / 2), t: m.wall, straight: mx / mn < 1.18, w: 2 * Math.PI * (R.reduce((a, b) => a + b) / R.length), h: m.h - m.base * .5 };
}
