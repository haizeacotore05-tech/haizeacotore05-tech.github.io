// Guardado en este dispositivo (IndexedDB). Si no está disponible, la app sigue funcionando.
let db; const open = () => db ||= new Promise((ok, no) => { const r = indexedDB.open('buztin', 1); r.onupgradeneeded = () => r.result.createObjectStore('p', { keyPath: 'id' }); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const run = async (mode, f) => { try { const d = await open(); return await new Promise((ok, no) => { const q = f(d.transaction('p', mode).objectStore('p')); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); }); } catch { return null; } };
export const put = o => run('readwrite', s => s.put(o)), get = id => run('readonly', s => s.get(id)), all = () => run('readonly', s => s.getAll()), del = id => run('readwrite', s => s.delete(id));

export function stl(clay) { // binario, en milímetros
  const n = clay.idx.length / 3, b = new DataView(new ArrayBuffer(84 + n * 50)); b.setUint32(80, n, true); let o = 84; const p = clay.pos;
  for (let t = 0; t < clay.idx.length; t += 3) { o += 12; for (let k = 0; k < 3; k++) { const j = clay.idx[t + k] * 3; b.setFloat32(o, p[j] * 10, true); b.setFloat32(o + 4, -p[j + 2] * 10, true); b.setFloat32(o + 8, p[j + 1] * 10, true); o += 12; } o += 2; }
  return new Blob([b.buffer], { type: 'model/stl' });
}

/* Llevar las piezas de un sitio a otro: un archivo de texto con las mallas dentro */
const KIND = { Float32Array, Uint32Array };
const enc = a => { const u = new Uint8Array(a.buffer, a.byteOffset, a.byteLength); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); };
const dec = (t, b) => { const s = atob(b), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return new KIND[t](u.buffer); };
export const toFile = L => new Blob([JSON.stringify({ buztin: 1, piezas: L }, (k, v) => v instanceof Float32Array || v instanceof Uint32Array ? { $: v.constructor.name, b: enc(v) } : v)], { type: 'application/json' });
/** Lee el archivo y descarta lo que no sea una pieza entera. */
export function fromFile(text) {
  const o = JSON.parse(text, (k, v) => v && typeof v === 'object' && KIND[v.$] && typeof v.b === 'string' ? dec(v.$, v.b) : v); if (!o || o.buztin !== 1 || !Array.isArray(o.piezas)) throw new Error('formato');
  return o.piezas.filter(q => {
    if (!q || typeof q.id !== 'string' || !q.s) return false; const c = q.s.clay, w = q.s.wheel;
    if (c) { const n = c.pos?.length / 3; if (!(c.pos instanceof Float32Array && c.idx instanceof Uint32Array && c.mat instanceof Float32Array) || !n || n % 1 || (c.mat.length !== n * 6 && c.mat.length !== n * 4)) return false; for (const i of c.idx) if (i >= n) return false; }
    else if (!Array.isArray(w?.P) || w.P.length < 4) return false;
    q.name = String(q.name || 'Pieza').slice(0, 40); q.pic = /^data:image\/(jpeg|png);base64,[\w+/=]+$/.test(q.pic) ? q.pic : ''; return !!q.pic;
  });
}
