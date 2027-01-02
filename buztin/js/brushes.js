// Gestos sobre barro libre. Cada gesto deforma el ESPACIO alrededor del contacto,
// así una pared fina se mueve entera (dentro y fuera) sin atravesarse.
import { V, clamp, sat, bell, smooth } from './math.js';
import { polyDist, smin } from './sdf.js';
import { fromShape } from './clay.js';

let debt = 0; // volumen pendiente de recolocar (cm³)
export const resetDebt = () => { debt = 0; };

/** Mueve los vértices a menos de R de c. fn(i, dx,dy,dz, w) devuelve desplazamiento en out. */
function region(clay, c, R, fn) {
  const p = clay.pos, R2 = R * R;
  for (let i = 0, j = 0; i < clay.nv; i++, j += 3) {
    const x = p[j] - c[0], y = p[j + 1] - c[1], z = p[j + 2] - c[2], d = x * x + y * y + z * z;
    if (d < R2) fn(i, j, x, y, z, bell(d / R2), d);
  }
}
/** La mesa: nada baja de y=0, y el barro pegado a la mesa frena los movimientos verticales. */
function move(clay, j, dx, dy, dz) {
  const p = clay.pos, n = clay.nor, i = j / 3;
  const y = p[j + 1]; if (dy < 0) dy *= sat(y / 1.1);
  if (y < .03 && dy > 0) dy *= .15;
  p[j] += dx; p[j + 1] = Math.max(0, y + dy); p[j + 2] += dz;
  debt -= (n[j] * dx + n[j + 1] * dy + n[j + 2] * dz) * clay.area[i];
}
/** El barro no se comprime: lo que se hunde aquí, sale alrededor. */
function flow(clay, c, R, ax) {
  if (Math.abs(debt) < 1e-4) return;
  const Q = R * 2.3, w = []; let s = 0;
  region(clay, c, Q, (i, j, x, y, z, b, d) => {
    if (clay.pos[j + 1] < .04) return;
    const N = clay.nor, k = b * sat(Math.sqrt(d) / R - .25) * (ax ? sat(.35 + N[j] * ax[0] + N[j + 1] * ax[1] + N[j + 2] * ax[2]) : 1); if (k > 0) { w.push(i, k); s += k * clay.area[i]; }
  });
  if (s < 1e-3) return;
  const off = clamp(debt / s, -.006, .014);
  for (let q = 0; q < w.length; q += 2) { const j = w[q] * 3, k = off * w[q + 1]; clay.pos[j] += clay.nor[j] * k; clay.pos[j + 1] = Math.max(0, clay.pos[j + 1] + clay.nor[j + 1] * k); clay.pos[j + 2] += clay.nor[j + 2] * k; }
  debt = clamp(debt - off * s, -4, 4);
}
const tint = (clay, i, ch, to, k) => { const m = i * 6 + ch; clay.mat[m] += (to - clay.mat[m]) * k; };

function laplace(clay, c, R, k, n, opt = {}) {
  const { st, nb } = clay.neighbours(), p = clay.pos, out = [];
  region(clay, c, R, (i, j, x, y, z, b) => {
    const N = clay.nor; if (n && N[j] * n[0] + N[j + 1] * n[1] + N[j + 2] * n[2] < -.2) return;
    let sx = 0, sy = 0, sz = 0; const a = st[i], e = st[i + 1], m = e - a; if (!m) return;
    for (let q = a; q < e; q++) { const o = nb[q] * 3; sx += p[o]; sy += p[o + 1]; sz += p[o + 2]; }
    let dx = sx / m - p[j], dy = sy / m - p[j + 1], dz = sz / m - p[j + 2];
    if (opt.fill) { const d = dx * N[j] + dy * N[j + 1] + dz * N[j + 2]; if (d < 0) { dx -= N[j] * d; dy -= N[j + 1] * d; dz -= N[j + 2] * d; } }
    const w = Math.min(1, b * k * 1.6); out.push(j, dx * w, dy * w, dz * w);
  });
  for (let q = 0; q < out.length; q += 4) { const j = out[q]; if (p[j + 1] < .02) { p[j] += out[q + 1]; p[j + 2] += out[q + 3]; } else move(clay, j, out[q + 1], out[q + 2], out[q + 3]); }
}
/** Plano medio de la zona (para costilla y raspador). */
function plane(clay, c, R, n) {
  let s = 0, px = 0, py = 0, pz = 0, nx = 0, ny = 0, nz = 0;
  region(clay, c, R, (i, j, x, y, z, b) => { const N = clay.nor; if (N[j] * n[0] + N[j + 1] * n[1] + N[j + 2] * n[2] < .3) return; const w = b * clay.area[i]; s += w; px += x * w; py += y * w; pz += z * w; nx += N[j] * w; ny += N[j + 1] * w; nz += N[j + 2] * w; });
  return s ? { p: [c[0] + px / s, c[1] + py / s, c[2] + pz / s], n: V.norm([nx, ny, nz]) } : { p: c, n };
}

/** ctx: {hit, R, power(0..1), dt, cam:{right,up,fwd}, soft} */
/** Plantillas: distancia al borde, positiva dentro, con la figura entre -1 y 1. */
export const FORMS = {
  lunar: (x, y) => 1 - Math.hypot(x, y),
  flor: (x, y) => (.58 + .42 * Math.abs(Math.cos(2.5 * Math.atan2(x, y))) - Math.hypot(x, y)) * .8,
  estrella: (x, y) => { const k = Math.PI / 5, a = Math.abs(((Math.atan2(x, y) + k + 2 * Math.PI) % (2 * k)) - k), r = Math.hypot(x, y), bx = .44 * Math.cos(k), by = .44 * Math.sin(k), dx = bx - 1, l = Math.hypot(dx, by); return (by - ((r * Math.cos(a) - 1) * by - r * Math.sin(a) * dx) - by) / l; },
  corazon: (x, y) => { x = Math.abs(x) * .58; y = y * .58 + .52; if (x + y > 1) return (.35355 - Math.hypot(x - .25, y - .75)) / .58; const q = .5 * Math.max(x + y, 0); return -Math.sqrt(Math.min(x * x + (y - 1) ** 2, (x - q) ** 2 + (y - q) ** 2)) * Math.sign(x - y) / .58; },
  hoja: (x, y) => Math.abs(y) > 1 ? -1 : (.46 * (1 - y * y) * (1 - .25 * y) - Math.abs(x)) * .85,
  franja: null
};
export const BRUSH = {
  pulgar(clay, x) {
    // El pulgar conserva su dirección al entrar y ensancha el hueco a su paso
    const { p } = x.hit, n = x.axis || x.hit.n, v = x.power * x.dt * 4.2 * x.soft, rf = x.R * .62;
    const c = V.mad(p, n, -.2 * x.R), P = clay.pos, open = Math.min(.5, x.power * x.dt * 9 * x.soft);
    if (x.still) for (let i = 0, j = 0; i < clay.nv; i++, j += 3) {
      const a = P[j] - p[0], b = P[j + 1] - p[1], d = P[j + 2] - p[2], s = a * n[0] + b * n[1] + d * n[2]; if (s < -.1 || s > 6) continue;
      const u = a - n[0] * s, w = b - n[1] * s, z = d - n[2] * s, q = Math.hypot(u, w, z), lim = rf * (1 + s * .12); if (q >= lim || q < 1e-4) continue;
      const k = (lim - q) / q * open * sat((s + .1) / .5); move(clay, j, u * k, w * k, z * k);
    }
    region(clay, c, x.R, (i, j, dx, dy, dz, b) => { move(clay, j, -n[0] * v * b, -n[1] * v * b, -n[2] * v * b); tint(clay, i, 1, .55, .03 * b); });
    clay.normals(); flow(clay, p, x.R); laplace(clay, p, x.R * 1.4, .015); clay.normals();
  },
  pellizco(clay, x) {
    const { p, n } = x.hit; let ax, c, R, t, up = 0, solid = false;
    if (x.cav) { // hay hueco: el pulgar queda dentro y los dedos fuera
      const C = [x.cav[0], Math.max(p[1], x.cav[1] + .35), x.cav[2]], e = V.norm([p[0] - C[0], 0, p[2] - C[2]]), h = clay.ray(C, e, 1); if (!h) return;
      let q = h.p, o = p; if (V.dist(p, h.p) < .25 || V.dot(n, e) < -.3) { o = V.mad(p, n, -clay.thickness(p, n)); q = p; }
      t = V.dist(o, q); ax = V.norm(V.sub(o, q)); c = V.mad(q, ax, t * .72); R = Math.max(x.R * 1.15, t * .95); up = .5;
    } else {
      t = clay.thickness(p, n); solid = t === 0 || t > 1.8; ax = solid ? x.cam.right : n; const half = solid ? Math.min(t / 2 || x.R, x.R) : t / 2; c = V.mad(p, n, -half); R = solid ? x.R * 1.7 : x.R;
    }
    if (!solid && t < .34) return 'Aquí la pared ya es muy fina. Sigue en otra zona.';
    const k = x.power * x.dt * (solid ? 1.5 : 2) * x.soft * (solid ? 1 : sat((t - .28) / .35));
    region(clay, c, R, (i, j, dx, dy, dz, b) => {
      const a = dx * ax[0] + dy * ax[1] + dz * ax[2], w = k * b;
      const tx = dx - ax[0] * a, ty = dy - ax[1] * a, tz = dz - ax[2] * a;
      move(clay, j, w * (-ax[0] * a + tx * .5), w * (-ax[1] * a + ty * .5 + up * .3 * R * sat(.6 + ty / R)), w * (-ax[2] * a + tz * .5));
      tint(clay, i, 1, .6, .03 * b);
    });
    if (x.cav) { // la pared se abre en círculo: al crecer el radio, afina (r·grosor constante)
      const C = x.cav, P = clay.pos, r0 = Math.hypot(c[0] - C[0], c[2] - C[2]), A0 = Math.atan2(c[2] - C[2], c[0] - C[0]), W = Math.max(R * 1.5, 1.8), g = x.power * x.dt * 2.1 * x.soft * sat((t - .28) / .35);
      for (let i = 0, j = 0; i < clay.nv; i++, j += 3) {
        const X = P[j] - C[0], Z = P[j + 2] - C[2], r = Math.hypot(X, Z); if (r < .3 || P[j + 1] < .04) continue; let a = Math.atan2(Z, X) - A0; a -= Math.round(a / 6.2831853) * 6.2831853;
        const dy = P[j + 1] - p[1], b = bell((a * a * r0 * r0 + dy * dy * (dy > 0 ? .3 : 1)) / (W * W)) * sat(P[j + 1] / Math.max(.8, C[1])); if (!b) continue; const u = g * b * Math.min(1.2, r0 / r) * sat(r / 1.2) / r; P[j] += X * u; P[j + 2] += Z * u;
      }
    }
    clay.normals(); flow(clay, c, R, x.cav && ax); laplace(clay, c, R, .02); clay.normals();
  },
  palma(clay, x) {
    const c = x.hit.p, R = x.R * 2.2, k = x.power * x.dt * 2 * x.soft, p = clay.pos, V0 = clay.volume();
    let top = 0; region(clay, c, R, (i, j) => { if (p[j + 1] > top) top = p[j + 1]; });
    const kk = k * sat((top - .45) / .5);
    for (let i = 0, j = 0; i < clay.nv; i++, j += 3) {
      const dx = p[j] - c[0], dz = p[j + 2] - c[2], q2 = dx * dx + dz * dz, s = q2 / (R * R), w = bell(s);
      const u = kk * R * R / 6 * (1 - (s < 1 ? (1 - s) ** 3 : 0)) / Math.max(q2, 1e-4);
      p[j] += dx * u; p[j + 2] += dz * u; p[j + 1] *= 1 - kk * w * (.25 + .75 * smooth(0, top, p[j + 1])) * 1.25;
      if (w > 0) tint(clay, i, 1, .4, .02 * w);
    }
    clay.spread(V0, c);
  },
  alisar(clay, x) {
    laplace(clay, x.hit.p, x.R, sat(x.power * x.dt * 26), x.hit.n);
    region(clay, x.hit.p, x.R, (i, j, a, b, c, w) => { tint(clay, i, 1, .22, .10 * w); });
    clay.normals(); flow(clay, x.hit.p, x.R * 1.2);
  },
  esponja(clay, x) {
    laplace(clay, x.hit.p, x.R * 1.2, sat(x.power * x.dt * 14), x.hit.n);
    region(clay, x.hit.p, x.R * 1.2, (i, j, a, b, c, w) => { tint(clay, i, 1, .12, .09 * w); tint(clay, i, 0, 1, .10 * w); });
    clay.normals(); flow(clay, x.hit.p, x.R * 1.2); x.wet();
  },
  anadir(clay, x) {
    const { p, n } = x.hit, v = x.power * x.dt * 2.6;
    region(clay, p, x.R, (i, j, a, b, c, w) => {
      const N = clay.nor, f = N[j] * n[0] + N[j + 1] * n[1] + N[j + 2] * n[2]; if (f < 0) return;
      const k = v * w * Math.min(1, f * 1.5) * (.8 + .4 * Math.sin(a * 5 + b * 4 + c * 6));
      clay.pos[j] += N[j] * k; clay.pos[j + 1] = Math.max(0, clay.pos[j + 1] + N[j + 1] * k); clay.pos[j + 2] += N[j + 2] * k; tint(clay, i, 1, .85, .1 * w); tint(clay, i, 2, 0, .2 * w);
    });
    clay.normals();
  },
  vaciador(clay, x) {
    const { p, n } = x.hit, t = clay.thickness(p, n); if (t < .3) return 'Aquí la pared ya es muy fina.';
    const R = x.R * .75, v = Math.min(x.power * x.dt * 1.9, (t - .25) * .3);
    region(clay, p, R, (i, j, a, b, c, w, d) => {
      const N = clay.nor; if (N[j] * n[0] + N[j + 1] * n[1] + N[j + 2] * n[2] < 0) return;
      const k = v * Math.sqrt(1 - d / (R * R)); clay.pos[j] -= n[0] * k; clay.pos[j + 1] = Math.max(0, clay.pos[j + 1] - n[1] * k); clay.pos[j + 2] -= n[2] * k; tint(clay, i, 1, .7, .15 * w); tint(clay, i, 2, 0, .3 * w);
    });
    laplace(clay, p, R * 1.3, .06, n); debt = 0; clay.normals();
  },
  palillo(clay, x) {
    const { p, n } = x.hit, R = Math.max(.32, x.R * .3), v = x.power * x.dt * 1.5 * Math.max(.35, x.soft);
    if (clay.thickness(p, n) < .2) return;
    region(clay, p, R * 2, (i, j, a, b, c, w, d) => {
      const N = clay.nor; if (N[j] * n[0] + N[j + 1] * n[1] + N[j + 2] * n[2] < -.1) return;
      const q = Math.sqrt(d) / R, k = q < 1 ? -(1 - q * q) : .32 * bell((q - 1.45) ** 2 * 5);
      move(clay, j, n[0] * k * v, n[1] * k * v, n[2] * k * v); tint(clay, i, 1, .15, .1 * w);
    });
    debt = 0; clay.normals();
  },
  costilla(clay, x) {
    const R = x.R * 1.5, { p, n } = plane(clay, x.hit.p, R, x.hit.n), k = sat(x.power * x.dt * 9);
    region(clay, x.hit.p, R, (i, j, a, b, c, w) => {
      const P = clay.pos, N = clay.nor; if (N[j] * n[0] + N[j + 1] * n[1] + N[j + 2] * n[2] < .2) return;
      const s = (P[j] - p[0]) * n[0] + (P[j + 1] - p[1]) * n[1] + (P[j + 2] - p[2]) * n[2];
      const r2 = (a * a + b * b + c * c) / (R * R), q = -(s) * k * w * .35 * (1 - r2); move(clay, j, n[0] * q, n[1] * q, n[2] * q); tint(clay, i, 1, 0, .14 * w);
    });
    laplace(clay, x.hit.p, R, sat(x.power * x.dt * 20), n); clay.normals(); flow(clay, x.hit.p, R);
  },
  raspador(clay, x) {
    const R = x.R * 1.3, { p, n } = plane(clay, x.hit.p, R, x.hit.n), k = sat(x.power * x.dt * 14), t = clay.thickness(x.hit.p, x.hit.n);
    if (t < .3) return 'Aquí la pared ya es muy fina.';
    region(clay, x.hit.p, R, (i, j, a, b, c, w) => {
      const P = clay.pos, N = clay.nor; if (N[j] * n[0] + N[j + 1] * n[1] + N[j + 2] * n[2] < .1) return;
      const s = (P[j] - p[0]) * n[0] + (P[j + 1] - p[1]) * n[1] + (P[j + 2] - p[2]) * n[2] + .03 * x.power;
      if (s > 0) { const q = -s * k * Math.min(1, w * 1.8); P[j] += n[0] * q; P[j + 1] = Math.max(0, P[j + 1] + n[1] * q); P[j + 2] += n[2] * q; tint(clay, i, 1, .8, .2 * w); tint(clay, i, 2, 0, .3 * w); }
    });
    clay.normals();
  },
  unir(clay, x) {
    laplace(clay, x.hit.p, x.R, sat(x.power * x.dt * 30), x.hit.n, { fill: true }); debt = 0;
    region(clay, x.hit.p, x.R, (i, j, a, b, c, w) => { tint(clay, i, 1, .35, .08 * w); tint(clay, i, 0, 1, .06 * w); }); clay.normals();
  },
  aguja(clay, x) {
    const { p, n } = x.hit, R = .24, v = x.power * x.dt * 2.2;
    region(clay, p, R, (i, j, a, b, c, w) => { const N = clay.nor; if (N[j] * n[0] + N[j + 1] * n[1] + N[j + 2] * n[2] < 0) return; const k = Math.min(v, .012) * w; clay.pos[j] -= n[0] * k; clay.pos[j + 1] = Math.max(0, clay.pos[j + 1] - n[1] * k); clay.pos[j + 2] -= n[2] * k; tint(clay, i, 1, 1, .5 * w); });
    clay.normals();
  },
  /** Pintura de borde nítido: se guarda la distancia al borde y el dibujo corta justo en la mitad. */
  pincel(clay, x) {
    const M = clay.mat, N = clay.nor, P = clay.pos, e = x.edge, { p, n } = x.hit, S = x.R * .8, f = FORMS[x.form], ring = x.form === 'franja', far = ring ? 1e9 : (S * 1.25 + 2 * e) ** 2; let t, u;
    if (f) { const up = Math.abs(n[1]) > .85 ? V.norm([p[0] - x.c[0] + 1e-4, 0, p[2] - x.c[1]]) : [0, 1, 0]; t = V.norm(V.mad(up, n, -V.dot(up, n))); u = V.cross(t, n); }
    for (let i = 0, j = 0; i < clay.nv; i++, j += 3) {
      const a = P[j] - p[0], b = P[j + 1] - p[1], c = P[j + 2] - p[2]; if (a * a + b * b + c * c > far) continue; let d;
      if (ring) { const rx = P[j] - x.c[0], rz = P[j + 2] - x.c[1], l = Math.hypot(rx, rz) || 1; if (Math.abs(n[1]) > .85) { if (N[j + 1] * n[1] < .3) continue; d = S * .4 - Math.abs(l - Math.hypot(p[0] - x.c[0], p[2] - x.c[1])); } else { const o = (N[j] * rx + N[j + 2] * rz) / l, h = n[0] * (p[0] - x.c[0]) + n[2] * (p[2] - x.c[1]); if (o * h < 0) continue; d = S * .4 - Math.abs(b); } }
      else { if (N[j] * n[0] + N[j + 1] * n[1] + N[j + 2] * n[2] < .05) continue; d = f ? f((a * u[0] + b * u[1] + c * u[2]) / S, (a * t[0] + b * t[1] + c * t[2]) / S) * S : S - Math.sqrt(a * a + b * b + c * c); }
      const w = sat(.5 + d / (2 * e)), m = i * 6; if (w <= 0) continue;
      if (!x.paint) { M[m + 2] = Math.min(M[m + 2], 1 - w); continue; }
      if (w > .5 || M[m + 2] <= .5) for (let h = 0; h < 3; h++) M[m + 3 + h] = x.paint[h]; if (w > M[m + 2]) M[m + 2] = w;
    }
    clay.moves++;
  }
};

/** Arrastrar con los dedos: el barro agarrado sigue al dedo. */
export class Grab {
  constructor(clay, hit, R, soft) {
    this.c = hit.p; this.R = R; this.soft = soft; this.last = [0, 0, 0]; this.set = []; this.clay = clay;
    const t = clay.thickness(hit.p, hit.n), c = V.mad(hit.p, hit.n, -Math.min(t / 2, R * .5)), Q = R * 1.35;
    region(clay, c, Q, (i, j, x, y, z, b) => { this.set.push(i, b); });
  }
  to(delta) {
    const k = Math.max(.12, this.soft), d = V.sub(V.mul(delta, k), this.last), L = V.len(d), s = L > .45 ? .45 / L : 1;
    for (let q = 0; q < this.set.length; q += 2) { const w = this.set[q + 1]; move(this.clay, this.set[q] * 3, d[0] * w * s, d[1] * w * s, d[2] * w * s); }
    this.last = V.mad(this.last, d, s); this.clay.normals(); flow(this.clay, V.add(this.c, this.last), this.R * 1.35);
  }
}

/** Rodillo entre dos listones: aplana hasta la altura guía y estira en la dirección del gesto. */
export function roll(clay, c, dir, guide, power, dist) {
  const p = clay.pos, W = 4.2, V0 = clay.volume(); let top = 0;
  for (let j = 0; j < p.length; j += 3) { const a = (p[j] - c[0]) * dir[0] + (p[j + 2] - c[2]) * dir[2]; if (Math.abs(a) < W * .5 && p[j + 1] > top) top = p[j + 1]; }
  if (top <= guide + .005) return true;
  const k = Math.min(.05 + .1 * power, 1 - guide / top) * Math.min(1, dist * 1.6);
  // Altura local del barro: lo que ya está a la medida de los listones no se toca
  const N = 64, T = new Float32Array(N * N), at = (x, z) => clamp(Math.floor(x + 32), 0, 63) + N * clamp(Math.floor(z + 32), 0, 63); let on = 0, sum = 0;
  for (let j = 0; j < p.length; j += 3) { const q = at(p[j], p[j + 2]); if (p[j + 1] > T[q]) T[q] = p[j + 1]; }
  const over = (x, z) => { let s = 0; for (const [u, v] of [[-.5, -.5], [.5, -.5], [-.5, .5], [.5, .5]]) s += sat((T[at(x + u, z + v)] - guide) / .12); return s / 4; };
  for (let j = 0; j < p.length; j += 3) { const a = Math.abs((p[j] - c[0]) * dir[0] + (p[j + 2] - c[2]) * dir[2]); if (a < W * .7) { sum++; on += over(p[j], p[j + 2]); } }
  const part = sum ? on / sum : 0;
  for (let i = 0, j = 0; i < clay.nv; i++, j += 3) {
    const a = (p[j] - c[0]) * dir[0] + (p[j + 2] - c[2]) * dir[2], q = clamp(a / W, -1, 1), w = bell(q * q);
    const f = over(p[j], p[j + 2]), u = k * part * W * (q - 2 * q ** 3 / 3 + q ** 5 / 5);
    p[j] += dir[0] * u; p[j + 2] += dir[2] * u; p[j + 1] *= 1 - k * w * f; if (p[j + 1] > guide) p[j + 1] += (guide - p[j + 1]) * w * .12 * power;
    if (w > .1) tint(clay, i, 1, .25, .05 * w);
  }
  clay.spread(V0, c); return false;
}

/** Une un churro (cadena de puntos) a la pieza. Devuelve nº de piezas. */
export function addCoil(clay, chains, r) {
  const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
  for (const c of chains) for (const q of c) for (let k = 0; k < 3; k++) { mn[k] = Math.min(mn[k], q[k] - r); mx[k] = Math.max(mx[k], q[k] + r); }
  const f = (x, y, z) => { let d = 1e9; for (const c of chains) d = Math.min(d, polyDist(c, x, y, z)); return d - r * (1 + .05 * Math.sin(x * 1.7 + z * 2.3) * Math.cos(y * 2 + z)); };
  if (!clay.nv) { const s = fromShape(f, mn, mx); clay.set(s.pos, s.idx, s.mat); return 1; }
  return clay.remesh(g => g.each(mn.map(v => v - .6), mx.map(v => v + .6), (i, x, y, z) => { const a = g.d[i], b = Math.max(-g.far, Math.min(g.far, f(x, y, z))); const v = smin(a, b, .16); if (b < a) g.near[i] = -1; g.d[i] = v; }), { min: mn, max: mx });
}

/** Corte con aguja: atraviesa el barro siguiendo el trazo visto desde la cámara. */
export function cutPath(clay, path, vp, w, h) {
  return clay.remesh(g => {
    const kerf = Math.max(.1, g.h * .85);
    g.each(g.o, [g.o[0] + g.nx * g.h, g.o[1] + g.ny * g.h, g.o[2] + g.nz * g.h], (i, x, y, z) => {
      if (g.d[i] > g.h) return;
      const W = vp[3] * x + vp[7] * y + vp[11] * z + vp[15], sx = ((vp[0] * x + vp[4] * y + vp[8] * z + vp[12]) / W * .5 + .5) * w, sy = (.5 - (vp[1] * x + vp[5] * y + vp[9] * z + vp[13]) / W * .5) * h;
      let m = 1e9; for (let q = 0; q + 1 < path.length; q++) { const a = path[q], b = path[q + 1], bx = b[0] - a[0], by = b[1] - a[1], t = sat(((sx - a[0]) * bx + (sy - a[1]) * by) / (bx * bx + by * by + 1e-6)), e = (sx - a[0] - bx * t) ** 2 + (sy - a[1] - by * t) ** 2; if (e < m) m = e; }
      const px = vp[5] === 0 ? 1 : Math.hypot(vp[1], vp[5], vp[9]) * h * .5 / W; // píxeles por cm a esa profundidad
      const s = kerf - Math.sqrt(m) / px; if (s > g.d[i]) { g.d[i] = Math.min(s, g.far); if (s > -g.h) g.near[i] = g.near[i]; }
    });
  });
}
/** Alambre: corta por el plano (p,n). mode 'quitar' elimina el lado menor; 'separar' deja las dos partes. */
export function cutPlane(clay, p, n, mode) {
  let side = 1;
  if (mode === 'quitar') { let a = 0, b = 0; for (let i = 0; i < clay.nv; i++) { const j = i * 3, s = (clay.pos[j] - p[0]) * n[0] + (clay.pos[j + 1] - p[1]) * n[1] + (clay.pos[j + 2] - p[2]) * n[2]; if (s > 0) a += clay.area[i]; else b += clay.area[i]; } if (!a || !b) return 0; side = a < b ? 1 : -1; }
  return clay.remesh(g => { const kerf = g.h * .85;
    g.each(g.o, [g.o[0] + g.nx * g.h, g.o[1] + g.ny * g.h, g.o[2] + g.nz * g.h], (i, x, y, z) => {
      const s = (x - p[0]) * n[0] + (y - p[1]) * n[1] + (z - p[2]) * n[2], v = mode === 'quitar' ? s * side : kerf - Math.abs(s);
      if (v > g.d[i]) g.d[i] = Math.min(v, g.far);
    }); });
}

/** Transformaciones de una pieza suelta. */
export class Piece {
  constructor(clay, v) {
    const { label } = clay.pieces(), L = label[v]; this.clay = clay; this.ids = [];
    for (let i = 0; i < clay.nv; i++) if (label[i] === L) this.ids.push(i);
    this.orig = new Float32Array(this.ids.length * 3); this.ids.forEach((i, k) => { for (let c = 0; c < 3; c++) this.orig[k * 3 + c] = clay.pos[i * 3 + c]; });
    const o = this.orig, m = [0, 0, 0], mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9], n = this.ids.length;
    for (let k = 0; k < o.length; k++) { m[k % 3] += o[k] / n; mn[k % 3] = Math.min(mn[k % 3], o[k]); mx[k % 3] = Math.max(mx[k % 3], o[k]); }
    this.c = m; this.min = mn; this.max = mx;
    // Ejes principales en planta
    let xx = 0, zz = 0, xz = 0; for (let k = 0; k < o.length; k += 3) { const x = o[k] - m[0], z = o[k + 2] - m[2]; xx += x * x; zz += z * z; xz += x * z; }
    const a = .5 * Math.atan2(2 * xz, xx - zz); this.long = [Math.cos(a), 0, Math.sin(a)];
    let l0 = 1e9, l1 = -1e9, s0 = 1e9, s1 = -1e9; for (let k = 0; k < o.length; k += 3) { const x = o[k] - m[0], z = o[k + 2] - m[2], u = x * this.long[0] + z * this.long[2], t = -x * this.long[2] + z * this.long[0]; l0 = Math.min(l0, u); l1 = Math.max(l1, u); s0 = Math.min(s0, t); s1 = Math.max(s1, t); }
    this.len = l1 - l0; this.mid = (l0 + l1) / 2; this.wid = s1 - s0; this.midS = (s0 + s1) / 2; this.lying = (mx[1] - mn[1]) < this.wid;
  }
  apply(f) { const o = this.orig, p = this.clay.pos; let low = 1e9; const out = new Float32Array(o.length); for (let k = 0; k < o.length; k += 3) { const q = f(o[k], o[k + 1], o[k + 2]); out[k] = q[0]; out[k + 1] = q[1]; out[k + 2] = q[2]; low = Math.min(low, q[1]); } const up = low < 0 ? -low : 0; this.ids.forEach((i, k) => { p[i * 3] = out[k * 3]; p[i * 3 + 1] = out[k * 3 + 1] + up; p[i * 3 + 2] = out[k * 3 + 2]; }); this.clay.normals(); }
  move(d) { this.apply((x, y, z) => [x + d[0], y + d[1], z + d[2]]); }
  spin(a) { const c = Math.cos(a), s = Math.sin(a), m = this.c; this.apply((x, y, z) => { x -= m[0]; z -= m[2]; return [m[0] + x * c - z * s, y, m[2] + x * s + z * c]; }); }
  /** Pone en pie (o tumba) girando 90° sobre su eje largo. */
  stand() { const L = this.long, S = [-L[2], 0, L[0]], m = [this.c[0], (this.min[1] + this.max[1]) / 2, this.c[2]]; this.apply((x, y, z) => { x -= m[0]; y -= m[1]; z -= m[2]; const u = x * L[0] + z * L[2], s = x * S[0] + z * S[2]; return [m[0] + L[0] * u - S[0] * y, s + this.wid / 2 + 0, m[2] + L[2] * u - S[2] * y]; }); this.drop(); }
  drop() { let lo = 1e9; const p = this.clay.pos; for (const i of this.ids) lo = Math.min(lo, p[i * 3 + 1]); for (const i of this.ids) p[i * 3 + 1] -= lo; this.clay.normals(); }
  /** Curva la pieza a lo largo de su eje. a = fracción de vuelta (-1..1). */
  bend(a) {
    a = clamp(a, -1.03, 1.03); if (Math.abs(a) < .01) return this.apply((x, y, z) => [x, y, z]);
    const K = a * 2 * Math.PI / this.len, L = this.long, S = [-L[2], 0, L[0]], m = this.c, my = (this.min[1] + this.max[1]) / 2;
    this.apply((x, y, z) => {
      const X = x - m[0], Z = z - m[2], u = X * L[0] + Z * L[2] - this.mid, s = X * S[0] + Z * S[2] - this.midS, t = this.lying ? y - my : s, R = 1 / K;
      const nu = (R - t) * Math.sin(K * u) + this.mid, nt = R - (R - t) * Math.cos(K * u);
      return this.lying ? [m[0] + L[0] * nu + S[0] * (s + this.midS), my + nt, m[2] + L[2] * nu + S[2] * (s + this.midS)] : [m[0] + L[0] * nu + S[0] * (nt + this.midS), y, m[2] + L[2] * nu + S[2] * (nt + this.midS)];
    });
  }
}
