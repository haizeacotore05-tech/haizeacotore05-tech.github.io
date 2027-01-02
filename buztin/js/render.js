// Dibujo del taller. Solo repinta cuando algo cambia.
import { V, M, clamp } from './math.js';
import * as S from './shaders.js';
import { shelfImage, buildProps } from './props.js';

const prog = (gl, vs, fs) => {
  const p = gl.createProgram();
  for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); }
  gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n.replace('[0]', '')] = gl.getUniformLocation(p, n); }
  return { p, u };
};
const TOP = 44, TOPH = 48; // mapa cenital: lado y altura en cm

export class Renderer {
  constructor(canvas, low) {
    const gl = this.gl = canvas.getContext('webgl2', { antialias: true, alpha: false, preserveDrawingBuffer: false, powerPreference: 'high-performance' });
    if (!gl) throw new Error('webgl2');
    this.canvas = canvas; this.scale = 1; this.cam = { az: .5, el: .33, dist: 34, tx: 0, ty: 4, tz: 0, fov: .56 }; this.meshes = {}; this.low = low; this.shift = [0, 0];
    this.main = prog(gl, S.VS, S.FS); this.bg = prog(gl, S.BG_VS, S.BG_FS); this.depth = prog(gl, S.DEPTH_VS, S.DEPTH_FS);
    this.sun = this.fbo(low ? 1024 : 2048, true); this.top = this.fbo(512, false); this.noise(); this.empty = gl.createVertexArray();
    const L = V.norm([-.58, .62, .53]); this.sunM = M.mul(M.ortho(25, 1, 110), M.look(V.mad([0, 7, 0], L, 55), [0, 7, 0], [0, 1, 0]));
    // Vista cenital: u crece con x, v con z, profundidad 0 a 42 cm y 1 a -6 cm
    this.topM = new Float32Array([2 / TOP, 0, 0, 0, 0, 0, -2 / TOPH, 0, 0, 2 / TOP, 0, 0, 0, 0, 1 - 12 / TOPH, 1]);
    const t = this.shelf = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, shelfImage()); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    for (const [k, m] of Object.entries(buildProps())) this.static(k, m);
    this.clayGL = { vao: gl.createVertexArray(), p: gl.createBuffer(), n: gl.createBuffer(), m: gl.createBuffer(), i: gl.createBuffer(), topo: -1, moves: -1, count: 0, cap: 0 };
    const c = this.clayGL; gl.bindVertexArray(c.vao); [[c.p, 0, 0], [c.n, 0, 0], [c.m, 24, 0], [c.m, 24, 12]].forEach(([b, st, of], i) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, st, of); }); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, c.i); gl.bindVertexArray(null);
  }
  fbo(n, cmp) {
    const gl = this.gl, t = gl.createTexture(), f = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, n, n);
    for (const p of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, p, gl.CLAMP_TO_EDGE);
    const fl = cmp ? gl.LINEAR : gl.NEAREST; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, fl); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, fl);
    if (cmp) { gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, t, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); gl.bindFramebuffer(gl.FRAMEBUFFER, null); return { t, f, n };
  }
  /** Ruido 3D repetible con su gradiente: da el grano del barro sin costuras. */
  noise() {
    const gl = this.gl, n = 32, v = new Float32Array(n ** 3), r = []; let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (const c of [8, 16]) { const g = new Float32Array(c ** 3).map(() => rnd() * 2 - 1); r.push([c, g]); }
    const at = (c, g, x, y, z) => { const f = t => t * t * (3 - 2 * t), X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), a = f(x - X), b = f(y - Y), d = f(z - Z), q = (i, j, k) => g[((X + i) % c) + c * (((Y + j) % c) + c * ((Z + k) % c))], l = (p, t, w) => p + (t - p) * w; return l(l(l(q(0, 0, 0), q(1, 0, 0), a), l(q(0, 1, 0), q(1, 1, 0), a), b), l(l(q(0, 0, 1), q(1, 0, 1), a), l(q(0, 1, 1), q(1, 1, 1), a), b), d); };
    for (let z = 0; z < n; z++) for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) v[x + n * (y + n * z)] = r.reduce((a, [c, g], i) => a + at(c, g, x * c / n, y * c / n, z * c / n) * (i ? .45 : .75), 0);
    const d = new Uint8Array(n ** 3 * 4), q = (x, y, z) => v[(x & 31) + n * ((y & 31) + n * (z & 31))], e = a => clamp(a * 127 + 128, 0, 255);
    for (let z = 0; z < n; z++) for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = (x + n * (y + n * z)) * 4; d[i] = e((q(x + 1, y, z) - q(x - 1, y, z)) * 1.3); d[i + 1] = e((q(x, y + 1, z) - q(x, y - 1, z)) * 1.3); d[i + 2] = e((q(x, y, z + 1) - q(x, y, z - 1)) * 1.3); d[i + 3] = e(q(x, y, z)); }
    this.nt = gl.createTexture(); gl.bindTexture(gl.TEXTURE_3D, this.nt); gl.texImage3D(gl.TEXTURE_3D, 0, gl.RGBA8, n, n, n, 0, gl.RGBA, gl.UNSIGNED_BYTE, d); gl.generateMipmap(gl.TEXTURE_3D); gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  }
  static(key, m) {
    const gl = this.gl, old = this.meshes[key]; if (old) { gl.deleteVertexArray(old.vao); old.bufs.forEach(b => gl.deleteBuffer(b)); } if (!m) { delete this.meshes[key]; return; } const bufs = [], buf = () => { const b = gl.createBuffer(); bufs.push(b); return b; };
    const vao = gl.createVertexArray(); gl.bindVertexArray(vao); [[m.pos, 3], [m.nor, 3]].forEach(([d, s], i) => { gl.bindBuffer(gl.ARRAY_BUFFER, buf()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.STATIC_DRAW); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, s, gl.FLOAT, false, 0, 0); });
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, buf()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(m.idx), gl.STATIC_DRAW); gl.bindVertexArray(null); this.meshes[key] = { vao, bufs, count: m.idx.length };
  }
  upload(clay) {
    const gl = this.gl, c = this.clayGL; if (c.moves === clay.moves && c.topo === clay.topo) return; const grow = c.cap !== clay.pos.length;
    for (const [b, d] of [[c.p, clay.pos], [c.n, clay.nor], [c.m, clay.mat]]) { gl.bindBuffer(gl.ARRAY_BUFFER, b); if (grow) gl.bufferData(gl.ARRAY_BUFFER, d, gl.DYNAMIC_DRAW); else gl.bufferSubData(gl.ARRAY_BUFFER, 0, d); }
    if (c.topo !== clay.topo) { gl.bindVertexArray(null); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, c.i); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, clay.idx, gl.DYNAMIC_DRAW); c.count = clay.idx.length; }
    c.cap = clay.pos.length; c.topo = clay.topo; c.moves = clay.moves;
  }
  eye() { const c = this.cam, e = Math.cos(c.el); return [c.tx + c.dist * e * Math.sin(c.az), c.ty + c.dist * Math.sin(c.el), c.tz + c.dist * e * Math.cos(c.az)]; }
  camera() {
    const c = this.cam, w = this.canvas.clientWidth || 1, h = this.canvas.clientHeight || 1, eye = this.eye(), P = M.persp(c.fov, w / h, 1, 400); P[8] = -this.shift[0] / w * 2; P[9] = this.shift[1] / h * 2;
    const F = V.norm(V.sub([c.tx, c.ty, c.tz], eye)), R = V.norm(V.cross(F, [0, 1, 0])), U = V.cross(R, F), t = Math.tan(c.fov / 2);
    return this.view = { eye, w, h, P, VP: M.mul(P, M.look(eye, [c.tx, c.ty, c.tz], [0, 1, 0])), F, R, U, t, asp: w / h };
  }
  /** Rayo del mundo bajo un píxel CSS. */
  pickRay(x, y) { const v = this.view, a = ((x - this.shift[0]) / v.w * 2 - 1) * v.t * v.asp, b = (1 - (y - this.shift[1]) / v.h * 2) * v.t; return { o: v.eye, d: V.norm(V.add(v.F, V.add(V.mul(v.R, a), V.mul(v.U, b)))) }; }
  project(p) { const q = M.pt(this.view.VP, p); return [(q[0] * .5 + .5) * this.view.w, (.5 - q[1] * .5) * this.view.h, q[3]]; }

  draw(s) {
    const gl = this.gl, cv = this.canvas, dpr = Math.min(devicePixelRatio || 1, this.low ? 1.75 : 2) * this.scale, W = Math.round(cv.clientWidth * dpr), H = Math.round(cv.clientHeight * dpr); if (!W || !H) return;
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } const v = this.camera(); if (s.clay.nv) this.upload(s.clay);
    const objM = s.objM || M.rotY(s.angle || 0), list = this.list(s, objM);
    // Sombras y relieve cenital
    gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.useProgram(this.depth.p);
    for (const [t, m] of [[this.sun, this.sunM], [this.top, this.topM]]) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, t.f); gl.viewport(0, 0, t.n, t.n); gl.clear(gl.DEPTH_BUFFER_BIT); gl.uniformMatrix4fv(this.depth.u.uVP, false, m);
      for (const o of list) if (o.cast) { gl.uniformMatrix4fv(this.depth.u.uM, false, o.m); gl.bindVertexArray(o.vao); gl.drawElements(gl.TRIANGLES, o.count, gl.UNSIGNED_INT, 0); }
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    // Fondo
    const b = this.bg; gl.useProgram(b.p); gl.bindVertexArray(this.empty); gl.depthMask(false); gl.uniform1i(b.u.uShelf, 3); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, this.shelf);
    const F = V.add(v.F, V.add(V.mul(v.R, -this.shift[0] / v.w * 2 * v.t * v.asp), V.mul(v.U, this.shift[1] / v.h * 2 * v.t)));
    gl.uniform3fv(b.u.uF, F); gl.uniform3fv(b.u.uR, V.mul(v.R, v.t * v.asp)); gl.uniform3fv(b.u.uU, V.mul(v.U, v.t)); gl.uniform1f(b.u.uExp, .74 * (s.dim || 1)); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.depthMask(true);
    // Escena
    const { p, u } = this.main; gl.useProgram(p); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_3D, this.nt); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.sun.t); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, this.top.t);
    gl.uniform1i(u.uNoise, 0); gl.uniform1i(u.uShadow, 1); gl.uniform1i(u.uTopD, 2); gl.uniform2f(u.uTopR, TOP, TOPH); gl.uniform1f(u.uShOn, 1); gl.uniform1f(u.uExp, .74); gl.uniform1f(u.uDim, s.dim || 1); gl.uniform4f(u.uLamp, ...(s.lamp || [0, 0, 0, 0])); gl.uniform3fv(u.uEye, v.eye); gl.uniformMatrix4fv(u.uVP, false, v.VP); gl.uniformMatrix4fv(u.uSun, false, this.sunM); gl.uniformMatrix4fv(u.uTop, false, this.topM);
    const k = s.look; gl.uniform3fv(u.uDry, k.dry); gl.uniform3fv(u.uWet, k.wet); gl.uniform1f(u.uMoist, k.moist); gl.uniform1f(u.uStage, k.fired); gl.uniform3fv(u.uGlaze, k.glaze || [1, 1, 1]); gl.uniform1f(u.uGlazeA, k.glaze ? (k.opaque ? 2 : 1) : 0); gl.uniform1f(u.uGloss, k.gloss || .2); gl.uniform3fv(u.uGlaze2, k.glaze2 || [1, 1, 1]); gl.uniform3f(u.uDip, k.glaze2 ? (k.opaque2 ? 2 : 1) : 0, k.dipY || 0, k.gloss2 || .2); gl.uniform1f(u.uSpeck, k.speck || 0); gl.uniform1f(u.uCoat, k.coat || 0); gl.uniform4f(u.uBase, ...(k.base || [0, 0, 0]), k.base ? 1 : 0); gl.uniform4f(u.uBase2, ...(k.base2 || [0, 0, 0]), k.base2 ? 1 : 0); gl.uniform1f(u.uBaseY, k.baseY || 0); gl.uniform1f(u.uCrack, k.crack || 0); gl.uniform1i(u.uTex, k.tex || 0); gl.uniform4f(u.uTexC, ...(k.texC || [0, 0, 1, 0])); gl.uniform4f(u.uTexR, ...(k.texR || [0, 0, 0, 0])); gl.uniform4f(u.uGrain, ...(k.grain || [.5, .5, 0, 0])); gl.uniform1f(u.uRings, s.rings || 0);
    const n = Math.min(20, s.stamps.length); gl.uniform1i(u.uNS, n); if (n) { const a = new Float32Array(80), t = new Float32Array(80); for (let i = 0; i < n; i++) { a.set(s.stamps[i].slice(0, 4), i * 4); t.set(s.stamps[i].slice(4, 8), i * 4); } gl.uniform4fv(u.uStamp, a); gl.uniform4fv(u.uStampT, t); }
    if (s.cut) { const nn = V.norm([v.eye[0] - (s.cutC?.[0] || 0), 0, v.eye[2] - (s.cutC?.[2] || 0)]); gl.uniform4f(u.uCut, ...nn, s.cutC ? V.dot(nn, s.cutC) : 0); } else gl.uniform4f(u.uCut, 0, 0, 0, -1000);
    gl.uniform4f(u.uSel, ...(s.cursor || [0, 0, 0, 0])); gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE);
    for (const o of list) {
      gl.uniform1i(u.uKind, o.kind); gl.uniform1f(u.uOff, o.kind === 0 || o.kind > 3 ? .7 : .1); gl.uniformMatrix4fv(u.uM, false, o.m); const q = o.m; gl.uniformMatrix3fv(u.uNM, false, new Float32Array([q[0], q[1], q[2], q[4], q[5], q[6], q[8], q[9], q[10]])); gl.uniform3fv(u.uTint, o.tint || [.2, .28, .3]); gl.uniform1f(u.uRough, o.rough ?? .3); gl.uniform1f(u.uTh, o.alpha ?? 1); if (o.kind === 9) gl.depthMask(false);
      gl.bindVertexArray(o.vao); gl.drawElements(gl.TRIANGLES, o.count, gl.UNSIGNED_INT, 0); gl.depthMask(true);
    }
    gl.bindVertexArray(null);
  }
  list(s, objM) {
    const I = M.id(), L = [], m = this.meshes; if (s.use) { for (const o of s.use) if (m[o.k]) L.push({ ...m[o.k], m: o.m || I, cast: o.cast !== false, kind: o.kind, tint: o.tint, rough: o.rough }); if (s.clay.nv) L.push({ vao: this.clayGL.vao, count: this.clayGL.count, kind: 0, m: objM, cast: true }); return L; } const add = (k, kind, mat = I, o = {}) => m[k] && L.push({ ...m[k], kind, m: mat, cast: kind !== 9 && kind !== 1, ...o }), at = (x, y, z, a = 0) => M.rotY(a, [x, y, z]);
    add('table', 1, at(0, s.wheel ? -5.2 : -1.3, 0)); const ty = s.wheel ? -5.2 : -1.3;
    if (s.wheel) { add('head', 3, objM); add('pan', 6, I, { tint: [.115, .125, .125] }); } else add('board', 2);
    add('bowl', 6, at(-27, ty, -11), { tint: [.27, .36, .35] }); add('water', 7, at(-27, ty + 4.2, -11)); add('sponge', 5, at(-24, ty, 7.5, .5)); add('stick', 4, at(27, ty + .5, -6, 1.35)); add('stick', 4, at(29.5, ty + .5, -4, 1.2)); add('loop', 8, at(25.2, ty + .5, -8, 1.45)); add('loopH', 4, at(25.2, ty + .5, -8, 1.45)); add('jar', 6, at(25, ty, -20), { tint: [.52, .47, .39] });
    if (s.clay.nv) L.push({ vao: this.clayGL.vao, count: this.clayGL.count, kind: 0, m: objM, cast: true });
    if (s.toolMesh) for (const t of s.toolMesh) add(t.k, t.kind, t.m, { cast: true });
    if (s.ref) add('ref', 6, at(...s.ref), { tint: [.62, .60, .55] }); if (s.ghost) add('ghost', 9, at(s.ghost[0], 0, s.ghost[1]), { tint: [.12, .22, .52], alpha: 1 });
    return L;
  }
}
