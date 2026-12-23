// La pieza de barro: malla, normales, vecinos, volumen, selección por rayo y remallado.
import { Grid, voxelize, surfaceNets, cellFor } from './sdf.js';

export const RHO = 1.9; // g/cm³, barro húmedo
export const TARGET = (navigator.hardwareConcurrency || 4) >= 8 ? 42000 : 30000;

export class Clay {
  constructor() { this.pos = new Float32Array(0); this.idx = new Uint32Array(0); this.mat = new Float32Array(0); this.topo = 0; this.moves = 0; }
  /** mat por vértice: agua, rugosidad, cantidad de engobe y su color (r, g, b) */
  set(pos, idx, mat) {
    if (mat.length === pos.length / 3 * 4) { // piezas guardadas con la primera versión
      const o = mat, n = o.length / 4; mat = new Float32Array(n * 6);
      for (let i = 0; i < n; i++) { const w = o[i * 4 + 2], c = o[i * 4 + 3], q = c > w ? [.035, .075, .27] : [.80, .765, .69]; mat.set([o[i * 4], o[i * 4 + 1], Math.max(w, c), ...q], i * 6); }
    }
    this.pos = pos; this.idx = idx; this.mat = mat; this.nv = pos.length / 3;
    this.nor = new Float32Array(pos.length); this.area = new Float32Array(this.nv);
    this.adj = null; this.topo++; this.normals(); return this;
  }
  normals() {
    const { pos, idx, nor, area } = this; nor.fill(0);
    for (let t = 0; t < idx.length; t += 3) {
      const a = idx[t] * 3, b = idx[t + 1] * 3, c = idx[t + 2] * 3;
      const ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2], vx = pos[c] - pos[a], vy = pos[c + 1] - pos[a + 1], vz = pos[c + 2] - pos[a + 2];
      const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
      nor[a] += x; nor[a + 1] += y; nor[a + 2] += z; nor[b] += x; nor[b + 1] += y; nor[b + 2] += z; nor[c] += x; nor[c + 1] += y; nor[c + 2] += z;
    }
    for (let i = 0; i < this.nv; i++) {
      const j = i * 3, l = Math.hypot(nor[j], nor[j + 1], nor[j + 2]) || 1e-9;
      area[i] = l / 6; nor[j] /= l; nor[j + 1] /= l; nor[j + 2] /= l;
    }
    this.moves++;
  }
  /** Vecinos en formato compacto: cada arista dirigida aporta un vecino. */
  neighbours() {
    if (this.adj) return this.adj;
    const { idx, nv } = this, st = new Uint32Array(nv + 1);
    for (let i = 0; i < idx.length; i++) st[idx[i] + 1]++;
    for (let i = 0; i < nv; i++) st[i + 1] += st[i];
    const at = st.slice(), nb = new Uint32Array(idx.length);
    for (let t = 0; t < idx.length; t += 3) for (let k = 0; k < 3; k++) nb[at[idx[t + k]]++] = idx[t + (k + 1) % 3];
    return this.adj = { st, nb };
  }
  volume() {
    const { pos, idx } = this; let v = 0;
    for (let t = 0; t < idx.length; t += 3) {
      const a = idx[t] * 3, b = idx[t + 1] * 3, c = idx[t + 2] * 3;
      v += pos[a] * (pos[b + 1] * pos[c + 2] - pos[b + 2] * pos[c + 1]) + pos[a + 1] * (pos[b + 2] * pos[c] - pos[b] * pos[c + 2]) + pos[a + 2] * (pos[b] * pos[c + 1] - pos[b + 1] * pos[c]);
    }
    return v / 6;
  }
  totalArea() { let s = 0; for (let i = 0; i < this.nv; i++) s += this.area[i]; return s; }
  bounds() {
    const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9], p = this.pos;
    for (let i = 0; i < p.length; i += 3) for (let k = 0; k < 3; k++) { const v = p[i + k]; if (v < mn[k]) mn[k] = v; if (v > mx[k]) mx[k] = v; }
    return { min: mn, max: mx };
  }
  /** Rayo contra la malla. side=1 caras de frente, -1 de espaldas, 0 ambas. */
  ray(o, d, side = 1, tmin = 1e-3, again = true) {
    const { pos, idx } = this; let best = 1e9, bt = -1;
    const ox = o[0], oy = o[1], oz = o[2], dx = d[0], dy = d[1], dz = d[2];
    for (let t = 0; t < idx.length; t += 3) {
      const a = idx[t] * 3, b = idx[t + 1] * 3, c = idx[t + 2] * 3, ax = pos[a], ay = pos[a + 1], az = pos[a + 2];
      const e1x = pos[b] - ax, e1y = pos[b + 1] - ay, e1z = pos[b + 2] - az, e2x = pos[c] - ax, e2y = pos[c + 1] - ay, e2z = pos[c + 2] - az;
      const px = dy * e2z - dz * e2y, py = dz * e2x - dx * e2z, pz = dx * e2y - dy * e2x, det = e1x * px + e1y * py + e1z * pz;
      if (side > 0 ? det < 1e-12 : side < 0 ? det > -1e-12 : Math.abs(det) < 1e-12) continue;
      const inv = 1 / det, tx = ox - ax, ty = oy - ay, tz = oz - az, u = (tx * px + ty * py + tz * pz) * inv;
      if (u < 0 || u > 1) continue;
      const qx = ty * e1z - tz * e1y, qy = tz * e1x - tx * e1z, qz = tx * e1y - ty * e1x, v = (dx * qx + dy * qy + dz * qz) * inv;
      if (v < 0 || u + v > 1) continue;
      const w = (e2x * qx + e2y * qy + e2z * qz) * inv;
      if (w > tmin && w < best) { best = w; bt = t; }
    }
    if (bt < 0) return again ? this.ray([o[0] + 3.1e-4, o[1] + 1.7e-4, o[2] - 2.3e-4], d, side, tmin, false) : null; // roce exacto con una arista
    const p = [ox + dx * best, oy + dy * best, oz + dz * best], n = [0, 0, 0];
    for (let k = 0; k < 3; k++) { const j = idx[bt + k] * 3; n[0] += this.nor[j]; n[1] += this.nor[j + 1]; n[2] += this.nor[j + 2]; }
    const l = Math.hypot(...n) || 1;
    return { t: best, tri: bt, v: idx[bt], p, n: [n[0] / l, n[1] / l, n[2] / l] };
  }
  /** Grosor real del barro bajo un punto de la superficie. */
  thickness(p, n) {
    const h = this.ray([p[0] - n[0] * .01, p[1] - n[1] * .01, p[2] - n[2] * .01], [-n[0], -n[1], -n[2]], -1, 1e-3);
    return h ? h.t + .01 : 0;
  }
  /** Piezas sueltas: etiqueta por vértice. */
  pieces() {
    const p = new Int32Array(this.nv); for (let i = 0; i < p.length; i++) p[i] = i;
    const f = i => { while (p[i] !== i) { p[i] = p[p[i]]; i = p[i]; } return i; };
    for (let t = 0; t < this.idx.length; t += 3) { const a = f(this.idx[t]); p[f(this.idx[t + 1])] = a; p[f(this.idx[t + 2])] = a; }
    const id = new Map(), label = new Int32Array(p.length); for (let i = 0; i < p.length; i++) { const r = f(i); if (!id.has(r)) id.set(r, id.size); label[i] = id.get(r); }
    return { label, count: id.size };
  }
  /** Conserva solo los vértices que cumplen keep(i). */
  filter(keep) {
    const map = new Int32Array(this.nv).fill(-1), P = [], K = [], I = []; let n = 0;
    for (let i = 0; i < this.nv; i++) if (keep(i)) { map[i] = n++; P.push(this.pos[i * 3], this.pos[i * 3 + 1], this.pos[i * 3 + 2]); for (let c = 0; c < 6; c++) K.push(this.mat[i * 6 + c]); }
    for (let t = 0; t < this.idx.length; t += 3) { const a = map[this.idx[t]], b = map[this.idx[t + 1]], c = map[this.idx[t + 2]]; if (a >= 0 && b >= 0 && c >= 0) I.push(a, b, c); }
    this.set(new Float32Array(P), new Uint32Array(I), new Float32Array(K));
  }
  append(o) {
    const n = this.nv || 0, P = new Float32Array(this.pos.length + o.pos.length), K = new Float32Array(this.mat.length + o.mat.length), I = new Uint32Array(this.idx.length + o.idx.length);
    P.set(this.pos); P.set(o.pos, this.pos.length); K.set(this.mat); K.set(o.mat, this.mat.length); I.set(this.idx);
    for (let i = 0; i < o.idx.length; i++) I[this.idx.length + i] = o.idx[i] + n;
    this.set(P, I, K);
  }
  dropCrumbs() {
    const { label, count } = this.pieces(); if (count < 2) return count;
    const v = new Float64Array(count), { pos, idx } = this;
    for (let t = 0; t < idx.length; t += 3) {
      const a = idx[t] * 3, b = idx[t + 1] * 3, c = idx[t + 2] * 3;
      v[label[idx[t]]] += (pos[a] * (pos[b + 1] * pos[c + 2] - pos[b + 2] * pos[c + 1]) + pos[a + 1] * (pos[b + 2] * pos[c] - pos[b] * pos[c + 2]) + pos[a + 2] * (pos[b] * pos[c + 1] - pos[b + 1] * pos[c])) / 6;
    }
    let k = 0; for (const x of v) if (x > .12) k++;
    if (k && k < count) this.filter(i => v[label[i]] > .12);
    return k || 1;
  }
  /**
   * Rehace la malla a través del campo de distancias.
   * op(grid) puede sumar o quitar barro; extra amplía la caja; sin op se conserva el volumen exacto.
   */
  remesh(op, extra) {
    if (this.wheelN) { this.wheelN = 0; this.normals(); }
    const b = this.bounds(), A = this.totalArea(), V0 = op ? 0 : this.volume();
    if (extra) for (let k = 0; k < 3; k++) { b.min[k] = Math.min(b.min[k], extra.min[k]); b.max[k] = Math.max(b.max[k], extra.max[k]); }
    b.min[1] = Math.max(-.3, b.min[1]);
    const g = new Grid(b.min, b.max, cellFor(A, b.min, b.max, TARGET));
    voxelize(this.pos, this.idx, g);
    if (op) op(g);
    const { mat, idx } = this;
    const r = surfaceNets(g, (t, out, k) => {
      if (t < 0) { out[k] = .55; out[k + 1] = .45; out[k + 2] = out[k + 3] = 0; }
      else for (let c = 0; c < 6; c++) out[k + c] = (mat[idx[t] * 6 + c] + mat[idx[t + 1] * 6 + c] + mat[idx[t + 2] * 6 + c]) / 3;
    });
    if (!r.idx.length) return 0;
    this.set(r.pos, r.idx, r.mat);
    const n = this.dropCrumbs();
    if (!op) {
      const off = (V0 - this.volume()) / this.totalArea();
      if (Math.abs(off) < .05) { for (let i = 0; i < this.nv; i++) for (let k = 0; k < 3; k++) { const j = i * 3 + k; if (k !== 1 || this.pos[j] > .02) this.pos[j] += this.nor[j] * off; } this.normals(); }
    }
    return n;
  }
  /** El barro ni aparece ni desaparece: corrige la deriva numérica a escala, apoyado en la mesa. */
  settle(V0) {
    const s = Math.cbrt(V0 / this.volume()); if (!(Math.abs(s - 1) < .06)) return;
    const b = this.bounds(), x = (b.min[0] + b.max[0]) / 2, z = (b.min[2] + b.max[2]) / 2, p = this.pos;
    for (let j = 0; j < p.length; j += 3) { p[j] = x + (p[j] - x) * s; p[j + 1] *= s; p[j + 2] = z + (p[j + 2] - z) * s; }
    this.normals();
  }
  /** Tras aplastar: lo que baja, se extiende. */
  spread(V0, c) { const s = Math.sqrt(V0 / this.volume()), p = this.pos; if (!(Math.abs(s - 1) < .1)) return; for (let j = 0; j < p.length; j += 3) { p[j] = c[0] + (p[j] - c[0]) * s; p[j + 2] = c[2] + (p[j + 2] - c[2]) * s; } this.normals(); }
  /** Estiramiento de los triángulos: >1 indica que toca remallar. */
  stretch() {
    const { pos, idx } = this, want = Math.sqrt(this.totalArea() * 1.25 / TARGET); let bad = 0;
    const lim = (Math.max(.1, want) * 2.6) ** 2;
    for (let t = 0; t < idx.length; t += 3) for (let k = 0; k < 3; k++) {
      const a = idx[t + k] * 3, b = idx[t + (k + 1) % 3] * 3;
      if ((pos[a] - pos[b]) ** 2 + (pos[a + 1] - pos[b + 1]) ** 2 + (pos[a + 2] - pos[b + 2]) ** 2 > lim) bad++;
    }
    return bad / 40;
  }
  snapshot() { return { pos: this.pos.slice(), mat: this.mat.slice(), idx: this.idx }; }
}

/** Barro nuevo a partir de una forma analítica f(x,y,z) (negativa dentro). */
export function fromShape(f, min, max, seed = 1) {
  const s = [max[0] - min[0], max[1] - min[1], max[2] - min[2]], A = 2 * (s[0] * s[1] + s[1] * s[2] + s[0] * s[2]) * .8;
  const g = new Grid(min, max, cellFor(A, min, max, TARGET));
  // Imperfecciones suaves: nadie amasa una esfera perfecta
  const w = (x, y, z) => .5 * (Math.sin(x * .9 + seed) * Math.cos(z * .8 - seed * 2) + Math.sin(y * 1.1 + z * .5 + seed * 3)) + .25 * Math.sin(x * 2.1 + y * 1.7 - z * 1.9 + seed);
  g.each(min.map(v => v - 1), max.map(v => v + 1), (i, x, y, z) => { g.d[i] = Math.max(-g.far, Math.min(g.far, Math.max(-y, f(x, y, z, w(x, y, z))))); });
  const r = surfaceNets(g, (t, o, k) => { o[k] = .5; o[k + 1] = .5; o[k + 2] = o[k + 3] = 0; });
  return r;
}
