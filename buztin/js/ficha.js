// Ficha de taller en PDF: medidas y sección a tamaño real, para llevar al estudio.
const PT = 72 / 2.54; // puntos por centímetro
const txt = s => '(' + [...String(s)].map(c => { const k = c.charCodeAt(0); return '()\\'.includes(c) ? '\\' + c : k < 127 ? c : k < 256 ? '\\' + k.toString(8).padStart(3, '0') : c === '–' || c === '−' ? '-' : '?'; }).join('') + ')';
const bin = s => Uint8Array.from(s, c => c.charCodeAt(0));

/** Sección vertical de la malla por z = cz: segmentos [x1, y1, x2, y2]. */
export function section(pos, idx, cz) {
  const S = []; for (let t = 0; t < idx.length; t += 3) { const q = []; for (let k = 0; k < 3; k++) { const a = idx[t + k] * 3, b = idx[t + (k + 1) % 3] * 3, u = pos[a + 2] - cz, v = pos[b + 2] - cz; if ((u < 0) !== (v < 0)) { const f = u / (u - v); q.push(pos[a] + (pos[b] - pos[a]) * f, pos[a + 1] + (pos[b + 1] - pos[a + 1]) * f); } } if (q.length === 4) S.push(q); } return S;
}
/** d: {title, rows:[[etiqueta, húmedo, cocido]], notes:[...], jpg:{data,w,h}, seg, cx, w, h} */
export function pdf(d) {
  const W = 595.28, H = 841.89, m = 2 * PT, page = []; let c = '';
  const T = (x, y, s, z = 11, b = 0) => { c += `BT /F${b ? 2 : 1} ${z} Tf ${x.toFixed(1)} ${y.toFixed(1)} Td ${txt(s)} Tj ET\n`; }, line = (a, b, e, f) => { c += `${a.toFixed(2)} ${b.toFixed(2)} m ${e.toFixed(2)} ${f.toFixed(2)} l S\n`; };
  const wrap = (s, n) => { const o = []; let l = ''; for (const w of s.split(' ')) { if ((l + ' ' + w).length > n) { o.push(l); l = w; } else l = l ? l + ' ' + w : w; } o.push(l); return o; };
  T(m, H - m - 10, d.title, 24, 1); T(m, H - m - 30, d.sub, 11); const iw = 8.6 * PT, ih = iw * d.jpg.h / d.jpg.w; c += `q ${iw.toFixed(1)} 0 0 ${ih.toFixed(1)} ${m.toFixed(1)} ${(H - m - 48 - ih).toFixed(1)} cm /I Do Q\n`;
  let y = H - m - 62; const x = m + iw + 20; T(x + 78, y, 'Húmeda', 10); T(x + 146, y, d.end || 'Cocida', 10); for (const r of d.rows) { y -= 20; T(x, y, r[0], 11); T(x + 78, y, r[1], 11, 1); T(x + 146, y, r[2], 11, 1); c += '.8 G .5 w '; line(x, y - 6, W - m, y - 6); c += '0 G '; }
  y = Math.min(y, H - m - 48 - ih) - 30; for (const [h, L] of d.notes) { T(m, y, h, 13, 1); y -= 18; for (const s of L) { wrap('- ' + s, 92).forEach((l, i) => { T(m + (i ? 7 : 0), y, l, 11); y -= 15; }); } y -= 10; } page.push(c);
  // Página 2: sección a tamaño real
  c = ''; const half = d.w > 17.4, big = d.h > 23.5, k = PT, bx = half ? m + .4 * PT : W / 2, by = m + 1.2 * PT; T(m, H - m, half ? 'Media sección a tamaño real, en barro húmedo' : 'Sección a tamaño real, en barro húmedo', 15, 1); T(m, H - m - 17, 'Imprime al 100 %, sin ajustar a la página. Comprueba que esta regla mide 5 cm.', 10); if (big) T(m, H - m - 31, `La pieza mide ${d.h.toFixed(1).replace('.', ',')} cm y no cabe entera en un A4: falta la parte alta.`, 10);
  c += '1 w '; const ry = m * .62; line(m, ry, m + 5 * PT, ry); for (let i = 0; i <= 5; i++) { line(m + i * PT, ry, m + i * PT, ry + 5); } T(m + 5 * PT + 6, ry - 3, '5 cm', 9);
  c += '.75 G .4 w '; line(m, by, W - m, by); c += '[4 4] 0 d '; line(bx, by, bx, by + Math.min(d.h + .8, 23.8) * PT); c += '[] 0 d 0 G 1 w 1 J 1 j '; for (const s of d.seg) { let a = s[0] - d.cx, b = s[2] - d.cx; if (half && (a < 0 || b < 0)) continue; if (Math.max(s[1], s[3]) > 23.5) continue; c += `${(bx + a * k).toFixed(2)} ${(by + s[1] * k).toFixed(2)} m ${(bx + b * k).toFixed(2)} ${(by + s[3] * k).toFixed(2)} l\n`; } c += 'S\n'; page.push(c);
  const out = [], off = []; let n = 0; const raw = u => { out.push(u); n += u.length; }, obj = (i, s, data) => { off[i] = n; raw(bin(`${i} 0 obj\n${s}\n`)); if (data) { raw(bin('stream\n')); raw(data); raw(bin('\nendstream\n')); } raw(bin('endobj\n')); };
  raw(bin('%PDF-1.4\n')); obj(1, '<</Type/Catalog/Pages 2 0 R>>'); obj(2, '<</Type/Pages/Kids[3 0 R 4 0 R]/Count 2>>'); const res = '/Resources<</Font<</F1 7 0 R/F2 8 0 R>>/XObject<</I 9 0 R>>>>'; for (const i of [0, 1]) obj(3 + i, `<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${W} ${H}]${res}/Contents ${5 + i} 0 R>>`); page.forEach((s, i) => { const u = bin(s); obj(5 + i, `<</Length ${u.length}>>`, u); }); obj(7, '<</Type/Font/Subtype/Type1/BaseFont/Helvetica/Encoding/WinAnsiEncoding>>'); obj(8, '<</Type/Font/Subtype/Type1/BaseFont/Helvetica-Bold/Encoding/WinAnsiEncoding>>'); obj(9, `<</Type/XObject/Subtype/Image/Width ${d.jpg.w}/Height ${d.jpg.h}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${d.jpg.data.length}>>`, d.jpg.data);
  const x0 = n; raw(bin(`xref\n0 10\n0000000000 65535 f \n${off.slice(1).map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<</Size 10/Root 1 0 R>>\nstartxref\n${x0}\n%%EOF`)); return new Blob(out, { type: 'application/pdf' });
}
