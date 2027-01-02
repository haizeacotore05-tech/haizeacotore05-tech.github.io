// Hacerla con las manos: un paso por pantalla, en grande, con las medidas de la pieza. Se guarda por dónde vas.
const KEY = 'buztin-guia', $ = s => document.querySelector(s), nf = (v, d = 1) => v.toFixed(d).replace('.', ','), esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const read = () => { try { const o = JSON.parse(localStorage.getItem(KEY)); return o?.steps?.length ? o : null; } catch { return null; } }, write = o => { try { o ? localStorage.setItem(KEY, JSON.stringify(o)) : localStorage.removeItem(KEY); } catch {} };
export const pending = read;

/* Dibujos a escala: w y h en cm */
const draw = (w, h, body, pad = 1.6) => `<svg viewBox="${-pad} ${-pad} ${w + 2 * pad} ${h + 2 * pad}" role="img" aria-label="Esquema con medidas">${body}</svg>`;
const line = (x1, y1, x2, y2, t, tx, ty, s) => `<path d="M${x1} ${y1}L${x2} ${y2}" class="cota" stroke-width="${s * .011}"/><text x="${tx}" y="${ty}" font-size="${s * .1}" text-anchor="middle">${t}</text>`;
const disc = d => { const s = Math.max(d, 6); return draw(d, d, `<circle cx="${d / 2}" cy="${d / 2}" r="${d / 2}" class="barro"/>` + line(d * .06, d / 2, d * .94, d / 2, nf(d) + ' cm', d / 2, d / 2 - s * .05, s), .3); };
const side = (prof, d, h, fill = 1) => { // silueta con las tiras marcadas
  const s = Math.max(d, h), c = d / 2, n = prof.length, up = Math.max(1, Math.round(n * fill)); let o = '';
  prof.forEach((q, i) => { const y = h - q.y, r = q.r; o += `<rect x="${c - r}" y="${y - q.t / 2}" width="${2 * r}" height="${q.t}" rx="${q.t / 2}" class="${i < up ? 'barro' : 'falta'}"/>`; });
  return draw(d, h, o + line(d + s * .07, 0, d + s * .07, h, '', 0, 0, s) + `<text x="${d + s * .10}" y="${h / 2}" font-size="${s * .1}">${nf(h)} cm</text>` + line(0, h + s * .07, d, h + s * .07, nf(d) + ' cm', d / 2, h + s * .18, s), s * .42); };

/** d: medidas en barro húmedo, en cm. Devuelve los pasos: t título, x texto, l lista para marcar, v dibujo, m dato grande */
export function steps(d) {
  const P = [], cm = v => nf(v) + ' cm', H = d.hand, list = ['Barro que seca al aire: ' + d.grams + ' g', 'Papel de horno, para que no se pegue', 'Un vaso con agua y una esponja o trapo', 'Un cuchillo sin sierra']; const sheet = H || d.flat;
  if (sheet) list.push(`Una botella lisa y dos listones o libros finos de ${cm(d.base)} de alto`); if (d.tex) list.push('Para la textura: ' + d.tex.con); list.push('Lija fina, para el final'); if (d.color || d.varnish) list.push([d.color && 'Pintura acrílica', d.varnish && 'barniz acrílico'].filter(Boolean).join(' y '));
  P.push({ t: 'Prepara la mesa', x: 'Marca lo que ya tienes. Guarda el barro que no uses en una bolsa cerrada.', l: list });
  P.push({ t: 'Amasa', m: '3 minutos', x: 'Aprieta, dobla y gira hasta que esté blando y sin grietas. Si se cuartea al doblarlo, mójate los dedos y sigue.' });
  if (H) {
    P.push({ t: 'Corta la base', m: `${cm(H.base)} de ancho`, v: disc(H.base), x: `Estira el barro entre los dos listones: así queda a ${cm(d.base)} de grosor por todas partes. Busca un vaso o un plato de ese tamaño y corta alrededor.` });
    P.push({ t: `Haz ${H.coils.length} tiras`, m: `${cm(H.d)} de gruesas`, x: 'Rueda el barro con las palmas, del centro hacia fuera. Marca cada una cuando la tengas y tápalas con un trapo húmedo.', l: H.coils.map((q, i) => `Tira ${i + 1}: ${Math.round(q.len)} cm de larga`) });
    const pr = H.coils.map(q => ({ y: q.y, r: q.len / 6.2832 + H.d / 2, t: H.d * .92 })), half = Math.ceil(pr.length / 2), yh = pr[half - 1].y + H.d / 2;
    P.push({ t: 'Sube la primera mitad', m: `Hasta ${cm(yh)} de alto`, v: side(pr, d.dia, d.h, half / pr.length), x: 'Raya con el cuchillo el borde de la base y moja las rayas. Pega la primera tira y aprieta. Sigue con la 2, la 3… rayando y mojando entre una y otra. Empieza cada tira en un sitio distinto.' });
    P.push({ t: 'Descansa y termina de subir', m: `Hasta ${cm(d.h)} de alto`, v: side(pr, d.dia, d.h, 1), x: 'Espera media hora: así la pared aguanta el peso. Luego pega el resto de las tiras y compara la forma con el dibujo.' });
    P.push({ t: 'Borra las juntas', m: `Pared de ${cm(d.wall)}`, x: 'Sujeta la pared por dentro con una mano. Con el pulgar de la otra, arrastra el barro de cada tira sobre la de abajo. Hazlo también por dentro: es lo que evita que se abra al secar.' + (H.straight ? ' Como es recta, otro día puedes probar con una sola plancha de barro en vez de tiras.' : '') });
  } else if (d.flat) {
    const D = d.dia + Math.max(0, d.h - d.base) * 1.6; P.push({ t: 'Corta un círculo', m: `${cm(D)} de ancho`, v: disc(D), x: `Estira el barro entre los dos listones, a ${cm(d.base)} de grosor. Es más grande que la pieza porque el borde se levanta después. Usa un plato de ese tamaño como plantilla.` });
    if (d.h - d.base > .5) P.push({ t: 'Levanta el borde', m: `${cm(d.h)} de alto`, v: side([{ y: d.base / 2, r: d.dia / 2, t: d.base }], d.dia, d.h, 1), x: `Pon el círculo sobre papel de horno y dobla el borde hacia arriba, poco a poco, dando toda la vuelta. Lo más fácil: apóyalo dentro de un plato hondo de unos ${Math.round(d.dia)} cm y que él haga la forma.` });
  } else if (d.hollow) P.push({ t: 'Dale forma', m: `${cm(d.h)} de alto y ${cm(d.dia)} de ancho`, x: `Haz una bola, húndele el pulgar en el centro hasta dejar ${cm(d.base || .8)} de fondo y pellizca la pared girando la pieza, hasta que mida ${cm(d.wall || .7)}.` });
  else P.push({ t: 'Dale forma', m: `${cm(d.h)} de alto y ${cm(d.dia)} de ancho`, x: 'Si pasa de 3 cm de gruesa, pon dentro una bola apretada de papel de aluminio y cúbrela con 1 cm de barro: pesa menos y no se agrieta.' });
  if (d.handle) P.push({ t: 'Pega el asa', m: 'Cuando esté firme', x: 'Haz una tira, dóblala en forma de asa y espera 20 minutos a que aguante sola. Raya y moja los cuatro puntos de contacto, aprieta y alisa la unión con un dedo mojado.' });
  P.push({ t: 'Alisa', x: 'Pasa la esponja apenas húmeda por dentro, por fuera y por el borde. Poca agua: si brilla, te has pasado.' });
  if (d.tex) P.push({ t: 'Haz la textura', m: d.tex.where, x: `Con ${d.tex.con}. ${d.tex.x} Prueba antes en un trozo que te sobre.` });
  P.push({ t: 'Ponla a secar', m: `${d.hours} horas`, x: 'Tapada con plástico suelto el primer día. Después, al aire y dándole la vuelta. Lejos del sol y del radiador.', act: 'secar' });
  P.push({ t: 'Lija', m: 'Cuando ya no esté fría', x: 'Lija suave los bordes y los bultos, mejor en la ventana y con mascarilla: el polvo no es bueno de respirar. Quita el polvo con un trapo casi seco.' });
  if (d.color || d.varnish || d.wash) P.push({ t: d.color || d.wash ? 'Pinta' : 'Barniza', x: [d.wash && 'Primero, pintura marrón muy aguada por encima de la textura y limpia enseguida: se queda en los huecos.', d.color && `Dos capas finas de ${d.color}, dejando secar entre una y otra.`, d.varnish && `Al final, dos capas de barniz ${d.varnish}.`].filter(Boolean).join(' ') });
  P.push({ t: '¡Hecha!', x: 'Es de adorno: no vale para beber, comer ni meterla en agua, ni con barniz. Hazle una foto y compárala con la de la app.' }); return P;
}

let st = null, hooks = {}, wl = null;
const awake = async on => { try { if (on) wl = await navigator.wakeLock?.request('screen'); else { await wl?.release(); wl = null; } } catch {} };
document.addEventListener('visibilitychange', () => { if (!document.hidden && $('#guia')?.open) awake(true); });
export function show(data, h) {
  hooks = h; st = data || read(); if (!st) return; write(st); let g = $('#guia'); if (!g) { g = document.createElement('dialog'); g.id = 'guia'; g.setAttribute('aria-label', 'Hacerla paso a paso'); document.body.append(g); g.onclick = click; g.onchange = e => { const [i, k] = (e.target.dataset.k || '').split('-'); if (k) { (st.ok ||= {})[i + '-' + k] = e.target.checked; write(st); } }; g.onclose = () => { awake(false); hooks.done?.(); }; g.onkeydown = e => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); }; }
  render(); if (!g.open) g.showModal(); awake(true);
}
function render() {
  const g = $('#guia'), i = st.i, s = st.steps[i], n = st.steps.length, last = i === n - 1;
  g.innerHTML = `<header><b>${esc(st.name)}</b><span>Paso ${i + 1} de ${n}</span><button class="btn" data-g="x">Cerrar</button></header><div class="gp" aria-hidden="true">${st.steps.map((q, k) => `<i class="${k < i ? 'on' : k === i ? 'now' : ''}"></i>`).join('')}</div>
<main tabindex="-1"><h2>${esc(s.t)}</h2>${s.m ? `<p class="gm">${esc(s.m)}</p>` : ''}${s.v ? `<div class="gv">${s.v}</div>` : ''}<p>${esc(s.x)}</p>${s.l ? `<ul>${s.l.map((q, k) => `<li><label><input type="checkbox" data-k="${i}-${k}" ${st.ok?.[i + '-' + k] ? 'checked' : ''}><span>${esc(q)}</span></label></li>`).join('')}</ul>` : ''}${s.act === 'secar' ? `<button class="btn wide" data-g="secar">${st.dry ? 'Apuntado. Te aviso en «Hacerla»' : 'La pongo a secar ahora'}</button>` : ''}</main>
<footer><button class="btn" data-g="-1" ${i ? '' : 'disabled'}>Atrás</button><button class="btn pri" data-g="${last ? 'fin' : 1}">${last ? 'Terminar' : 'Siguiente'}</button></footer>`; g.querySelector('main').focus({ preventScroll: true });
}
function go(k) { const i = st.i + k; if (i < 0 || i >= st.steps.length) return; st.i = i; write(st); render(); }
function click(e) { const d = e.target.closest('button')?.dataset.g; if (!d) return; if (d === 'x') $('#guia').close(); else if (d === 'fin') { write(null); $('#guia').close(); } else if (d === 'secar') { if (!st.dry) { st.dry = true; write(st); hooks.dry?.(); render(); } } else go(+d); }
