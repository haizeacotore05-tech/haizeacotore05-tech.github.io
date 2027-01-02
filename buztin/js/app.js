// Estado del taller, gestos táctiles y bucle principal.
import { V, M, clamp, sat } from './math.js';
import { Clay, fromShape, RHO } from './clay.js';
import { BRUSH, Grab, roll, addCoil, cutPath, cutPlane, Piece, resetDebt } from './brushes.js';
import { Wheel } from './wheel.js';
import { measure, stability, slump, inspect, crackRisk, byHand } from './analysis.js';
import { Renderer } from './render.js';
import { lathe, curve } from './props.js';
import { BODY, FIRM, GRAIN, TEX, TEXW, GLAZE, FINISH, VARNISH, lin, AIR, STAGE, STAGES, TOOLS, WTOOLS, TECH } from './data.js';
import { buildUse } from './use.js';
import { COMBOS } from './absurdo.js';
import { section, pdf } from './ficha.js';
import { PROJECTS, REFS } from './projects.js';
import * as store from './store.js';

const cv = document.getElementById('gl'), ov = document.getElementById('over'), g2 = ov.getContext('2d');
const low = matchMedia('(pointer:coarse)').matches;
export const A = {
  clay: new Clay(), wheel: null, tec: 'libre', tool: 'pulgar', opt: { aguja: 'cortar', alambre: 'quitar', churro: 'anillo', pieza: 'mover' },
  R: 1.8, power: .55, base: .8, guide: .8, coil: .6, tilt: 0, speed: .75, moist: .85, gravity: true, stage: 'humeda', kiln: false, slow: true, cracks: 0, body: 'aireb', glaze: 'ninguno', custom: '#4d8fae', finish: 'propio', cover: 'esmalte', varnish: 'satin', dip: 'no', dipH: .7, speck: false, tex: 'no', texW: 'toda', texP: false, paint: '#344f8f', preview: false, form: 'libre', rep: 1, lock: false, use: null, useSeed: 1, gag: Math.floor(Math.random() * COMBOS), metal: 'mezcla', stamps: [], rings: 0,
  cut: false, dims: true, ghostOn: true, proj: null, step: 0, ref: 'no', real: {}, m: null, st: { risk: 0, tip: 0, y: 0 }, pz: 1, undo: [], redo: [], sel: -1, name: ''
};
export const R = new Renderer(cv, low);
let dirty = 3, ui = {}, stroke = null, hover = null, settling = 0;
export const paint = () => { dirty = Math.max(dirty, 2); };
export const bind = u => { ui = u; };
const say = (t, k) => ui.toast?.(t, k);

/* ---------- Barro nuevo ---------- */
export function shape(o) {
  const v = (o.g || 400) / RHO, up = (f, a, b) => fromShape(f, a, b, Math.random() * 9);
  if (o.s === 'bola') { const r = Math.cbrt(v * .2425), y = r * .92; return up((x, Y, z, w) => Math.hypot(x, Y - y, z) - r - w * .07, [-r - .3, 0, -r - .3], [r + .3, 2 * r + .3, r + .3]); }
  const rb = (x, y, z, a, b, c, r) => { const X = Math.abs(x) - a + r, Y = Math.abs(y) - b + r, Z = Math.abs(z) - c + r; return Math.hypot(Math.max(X, 0), Math.max(Y, 0), Math.max(Z, 0)) + Math.min(0, Math.max(X, Y, Z)) - r; };
  const cy = (x, y, z, R0, h, r) => { const X = Math.hypot(x, z) - R0 + r, Y = Math.abs(y) - h + r; return Math.hypot(Math.max(X, 0), Math.max(Y, 0)) + Math.min(0, Math.max(X, Y)) - r; };
  if (o.s === 'cilindro') { const r = Math.cbrt(v / (Math.PI * 2.2)), h = 1.1 * r; return up((x, y, z, w) => cy(x, y - h, z, r, h, .4) - w * .05, [-r - .3, 0, -r - .3], [r + .3, 2 * h + .3, r + .3]); }
  if (o.s === 'bloque') { const a = Math.cbrt(v) / 2; return up((x, y, z, w) => rb(x, y - a, z, a, a, a, .5) - w * .06, [-a - .3, 0, -a - .3], [a + .3, 2 * a + .3, a + .3]); }
  if (o.s === 'disco') { const r = o.d / 2, h = o.t / 2; return up((x, y, z, w) => cy(x, y - h, z, r, h, .2) - w * .02, [-r - .2, 0, -r - .2], [r + .2, o.t + .2, r + .2]); }
  if (o.s === 'plancha') { const a = o.w / 2, b = o.d / 2, h = o.t / 2; return up((x, y, z, w) => rb(x, y - h, z, a, h, b, .18) - w * .02, [-a - .2, 0, -b - .2], [a + .2, o.t + .2, b + .2]); }
}
export function start(o, quiet) {
  leave(); A.preview = false;
  if (!quiet) pushUndo(); A.stage = 'humeda'; A.moist = .85; A.stamps = []; A.rings = 0; A.sel = -1; resetDebt();
  if (o.s === 'torno') { A.wheel = new Wheel(o.g, RHO); A.clay = fresh(); A.wheel.build(A.clay); if (A.tec !== 'torno') setTec('torno', true); }
  else { A.wheel = null; const m = shape(o); A.clay = fresh().set(m.pos, m.idx, m.mat); if (A.tec === 'torno') setTec('libre', true); }
  frame(); changed();
}
let topo = 1; const fresh = () => { const c = new Clay(); c.topo = topo += 1000; c.moves = topo; return c; };
export function addShape(o) {
  if (A.wheel || A.stage !== 'humeda') return say('Para añadir otra pieza, el barro tiene que estar húmedo y fuera del torno.'); pushUndo(); const m = shape(o), b = A.clay.nv ? A.clay.bounds() : { max: [0, 0, 0] }, c = new Clay().set(m.pos, m.idx, m.mat), q = c.bounds(), dx = Math.min(b.max[0] + .8 - q.min[0], 21 - q.max[0]);
  for (let j = 0; j < c.pos.length; j += 3) c.pos[j] += dx; A.clay.append(c); A.tool = 'pieza'; A.opt.pieza = 'mover'; if (!TECH[A.tec].t.includes('pieza')) A.tec = 'libre'; A.sel = A.clay.nv - 1; changed(); ui.tools?.();
}
export function frame() { const b = A.clay.bounds(), H = b.max[1], w = Math.max(b.max[0] - b.min[0], b.max[2] - b.min[2], 8), c = R.cam, F = R.free || [cv.clientWidth, cv.clientHeight], hh = cv.clientHeight || 1; c.tx = c.tz = 0; c.ty = Math.max(1.5, H * .42); c.dist = clamp(Math.max((H + 3 + w * .35) * hh / F[1], (w + 6) * hh / F[0]) / (2 * Math.tan(c.fov / 2)) * 1.12 + w * .3, 20, 105); paint(); }
export function view(k) { const c = R.cam; if (k === 'arriba') c.el = 1.45; else if (k === 'abajo') c.el = -.28; else if (k === 'frente') { c.el = .12; c.az = 0; } else { c.el = .33; c.az = .5; } if (A.use) return frameUse(); frame(); }

/* ---------- Deshacer ---------- */
/** Etapa y encogimiento según el barro: al aire, o de horno. */
export const air = () => !!BODY[A.body].air, stage = (s = A.stage) => air() ? AIR[s] || AIR.seca : STAGE[s];
/** Sin horno, una pieza guardada con barro de horno pasa a su equivalente al aire. */
export function adapt() { if (!A.kiln && !air()) { A.body = { roja: 'airet', tostado: 'airet', negro: 'aireg' }[A.body] || 'aireb'; if (A.glaze === 'transparente') A.glaze = 'ninguno'; if (A.stage === 'bizcocho') A.stage = 'seca'; } }
const DECO = ['glaze', 'custom', 'finish', 'cover', 'varnish', 'dip', 'dipH', 'speck', 'tex', 'texW', 'texP'], snap = () => ({ clay: A.wheel ? null : A.clay.snapshot(), wheel: A.wheel?.copy(), stage: A.stage, stamps: A.stamps.map(s => s.slice()), rings: A.rings, moist: A.moist, body: A.body, ...Object.fromEntries(DECO.map(k => [k, A[k]])), cracks: A.cracks, tec: A.tec });
function restore(s) {
  A.stage = s.stage; A.stamps = s.stamps.map(x => x.slice()); A.rings = s.rings; A.moist = s.moist; A.body = s.body; for (const k of DECO) if (s[k] !== undefined) A[k] = s[k]; if (!TEX[s.tex]) { A.tex = 'no'; A.texW = 'toda'; A.texP = false; } GLAZE.propio.c = lin(A.custom); A.cracks = s.cracks || 0; adapt(); A.sel = -1;
  if (s.wheel) { A.wheel = new Wheel(400, RHO); A.wheel.load(s.wheel); A.wheel.speed = A.speed; A.clay = fresh(); A.wheel.build(A.clay); if (A.tec !== 'torno') setTec('torno', true); }
  else { A.wheel = null; A.clay = fresh().set(s.clay.pos.slice(), s.clay.idx, s.clay.mat.slice()); if (A.tec === 'torno') setTec('libre', true); }
}
export function pushUndo(s = snap()) { if (!A.clay.nv) return; A.undo.push(s); if (A.undo.length > 24) A.undo.shift(); A.redo = []; }
export function undo(back = true) { const a = back ? A.undo : A.redo, b = back ? A.redo : A.undo; if (stroke || !a.length) return; b.push(snap()); restore(a.pop()); changed(); }

/* ---------- Técnica y herramienta ---------- */
export function setTec(t, force) {
  leave();
  if (t === A.tec) return;
  if (!force) {
    if (t === 'torno' && !A.wheel) return ui.ask?.('El torno empieza con barro nuevo', 'Si te arrepientes, recuperas la pieza de ahora con la flecha de deshacer.', 'Empezar en el torno', () => start({ s: 'torno', g: clamp(Math.round(A.clay.volume() * RHO / 50) * 50 || 500, 250, 2000) }));
    if (A.wheel && t !== 'torno') { pushUndo(); offWheel(); say('Ya está fuera del torno. Puedes ponerle un asa o pintarla.'); }
  }
  A.tec = t; const L = TECH[t].t; if (!L.includes(A.tool)) A.tool = L[0]; if (t === 'torno') A.speed = Math.max(A.speed, .5); if (A.wheel) A.wheel.speed = A.speed; ui.all?.(); changed(true);
}
function offWheel() { const w = A.wheel; A.rings = w.rings; A.clay.normals(); A.clay.remesh(() => {}); A.wheel = null; A.clay.settle(w.V); }
export function setTool(t) { A.tool = t; if (t !== 'pincel') A.preview = false; hover = null; ui.tools?.(); paint(); }
export const tools = () => A.tec === 'torno' ? WTOOLS : TOOLS;

/* ---------- Secado y horno ---------- */
export function setStage(s) {
  A.preview = false;
  const a = STAGES.indexOf(A.stage), b = STAGES.indexOf(s); if (a === b) return; 
  pushUndo(); if (A.wheel) { offWheel(); setTec('libre', true); } const sh = BODY[A.body].shrink, k = (1 - sh * stage(s).f) / (1 - sh * stage().f), p = A.clay.pos; for (let j = 0; j < p.length; j++) p[j] *= k; for (const q of A.stamps) { q[0] *= k; q[1] *= k; q[2] *= k; } A.stage = s; if (b < 2) A.cracks = 0; A.moist = { humeda: .8, cuero: .32, seca: 0, bizcocho: 0, esmaltada: 0 }[s]; if (b >= 1) for (let i = 0; i < A.clay.nv; i++) A.clay.mat[i * 6] = b >= 2 ? (b > 2 && a >= 2 ? A.clay.mat[i * 6] : 0) : .4; A.clay.normals();
  if (s === 'seca') { const r = crackRisk(A.clay, A.slow ? .5 : 1.25); for (let i = 0; i < A.clay.nv; i++) A.clay.mat[i * 6] = r.R[i]; A.cracks = r.part; A.clay.moves++; }
  changed(); return true;
}
export function repair() { pushUndo(); for (let i = 0; i < A.clay.nv; i++) A.clay.mat[i * 6] = 0; A.cracks = 0; A.clay.moves++; changed(); }
export const report = () => inspect(A.m, A.st, air());
/** Horas de secado: unas 24 por centímetro de grosor. */
export const dryHours = () => Math.max(24, Math.round(40 * (A.m.wall ? Math.max(A.m.wmax, A.m.hollow ? A.m.base || 0 : 0) : Math.min(A.m.h, A.m.dia) / 2) * (A.slow ? 1.5 : 1) / 12) * 12);
export function hands() { const p = A.clay.pos; let x = 0, z = 0, n = 0; for (let j = 0; j < p.length; j += 3) if (p[j + 1] < A.m.h * .12) { x += p[j]; z += p[j + 2]; n++; } return n ? byHand(A.clay, A.m, [x / n, 0, z / n]) : null; }

/* ---------- Medidas ---------- */
let mt = 0;
export function changed(light) {
  A.m = measure(A.clay, A.wheel); if (A.m) { A.m.cen = A.wheel ? 100 * (1 - sat(A.wheel.ecc / .9)) : 100; A.pz = A.wheel ? 1 : A.clay.pieces().count; A.st = stability(A.clay, firm()); if (A.pz > 1) A.st.tip = 0; }
  if (A.use) enterUse(A.use, true); ui.measure?.(); paint(); clearTimeout(mt); if (!light) mt = setTimeout(save, 1200);
}
const firm = () => (A.stage === 'humeda' ? 1 + (1 - A.moist) * 1.5 : 9) * FIRM[A.body];
const live = () => { A.m = { ...A.m, ...quick() }; ui.measure?.(); };
function quick() { const b = A.clay.bounds(), o = { h: b.max[1], w: b.max[0] - b.min[0], d: b.max[2] - b.min[2], b }; if (A.wheel) return { ...measure(A.clay, A.wheel), cen: 100 * (1 - sat(A.wheel.ecc / .9)) }; o.dia = Math.max(o.w, o.d); return o; }
const pack = () => ({ s: snap(), proj: A.proj, step: A.step, name: A.name, when: Date.now() });
async function save() { if (A.clay.nv) await store.put({ id: 'actual', ...pack() }); }
function crop(W, H) { const c = document.createElement('canvas'); c.width = W; c.height = H; const d = A.dims, gx = A.ghostOn; A.ghostOn = false; R.draw(scene()); A.dims = d; A.ghostOn = gx; const w = cv.width, h = cv.height, k = Math.min(w / W, h / H, 1e9), cx = w / 2 + R.shift[0] / cv.clientWidth * w, cy = h / 2 + R.shift[1] / cv.clientHeight * h, a = W * k, b = H * k; c.getContext('2d').drawImage(cv, clamp(cx - a / 2, 0, w - a), clamp(cy - b / 2, 0, h - b), a, b, 0, 0, W, H); paint(); return c; }
export const current = () => ({ id: 'p' + Date.now(), ...pack(), name: 'Pieza en curso', pic: crop(240, 180).toDataURL('image/jpeg', .8) });
export async function keep(name) { const r = await store.put({ id: 'p' + Date.now(), ...pack(), name, pic: crop(240, 180).toDataURL('image/jpeg', .8) }); return r !== null; }
export function open(o) { leave(); A.preview = false; pushUndo(); restore(o.s); A.proj = PROJECTS.some(q => q.id === o.proj) ? o.proj : null; A.step = A.proj ? Math.min(o.step || 0, PROJECTS.find(q => q.id === A.proj).pasos.length - 1) : 0; ui.all?.(); frame(); changed(); }
export function photo() { R.draw(scene()); return new Promise(r => cv.toBlob(r, 'image/png')); }

/* ---------- Piezas en uso ---------- */
export const shrinkNow = () => BODY[A.body].shrink * stage().f, toFired = () => (1 - BODY[A.body].shrink) / (1 - shrinkNow());
let camBack = null;
/** Coloca la pieza, a su tamaño ya cocido, en una escena de casa. No cambia el barro. */
export const wideUse = () => { const F = R.free || [600, 500]; return F[0] / F[1] > 1.05; };
export function enterUse(kind, stay) {
  if (kind === 'cafe' && !stay) A.gag = (A.gag + 1) % COMBOS;
  if (!A.clay.nv) return; if (!A.use) camBack = { ...R.cam }; const c = A.m.b, k = toFired(), cx = (c.min[0] + c.max[0]) / 2, cz = (c.min[2] + c.max[2]) / 2, src = A.clay.pos, p = new Float32Array(src.length);
  // Si tiene asa, se gira para que quede a la derecha, como se deja una taza en la mesa
  let bx = 0, bz = 0, n = 0; for (let j = 0; j < src.length; j += 3) if (src[j + 1] < A.m.h * .12) { bx += src[j]; bz += src[j + 2]; n++; } bx /= n || 1; bz /= n || 1; let far = 0, fj = 0, mean = 0; for (let j = 0; j < src.length; j += 3) { const q = Math.hypot(src[j] - bx, src[j + 2] - bz); mean += q; if (q > far) { far = q; fj = j; } } mean /= src.length / 3;
  const rot = kind === 'cafe' && far > mean * 1.5 && !A.wheel ? Math.atan2(src[fj + 2] - bz, src[fj] - bx) - .3 : 0, cs = Math.cos(rot), sn = Math.sin(rot); for (let j = 0; j < p.length; j += 3) { const X = (src[j] - cx) * k, Z = (src[j + 2] - cz) * k; p[j] = X * cs + Z * sn; p[j + 1] = src[j + 1] * k; p[j + 2] = Z * cs - X * sn; }
  const u = buildUse(kind, R, p, A.clay.idx, A.useSeed, A.metal, A.gag, wideUse()); u.k = k; u.objM = M.frame([cs, 0, -sn], [0, 1, 0], [sn, 0, cs], [-(cx * cs + cz * sn) * k, 0, -(cz * cs - cx * sn) * k], k); A.useData = u; A.use = kind; A.cut = false; ui.use?.(); if (!stay) frameUse(); paint(); if (u.note) say(u.note);
}
export function frameUse() { const u = A.useData, c = R.cam, F = R.free || [600, 500], hh = cv.clientHeight || 600, w = A.use === 'cafe' ? (wideUse() ? A.m.dia * u.k + 32 : A.m.dia * u.k + 14) : A.m.dia * u.k, cafe = A.use === 'cafe', H = u.H + (A.use === 'lapices' ? u.tall || 0 : A.use === 'flores' ? clamp(u.H * 1.2, 12, 22) * 1.3 : A.use === 'vela' ? 3 : 0); c.tx = c.tz = 0; c.ty = H * .5; c.az = .3; c.el = A.use === 'joyas' || A.use === 'fruta' ? .62 : A.use === 'cafe' ? .44 : .2; c.dist = clamp(Math.max((H + w * .4 + 5) * hh / F[1], (w + 9) * hh / F[0]) / (2 * Math.tan(c.fov / 2)) * 1.15, 24, cafe && !wideUse() ? 96 : 74); if (cafe) { c.az = wideUse() ? .12 : .05; c.ty = H * .5 + .5; } paint(); }
export function leave() { if (!A.use) return; A.use = null; A.useData = null; if (camBack) Object.assign(R.cam, camBack); ui.use?.(); paint(); }
function steam(w) {
  const u = A.useData; if (!u?.steam) return; const [x, y, z, r] = u.steam, t = calm.matches ? 2 : performance.now() / 1000; for (let i = 0; i < 3; i++) for (let k = 0; k < 26; k++) { const f = ((k / 26 + t * .045 + i * .013) % 1), h = f * (9 + i * 2), q = R.project([x + (i - 1) * r * .45 + Math.sin(f * 5 + t * .7 + i * 2) * (.3 + f * 1.5), y + .3 + h, z + Math.cos(f * 4 + i + t * .5) * .6]), R0 = (.5 + f * 1.5) * R.view.h / (2 * R.view.t * q[2]), a = .085 * Math.sin(Math.PI * Math.min(1, f * 1.05)), g = g2.createRadialGradient(q[0], q[1], 0, q[0], q[1], R0); g.addColorStop(0, `rgba(255,250,240,${a.toFixed(3)})`); g.addColorStop(1, 'rgba(255,250,240,0)'); g2.fillStyle = g; g2.fillRect(q[0] - R0, q[1] - R0, R0 * 2, R0 * 2); }
}

/* ---------- Llevarla al taller ---------- */
/** Cambia el tamaño de toda la pieza. */
export function resize(f) { if (A.stage !== 'humeda') return say('Cambia el tamaño con el barro húmedo. Usa Deshacer para volver atrás.'); const h = A.m.h * f, d = A.m.dia * f; if (!(f > 0) || h > 36 || d > 40 || d < 2) return say('Con esa medida la pieza no cabe en el taller: el máximo es 36 cm de alto y 40 de ancho.'); pushUndo(); if (A.wheel) { A.wheel.scale(f); A.wheel.tidy(); A.wheel.build(A.clay); } else { const p = A.clay.pos; for (let j = 0; j < p.length; j++) p[j] *= f; for (const q of A.stamps) { q[0] *= f; q[1] *= f; q[2] *= f; } A.clay.normals(); A.clay.remesh(); } frame(); changed(); return true; }
export function sheet(title) {
  const m = A.m, w = 1 / (1 - shrinkNow()), c = toFired(), B = BODY[A.body], nf = v => v.toFixed(1).replace('.', ',') + ' cm', p = PROJECTS.find(q => q.id === A.proj), im = crop(720, 540).toDataURL('image/jpeg', .9), data = Uint8Array.from(atob(im.split(',')[1]), q => q.charCodeAt(0)), pos = A.clay.pos.map(v => v * w), g = m.V * w ** 3 * RHO;
  // El eje se toma de la base, para que un asa no lo desplace
  let cx = 0, cz = 0, n = 0; for (let j = 0; j < pos.length; j += 3) if (pos[j + 1] < m.h * w * .12) { cx += pos[j]; cz += pos[j + 2]; n++; } cx /= n || 1; cz /= n || 1;
  const rows = [['Alto', nf(m.h * w), nf(m.h * c)], ['Ancho', nf(m.w * w), nf(m.w * c)], ['Largo', nf(m.d * w), nf(m.d * c)]]; if (m.wall) rows.push(['Pared', nf(m.wall * w), nf(m.wall * c)]); if (m.base) rows.push(['Base', nf(m.base * w), nf(m.base * c)]); if (m.cap > 5) rows.push(['Capacidad', '', Math.round(m.cap * c ** 3) + ' ml']);
  const al = air(), low = t => t.toLowerCase(), bz = VARNISH[A.varnish]; const deco = al ? [A.glaze === 'ninguno' ? 'Sin pintar.' : `Acrílico: ${low(GLAZE[A.glaze].n)}${A.dip !== 'no' ? ', con ' + low(GLAZE[A.dip].n) + ' en la parte alta' : ''}.`, bz ? `Barniz acrílico ${low(bz[0])}, dos o tres capas finas.` : 'Sin barniz.', 'Solo decorativa: no apta para comida ni bebida.'] : [A.cover === 'barniz' ? `Barniz en frío ${low(bz[0])}: solo decorativo, no apto para alimentos.` : `${GLAZE[A.glaze].n}${A.dip !== 'no' ? ', con baño de ' + low(GLAZE[A.dip].n) + ' en el borde' : ''}. Acabado: ${A.finish === 'propio' ? 'el propio del esmalte' : low(FINISH[A.finish][0])}.`];
  const notes = [['Barro', [`${B.n}. Prepara ${Math.ceil(g * 1.15 / 10) * 10} g: ${Math.round(g)} g de la pieza y un 15 % de recortes.`, `Merma prevista: ${(B.shrink * 100).toFixed(0)} %. Confírmala con una tira de prueba de tu barro.`, ...(al ? [] : [B.temp + '.'])]]], H = hands();
  if (H) notes.push(['Sin torno', [`Base: disco de ${nf(H.base)} y ${nf(m.base * w)} de grosor.`, `Tiras de ${nf(H.d)} de grueso. Largo de cada vuelta, de abajo arriba: ${H.coils.map(q => (q.len * w).toFixed(0)).join(', ')} cm.`, ...(H.straight ? [`O con una plancha: ${nf(H.w * w + 1)} de largo por ${nf(H.h * w)} de alto, ${nf(H.t * w)} de grosor. Incluye 1 cm para solapar.`] : [])]]);
  if (TEX[A.tex]?.i) notes.push(['Textura', [`${TEX[A.tex].n}, ${TEXW[A.texW].toLowerCase()}. Con ${TEX[A.tex].con}, con el barro todavía húmedo pero firme.`, TEX[A.tex].x, ...(A.texP ? ['Ya seca: pintura marrón muy aguada por encima y limpia enseguida con un trapo. Se queda en los huecos.'] : [])]]);
  notes.push(['Decoración', deco], ['Revisión', report().map(q => q[1])]); if (al) notes.push(['Secado', [`Unas ${dryHours()} horas, según el tiempo que haga. Tápala con plástico suelto el primer día, lejos del sol y del radiador.`]]); else if (p) notes.push(['Pasos', p.pasos.map((s, i) => `${i + 1}. ${s.t}`)]);
  return pdf({ title, end: air() ? 'Seca' : 'Cocida', sub: `${B.n}, ${TECH[A.tec].n.toLowerCase()}`, rows, notes, jpg: { data, w: 720, h: 540 }, seg: section(pos, A.clay.idx, cz + 1e-4), cx, w: m.w * w, h: m.h * w });
}

/* ---------- Proyectos ---------- */
export function goStep(id, n, begin) {
  leave();
  A.proj = id; A.step = n; if (!id) { A.ghost = null; R.static('ghost', null); ui.all?.(); return paint(); } const p = PROJECTS.find(q => q.id === id), s = p.pasos[n];
  if (begin && s.start) { start(s.start); }
  const t = s.tec || p.tec; if (t !== A.tec && !(t === 'torno' && !A.wheel)) setTec(t); if (s.tool && TECH[A.tec].t.includes(s.tool)) A.tool = s.tool; if (s.opt) { if (s.tool === 'pincel') A.paint = '#344f8f'; else A.opt[s.tool] = s.opt; }
  if (s.size) A.R = s.size; if (s.guide) A.guide = s.guide; if (s.coil) A.coil = s.coil; if (s.tilt != null) A.tilt = s.tilt; if (s.base) A.base = s.base; if (s.speed) setSpeed(s.speed);
  R.static('ghost', s.g ? lathe(curve(s.g, 3), 72) : null); if (s.top) view('arriba'); else if (s.low) view('abajo'); else if (begin || R.cam.el > 1.2 || R.cam.el < 0) view('normal'); ui.all?.(); changed(true);
}
export function checks() {
  const p = PROJECTS.find(q => q.id === A.proj); if (!p) return []; const c = p.pasos[A.step].chk || [], N = { h: ['Alto', 'cm'], dia: ['Diámetro', 'cm'], w2: ['Ancho con asa', 'cm'], wall: ['Pared', 'cm'], wmin: ['Parte más fina', 'cm'], base: ['Fondo', 'cm'], cap: ['Hueco', 'ml'], V: ['Volumen', 'cm³'], cen: ['Centrado', '%'], pz: ['Piezas', ''] };
  return c.map(([k, a, b]) => { if (air() && k === 'wall') { a = Math.max(a, .55); b = Math.max(b, 1.1); } if (air() && k === 'wmin') { a = Math.max(a, .5); b = Math.max(b, 1.1); } const v = k === 'pz' ? A.pz : k === 'w2' ? A.m?.dia : A.m?.[k]; return { n: N[k][0], u: N[k][1], a, b, v, k, ok: v != null && v >= a - 1e-6 && v <= b + 1e-6 }; });
}
export const setSpeed = s => { A.speed = s; if (A.wheel) A.wheel.speed = s; paint(); };
export function setRef(k) { A.ref = k; R.static('ref', REFS[k].p ? lathe(curve(REFS[k].p, 2), 64) : null); paint(); }

/* ---------- Gestos ---------- */
const objRay = r => { if (!A.angle) return r; const c = Math.cos(-A.angle), s = Math.sin(-A.angle), f = v => [v[0] * c + v[2] * s, v[1], -v[0] * s + v[2] * c]; return { o: f(r.o), d: f(r.d) }; };
const pick = (x, y) => { if (!A.clay.nv) return null; const r = objRay(R.pickRay(x, y)); let h = A.clay.ray(r.o, r.d); if (h && A.cut) { const n = cutN(), c = cutC(); if (V.dot(V.sub(h.p, c), n) > 0) { const t = V.dot(V.sub(c, r.o), n) / V.dot(r.d, n); h = A.clay.ray(V.mad(r.o, r.d, t), r.d); } } return h; };
const cutC = () => { const b = A.m?.b; return A.wheel || !b ? [0, 0, 0] : [(b.min[0] + b.max[0]) / 2, 0, (b.min[2] + b.max[2]) / 2]; }, cutN = () => { const e = R.eye(), c = cutC(); return V.norm([e[0] - c[0], 0, e[2] - c[2]]); };
const planeHit = (r, p, n) => { const k = V.dot(r.d, n); return Math.abs(k) < 1e-4 ? null : V.mad(r.o, r.d, V.dot(V.sub(p, r.o), n) / k); };
const wheelPt = (x, y) => { const f = V.norm([R.view.F[0], 0, R.view.F[2]]), h = planeHit(R.pickRay(x, y), [0, 0, 0], f); return h ? [h[0] * R.view.R[0] + h[2] * R.view.R[2], h[1]] : [0, 0]; };
const press = e => A.power * (e?.pointerType === 'pen' && e.pressure ? .3 + 1.4 * e.pressure : 1);
const canUse = T => { if (A.stage === 'humeda') return true; if (A.stage === 'cuero' && T.f) return true; if (T.pal && air() && A.stage !== 'humeda') return true; say(A.stage === 'cuero' ? 'Está seca: vuelve a húmeda en «Hacerla» para seguir modelando.' : 'Está seca: vuelve a húmeda en «Hacerla» para seguir modelando.'); return false; };

function begin(x, y, e) {
  const T = tools()[A.tool], o = A.opt[A.tool], hit = pick(x, y), line = A.tool === 'alambre' || (A.tool === 'aguja' && !A.wheel && o === 'cortar'), coil = A.tool === 'churro';
  if (A.tool === 'rodillo' && !hit) { /* se puede empezar desde la mesa junto a la pieza */ const p = planeHit(R.pickRay(x, y), [0, 0, 0], [0, 1, 0]), b = A.m?.b; if (!p || !b || p[0] < b.min[0] - 3 || p[0] > b.max[0] + 3 || p[2] < b.min[2] - 3 || p[2] > b.max[2] + 3) return false; }
  else if (!hit && !line && !(coil && o !== 'asa')) return false; if (coil && !hit) { const p = planeHit(R.pickRay(x, y), [0, 0, 0], [0, 1, 0]); if (!p || Math.abs(p[0]) > 19 || Math.abs(p[2]) > 15) return false; }
  if (!canUse(T)) return true; if (A.preview && A.tool !== 'pincel') { A.preview = false; ui.panel?.(); }
  if (A.tool === 'aguja' && !A.wheel && o === 'medir') { const t = A.clay.thickness(hit.p, hit.n); say(`Aquí hay ${t.toFixed(1).replace('.', ',')} cm de barro.`, 'dato'); A.probe = { p: hit.p, t }; setTimeout(() => { A.probe = null; paint(); }, 3500); paint(); return true; }
  stroke = { x, y, x0: x, y0: y, hit, e, T, o, t: performance.now(), before: snap(), V0: A.clay.volume(), path: [[x, y]], pts: [], dist: 0, stampAt: null };
  if (A.wheel) { const p = wheelPt(x, y); Object.assign(stroke, { r0: Math.hypot(hit.p[0], hit.p[2]), yy0: hit.p[1], s0: p[0], y0p: p[1], r: Math.hypot(hit.p[0], hit.p[2]), wy: hit.p[1] }); stroke.sg = Math.abs(p[0]) < .4 ? 0 : Math.sign(p[0]); return true; }
  if (A.tool === 'pellizco') stroke.cav = cavity();
  if (A.tool === 'dedos') { stroke.grab = new Grab(A.clay, hit, A.R, soft()); stroke.pn = V.mul(R.view.F, -1); }
  if (A.tool === 'pieza') { stroke.piece = new Piece(A.clay, hit.v); A.sel = hit.v; ui.opts?.(); }
  if (coil) coilPoint(x, y); return true;
}
/** Centro y fondo del hueco, si lo hay. */
function cavity() { const b = A.clay.bounds(), x = (b.min[0] + b.max[0]) / 2, z = (b.min[2] + b.max[2]) / 2; let best = null; for (const [i, k] of [[0, 0], [.7, 0], [-.7, 0], [0, .7], [0, -.7]]) { const h = A.clay.ray([x + i, b.max[1] + 5, z + k], [0, -1, 0]); if (h && (!best || h.p[1] < best[1])) best = h.p; } return best && best[1] < b.max[1] - .9 ? best : null; }
const soft = () => A.stage === 'humeda' ? (.62 + .45 * A.moist) / Math.sqrt(FIRM[A.body]) : .12;
function coilPoint(x, y) { const h = pick(x, y), r = A.coil; let p = h ? V.mad(h.p, h.n, r * .7) : planeHit(R.pickRay(x, y), [0, r, 0], [0, 1, 0]); if (!p) return; if (!h) p = [p[0], r, p[2]]; else stroke.hitB = h; p = [clamp(p[0], -20, 20), Math.max(p[1], r * .8), clamp(p[2], -16, 16)]; const q = stroke.pts; if (!q.length || V.dist(p, q[q.length - 1]) > .35) q.push(p); }

function moveTo(x, y, e) {
  const s = stroke, v = R.view; s.dist += Math.hypot(x - s.x, y - s.y); s.px = s.x; s.py = s.y; s.x = x; s.y = y; s.e = e;
  if (A.wheel) return; const t = A.tool, P = s.path; if (Math.hypot(x - P[P.length - 1][0], y - P[P.length - 1][1]) > 5) P.push([x, y]);
  if (t === 'churro') coilPoint(x, y);
  else if (t === 'pieza') { const q = s.piece, c = s.hit.p; if (s.o === 'mover') { const h = planeHit(R.pickRay(x, y), c, [0, 1, 0]); if (h) q.move([clamp(h[0] - c[0], -26, 26), 0, clamp(h[2] - c[2], -26, 26)]); } else if (s.o === 'altura') { const h = planeHit(R.pickRay(x, y), c, V.norm([v.F[0], 0, v.F[2]])); if (h) q.move([0, h[1] - c[1], 0]); } else if (s.o === 'girar') q.spin((x - s.x0) * .012); else q.bend((x - s.x0) / 260); }
  else if (t === 'rodillo') {
    const a = planeHit(R.pickRay(s.px, s.py), [0, A.guide, 0], [0, 1, 0]), b = planeHit(R.pickRay(x, y), [0, A.guide, 0], [0, 1, 0]); if (!a || !b) return; const d = [b[0] - a[0], 0, b[2] - a[2]], L = V.len(d); if (L < .02) return; const dir = V.norm(s.dir ? V.add(V.mul(s.dir, .8), V.mul(V.norm(d), Math.sign(V.dot(d, s.dir)) * .2 || .2)) : d); s.dir = dir; s.at = b;
    const n = Math.min(6, Math.ceil(L / .5)); for (let i = 1; i <= n; i++) s.done = roll(A.clay, V.lerp(a, b, i / n), dir, A.guide, A.power, L / n); if (A.clay.stretch() > 6) A.clay.remesh();
  }
}
function brushAt(x, y, dt) {
  const s = stroke, h = pick(x, y); if (!h) return; if (A.tool === 'pincel') return paintAt(s, h); const mv = s.hit ? V.dist(h.p, s.hit.p) : 0; s.axis = V.norm(V.lerp(s.axis || h.n, h.n, Math.min(1, .015 + mv / A.R * .5))); s.hit = h; const f = BRUSH[A.tool]; if (!f) return;
  const msg = f(A.clay, { hit: h, cav: s.cav, axis: s.axis, still: (s.slid = (s.slid || 0) + mv * (s.dist > 12 ? 1 : 0)) < A.R * .6, R: A.R, power: press(s.e), dt, soft: soft(), cam: { right: R.view.R, up: R.view.U, fwd: R.view.F }, opt: s.o, paint: A.paint === 'goma' ? null : lin(A.paint), wet: () => { A.moist = Math.min(1, A.moist + dt * .02); } });
  if (msg && !s.msg) { s.msg = 1; say(msg); }
  if (['pulgar', 'pellizco', 'dedos', 'anadir'].includes(A.tool) && (!s.stampAt || V.dist(h.p, s.stampAt) > .95)) { s.stampAt = h.p; stamp(h); }
  if (['alisar', 'esponja', 'costilla', 'raspador', 'vaciador'].includes(A.tool)) for (const q of A.stamps) if (V.dist(q, h.p) < A.R) q[3] *= Math.exp(-dt * 7);
}
/** Pinta donde tocas y, si quieres, también en los mismos puntos dando la vuelta. */
function paintAt(s, h) {
  const k = A.clay, free = A.form === 'libre'; if (!free && s.done) return; s.done = 1; s.hit = h; if (!s.c) { const b = k.bounds(), p = k.pos, lim = (b.max[1] - b.min[1]) * .12; let x = 0, z = 0, n = 0, a = 0; for (let j = 0; j < p.length; j += 3) if (p[j + 1] < lim) { x += p[j]; z += p[j + 2]; n++; } for (let i = 0; i < k.nv; i += 7) a += k.area[i]; s.c = [x / (n || 1), z / (n || 1)]; s.edge = clamp(1.15 * Math.sqrt(a / Math.ceil(k.nv / 7)), .05, .2); }
  const o = { R: A.R, edge: s.edge, c: s.c, form: free ? null : A.form, paint: A.paint === 'goma' ? null : lin(A.paint) }, N = A.form === 'franja' ? 1 : A.rep;
  for (let i = 0; i < N; i++) {
    let q = h; if (i) { const a = 2 * Math.PI * i / N, c = Math.cos(a), e = Math.sin(a), f = (v, x, z) => { const X = v[0] - x, Z = v[2] - z; return [X * c - Z * e + x, v[1], X * e + Z * c + z]; }, p = f(h.p, ...s.c), n = f(h.n, 0, 0), P = k.pos, M = k.nor; let b = 2.2, t = -1; for (let j = 0; j < P.length; j += 3) { const d = (P[j] - p[0]) ** 2 + (P[j + 1] - p[1]) ** 2 + (P[j + 2] - p[2]) ** 2; if (d < b && M[j] * n[0] + M[j + 1] * n[1] + M[j + 2] * n[2] > .2) { b = d; t = j; } } if (t < 0) continue; q = { p: [P[t], P[t + 1], P[t + 2]], n: [M[t], M[t + 1], M[t + 2]] }; }
    BRUSH.pincel(k, { ...o, hit: q });
  }
}
function stamp(h) { const u = V.norm(V.sub(R.view.U, V.mul(h.n, V.dot(R.view.U, h.n)))), a = Math.random() * .7 - .35, w = V.cross(h.n, u), t = V.add(V.mul(u, Math.cos(a)), V.mul(w, Math.sin(a))); A.stamps.push([...h.p, .75, ...t, Math.random() * 6]); while (A.stamps.length > 20) A.stamps.shift(); }
/** Las huellas viajan con el barro: se re-pegan a la superficie. */
function restamp() { for (const s of A.stamps) { let b = 1e9, j = -1; const p = A.clay.pos; for (let i = 0; i < p.length; i += 3) { const d = (p[i] - s[0]) ** 2 + (p[i + 1] - s[1]) ** 2 + (p[i + 2] - s[2]) ** 2; if (d < b) { b = d; j = i; } } if (j < 0 || b > 1.5) s[3] = 0; else { s[0] = p[j]; s[1] = p[j + 1]; s[2] = p[j + 2]; } } A.stamps = A.stamps.filter(s => s[3] > .05); }

function step(dt) {
  const s = stroke; if (!s) return; A.moist = Math.max(.25, A.moist - dt * .0022);
  if (A.wheel) {
    const p = wheelPt(s.x, s.y); let r, y = s.yy0 + p[1] - s.y0p; if (!s.sg && Math.abs(p[0]) > .5) { s.sg = Math.sign(p[0]); } r = s.sg ? Math.max(0, s.r0 + (p[0] - s.s0) * s.sg) : s.r0; const dr = r - s.r, dy = y - s.wy, k = 1 - Math.exp(-dt * 14); s.r += dr * k; s.wy += dy * k;
    const m = A.wheel.work(A.tool, { r: s.r, y: clamp(s.wy, 0, A.wheel.height), dr: dr * k, dy: dy * k, power: press(s.e), dt, R: A.R, soft: soft(), base: A.base, water: A.moist });
    if (m && m !== s.msg) { s.msg = m; say(m); } if (A.tool === 'aguja') { s.once = 1; end(); return; } if (A.tool === 'esponja') A.moist = Math.min(1, A.moist + dt * .03); A.wheel.build(A.clay); return;
  }
  if (s.grab) { const h = planeHit(R.pickRay(s.x, s.y), s.hit.p, s.pn); if (h) { s.grab.to(V.mul(V.sub(h, s.hit.p), .55 + .6 * A.power)); s.hitNow = V.add(s.grab.c, s.grab.last); if (!s.stampAt) { s.stampAt = 1; s.st = s.hit; } } return; }
  if (BRUSH[A.tool]) { const L = Math.hypot(s.x - (s.lx ?? s.x), s.y - (s.ly ?? s.y)), n = clamp(Math.ceil(L / 14), 1, 4), ax = s.lx ?? s.x, ay = s.ly ?? s.y; for (let i = 1; i <= n; i++) brushAt(ax + (s.x - ax) * i / n, ay + (s.y - ay) * i / n, dt / n); s.lx = s.x; s.ly = s.y; s.chk = (s.chk || 0) + dt; if (s.chk > .6) { s.chk = 0; if (A.clay.stretch() > 8) A.clay.remesh(); } }
}
function end(cancel) {
  const s = stroke; if (!s) return; stroke = null; if (cancel) { restore(s.before); return changed(true); } const c = A.clay, T = s.T; let n = 1;
  if (!A.wheel) {
    if (s.st) stamp({ p: s.hitNow, n: s.st.n });
    if (A.tool === 'churro') { const ch = coilPath(s); if (!ch) return changed(true); n = addCoil(c, ch.map(q => q.length > 2 ? q : [q[0], V.add(q[0], [.1, 0, 0])]), s.o === 'asa' ? A.coil * .8 : A.coil); }
    else if (A.tool === 'alambre') { if (Math.hypot(s.x - s.x0, s.y - s.y0) < 30) return paint(); const a = R.pickRay(s.x0, s.y0), b = R.pickRay(s.x, s.y), nn = V.norm(V.cross(a.d, b.d)); n = cutPlane(c, a.o, nn, s.o); if (!n) { say('Cruza la pieza de lado a lado.'); return paint(); } }
    else if (A.tool === 'aguja' && s.o === 'cortar') { if (s.path.length < 3) return paint(); const P = s.path.filter((q, i, a) => i % Math.ceil(a.length / 90) === 0 || i === a.length - 1); if (Math.hypot(P[0][0] - s.x, P[0][1] - s.y) < 34) P.push(P[0]); n = cutPath(c, P, R.view.VP, R.view.w, R.view.h); if (n > 1) { say(`Ahora hay ${n} piezas. Con «Mover» puedes recolocarlas o quitarlas.`); } }
    if (T.keep) c.settle(s.V0); if (c.stretch() > 1) c.remesh(); if (A.stamps.length) restamp(); if (A.tool === 'alambre' || A.tool === 'churro') A.sel = -1; resetDebt();
  }
  pushUndo(s.before); changed(); if (A.gravity && A.st.risk > 1 && A.stage === 'humeda') say(`Se está hundiendo por su peso. Ponle más barro abajo o hazla más baja.`);
}
/** Recorridos de churro según la variante. */
function coilPath(s) {
  const r = A.coil, c = A.clay, b = c.nv ? c.bounds() : null;
  if (s.o === 'libre') { let q = s.pts; if (q.length < 3) return null; for (let k = 0; k < 3; k++) q = q.map((p, i) => i && i < q.length - 1 ? V.mul(V.add(V.add(q[i - 1], p), q[i + 1]), 1 / 3) : p); return [q]; }
  if (s.o === 'asa') {
    const h = s.hitB; if (!h || V.dist(h.p, s.hit.p) < 1.5) { say('Arrastra de un punto a otro de la pared, por ejemplo de arriba abajo.'); return null; }
    const a = s.hit.p, d = h.p, cx = (b.min[0] + b.max[0]) / 2, cz = (b.min[2] + b.max[2]) / 2, out = V.norm([(a[0] + d[0]) / 2 - cx, 0, (a[2] + d[2]) / 2 - cz]), L = V.dist(a, d) * .95 + 1, A1 = V.mad(a, out, -r * .3), D = V.mad(d, out, -r * .3), p1 = V.add(V.mad(a, out, L), [0, .5, 0]), p2 = V.mad(d, out, L * .8), q = []; const side = V.norm(V.cross(out, V.sub(a, d)));
    for (let i = 0; i <= 28; i++) { const t = i / 28, u = 1 - t; q.push([0, 1, 2].map(k => u ** 3 * A1[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t ** 3 * D[k])); } return [q.map(p => V.mad(p, side, r * .5)), q, q.map(p => V.mad(p, side, -r * .5))];
  }
  const N = 64, tap = s.hit?.p || s.pts[0], cx = b ? (b.min[0] + b.max[0]) / 2 : 0, cz = b ? (b.min[2] + b.max[2]) / 2 : 0, r0 = Math.max(1, Math.hypot(tap[0] - cx, tap[2] - cz)), Y = new Array(N).fill(0), Q = new Array(N).fill(r0), W = new Array(N).fill(0);
  if (s.hit) { const p = c.pos; for (let j = 0; j < p.length; j += 3) { const x = p[j] - cx, z = p[j + 2] - cz, q = Math.hypot(x, z); if (Math.abs(q - r0) > 1.5 + r) continue; const k = Math.floor((Math.atan2(z, x) / 6.28318531 + 1) * N) % N; if (p[j + 1] > Y[k]) Y[k] = p[j + 1]; } for (let j = 0; j < p.length; j += 3) { const x = p[j] - cx, z = p[j + 2] - cz, q = Math.hypot(x, z); if (Math.abs(q - r0) > 1.5 + r) continue; const k = Math.floor((Math.atan2(z, x) / 6.28318531 + 1) * N) % N; if (p[j + 1] > Y[k] - .3) { if (!W[k]) Q[k] = 0; Q[k] += q; W[k]++; } } for (let k = 0; k < N; k++) if (W[k]) Q[k] /= W[k]; }
  const flat = Math.max(...Y) < 1.35 && s.hit; for (let k = 0; k < N; k++) if (flat) Q[k] = Math.min(r0, (b.max[0] - b.min[0]) / 2 - r); for (let q = 0; q < 6; q++) for (const a of [Y, Q]) { const o = a.slice(); for (let k = 0; k < N; k++) a[k] = (o[(k + N - 1) % N] + 2 * o[k] + o[(k + 1) % N]) / 4; }
  const ring = []; for (let k = 0; k <= N; k++) { const i = k % N, a = (i + .5) / N * 6.28318531, q = Math.max(r * 1.1, Q[i] + A.tilt); ring.push([cx + q * Math.cos(a), Y[i] + r * (s.hit ? .72 : 1), cz + q * Math.sin(a)]); } return [ring];
}

/* Acciones sobre piezas sueltas */
export const act = {
  pie: () => withPiece(q => q.stand()), quitar: () => { if (A.sel < 0) return say('Toca primero la pieza que quieres quitar.'); const { label, count } = A.clay.pieces(); if (count < 2) return say('Solo hay una pieza. Para empezar de cero usa «Barro nuevo».'); pushUndo(); const L = label[A.sel]; A.clay.filter(i => label[i] !== L); A.sel = -1; changed(); },
  copiar: () => { if (A.sel < 0) return say('Toca primero la pieza que quieres copiar.'); pushUndo(); const { label } = A.clay.pieces(), L = label[A.sel], c = new Clay().set(A.clay.pos.slice(), A.clay.idx.slice(), A.clay.mat.slice()); c.filter(i => label[i] === L); const n = A.clay.nv; for (let j = 0; j < c.pos.length; j += 3) { c.pos[j] += 2; c.pos[j + 2] += 2; } A.clay.append(c); A.sel = n; changed(); },
  pegar: () => { pushUndo(); const n = A.clay.remesh(() => {}); A.sel = -1; changed(); say(n > 1 ? `Siguen sueltas ${n} piezas: acércalas hasta que se toquen.` : 'Todo unido en una sola pieza. Repasa las juntas con Barbotina.'); }
};
function withPiece(f) { if (A.sel < 0) return say('Toca primero la pieza que quieres levantar.'); pushUndo(); f(new Piece(A.clay, A.sel)); changed(); }

/* Punteros: un dedo modela, dos mueven la cámara */
const pts = new Map(); let orbit = null;
const pos = e => { const b = cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
cv.addEventListener('pointerdown', e => {
  e.preventDefault(); ui.closeSheets?.(); shiftBy = [0, 0]; try { cv.setPointerCapture(e.pointerId); } catch {} const p = pos(e); pts.set(e.pointerId, p); hover = null;
  if (pts.size === 2) { if (stroke) end(performance.now() - stroke.t < 350); orbit = { k: 2 }; return; } if (pts.size > 2) return;
  if (A.use) { orbit = { k: 1 }; return; }
  if (e.button === 0 && !e.shiftKey) {
    const q = pick(p[0], p[1]) ? p : snapTo(p, e.pointerType === 'mouse' ? 9 : 30); if (q) shiftBy = [q[0] - p[0], q[1] - p[1]];
    if (begin(...(q || p), e)) { paint(); return; } if (A.lock) { orbit = { k: 'fija' }; return; }
  } orbit = { k: e.button === 1 || e.shiftKey ? 'pan' : 1 };
});
cv.addEventListener('pointermove', e => {
  const p = pos(e), o = pts.get(e.pointerId); if (!o) { if (e.pointerType === 'mouse') { hover = p; paint(); } return; } const c = R.cam;
  if (pts.size === 2 && orbit) { const [a, b] = [...pts.entries()].map(([id, q]) => [q, id === e.pointerId ? p : q]); const d0 = Math.hypot(a[0][0] - b[0][0], a[0][1] - b[0][1]), d1 = Math.hypot(a[1][0] - b[1][0], a[1][1] - b[1][1]), mx = (a[1][0] + b[1][0] - a[0][0] - b[0][0]) / 2, my = (a[1][1] + b[1][1] - a[0][1] - b[0][1]) / 2; c.dist = clamp(c.dist * d0 / Math.max(20, d1), 9, 110); turn(mx, my); }
  else if (stroke) { const ev = e.getCoalescedEvents?.() || []; if (['aguja', 'churro'].includes(A.tool)) for (const q of ev) moveTo(...plus(pos(q)), e); moveTo(...plus(p), e); }
  else if (orbit?.k === 'fija') { if (pick(p[0], p[1]) && begin(p[0], p[1], e)) orbit = null; }
  else if (orbit?.k === 'pan') { const k = c.dist * R.view.t * 2 / R.view.h; const q = V.add(V.mul(R.view.R, -(p[0] - o[0]) * k), V.mul(R.view.U, (p[1] - o[1]) * k)); c.tx = clamp(c.tx + q[0], -20, 20); c.ty = clamp(c.ty + q[1], 0, 35); c.tz = clamp(c.tz + q[2], -20, 20); }
  else if (orbit) turn(p[0] - o[0], p[1] - o[1]); pts.set(e.pointerId, p); paint();
});
/** Si el dedo cae a unos milímetros del barro, se cuenta como si lo tocara. */
let shiftBy = [0, 0]; const plus = p => [p[0] + shiftBy[0], p[1] + shiftBy[1]];
function snapTo(p, R0) { if (['alambre', 'churro', 'rodillo'].includes(A.tool) || (A.tool === 'aguja' && A.opt.aguja === 'cortar')) return null; for (let r = 7; r <= R0; r += 7) for (let i = 0; i < 12; i++) { const q = [p[0] + r * Math.cos(i * .5236), p[1] + r * Math.sin(i * .5236)]; if (pick(...q)) return [q[0] + 4 * Math.cos(i * .5236), q[1] + 4 * Math.sin(i * .5236)]; } return null; }
const turn = (dx, dy) => { const c = R.cam; c.az -= dx * .0075; c.el = clamp(c.el + dy * .0065, A.use ? .04 : -.35, A.use ? 1.3 : 1.5); if (A.use) { c.az = clamp(c.az, -1, 1); c.dist = Math.min(c.dist, A.use === 'cafe' ? 96 : 74); } };
const up = e => { if (!pts.delete(e.pointerId)) return; if (stroke) end(e.type === 'pointercancel'); if (!pts.size) orbit = null; else orbit = { k: 1 }; paint(); };
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('pointerleave', () => { hover = null; paint(); }); cv.addEventListener('contextmenu', e => e.preventDefault());
cv.addEventListener('wheel', e => { e.preventDefault(); R.cam.dist = clamp(R.cam.dist * Math.exp(e.deltaY * .0012), 9, 110); paint(); }, { passive: false });
export const nudge = { zoom: k => { R.cam.dist = clamp(R.cam.dist * k, 9, 110); paint(); }, turn: (a, b) => { turn(a, b); paint(); } };

/* ---------- Escena ---------- */
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
function look() { return { ...look0(), grain: GRAIN[A.body], ...texture() }; }
/** Dónde y cómo va la textura: por fuera, o por arriba si la pieza es plana. */
function texture() {
  const t = TEX[A.tex], m = A.m; if (!t?.i || !m?.b) return {}; const b = m.b, flat = m.h < m.dia * .3, H = flat ? m.dia / 2 : m.h, P = Math.max(.8, m.dia / 2 * .86), per = { 1: .17, 2: .36, 3: .34, 4: 1.25, 5: 2.15, 6: .52, 7: 1.7 }[t.i];
  const rep = per ? Math.max(1, Math.round(6.2831853 * P / per / (t.i === 3 ? 4 : t.i === 1 ? 2 : 1))) * (t.i === 3 ? 4 : t.i === 1 ? 2 : 1) * per / 6.2831853 : P; // vueltas enteras: sin costura
  const [lo, hi] = { toda: [-9, 99], abajo: [-9, H * .5], franja: [H * .32, H * .68], arriba: [H * .5, 99] }[A.texW] || [-9, 99];
  return { tex: t.i, texC: [(b.min[0] + b.max[0]) / 2, (b.min[2] + b.max[2]) / 2, rep, flat ? 1 : 0], texR: [lo, hi, t.f, A.texP && (A.use || A.preview || A.stage !== 'humeda') ? 1 : 0] };
}
function look0() {
  const b = BODY[A.body]; let i = STAGES.indexOf(A.stage); const fin = A.use || A.preview;
  if (A.cover === 'barniz' && (fin || i >= 2)) return { dry: i >= 3 || fin ? mix(b.fired, [.8, .68, .58], .12) : b.dry, wet: b.wet, moist: 0, fired: 1, coat: VARNISH[A.varnish][1], speck: A.speck ? 1 : 0 };
  if (b.air) {
    const done = fin || i === 4, z = GLAZE[A.glaze], y = GLAZE[A.dip], o = { dry: b.dry, wet: b.wet, moist: done ? 0 : [.62 + .55 * A.moist, .5, 0, 0, 0][i], fired: 1, crack: !fin && i >= 2 || (fin && i >= 2) ? 1 : 0 };
    if (done) { if (A.glaze !== 'ninguno' && z.c) o.base = z.c; if (A.dip !== 'no' && y?.c) { o.base2 = y.c; o.baseY = (A.m?.h || 8) * A.dipH; } o.coat = VARNISH[A.varnish]?.[1] || 0; o.speck = A.speck ? 1 : 0; } return o;
  }
  if (fin) i = 4; const z = GLAZE[A.glaze]; const o = { dry: i >= 3 ? (i === 4 ? b.fired : mix(b.fired, [.8, .68, .58], .22)) : b.dry, wet: b.wet, moist: [.62 + .55 * A.moist, .62, .06, 0, 0][i], fired: i >= 4 ? 1 : 0 }; if (i === 4 && z.c) { o.glaze = z.c; o.gloss = FINISH[A.finish][1] || z.g; o.opaque = z.o; }
  if (i === 4 && A.dip !== 'no' && GLAZE[A.dip].c) { const d = GLAZE[A.dip]; o.glaze2 = d.c; o.opaque2 = d.o; o.gloss2 = FINISH[A.finish][1] || d.g; o.dipY = (A.m?.h || 8) * (A.use ? A.useData.k : 1) * A.dipH; } o.speck = i >= 3 && A.speck ? 1 : 0; return o; }
const KIND = { palillo: [['tStick', 4]], aguja: [['tNeedle', 8], ['tNeedleH', 4]], vaciador: [['tLoop', 8], ['tLoopH', 4]], retornear: [['tLoop', 8], ['tLoopH', 4]], esponja: [['tSponge', 5]], costilla: [['tRib', 8]], raspador: [['tScraper', 8], ['tScraperH', 4]], pincel: [['tBrush', 5], ['tBrushH', 4]] };
export function scene() {
  if (A.use) { const u = A.useData; return { clay: A.clay, objM: u.objM, stamps: A.wheel ? [] : A.stamps, rings: A.wheel ? A.wheel.rings : A.rings, look: look(), use: u.list, dim: u.dim, lamp: u.lamp }; }
  const s = { clay: A.clay, angle: A.angle || 0, wheel: !!A.wheel || A.tec === 'torno', stamps: A.wheel ? [] : A.stamps, rings: A.wheel ? A.wheel.rings : A.rings, look: look(), cut: A.cut, cutC: cutC() };
  let h = null; if (stroke && !A.wheel) h = stroke.grab ? { p: stroke.hitNow || stroke.hit.p, n: stroke.hit.n } : BRUSH[A.tool] ? stroke.hit : null; else if (hover && !stroke) h = pick(...hover); else if (stroke && A.wheel) { const f = R.view.R, q = stroke.sg || (stroke.s0 >= 0 ? 1 : -1); h = { p: [f[0] * q * stroke.r, stroke.wy, f[2] * q * stroke.r], n: [f[0] * q, .25, f[2] * q], w: 1 }; }
  if (h) {
    let p = h.p, n = h.n; if (A.angle && !h.w) { const c = Math.cos(A.angle), q = Math.sin(A.angle), f = v => [v[0] * c + v[2] * q, v[1], -v[0] * q + v[2] * c]; p = f(p); n = f(n); }
    const T = tools()[A.tool]; if (T.r) s.cursor = [...p, A.R * ({ palma: 2.2, costilla: 1.5, raspador: 1.3, palillo: .3, vaciador: .75, pincel: .8, retornear: .5 }[A.tool] || 1)];
    const K = KIND[A.tool]; if (K) { const flat = ['esponja', 'costilla', 'raspador'].includes(A.tool), y = V.norm(flat && A.tool === 'esponja' ? n : V.add(V.mul(n, .75), V.add(V.mul(R.view.R, .55), V.mul(R.view.U, .55)))), x = V.norm(V.cross(y, V.mad(R.view.F, R.view.U, .01))), z = V.cross(x, y), k = ['palillo', 'aguja'].includes(A.tool) ? .8 : clamp(A.R / 1.8, .5, 1.5), m = M.frame(x, y, z, V.mad(p, n, .02), k); s.toolMesh = K.map(([a, b]) => ({ k: a, kind: b, m })); }
  }
  if (A.tool === 'rodillo' && stroke?.at) { const d = stroke.dir, x = [-d[2], 0, d[0]], b = A.m.b, y = Math.max(A.guide, Math.min(quickTop(stroke.at, d), 12)); s.toolMesh = [{ k: 'roller', kind: 4, m: M.frame(x, [0, 1, 0], V.cross(x, [0, 1, 0]), [stroke.at[0], y + 2.5, stroke.at[2]]) }]; }
  if (A.ref !== 'no' && A.m) { const d = REFS[A.ref].d / 2, vr = R.view?.R || [1, 0, 0], k = A.m.dia / 2 + d + 2; s.ref = [vr[0] * k, s.wheel ? -5.2 : 0, vr[2] * k]; }
  if (A.proj && A.ghostOn && !['esmaltada', 'bizcocho'].includes(A.stage)) { const c = cutC(); s.ghost = [c[0], c[2]]; } return s;
}
const quickTop = (c, d) => { let t = 0; const p = A.clay.pos; for (let j = 0; j < p.length; j += 3) if (p[j + 1] > t && Math.abs((p[j] - c[0]) * d[0] + (p[j + 2] - c[2]) * d[2]) < 1) t = p[j + 1]; return t; };

const nf = (v, d = 1) => v.toFixed(d).replace('.', ',');
function overlay() {
  const d = Math.min(devicePixelRatio || 1, 2), w = ov.clientWidth, h = ov.clientHeight; if (ov.width !== Math.round(w * d)) ov.width = Math.round(w * d); if (ov.height !== Math.round(h * d)) ov.height = Math.round(h * d); g2.setTransform(d, 0, 0, d, 0, 0); g2.clearRect(0, 0, w, h); g2.lineCap = g2.lineJoin = 'round';
  if (A.use) return steam(w);
  const seg = (a, b) => { g2.beginPath(); g2.moveTo(a[0], a[1]); g2.lineTo(b[0], b[1]); g2.stroke(); }, tag = (p, t) => { g2.font = '600 14px "Familjen Grotesk", system-ui, sans-serif'; const m = g2.measureText(t).width + 14; g2.fillStyle = '#fbfaf7'; g2.beginPath(); g2.roundRect(p[0] - m / 2, p[1] - 12, m, 24, 4); g2.fill(); g2.fillStyle = '#231f1c'; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.fillText(t, p[0], p[1] + 1); };
  if (A.dims && A.m && A.clay.nv && !A.probe && Math.abs(R.cam.el) < 1.2) {
    const m = A.m, b = m.b, c = [(b.min[0] + b.max[0]) / 2, 0, (b.min[2] + b.max[2]) / 2], r = R.view.R, k = m.dia / 2 + 1.1, o = q => R.project(q), f = V.norm([-R.view.F[0], 0, -R.view.F[2]]);
    g2.strokeStyle = 'rgba(251,250,247,.9)'; g2.lineWidth = 1.5; const B = V.mad(c, r, -k), a0 = o(B), a1 = o([B[0], m.h, B[2]]); seg(a0, a1); for (const q of [a0, a1]) seg([q[0] - 5, q[1]], [q[0] + 5, q[1]]); if (a0[1] - a1[1] > 26) tag([a0[0], (a0[1] + a1[1]) / 2], nf(m.h)); else tag([a1[0], a1[1] - 16], nf(m.h));
    const D = V.mad(c, f, m.dia / 2 + 1.2), d0 = o(V.mad(D, r, -m.dia / 2)), d1 = o(V.mad(D, r, m.dia / 2)); seg(d0, d1); for (const q of [d0, d1]) seg([q[0], q[1] - 5], [q[0], q[1] + 5]); tag([(d0[0] + d1[0]) / 2, (d0[1] + d1[1]) / 2], nf(m.dia) + ' cm');
  }
  if (A.probe) { const q = R.project(A.probe.p); g2.fillStyle = '#233c8c'; g2.beginPath(); g2.arc(q[0], q[1], 5, 0, 7); g2.fill(); tag([q[0], q[1] - 24], nf(A.probe.t) + ' cm'); }
  if (stroke && !A.wheel) {
    if (A.tool === 'alambre') { g2.strokeStyle = 'rgba(35,31,28,.45)'; g2.lineWidth = 4; seg([stroke.x0, stroke.y0], [stroke.x, stroke.y]); g2.strokeStyle = '#f3f1ea'; g2.lineWidth = 1.6; seg([stroke.x0, stroke.y0], [stroke.x, stroke.y]); }
    if (A.tool === 'aguja' && stroke.o === 'cortar') { g2.strokeStyle = '#fbfaf7'; g2.lineWidth = 2; g2.setLineDash([7, 5]); g2.beginPath(); stroke.path.forEach((q, i) => i ? g2.lineTo(q[0], q[1]) : g2.moveTo(q[0], q[1])); g2.stroke(); g2.setLineDash([]); }
    if (A.tool === 'churro') { let q = stroke.o === 'libre' ? [stroke.pts] : stroke.o === 'anillo' ? coilPath(stroke) : null; if (stroke.o === 'asa') { const a = R.project(stroke.hit.p); g2.strokeStyle = '#fbfaf7'; g2.lineWidth = 3; seg(a, [stroke.x, stroke.y]); } if (q) for (const L of q) { const P = L.map(p => R.project(p)); g2.strokeStyle = 'rgba(251,250,247,.65)'; g2.lineWidth = Math.max(3, A.coil * 2 * R.view.h / (2 * R.view.t * P[0]?.[2] || 40)); g2.beginPath(); P.forEach((p, i) => i ? g2.lineTo(p[0], p[1]) : g2.moveTo(p[0], p[1])); g2.stroke(); } }
  }
}

/* ---------- Bucle ---------- */
let last = 0, slow = 0, tick = 0, lt = 0; A.angle = 0; const calm = matchMedia('(prefers-reduced-motion:reduce)');
export function loop(t) {
  requestAnimationFrame(loop); const dt = Math.min(.05, (t - last) / 1000 || .016); last = t; advance(dt, t);
}
export function advance(dt, t) {
  if (A.use) { if (dirty > 0) { dirty--; R.draw(scene()); overlay(); } else if (A.useData.steam && !calm.matches && t - lt > 45) { lt = t; overlay(); } return; }
  if (stroke) { step(dt); dirty = 2; if (t - lt > 160) { lt = t; if (stroke) live(); } }
  if (A.wheel) { const w = A.wheel, v = (calm.matches && !stroke ? .12 : 1) * A.speed * 11; w.vr += (v - w.vr) * Math.min(1, dt * 3); if (w.vr > .02) { A.angle = (A.angle + w.vr * dt) % 6.2831853; dirty = Math.max(dirty, 1); } } else if (A.angle) { A.angle = 0; dirty = 2; }
  tick += dt; if (tick > .3) { tick = 0; if (A.gravity && A.stage === 'humeda' && A.clay.nv && A.st.risk > 1 && !(stroke && !A.wheel)) { const k = Math.min(.016, (A.st.risk - 1) * .03 + .002); if (A.wheel) { A.wheel.slump(A.st.y, k); A.wheel.build(A.clay); } else slump(A.clay, A.st.y, k); A.st = stability(A.clay, firm()); if (A.st.risk <= 1) changed(); else live(); paint(); } else if (stroke && A.wheel) A.st = stability(A.clay, firm()); }
  if (dirty > 0) { dirty--; const a = performance.now(); R.draw(scene()); overlay(); if (dt > .034 && (stroke || A.wheel)) { if (++slow > 25 && R.scale > .6) { R.scale -= .12; slow = 0; } } else slow = Math.max(0, slow - .5); }
}
new ResizeObserver(() => paint()).observe(cv);
export const debug = { begin: (x, y) => begin(x, y, { pointerType: 'mouse' }), moveTo, end: () => end(), get stroke() { return stroke; } };
