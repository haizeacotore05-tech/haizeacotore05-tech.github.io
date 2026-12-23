// Torno: el barro es un perfil (r, y) que gira. Todas las operaciones conservan el volumen.
import { clamp, sat, smooth, bell } from './math.js';

const SEG = 128;
export class Wheel {
  constructor(grams, rho) {
    this.V = grams / rho; this.angle = 0; this.speed = .75; this.ecc = .75; this.ph = Math.random() * 6; this.rings = 0; this.vr = 0;
    const n = 90, k = Math.cbrt(this.V / (Math.PI * .78)), P = [[0, 0]];
    for (let i = 1; i < 12; i++) P.push([k * .93 * i / 12, 0]);
    for (let i = 0; i <= n; i++) { const a = -.42 + (Math.PI / 2 + .42) * i / n, c = Math.cos(a), s = (Math.sin(a) - Math.sin(-.42)) / (1 - Math.sin(-.42)); P.push([k * 1.03 * Math.pow(Math.max(0, c), .8), k * 1.05 * s]); }
    P[P.length - 1][0] = 0;
    this.P = P.map(p => [p[0], p[1], .5, .5, 0, 0]);
    const f = Math.cbrt(this.V / this.volume()); for (const p of this.P) { p[0] *= f; p[1] *= f; } this.tidy();
  }
  copy() { return { V: this.V, ecc: this.ecc, rings: this.rings, ph: this.ph, P: this.P.map(p => p.slice()) }; }
  load(s) { this.V = s.V; this.ecc = s.ecc; this.rings = s.rings; this.ph = s.ph; this.P = s.P.map(p => p.slice()); }
  volume(b = -1) { // volumen por encima de y=b
    let v = 0; const P = this.P;
    for (let i = 0; i + 1 < P.length; i++) { let [r1, y1] = P[i], [r2, y2] = P[i + 1]; if (y1 <= b && y2 <= b) continue; if (y1 < b) { r1 += (r2 - r1) * (b - y1) / (y2 - y1); y1 = b; } if (y2 < b) { r2 += (r1 - r2) * (b - y2) / (y1 - y2); y2 = b; } v += Math.PI / 3 * (y2 - y1) * (r1 * r1 + r1 * r2 + r2 * r2); }
    return v;
  }
  get rim() { let k = 0; this.P.forEach((p, i) => { if (p[1] > this.P[k][1] + 1e-6) k = i; }); return k; }
  get height() { return this.P[this.rim][1]; }
  get floor() { return this.P[this.P.length - 1][1]; }
  get open() { return this.height - this.floor > .5; }
  get radius() { return Math.max(...this.P.map(p => p[0])); }
  /** Radios [interior, exterior] a la altura y. */
  wall(y) {
    const P = this.P, k = this.rim; let o = 0, n = 0;
    for (let i = 0; i + 1 < P.length; i++) { const a = P[i], b = P[i + 1]; if ((a[1] <= y) === (b[1] <= y)) continue; const r = a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]); if (i < k) o = Math.max(o, r); else n = Math.max(n, r); }
    return [Math.min(n, o), o];
  }
  /** Reajusta la altura por encima de b para que el volumen no cambie. */
  keep(b) { const above = this.volume(b), below = this.volume() - above; if (above < 1) return; const s = clamp((this.V - below) / above, .97, 1.03); for (const p of this.P) if (p[1] > b) p[1] = b + (p[1] - b) * s; }
  tidy() {
    const P = this.P, out = [P[0]]; let L = 0; for (let i = 1; i < P.length; i++) L += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]);
    const g = clamp(L / 250, .13, .3);
    for (let i = 1; i < P.length; i++) { const a = out[out.length - 1], b = P[i], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (d < g * .4 && i < P.length - 1) continue;
      if (d > g * 1.35) { const n = Math.ceil(d / g); for (let q = 1; q < n; q++) { const t = q / n; out.push(a.map((v, c) => v + (b[c] - v) * t)); } }
      out.push(b); }
    out[0][0] = 0; out[0][1] = 0; out[out.length - 1][0] = 0;
    for (let i = 1; i < out.length - 1; i++) { out[i][0] = Math.max(.02, out[i][0]); out[i][1] = Math.max(0, out[i][1]); }
    this.P = out;
  }
  soften(k, wf) { const P = this.P, m = P.map(p => [p[0], p[1]]); for (let i = 1; i < P.length - 1; i++) { if (m[i][1] < .02) continue; const w = k * (wf ? wf(P[i]) : 1); if (w > 0) { P[i][0] += ((m[i - 1][0] + m[i + 1][0]) / 2 - m[i][0]) * w; P[i][1] += ((m[i - 1][1] + m[i + 1][1]) / 2 - m[i][1]) * w; } }
    const n = P.length; if (n > 3) { const w = wf ? wf(P[n - 1]) : 1; P[n - 1][1] += (P[n - 2][1] - P[n - 1][1]) * k * w; } }

  /** Un instante de trabajo. r,y: posición del dedo; dr,dy: su movimiento. */
  work(tool, { r, y, dr, dy, power, dt, R, soft, base, water }) {
    const P = this.P; let msg = null; const H = this.height, fl = this.floor, grip = this.speed > .08;
    if (!grip) return 'El torno está parado.';
    dr = clamp(dr, -.25, .25); dy = clamp(dy, -.35, .35);
    const wob = (lim, k) => { if (this.ecc > lim) { this.ecc = Math.min(1.6, this.ecc + dt * k * this.ecc); return true; } };
    if (tool === 'centrar') {
      this.ecc *= Math.exp(-dt * 1.15 * power * (.5 + this.speed) * (water > .25 ? 1 : .5));
      if (!this.open) { const s = clamp(1 + dy * .1 * (.4 + power), .97, 1.03); for (const p of P) { p[1] *= s; p[0] /= Math.sqrt(s); } this.soften(.12); this.keep(0); }
      this.paint(y, 3, .3, .25);
    }
    else if (tool === 'abrir') {
      const ro = Math.max(1.1, R * .75), target = Math.max(.35, base);
      if (r < ro * 1.2 || !this.open) {
        for (const p of P) { const q = (p[0] / ro) ** 2; if (q < 1 && p[1] > target) p[1] = Math.max(target, p[1] - power * dt * 5.5 * soft * bell(q) * sat((p[1] - target) / .5)); }
        const e = (this.V - this.volume()) / this.V; for (const p of P) if (p[1] > .02) p[0] *= 1 + e * .3 * smooth(0, 1, p[0] / ro); this.keep(this.open ? this.floor : 0);
        if (fl <= target + .05 && this.open) msg = 'Listo el fondo. Ahora arrastra hacia fuera para ensanchar.';
      }
      if (dr > 0 && this.open) {
        const top = Math.max(H, 1);
        for (const p of P) { if (p[1] <= .02) continue; const near = p[0] <= r ? sat(p[0] / Math.max(.6, r)) : Math.max(.55, Math.exp(-(p[0] - r) * .4)); p[0] += dr * near * (.45 + .55 * sat(p[1] / 1.5)) * soft; }
        for (const p of P) if (p[0] < r - .3 && p[1] < fl + 1.6 && p[1] > fl) p[1] += (Math.max(fl, target) - p[1]) * .25;
        this.keep(Math.min(this.floor + .2, top - .5));
      }
      this.soften(.05); if (wob(.22, .6)) msg = 'Sigue descentrado: la pared saldrá desigual. Mejor centra primero.';
      this.paint(y, 2.5, .45, .2);
    }
    else if (tool === 'subir') {
      if (!this.open) return 'Primero haz el hueco.';
      const yc = clamp(y, fl + .2, H), W = Math.max(.9, R * .8); const k0 = this.rim, tmin = .32;
      const [ri, ro] = this.wall(clamp(yc, fl + .15, H - .15)), t = ro - ri;
      const up = dy > 0 ? 1 : .35, k = power * soft * dt * 1.05 * up * sat((t - tmin) / .4);
      P.forEach((p, i) => { if (p[1] < fl * .6) return; const w = bell(((p[1] - yc) / (W * (p[1] > yc ? 1 : 1.6))) ** 2) * sat((p[1] - fl * .6) / .7); if (!w) return; const [a, b] = this.wall(Math.min(p[1], H - .06)); if (!a) return; const m = (a + b) / 2; p[0] += (m - p[0]) * k * w; p[0] += dr * .35 * w * soft; });
      this.keep(clamp(yc - W, fl, H - .6)); this.soften(.03, p => p[1] > H - .5 ? 1 : .35);
      this.rings = Math.min(1, this.rings + dt * .5); this.paint(yc, W, .75, .3);
      if (t < .38) msg = 'Aquí la pared ya es muy fina.';
      
      if (wob(.22, .5)) msg = 'La pared baila: la pieza no estaba centrada.';
    }
    else if (tool === 'forma') {
      const yc = clamp(y, 0, H), W = Math.max(1.3, R * 1.25);
      const [ri, ro] = this.wall(clamp(yc, .1, H - .12)); if (!ro) return;
      const lim = dr * soft * (.5 + power), mid = this.open && ri > 0 ? (ri + ro) / 2 : ro;
      for (const p of P) {
        if (p[1] < .02) continue; const a = (p[1] - yc) / W, w = (p[1] > yc && H - yc < W ? 1 : bell(a * a)) * sat(p[1] / .9); if (!w) continue;
        if (this.open && p[1] < fl + .02 && p[0] < ri * .8) continue;
        const f = sat(p[0] / Math.max(.5, mid)), nr = Math.max(.35, mid + lim * w * f), off = p[0] - mid; p[0] = Math.max(.12, this.open ? p[0] + (nr - mid) - off * (1 - clamp(mid / nr, .96, 1.04)) * w : p[0] + (nr - mid) * f);
      }
      this.keep(this.open ? fl + .1 : 0); this.soften(.05); this.paint(yc, W, .5, .15); if (wob(.3, .3)) msg = 'La pared baila: la pieza no estaba centrada.';
    }
    else if (tool === 'costilla' || tool === 'esponja') {
      const s = tool === 'esponja', W = R * (s ? 1 : 1.6); for (let q = 0; q < (s ? 2 : 6); q++) this.soften(.5 * power, p => bell(((p[1] - y) ** 2 + (p[0] - r) ** 2 * .3) / (W * W)));
      this.keep(this.open ? fl + .1 : 0); this.paint(y, W, s ? .15 : 0, s ? .9 : .1, .16);
      if (!s) this.ecc *= Math.exp(-dt * .25 * power);
    }
    else if (tool === 'retornear') {
      const W = Math.max(.35, R * .35); const [a, b] = this.wall(clamp(y, .1, H - .1)), inner = this.open && r < (a + b) / 2, t = b - a;
      if (this.open && y > fl && t < .36) return 'Para: ahí quedan menos de 4 mm de pared.';
      const k = this.rim, cut = power * dt * 1.1;
      P.forEach((p, i) => { if ((i > k) !== inner || p[1] < 0) return; const w = bell(((p[1] - y) / W) ** 2); if (w && p[0] > .8) p[0] += (inner ? 1 : -1) * cut * w; });
      // pie: la base en contacto con el torno se recorta con la pared
      if (!inner && y < 1.2) { const e = this.wall(.12)[1]; for (const p of P) if (p[1] < .02 && p[0] > e) p[0] = e; }
      this.soften(.04); this.V = this.volume(); this.paint(y, W, .35, .02);
    }
    else if (tool === 'aguja') {
      if (y > H - .1 || y < fl + .4) return 'Apunta un poco por debajo del borde para igualarlo.';
      const out = []; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[i + 1]; if (p[1] <= y) out.push(p); if (q && (p[1] <= y) !== (q[1] <= y)) { const t = (y - p[1]) / (q[1] - p[1]); out.push(p.map((v, c) => v + (q[c] - v) * t)); } }
      this.P = out; this.tidy(); this.V = this.volume(); this.ecc *= .9; return 'Borde igualado. Redondéalo con la esponja.';
    }
    this.tidy(); return msg;
  }
  paint(y, W, rough, wet, k = .1) { for (const p of this.P) { const w = bell(((p[1] - y) / W) ** 2) * k; p[3] += (rough - p[3]) * w; p[2] += (Math.min(1, p[2] + wet) - p[2]) * w; } }
  /** Hundimiento por gravedad alrededor de la altura yw. */
  slump(yw, k) { const H = this.height; for (const p of this.P) { if (p[1] < .05) continue; const w = bell(((p[1] - yw) / 2.2) ** 2), above = p[1] > yw ? 1 : p[1] / yw; p[0] *= 1 + k * .5 * w + (p[1] > yw ? k * .25 * (p[1] - yw) / H : 0); p[1] *= 1 - k * above * .6; } this.keep(this.open ? this.floor : 0); this.tidy(); this.ecc = Math.min(1.2, this.ecc + k * .8); }
  scale(s) { for (const p of this.P) { p[0] *= s; p[1] *= s; } this.V *= s ** 3; }

  /** Vuelca el perfil en la malla 3D. */
  build(clay) {
    this.ecc = 0; // en la app el barro siempre está centrado
    const P = this.P, n = P.length, H = Math.max(1, this.height), nv = n * SEG, e = this.ecc;
    if (clay.wheelN !== n || clay.pos.length !== nv * 3) {
      const I = new Uint32Array((n - 1) * SEG * 6); let q = 0;
      for (let i = 0; i + 1 < n; i++) for (let s = 0; s < SEG; s++) { const a = i * SEG + s, b = i * SEG + (s + 1) % SEG, c = a + SEG, d = b + SEG; I[q++] = a; I[q++] = c; I[q++] = b; I[q++] = b; I[q++] = c; I[q++] = d; }
      clay.pos = new Float32Array(nv * 3); clay.nor = new Float32Array(nv * 3); clay.mat = new Float32Array(nv * 6); clay.area = new Float32Array(nv); clay.idx = I; clay.nv = nv; clay.wheelN = n; clay.adj = null; clay.topo++;
    }
    const { pos, nor, mat } = clay;
    for (let i = 0; i < n; i++) {
      const p = P[i], a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)]; let tx = b[0] - a[0], ty = b[1] - a[1]; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l; if (i === 0) { tx = 1; ty = 0; } if (i === n - 1) { tx = -1; ty = 0; }
      const up = p[1] / H, cx = e * Math.cos(this.ph) * (.25 + .75 * up) * .55, cz = e * Math.sin(this.ph) * (.25 + .75 * up) * .55;
      for (let s = 0; s < SEG; s++) {
        const t = s / SEG * 6.2831853, c = Math.cos(t), z = Math.sin(t), k = i * SEG + s, j = k * 3, r = p[0] * (1 + e * .035 * Math.cos(2 * t + this.ph * 2) * up);
        pos[j] = cx * sat(p[0]) + r * c; pos[j + 1] = p[1] * (1 + e * .03 * Math.cos(t + this.ph) * up); pos[j + 2] = cz * sat(p[0]) + r * z;
        nor[j] = ty * c; nor[j + 1] = -tx; nor[j + 2] = ty * z; const m = k * 6; mat[m] = p[2]; mat[m + 1] = p[3];
      }
    }
    clay.moves++;
  }
}
