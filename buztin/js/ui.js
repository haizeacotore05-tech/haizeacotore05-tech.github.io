// Interfaz: paneles, controles y textos.
import { A, R, bind, start, addShape, undo, setTec, setTool, tools, setStage, report, keep, open, photo, goStep, checks, setSpeed, setRef, act, frame, frameUse, view, paint, loop, changed, nudge, advance, scene, debug, enterUse, leave, resize, sheet, toFired, shrinkNow, air, stage, adapt, repair, dryHours, hands, current } from './app.js';
import * as guia from './guia.js';
import { BODY, FORMN, TEX, TEXW, GLAZE, FINISH, VARNISH, PAINTS, lin, AIR, STAGE, STAGES, TECH, ICON, COLORS } from './data.js';
import { USES, JEWEL } from './use.js';
import { PROJECTS, REFS } from './projects.js';
import { RHO } from './clay.js';
import * as store from './store.js';

const $ = s => document.querySelector(s), nf = (v, d = 1) => (v ?? 0).toFixed(d).replace('.', ','), esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const rgb = c => `rgb(${c.map(v => Math.round(255 * Math.pow(Math.min(1, v), 1 / 2.2))).join()})`, wide = () => innerWidth >= 900, remember = (k, v) => { try { localStorage.setItem(k, v); } catch {} }, recall = k => { try { return localStorage.getItem(k); } catch { return null; } };
let tab = 'modelar', sub = 'proyectos', dl = null, tt = 0; const neu = { s: 'bola', g: 300, w: 14, d: 10, t: .8 }, openSet = new Set();
A.kiln = false;

function toast(t) { const e = $('#toast'); e.textContent = t; e.className = 'on'; clearTimeout(tt); tt = setTimeout(() => e.className = '', 2600 + t.length * 35); }
function ask(h, p, ok, fn, input) { const d = $('#dlg'), n = $('#dname'); d.querySelector('h2').textContent = h; d.querySelector('p').textContent = p; d.querySelector('.pri').textContent = ok; n.hidden = !input; if (input) n.value = input; d.onclose = () => { if (d.returnValue === 'si') fn(n.value.trim() || input); }; d.returnValue = ''; d.showModal(); if (input) n.select(); }
const press = (b, v) => b.setAttribute('aria-pressed', !!v), final = () => air() ? 'seca' : 'cocida';

/* Cabecera */
$('#tec').innerHTML = Object.entries(TECH).map(([k, t]) => `<button data-k="${k}">${t.n}</button>`).join('');
$('#tec').onclick = e => { const k = e.target.closest('button')?.dataset.k; if (k) setTec(k); };
const ACTS = [['undo', 'Deshacer', () => undo()], ['redo', 'Rehacer', () => undo(false)], ['corte', 'Por dentro', () => { A.cut = !A.cut; paint(); all(); if (A.cut) toast('Así es por dentro. Vuelve a pulsar para cerrarla.'); }]];
$('#acts').innerHTML = ACTS.map(([k, n]) => `<button id="b${k}" title="${n}" aria-label="${n}">${ICON[k]}${k === 'corte' ? n : ''}</button>`).join(''); ACTS.forEach(([k, , f]) => { $('#b' + k).onclick = f; });

/* Herramientas */
function toolbar() {
  const T = tools(), L = TECH[A.tec].t.filter(k => k !== 'pincel' || A.tool === 'pincel');
  $('#tools').innerHTML = L.map(k => `<button data-k="${k}">${ICON[k]}${T[k].n}</button>`).join(''); [...$('#tools').children].forEach(b => press(b, b.dataset.k === A.tool)); $('#tools [aria-pressed=true]')?.scrollIntoView({ block: 'nearest' }); opts();
}
$('#tools').onclick = e => { const k = e.target.closest('button')?.dataset.k; if (k) setTool(k); };
const SL = {
  R: ['Tamaño', .5, 4, .1, v => nf(v) + ' cm'], power: ['Fuerza', .1, 1, .05, v => v < .35 ? 'suave' : v < .7 ? 'media' : 'fuerte'], base: ['Fondo', .4, 2, .1, v => nf(v) + ' cm'], guide: ['Grosor', .4, 2, .1, v => nf(v) + ' cm'],
  coil: ['Grueso', .3, 1.2, .05, v => nf(v * 2) + ' cm'], tilt: ['Hacia dónde', -.7, .7, .05, v => Math.abs(v) < .03 ? 'recta' : v > 0 ? 'abre' : 'cierra'], speed: ['Velocidad', 0, 1, .05, v => v < .05 ? 'parado' : Math.round(v * 220) + ' rpm']
};
function opts() {
  const t = tools()[A.tool], v = !A.wheel && t.opt, cur = v ? A.opt[A.tool] : null, S = []; if (t.r) S.push('R'); if (t.guide) S.push('guide'); if (t.coil) { S.push('coil'); if (cur === 'anillo') S.push('tilt'); } if (t.base) S.push('base'); if (!['churro', 'pieza', 'alambre', 'pincel'].includes(A.tool) && !(cur && cur !== 'marcar' && A.tool === 'aguja')) S.push('power'); 
  $('#opts').innerHTML = `<p><b>${t.n}.</b> ${v ? t.opt[cur][1] : t.h}</p><div class="row">${v ? `<div class="seg">${Object.entries(t.opt).map(([k, o]) => `<button data-o="${k}" aria-pressed="${k === cur}">${o[0]}</button>`).join('')}</div>` : ''}${t.pal ? `<div class="pal">${PAINTS.map(([n, c]) => `<button data-c="${c}" style="background:${c}" aria-label="${n}" title="${n}" aria-pressed="${A.paint === c}"></button>`).join('')}<label title="Otro color"><input type="color" id="paintc" aria-label="Otro color" value="${A.paint[0] === '#' ? A.paint : '#344f8f'}"></label><button class="btn" data-c="goma" aria-pressed="${A.paint === 'goma'}">Borrar</button></div><div class="seg fil">${Object.entries(FORMN).map(([k, n]) => `<button data-f="${k}" aria-pressed="${k === A.form}">${n}</button>`).join('')}</div>${A.form === 'franja' ? '' : `<div class="seg fil"><span>Repetir alrededor</span>${[1, 4, 6, 8, 12].map(n => `<button data-r="${n}" aria-pressed="${n === A.rep}">${n === 1 ? 'No' : n}</button>`).join('')}</div>`}` : ''}${S.map(k => `<label class="sl">${SL[k][0]}<input type="range" id="s-${k}" min="${SL[k][1]}" max="${SL[k][2]}" step="${SL[k][3]}" value="${A[k]}"><output>${SL[k][4](A[k])}</output></label>`).join('')}${t.acts ? '<div class="seg"><button data-a="pie">Poner en pie / tumbar</button><button data-a="copiar">Duplicar</button><button data-a="quitar">Quitar pieza</button><button data-a="pegar">Pegar todo</button></div>' : ''}</div>`; shift();
}
$('#opts').oninput = e => { if (e.target.id === 'paintc') { A.paint = e.target.value; return; } const k = e.target.id.slice(2), v = +e.target.value; if (k === 'speed') setSpeed(v); else A[k] = v; e.target.nextElementSibling.textContent = SL[k][4](v); paint(); };
$('#opts').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.c) { A.paint = b.dataset.c; opts(); } else if (b.dataset.f) { A.form = b.dataset.f; opts(); } else if (b.dataset.r) { A.rep = +b.dataset.r; opts(); } else if (b.dataset.o) { A.opt[A.tool] = b.dataset.o; opts(); } else if (b.dataset.a) act[b.dataset.a](); };

/* Medidas: las cuatro que importan; al tocar, todas */
function measure() {
  const m = A.m; if (!m) return; const g = m.V * RHO, st = A.st, wet = A.stage === 'humeda', w = 1 - shrinkNow(), dry = { humeda: 1, cuero: .92, seca: air() ? .8 : .78, bizcocho: .72, esmaltada: air() ? .8 : .74 }[A.stage], has = m.base && (m.hollow || m.wall), thin = air() ? .55 : .35;
  const c = [['Alto', nf(m.h), 'cm'], ['Ancho', nf(m.dia), 'cm'], ['Pared', m.wall ? nf(m.wall) : 'maciza', m.wall ? 'cm' : '', m.wall && m.wmin < thin ? 'ojo' : ''], ['Fondo', has ? nf(m.base) : '–', has ? 'cm' : '']];
 
  const hold = st.tip > 1 ? 'vuelca' : st.risk > 1 ? 'se hunde' : st.risk > .75 ? 'justa' : 'firme'; if (wet && (st.risk > .75 || st.tip > 1)) c.push(['Está', hold, '', st.risk > 1 || st.tip > 1 ? 'mal' : st.risk > .75 ? 'ojo' : '']); if (!wet) c.push(['Está', stage().n.toLowerCase(), '']);
  const box = $('#meas'); if (box.children.length !== c.length) box.innerHTML = c.map(() => '<div><span></span> <b></b></div>').join(''); c.forEach(([n, v, u, k], q) => { const d = box.children[q]; d.className = k || ''; d.firstChild.textContent = n; const h = `${esc(v)}${u ? ` <small>${u}</small>` : ''}`; if (d.lastChild.innerHTML !== h) d.lastChild.innerHTML = h; });
  $('#bundo').disabled = !A.undo.length; $('#bredo').disabled = !A.redo.length; const l = $('#chk'); if (l) l.innerHTML = chkHTML(); stepbar(); if ($('#rep')) $('#rep').innerHTML = repHTML();
}
const TICK = '<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="9" fill="currentColor"/><path d="m5.800 10.300 2.800 2.800 5.600-6" fill="none" stroke="#fff" stroke-width="2"/></svg>', whole = k => ['cap', 'V', 'cen', 'pz'].includes(k), dg = v => v % 1 ? (v * 10 % 1 > .01 && v * 10 % 1 < .99 ? 2 : 1) : 0, range = c => c.a === c.b ? c.a : c.k === 'cen' ? 'más de ' + c.a : nf(c.a, dg(c.a)) + ' a ' + nf(c.b, dg(c.b));
const chkHTML = () => checks().map(c => `<li class="${c.ok ? 'ok' : ''}">${TICK}<span>${c.n} <em>${range(c)} ${c.u}</em></span><b>${c.v ? nf(c.v, whole(c.k) ? 0 : 1) : '–'}</b></li>`).join('');

/* Las cinco secciones */
const NI = { modelar: ICON.pulgar, decorar: ICON.pincel, casa: '<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.600" stroke-linejoin="round" stroke-linecap="round"><path d="M4 11 12 4l8 7M6 9.500V20h12V9.500"/><path d="M10 20v-5h4v5"/></g></svg>', hacerla: '<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.600" stroke-linejoin="round" stroke-linecap="round"><path d="M6 3h9l4 4v14H6zM15 3v4h4"/><path d="M9 12h7M9 16h7"/></g></svg>', piezas: '<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.600" stroke-linejoin="round" stroke-linecap="round"><path d="M3 11h18M3 20h18M5 11V6h5v5M14 11c-1-3 0-5 2-5s3 2 2 5M7 20c-1-3 0-5 2-5s3 2 2 5M14 20v-4h5v4"/></g></svg>' };
const TABS = { modelar: 'Modelar', decorar: 'Decorar', casa: 'En casa', hacerla: 'Hacerla', piezas: 'Mis piezas' };
$('#tabs').innerHTML = Object.entries(TABS).map(([k, n]) => `<button data-k="${k}">${NI[k]}${n}</button>`).join('');
$('#tabs').onclick = e => { const k = e.target.closest('button')?.dataset.k; if (!k) return; if (!wide() && tab === k && $('#side').classList.contains('on')) return closeSheets(); if (k === 'modelar' && A.use) leave(); show(k); };
function show(k) { $('#toast').className = ''; tab = k; $('#side').classList.add('on'); panel(true); }
function closeSheets() { if (!wide()) { $('#side').classList.remove('on'); navs(); } }
/** En el móvil, al decorar se aparta todo para que la pieza se vea encima del panel. */
function decoView() { const on = !wide() && tab === 'decorar' && !A.use && $('#side').classList.contains('on'); if (document.body.classList.toggle('deco', on) !== decoOn) { decoOn = on; shift(); frame(); } }
let decoOn = false; const navs = () => { marks(); decoView(); }, marks = () => [...$('#tabs').children].forEach(t => press(t, t.dataset.k === tab && (wide() || $('#side').classList.contains('on'))));
const repHTML = () => report().map(([k, t]) => `<li class="${k}">${t}</li>`).join(''), segs = (at, L, cur) => `<div class="seg">${Object.entries(L).map(([k, n]) => `<button data-${at}="${k}" aria-pressed="${k === cur}">${Array.isArray(n) ? n[0] : n.n || n}</button>`).join('')}</div>`, fold = (k, t, h) => `<details data-d="${k}" ${openSet.has(k) ? 'open' : ''}><summary>${t}</summary><div>${h}</div></details>`;
const swg = (at, cur, no) => `<div class="sw">${no ? `<button data-${at}="no" aria-pressed="${cur === 'no'}"><i class="nil"></i>Un solo color</button>` : ''}${Object.entries(COLORS).filter(([k]) => !no || k !== 'ninguno').map(([k, n]) => `<button data-${at}="${k}" aria-pressed="${k === cur}"><i style="background:${rgb(GLAZE[k].c || BODY[A.body].fired)}"></i>${n}</button>`).join('')}</div>`;

/** Medidas de la pieza en barro húmedo, para la guía. */
function handData() {
  const m = A.m, w = 1 / (1 - shrinkNow()), H = hands(), low = t => t.toLowerCase(), t = TEX[A.tex], c = k => k === 'propio' ? 'tu color' : low(COLORS[k] || GLAZE[k].n);
  return { grams: Math.ceil(m.V * w ** 3 * RHO * 1.15 / 10) * 10, h: m.h * w, dia: m.dia * w, base: Math.max(.6, (m.base && m.base < m.h * .85 ? m.base : .7) * w), wall: (m.wall || .7) * w, hollow: m.hollow, flat: !H && m.h < m.dia * .4, hours: dryHours(), handle: A.proj === 'taza',
    hand: H && { base: H.base * w, d: H.d * w, straight: H.straight, coils: H.coils.map(q => ({ len: q.len * w, y: q.y * w })) }, tex: t?.i ? { con: t.con, x: t.x, where: { toda: 'Por toda la pieza', abajo: 'En la mitad de abajo', franja: 'En una franja', arriba: 'En la mitad de arriba' }[A.texW] } : null, wash: !!(t?.i && A.texP),
    color: A.glaze !== 'ninguno' ? c(A.glaze) + (A.dip !== 'no' ? ' y, en la parte de arriba, ' + c(A.dip) : '') : '', varnish: VARNISH[A.varnish] ? low(VARNISH[A.varnish][0]) : '' };
}
const GH = { done: () => { if (tab === 'hacerla') panel(); }, dry: () => remember('buztin-secado', JSON.stringify({ t: Date.now(), h: dryHours() })) };
/* Secado de la pieza de verdad: fecha guardada en este dispositivo */
const drying = () => { try { const o = JSON.parse(recall('buztin-secado')); return o?.t && o?.h ? o : null; } catch { return null; } };
const day = t => new Date(t).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' }) + ', hacia las ' + new Date(t).getHours() + ':00';
function dryBox() {
  const d = drying(); if (!d) return '<button class="btn pri wide" data-x="secar" style="margin-bottom:10px">He puesto una a secar hoy</button>';
  const past = (Date.now() - d.t) / 36e5, left = d.h - past, k = Math.min(100, Math.max(2, past / d.h * 100));
  return `<div class="note" style="margin-top:0!important"><b>${left > 0 ? 'Secándose de verdad' : 'Ya debería estar seca'}</b><div style="height:6px;border-radius:3px;background:var(--por);margin:8px 0;overflow:hidden"><i style="display:block;height:100%;width:${k}%;background:var(--cob)"></i></div>${left > 0 ? `Lista el ${day(d.t + d.h * 36e5)}. ${past < 24 ? 'Hoy, tapada con plástico suelto.' : 'Ya puedes destaparla y darle la vuelta.'}` : 'Tócala con el dorso de la mano: si la notas fría, aún tiene agua. Si no, ya puedes lijarla y pintarla.'}<button class="btn wide" data-x="nosecar" style="margin-top:10px">${left > 0 ? 'Quitar el aviso' : 'Hecho'}</button></div>`;
}

const VIEW = {
  modelar() {
    const p = PROJECTS.find(q => q.id === A.proj), tabs = `<div class="seg two"><button data-sub="proyectos" aria-pressed="${sub !== 'barro'}">${p ? 'Mi proyecto' : 'Proyectos'}</button><button data-sub="barro" aria-pressed="${sub === 'barro'}">Barro nuevo</button></div>`;
    if (sub === 'barro') { const F = { bola: 'Bola', disco: 'Círculo plano', plancha: 'Rectángulo plano', torno: 'Para el torno' }, flat = neu.s === 'plancha' || neu.s === 'disco', sl = (k, n, a, z, st, u) => `<label class="sl">${n}<input type="range" id="n-${k}" min="${a}" max="${z}" step="${st}" value="${neu[k]}"><output>${nf(neu[k], 0)} ${u}</output></label>`;
      return `${tabs}<h2>¿Con qué empiezas?</h2>${segs('f', F, neu.s)}<div style="margin-top:10px">${flat ? sl('w', 'Ancho', 6, 28, 1, 'cm') + (neu.s === 'plancha' ? sl('d', 'Fondo', 4, 24, 1, 'cm') : '') : sl('g', 'Cantidad', 150, 1500, 50, 'g')}</div><button class="btn pri wide" data-x="nuevo">Empezar</button>
<h3>Color del barro</h3><div class="sw">${Object.entries(BODY).filter(([, o]) => o.air).map(([k, o]) => `<button data-b="${k}" aria-pressed="${k === A.body}"><i style="background:${rgb(o.fired)}"></i>${o.n.replace(', al aire', '')}</button>`).join('')}</div>`; }
    if (!p) return `${tabs}<h2>¿Qué hacemos hoy?</h2><p class="q">Elige uno y te guío, o cierra esto y modela lo que quieras.</p>${PROJECTS.map(q => `<button class="proj ${q.corto ? 'first' : ''}" data-p="${q.id}"><b>${q.n}</b><span>${q.sub}</span></button>`).join('')}`;
    const s = p.pasos[A.step], n = p.pasos.length;
    return `${tabs}<h2>${p.n}</h2><div class="prog">${p.pasos.map((q, i) => `<button data-s="${i}" aria-label="Paso ${i + 1}: ${q.t}" class="${i < A.step ? 'on' : i === A.step ? 'now' : ''}"><i></i></button>`).join('')}</div><h3 style="margin-top:4px">${A.step + 1}. ${s.t}</h3><p>${s.x}</p>${s.chk ? `<ul class="chk" id="chk">${chkHTML()}</ul>` : ''}<div class="row">${A.step ? '<button class="btn" data-x="ant">Anterior</button>' : ''}${A.step < n - 1 ? '<button class="btn pri" data-x="sig" style="flex:1">Siguiente</button>' : `<button class="btn pri" data-x="fin" style="flex:1">${p.corto ? 'Elegir proyecto' : 'Pintarla'}</button>`}</div>${p.nota ? `<p class="note">${p.nota}</p>` : ''}<div class="row" style="margin-top:10px"><button class="btn" data-x="lista" style="flex:1">Dejar el proyecto</button>${s.g ? `<button class="btn" data-x="guia" style="flex:1">${A.ghostOn ? 'Ocultar' : 'Ver'} silueta</button>` : ''}</div>`;
  },
  decorar() {
    return `<h2>Decorar</h2><div class="row"><button class="btn pri" data-x="ver" style="flex:1">${A.preview ? 'Ver el barro' : 'Ver pintada'}</button><button class="btn" data-x="pintar">Pintar a mano</button></div><h3>Textura</h3><div class="seg txt">${Object.entries(TEX).map(([k, t]) => `<button data-tex="${k}" aria-pressed="${k === A.tex}">${t.n}</button>`).join('')}</div>${TEX[A.tex]?.i ? `<div style="margin-top:10px">${segs('texw', TEXW, A.texW)}</div><label class="kiln" style="margin-top:8px"><input type="checkbox" id="texP" ${A.texP ? 'checked' : ''}>Oscurecer los huecos</label><p class="q">En casa se hace con ${TEX[A.tex].con}.</p>` : ''}<h3>Color</h3>${swg('g', A.glaze)}<label class="cust">Otro color<input type="color" id="custom" value="${A.custom}"></label><h3>Barniz</h3>${segs('var', { no: 'Sin barniz', mate: 'Mate', brillo: 'Brillante' }, A.varnish)}${fold('dos', 'Dos colores', `${A.dip === 'no' ? '' : `<label class="sl">Altura<input type="range" id="dipH" min=".1" max=".95" step=".05" value="${A.dipH}"><output>${nf(A.dipH * 100, 0)} %</output></label>`}${swg('dip', A.dip, 1)}`)}`;
  },
  casa() {
    const D = { joyas: 'Anillos, collar y perlas', lapices: 'Con lápices y pinceles', cafe: 'Con un plato y un objeto absurdos. Solo para verla: no vale para beber', flores: 'Secas, o frescas en un vasito dentro', vela: 'Para ver si cabe. Mejor que sea LED' };
    return `<h2>Verla en casa</h2><p class="q">Terminada y a su tamaño real.</p>${Object.entries(USES).map(([k, u]) => `<button class="proj" data-u="${k}"><b>${u.n}</b><span>${D[k]}</span></button>`).join('')}`;
  },
  hacerla() {
    const m = A.m, w = 1 / (1 - shrinkNow()), k = toFired(), g = m.V * w ** 3 * RHO, H = hands(), dry = STAGES.indexOf(A.stage) >= 2, cm = v => nf(v * w) + ' cm', L = H ? H.coils.map(q => q.len * w) : [], lo = Math.round(Math.min(...L)), hi = Math.round(Math.max(...L));
    return `<h2>Hacerla de verdad</h2>${guia.pending() ? `<button class="btn pri wide" data-x="guiaSeguir">Seguir: ${esc(guia.pending().name)}, paso ${guia.pending().i + 1}</button><button class="btn wide" data-x="guiaNueva" style="margin:8px 0 14px">Empezar con la pieza de ahora</button>` : '<button class="btn pri wide" data-x="guiaNueva" style="margin-bottom:14px">Empezar paso a paso</button>'}<dl class="data"><dt>Barro</dt><dd>${Math.ceil(g * 1.15 / 10) * 10} g</dd><dt>Al hacerla</dt><dd>${cm(m.h)} de alto, ${cm(m.dia)} de ancho</dd><dt>Ya seca</dt><dd>${nf(m.h * k)} × ${nf(m.dia * k)} cm</dd></dl><ul class="rep" id="rep">${repHTML()}</ul>
${H ? `<h3>Sin torno, con tiras de barro</h3><ol><li>Corta un círculo de <b>${cm(H.base)}</b> para la base.</li><li>Haz <b>${H.coils.length} tiras</b> de ${nf(H.d)} cm de gruesas y ${lo === hi ? lo : `entre ${lo} y ${hi}`} cm de largas.</li><li>Ponlas una encima de otra y une las juntas con barro aguado.</li></ol>` : ''}
${TEX[A.tex]?.i ? `<h3>Textura</h3><p>Con <b>${TEX[A.tex].con}</b>, cuando el barro esté firme pero aún húmedo. ${TEX[A.tex].x}${A.texP ? ' Ya seca, pásale pintura marrón muy aguada y limpia enseguida: se queda en los huecos.' : ''}</p>` : ''}<h3>Secar</h3>${dryBox()}<p>Déjala unas <b>${dryHours()} horas</b>, tapada con un plástico suelto el primer día. Lejos del sol y del radiador.</p>${dry ? `<p class="note">${A.cracks > .02 ? 'Le han salido grietas donde la pared es muy fina, muy gruesa o cambia de golpe.' : 'Ha secado bien, sin grietas.'}</p>${A.cracks > .02 ? '<button class="btn wide" data-x="reparar" style="margin-bottom:8px">Reparar las grietas</button>' : ''}<button class="btn wide" data-e="humeda">Volver a húmeda</button>` : '<button class="btn wide" data-e="seca">Ver cómo se secaría</button>'}
${fold('tam', 'Cambiar el tamaño', `<div class="f"><label for="fh">Alto ya seca, en cm</label><input id="fh" inputmode="decimal" value="${nf(m.h * k)}" autocomplete="off"></div><button class="btn wide" data-x="escala">Cambiar</button>`)}
${dl ? `<button class="btn pri wide" data-x="pdf" style="margin-top:14px">Descargar en PDF</button>` : ''}`;
  },
  async piezas() {
    const L = (await store.all() || []).filter(o => o.pic).sort((a, c) => c.when - a.when);
    return `<h2>Mis piezas</h2><p class="q">Se guardan en este dispositivo.</p><button class="btn pri wide" data-x="guardar">Guardar la pieza actual</button>${dl ? '<div class="row" style="margin-top:8px"><button class="btn" data-x="foto" style="flex:1">Descargar foto</button><button class="btn" data-x="stl" style="flex:1">Descargar 3D</button></div>' : ''}<claude-share style="display:block;margin-top:8px"></claude-share><div class="shelf" style="margin-top:16px">${L.map(o => `<div><img alt="" src="${o.pic}"><b>${esc(o.name)}</b><div class="seg"><button data-open="${o.id}">Abrir</button><button data-w="${o.id}">En casa</button><button data-del="${o.id}">Borrar</button></div></div>`).join('')}</div>${L.length ? '' : '<p>Aún está vacío. Guarda una pieza y podrás seguir con ella otro día.</p>'}${fold('pasar', 'Pasar mis piezas a otro sitio', `<p class="q">Guarda todas en un archivo y ábrelo donde quieras tenerlas: otra tablet, el móvil o la web.</p>${dl ? '<button class="btn wide" data-x="sacar">Guardar todas en un archivo</button>' : ''}<label class="btn wide" style="display:flex;align-items:center;justify-content:center;margin-top:8px;cursor:pointer">Traer de un archivo<input type="file" id="traer" style="position:absolute;width:1px;height:1px;opacity:0"></label>`)}`;
  }
};
let turn = 0; async function panel(top) { navs(); if (!wide() && !$('#side').classList.contains('on')) return; const b = $('#body'), y = b.scrollTop, t = ++turn, h = await VIEW[tab](); if (t !== turn) return; b.innerHTML = h; b.scrollTop = top ? 0 : y; }
$('#body').addEventListener('toggle', e => { const k = e.target.dataset?.d; if (k) e.target.open ? openSet.add(k) : openSet.delete(k); }, true);
const num = q => parseFloat($(q).value.replace(',', '.')), shapeOf = () => ({ ...neu, ...(neu.s === 'disco' ? { d: neu.w } : {}) }), seeIt = () => { if (!A.use) A.preview = true; changed(); panel(); };
$('#body').addEventListener('input', e => {
  const id = e.target.id, [a, k] = id.split('-'), v = e.target.value; if (a === 'n') { neu[k] = +v; e.target.nextElementSibling.textContent = `${nf(+v, k === 't' ? 1 : 0)} ${k === 'g' ? 'g' : 'cm'}`; if ($('#ng')) $('#ng').textContent = nf((neu.s === 'plancha' ? neu.w * neu.d : Math.PI * neu.w ** 2 / 4) * neu.t * RHO, 0) + ' g de barro'; }
  if (id === 'custom') { A.custom = v; GLAZE.propio.c = lin(v); A.glaze = 'propio'; A.preview = !A.use; paint(); } if (id === 'dipH') { A.dipH = +v; e.target.nextElementSibling.textContent = nf(v * 100, 0) + ' %'; A.preview = !A.use; paint(); }
});
$('#body').addEventListener('change', e => {
  const id = e.target.id; if (id === 'custom' || id === 'dipH') seeIt(); if (id === 'texP') { A.texP = e.target.checked; seeIt(); }
  if (id === 'traer') { const f = e.target.files[0]; if (!f) return; f.text().then(async t => { const L = store.fromFile(t); if (!L.length) throw 0; let n = 0; for (const q of L) if (await store.put(q) !== null) n++; await panel(); toast(n ? `${n === 1 ? 'Ha llegado 1 pieza' : `Han llegado ${n} piezas`}.` : 'Este navegador no permite guardar aquí.'); }).catch(() => toast('Ese archivo no tiene piezas de Buztin.')); }
});
try { for (const [k, v] of Object.entries(JSON.parse(recall('buztin-merma') || '{}'))) if (BODY[k]) BODY[k].shrink = v; } catch {}
const save = async (filename, data) => { try { await dl.save({ filename, data }); } catch { toast('No se ha descargado el archivo.'); } };
$('#body').onclick = async e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.p) { const go = () => { sub = 'proyectos'; goStep(d.p, 0, true); panel(true); closeSheets(); frame(); }; A.undo.length ? ask('¿Empezar este proyecto?', 'Se pone barro nuevo en la mesa. La pieza actual se recupera con Deshacer.', 'Empezar', go) : go(); }
  else if (d.sub) { sub = d.sub; panel(true); } else if (d.s) goStep(A.proj, +d.s); else if (d.f) { neu.s = d.f; panel(); } else if (d.b) { A.body = d.b; changed(); panel(); }
  else if (d.tex) { A.tex = d.tex; changed(); panel(); } else if (d.texw) { A.texW = d.texw; changed(); panel(); } else if (d.g) { A.glaze = d.g; seeIt(); } else if (d.dip) { A.dip = d.dip; seeIt(); } else if (d.cover) { A.cover = d.cover; if (!VARNISH[A.varnish]) A.varnish = 'satin'; seeIt(); } else if (d.fin) { A.finish = d.fin; seeIt(); } else if (d.var) { A.varnish = d.var; seeIt(); } else if (d.spk) { A.speck = d.spk === 'si'; seeIt(); }
  else if (d.dry) { A.slow = d.dry === 'si'; panel(); } else if (d.e) { if (setStage(d.e) && d.e === 'seca') closeSheets(), toast(A.cracks > .02 ? 'Han salido grietas. En «Hacerla» puedes repararlas.' : 'Ha secado bien, sin grietas.'); panel(); } else if (d.r) { leave(); setRef(d.r); panel(); if (d.r !== 'no') closeSheets(); } else if (d.u) { enterUse(d.u); closeSheets(); }
  else if (d.open || d.w) { const o = await store.get(d.open || d.w); if (!o) return; open(o); if (d.w) show('casa'); else closeSheets(); } else if (d.del) ask('¿Borrar esta pieza?', 'Desaparece de Mis piezas y no se puede recuperar.', 'Borrar', async () => { await store.del(d.del); panel(); });
  else ({
    lista: () => { goStep(null, 0); panel(true); }, ant: () => { goStep(A.proj, A.step - 1); $('#body').scrollTop = 0; }, sig: () => { goStep(A.proj, A.step + 1); $('#body').scrollTop = 0; closeSheets(); }, fin: () => { if (PROJECTS.find(q => q.id === A.proj)?.corto) { goStep(null, 0); panel(true); } else show('decorar'); }, guia: () => { A.ghostOn = !A.ghostOn; paint(); panel(); },
    nuevo: () => { const go = () => { goStep(null, 0); start(shapeOf()); closeSheets(); }; A.undo.length ? ask('¿Empezar de cero?', 'La pieza actual se recupera con Deshacer.', 'Barro nuevo', go) : go(); }, mas: () => { addShape(shapeOf()); closeSheets(); },
    mojar: () => wet(.15), orear: () => wet(-.15), grav: () => { A.gravity = !A.gravity; panel(); }, cotas: () => { A.dims = !A.dims; paint(); panel(); }, guiaSeguir: () => guia.show(null, GH), guiaNueva: () => { const go = () => guia.show({ name: A.proj && !PROJECTS.find(q => q.id === A.proj).corto ? PROJECTS.find(q => q.id === A.proj).n : 'Mi pieza', i: 0, steps: guia.steps(handData()) }, GH); guia.pending() ? ask('¿Empezar otra?', 'Se olvida por dónde ibas con la anterior.', 'Empezar', go) : go(); },
    secar: () => { remember('buztin-secado', JSON.stringify({ t: Date.now(), h: dryHours() })); panel(); toast('Apuntado. Aquí verás cuándo está lista.'); }, nosecar: () => { remember('buztin-secado', ''); panel(); },
    reparar: () => { repair(); panel(); toast('Grietas rellenas y alisadas.'); },
    ver: () => { leave(); A.preview = !A.preview; paint(); panel(); if (A.preview) closeSheets(); }, pintar: () => { leave(); if (A.wheel || !TECH[A.tec].t.includes('pincel')) setTec('libre'); setTool('pincel'); A.preview = true; closeSheets(); },
    escala: () => { const v = num('#fh'); if (v && resize(v / (A.m.h * toFired()))) { toast('Tamaño cambiado.'); panel(); } }, pdf: () => ask('Ficha de taller', 'Escribe un título para la ficha.', 'Descargar', async n => save('ficha-buztin.pdf', sheet(n)), A.proj ? PROJECTS.find(q => q.id === A.proj).n : 'Mi pieza'),
    sacar: async () => { const L = (await store.all() || []).filter(o => o.pic); if (A.undo.length) L.push(current()); if (!L.length) return toast('Todavía no hay piezas que guardar.'); save('mis-piezas-buztin.json', store.toFile(L)); },
    guardar: () => ask('Guardar la pieza', 'Ponle un nombre para reconocerla.', 'Guardar', async n => { toast(await keep(n) ? 'Guardada en Mis piezas.' : 'Este navegador no permite guardar aquí.'); panel(); }, A.proj ? PROJECTS.find(q => q.id === A.proj).n : 'Pieza sin nombre'), foto: async () => save('buztin.png', await photo()), stl: () => save('buztin.stl', store.stl(A.clay))
  })[d.x]?.();
};
function wet(k) { if (A.stage !== 'humeda') return toast('Solo mientras el barro está húmedo.'); A.moist = Math.min(1, Math.max(.3, A.moist + k)); changed(); toast(k > 0 ? 'Más blando: se modela mejor y aguanta menos.' : 'Más firme: aguanta paredes altas.'); }
function stepbar() { const p = PROJECTS.find(q => q.id === A.proj), s = $('#stepbar'); s.hidden = !p; if (!p) return; const c = checks(), q = c.find(x => !x.ok); s.innerHTML = `<span><b>${A.step + 1}. ${p.pasos[A.step].t}</b><em>${q ? `${q.n}: ${q.v ? nf(q.v, whole(q.k) ? 0 : 1) : '–'}, busca ${range(q)} ${q.u}` : c.length ? '¡Conseguido! Toca para seguir' : 'Toca para leer el paso'}</em></span>`; }
$('#stepbar').onclick = () => { sub = 'proyectos'; show('modelar'); };

/** Coloca la pieza en el hueco libre entre paneles. */
function shift() {
  const w = innerWidth, h = innerHeight, o = $(A.use ? '#usebar' : '#opts').offsetHeight, s = wide() ? $('#side').offsetWidth : 0, foot = wide() ? (A.use ? 10 : 98) : (A.use ? 66 : 112); $('#tools').style.maxHeight = `${Math.max(120, h - (wide() ? 68 + foot : 122 + foot + o + 8))}px`;
  if (document.body.classList.contains('deco')) { const top = 122, bot = 58 + $('#side').offsetHeight; R.shift = [0, (top - bot) / 2]; R.free = [w - 30, h - top - bot - 12]; return paint(); }
  if (wide()) { R.shift = [((A.use ? 0 : 92) - s - 10) / 2, (68 - foot - o) / 2]; R.free = [w - 102 - s, h - 76 - foot - o]; } else { R.shift = [A.use ? 0 : 33, (122 - foot - o) / 2]; R.free = [w - (A.use ? 20 : 86), h - 150 - foot - o]; } paint();
}
/* Vista fija, centrar y escenas */
const LK = '<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.700" stroke-linejoin="round" stroke-linecap="round"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></g></svg>';
function lock() { const b = $('#lock'); b.innerHTML = LK + (A.lock ? 'Vista fija' : 'Vista libre'); press(b, A.lock); }
$('#lock').onclick = () => { A.lock = !A.lock; remember('buztin-fija', A.lock ? 1 : 0); lock(); toast(A.lock ? 'Vista fija: un dedo solo modela. Para girar, usa dos dedos.' : 'Vista libre: un dedo fuera del barro gira la vista.'); };
$('#centre').innerHTML = ICON.camara; $('#centre').onclick = () => view('normal'); $('#arriba').onclick = () => view('arriba');
{ const v = recall('buztin-fija'); A.lock = v === null ? matchMedia('(pointer:coarse)').matches : v === '1'; lock(); }
function use() {
  const was = document.body.classList.contains('use'); document.body.classList.toggle('use', !!A.use); if (A.use && !was && tab !== 'casa') { tab = 'casa'; panel(true); } navs(); const b = $('#usebar'); b.hidden = !A.use; const N = { cafe: '', flores: 'Flores secas, o frescas en un vasito dentro.', vela: 'De verdad, mejor con vela LED.' };
  if (A.use) b.innerHTML = `${air() && N[A.use] ? `<p>${N[A.use]}</p>` : ''}${A.useData?.menu ? `<p class="menu">${A.useData.menu}</p>` : ''}<div class="scr"><div class="seg">${Object.entries(USES).map(([k, u]) => `<button data-u="${k}" aria-pressed="${k === A.use}">${u.n.split(' ')[0]}</button>`).join('')}</div></div>${A.use === 'joyas' ? segs('m', JEWEL, A.metal) : ''}<div class="seg"><button class="btn pri" data-x="fuera">Volver al barro</button>${A.use === 'vela' ? '' : `<button data-x="otra">${A.use === 'cafe' ? 'Otra tontería' : 'Recolocar'}</button>`}${dl ? '<button data-x="foto">Foto</button>' : ''}</div>`; shift();
}
$('#usebar').onclick = async e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset; if (d.u) enterUse(d.u); else if (d.m) { A.metal = d.m; enterUse(A.use, true); } else if (d.x === 'fuera') leave(); else if (d.x === 'otra') { A.useSeed++; enterUse(A.use, A.use !== 'cafe'); } else save('buztin-en-casa.png', await photo()); };
function all() { [...$('#tec').children].forEach(b => { press(b, b.dataset.k === A.tec); if (b.dataset.k === A.tec) { const p = b.parentElement; p.scrollLeft = b.offsetLeft - p.clientWidth / 2 + b.offsetWidth / 2; } }); press($('#bcorte'), A.cut); toolbar(); panel(); measure(); }
bind({ use, panel, toast, ask, tools: toolbar, opts, measure, all, closeSheets });

addEventListener('resize', () => { shift(); panel(); A.use ? frameUse() : frame(); });
addEventListener('keydown', e => { if (/INPUT|SELECT/.test(e.target.tagName) && e.target.type !== 'range' || $('#dlg').open) return; const k = e.key.toLowerCase(); if ((e.ctrlKey || e.metaKey) && k === 'z') { e.preventDefault(); undo(!e.shiftKey); } else if ((e.ctrlKey || e.metaKey) && k === 'y') { e.preventDefault(); undo(false); } else if (e.target.type === 'range') return; else if (k === '+') nudge.zoom(.9); else if (k === '-') nudge.zoom(1.1); else if (k === 'arrowleft') nudge.turn(-20, 0); else if (k === 'arrowright') nudge.turn(20, 0); else if (k === 'arrowup') nudge.turn(0, 14); else if (k === 'arrowdown') nudge.turn(0, -14); });

(async () => {
  all(); R.camera(); const old = await store.get('actual'); let ok = false;
  if (old?.s) try { open(old); A.undo = []; ok = true; if (A.proj) goStep(A.proj, A.step); } catch (e) { console.error(e); A.proj = null; A.wheel = null; }
  if (!ok) { start({ s: 'bola', g: 300 }, true); toast('¿Primera vez? En «Modelar» tienes «Primeros pasos».'); }
  all(); shift(); frame(); requestAnimationFrame(loop);
  try { dl = window.claude?.use ? await window.claude.use('downloads') : { save: async ({ filename, data }) => { const a = document.createElement('a'); a.href = URL.createObjectURL(data); a.download = filename; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); } }; if (dl) panel(); } catch {}
})();
window.__b = { enterUse, leave, sheet, resize, panel, show, A, R, start, setTec, setTool, setStage, goStep, debug, advance, scene, changed, frame, view, undo, act, setRef, all, hands };
