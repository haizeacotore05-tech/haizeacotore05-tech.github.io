// Campo de distancias: convierte la malla en volumen, aplica uniones y cortes, y vuelve a mallar.
// Convenio: negativo dentro del barro, positivo fuera.

export class Grid {
  constructor(min, max, h) {
    this.h = h;
    this.o = [min[0] - 2.5 * h, min[1] - 2.5 * h, min[2] - 2.5 * h];
    this.nx = Math.ceil((max[0] - min[0]) / h) + 6;
    this.ny = Math.ceil((max[1] - min[1]) / h) + 6;
    this.nz = Math.ceil((max[2] - min[2]) / h) + 6;
    this.n = this.nx * this.ny * this.nz;
    this.far = 3 * h;
    this.d = new Float32Array(this.n).fill(this.far);
    this.near = new Int32Array(this.n).fill(-1);
  }
  /** Recorre los vóxeles de una caja. fn(índice, x, y, z) */
  each(min, max, fn) {
    const { nx, ny, nz, h, o } = this;
    const a = i => Math.max(0, Math.floor((min[i] - o[i]) / h)), b = (i, n) => Math.min(n - 1, Math.ceil((max[i] - o[i]) / h));
    const x0 = a(0), x1 = b(0, nx), y0 = a(1), y1 = b(1, ny), z0 = a(2), z1 = b(2, nz);
    for (let z = z0; z <= z1; z++) for (let y = y0; y <= y1; y++) {
      let i = x0 + nx * (y + ny * z);
      for (let x = x0; x <= x1; x++, i++) fn(i, o[0] + x * h, o[1] + y * h, o[2] + z * h);
    }
  }
}

/** Tamaño de celda para que la malla resultante ronde `target` vértices. */
export function cellFor(area, min, max, target) {
  let h = Math.min(.3, Math.max(.085, Math.sqrt(area * 1.25 / target)));
  const vol = k => ((max[0] - min[0]) / k + 6) * ((max[1] - min[1]) / k + 6) * ((max[2] - min[2]) / k + 6);
  while (vol(h) > 3.4e6) h *= 1.06;
  return h;
}

/** Voxeliza una malla cerrada (admite varias piezas solapadas: se unen). */
export function voxelize(pos, idx, g) {
  const { nx, ny, nz, h, o, d, near } = g, band = 1.75 * h, inv = 1 / h;
  const wind = new Int8Array(g.n);
  const d2 = new Float32Array(g.n).fill(1e9);
  const jx = 1.234e-4 * h, jz = 2.711e-4 * h; // evita rayos que pasen justo por un vértice
  for (let t = 0; t < idx.length; t += 3) {
    const a = idx[t] * 3, b = idx[t + 1] * 3, c = idx[t + 2] * 3;
    const ax = pos[a], ay = pos[a + 1], az = pos[a + 2], bx = pos[b], by = pos[b + 1], bz = pos[b + 2], cx = pos[c], cy = pos[c + 1], cz = pos[c + 2];
    const mnx = Math.min(ax, bx, cx), mxx = Math.max(ax, bx, cx), mny = Math.min(ay, by, cy), mxy = Math.max(ay, by, cy), mnz = Math.min(az, bz, cz), mxz = Math.max(az, bz, cz);
    // Distancia exacta a los vóxeles vecinos
    const abx = bx - ax, aby = by - ay, abz = bz - az, acx = cx - ax, acy = cy - ay, acz = cz - az;
    const x0 = Math.max(0, Math.ceil((mnx - band - o[0]) * inv)), x1 = Math.min(nx - 1, Math.floor((mxx + band - o[0]) * inv));
    const y0 = Math.max(0, Math.ceil((mny - band - o[1]) * inv)), y1 = Math.min(ny - 1, Math.floor((mxy + band - o[1]) * inv));
    const z0 = Math.max(0, Math.ceil((mnz - band - o[2]) * inv)), z1 = Math.min(nz - 1, Math.floor((mxz + band - o[2]) * inv));
    for (let z = z0; z <= z1; z++) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const px = o[0] + x * h, py = o[1] + y * h, pz = o[2] + z * h;
      const apx = px - ax, apy = py - ay, apz = pz - az;
      const d1 = abx * apx + aby * apy + abz * apz, dd2 = acx * apx + acy * apy + acz * apz;
      let qx, qy, qz;
      if (d1 <= 0 && dd2 <= 0) { qx = ax; qy = ay; qz = az; }
      else {
        const bpx = px - bx, bpy = py - by, bpz = pz - bz;
        const d3 = abx * bpx + aby * bpy + abz * bpz, d4 = acx * bpx + acy * bpy + acz * bpz;
        if (d3 >= 0 && d4 <= d3) { qx = bx; qy = by; qz = bz; }
        else {
          const vc = d1 * d4 - d3 * dd2;
          if (vc <= 0 && d1 >= 0 && d3 <= 0) { const v = d1 / (d1 - d3); qx = ax + v * abx; qy = ay + v * aby; qz = az + v * abz; }
          else {
            const cpx = px - cx, cpy = py - cy, cpz = pz - cz;
            const d5 = abx * cpx + aby * cpy + abz * cpz, d6 = acx * cpx + acy * cpy + acz * cpz;
            if (d6 >= 0 && d5 <= d6) { qx = cx; qy = cy; qz = cz; }
            else {
              const vb = d5 * dd2 - d1 * d6;
              if (vb <= 0 && dd2 >= 0 && d6 <= 0) { const w = dd2 / (dd2 - d6); qx = ax + w * acx; qy = ay + w * acy; qz = az + w * acz; }
              else {
                const va = d3 * d6 - d5 * d4;
                if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) { const w = (d4 - d3) / ((d4 - d3) + (d5 - d6)); qx = bx + w * (cx - bx); qy = by + w * (cy - by); qz = bz + w * (cz - bz); }
                else { const k = 1 / (va + vb + vc), v = vb * k, w = vc * k; qx = ax + abx * v + acx * w; qy = ay + aby * v + acy * w; qz = az + abz * v + acz * w; }
              }
            }
          }
        }
      }
      const e = (px - qx) ** 2 + (py - qy) ** 2 + (pz - qz) ** 2, i = x + nx * (y + ny * z);
      if (e < d2[i]) { d2[i] = e; near[i] = t; }
    }
    // Cruces de rayos verticales: número de vueltas con signo
    const cr = (bx - ax) * (cz - az) - (bz - az) * (cx - ax);
    if (cr === 0) continue;
    const sgn = cr > 0 ? 1 : -1;
    const X0 = Math.max(0, Math.ceil((mnx - o[0] - jx) * inv)), X1 = Math.min(nx - 1, Math.floor((mxx - o[0] - jx) * inv));
    const Z0 = Math.max(0, Math.ceil((mnz - o[2] - jz) * inv)), Z1 = Math.min(nz - 1, Math.floor((mxz - o[2] - jz) * inv));
    for (let z = Z0; z <= Z1; z++) for (let x = X0; x <= X1; x++) {
      const px = o[0] + x * h + jx, pz = o[2] + z * h + jz;
      const e0 = edge(ax, az, bx, bz, px, pz) * sgn, e1 = edge(bx, bz, cx, cz, px, pz) * sgn, e2 = edge(cx, cz, ax, az, px, pz) * sgn;
      if (e0 < 0 || e1 < 0 || e2 < 0) continue;
      const s = e0 + e1 + e2; if (!s) continue;
      const y = (e1 * ay + e2 * by + e0 * cy) / s;
      const j = Math.max(0, Math.ceil((y - o[1]) * inv));
      if (j < ny) wind[x + nx * (j + ny * z)] += sgn;
    }
  }
  for (let z = 0; z < nz; z++) for (let x = 0; x < nx; x++) {
    let w = 0;
    for (let y = 0; y < ny; y++) {
      const i = x + nx * (y + ny * z); w += wind[i];
      const v = Math.min(g.far, Math.sqrt(d2[i]));
      d[i] = w > 0 ? -v : v;
    }
  }
}
// Función de arista antisimétrica exacta: dos triángulos vecinos nunca discrepan.
function edge(ax, az, bx, bz, px, pz) {
  if (ax < bx || (ax === bx && az < bz)) return (bx - ax) * (pz - az) - (bz - az) * (px - ax);
  return -((ax - bx) * (pz - bz) - (az - bz) * (px - bx));
}

/** Superficie suave (surface nets). mat: función(triángulo cercano, salida, offset) para heredar el acabado. */
export function surfaceNets(g, matOf) {
  const { nx, ny, nz, h, o, d, near } = g, sxy = nx * ny;
  const cell = new Int32Array(g.n).fill(-1);
  let P = new Float32Array(30000), m = new Float32Array(60000), nv = 0;
  for (let z = 0; z < nz - 1; z++) for (let y = 0; y < ny - 1; y++) for (let x = 0; x < nx - 1; x++) {
    const i = x + nx * y + sxy * z;
    const a = d[i], b = d[i + 1], c = d[i + nx], e = d[i + nx + 1], a2 = d[i + sxy], b2 = d[i + sxy + 1], c2 = d[i + sxy + nx], e2 = d[i + sxy + nx + 1];
    const k = (a < 0) + (b < 0) + (c < 0) + (e < 0) + (a2 < 0) + (b2 < 0) + (c2 < 0) + (e2 < 0);
    if (k === 0 || k === 8) continue;
    let sx = 0, sy = 0, sz = 0, n = 0;
    const X = (p, q, yy, zz) => { if ((p < 0) !== (q < 0)) { sx += p / (p - q); sy += yy; sz += zz; n++; } };
    const Y = (p, q, xx, zz) => { if ((p < 0) !== (q < 0)) { sy += p / (p - q); sx += xx; sz += zz; n++; } };
    const Z = (p, q, xx, yy) => { if ((p < 0) !== (q < 0)) { sz += p / (p - q); sx += xx; sy += yy; n++; } };
    X(a, b, 0, 0); X(c, e, 1, 0); X(a2, b2, 0, 1); X(c2, e2, 1, 1);
    Y(a, c, 0, 0); Y(b, e, 1, 0); Y(a2, c2, 0, 1); Y(b2, e2, 1, 1);
    Z(a, a2, 0, 0); Z(b, b2, 1, 0); Z(c, c2, 0, 1); Z(e, e2, 1, 1);
    if (nv * 3 + 3 > P.length) { const q = new Float32Array(P.length * 2); q.set(P); P = q; const r = new Float32Array(m.length * 2); r.set(m); m = r; }
    P[nv * 3] = o[0] + (x + sx / n) * h; P[nv * 3 + 1] = Math.max(0, o[1] + (y + sy / n) * h); P[nv * 3 + 2] = o[2] + (z + sz / n) * h;
    let best = 1e9, bt = -1;
    for (const j of [i, i + 1, i + nx, i + nx + 1, i + sxy, i + sxy + 1, i + sxy + nx, i + sxy + nx + 1]) { const v = Math.abs(d[j]); if (v < best) { best = v; bt = near[j]; } }
    matOf(bt, m, nv * 6);
    cell[i] = nv++;
  }
  let I = new Uint32Array(nv * 7), ni = 0;
  const quad = (p, q, r, s, flip) => {
    if (p < 0 || q < 0 || r < 0 || s < 0) return;
    if (ni + 6 > I.length) { const t = new Uint32Array(I.length * 2); t.set(I); I = t; }
    if (flip) { I[ni++] = p; I[ni++] = r; I[ni++] = q; I[ni++] = p; I[ni++] = s; I[ni++] = r; }
    else { I[ni++] = p; I[ni++] = q; I[ni++] = r; I[ni++] = p; I[ni++] = r; I[ni++] = s; }
  };
  for (let z = 1; z < nz - 1; z++) for (let y = 1; y < ny - 1; y++) for (let x = 1; x < nx - 1; x++) {
    const i = x + nx * y + sxy * z, s = d[i] < 0;
    if (s !== d[i + 1] < 0) quad(cell[i - nx - sxy], cell[i - sxy], cell[i], cell[i - nx], !s);
    if (s !== d[i + nx] < 0) quad(cell[i - 1 - sxy], cell[i - 1], cell[i], cell[i - sxy], !s);
    if (s !== d[i + sxy] < 0) quad(cell[i - 1 - nx], cell[i - nx], cell[i], cell[i - 1], !s);
  }
  return { pos: P.slice(0, nv * 3), idx: I.slice(0, ni), mat: m.slice(0, nv * 6) };
}

export const smin = (a, b, k) => { const e = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - e * e * k * .25; };

/** Distancia a una cadena de cápsulas (churro). */
export function polyDist(pts, x, y, z) {
  let m = 1e9;
  for (let i = 0; i + 1 < pts.length; i++) {
    const a = pts[i], b = pts[i + 1], bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], px = x - a[0], py = y - a[1], pz = z - a[2];
    const t = Math.min(1, Math.max(0, (px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz + 1e-9)));
    const e = (px - bx * t) ** 2 + (py - by * t) ** 2 + (pz - bz * t) ** 2; if (e < m) m = e;
  }
  return Math.sqrt(m);
}
