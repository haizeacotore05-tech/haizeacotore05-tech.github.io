// Barros, esmaltes, herramientas y técnicas.
export const BODY = {
  aireb: { n: 'Blanco, al aire', air: 1, shrink: .05, dry: [.74, .72, .68], wet: [.56, .54, .50], fired: [.74, .72, .68], d: 'El más fácil de pintar encima.' },
  airet: { n: 'Terracota, al aire', air: 1, shrink: .05, dry: [.55, .27, .16], wet: [.36, .15, .08], fired: [.55, .27, .16], d: 'Bonito sin pintar, solo con barniz.' },
  aireg: { n: 'Gris piedra, al aire', air: 1, shrink: .05, dry: [.42, .41, .39], wet: [.25, .24, .23], fired: [.42, .41, .39], d: 'Da un aire de piedra o cemento.' },
  roja: { n: 'Loza roja', shrink: .08, dry: [.50, .235, .135], wet: [.265, .10, .052], fired: [.63, .25, .12], temp: 'Bizcocho a 1000 °C, esmalte a 1050 °C', d: 'Plástica y agradecida: la mejor para empezar. Porosa si no se esmalta.' },
  blanco: { n: 'Gres blanco', shrink: .12, dry: [.66, .60, .52], wet: [.43, .37, .30], fired: [.74, .68, .58], temp: 'Bizcocho a 980 °C, esmalte a 1240 °C', d: 'Resistente e impermeable una vez cocido. Vajilla de diario.' },
  tostado: { n: 'Gres tostado con chamota', shrink: .11, dry: [.52, .40, .28], wet: [.31, .215, .135], fired: [.57, .39, .24], temp: 'Bizcocho a 980 °C, esmalte a 1240 °C', d: 'La chamota aguanta piezas altas y planchas grandes sin alabearse.' },
  porcelana: { n: 'Porcelana', shrink: .15, dry: [.78, .76, .72], wet: [.60, .575, .53], fired: [.86, .85, .82], temp: 'Bizcocho a 980 °C, esmalte a 1260 °C', d: 'Blanquísima y con poca paciencia: se cae y se agrieta con facilidad.' },
  negro: { n: 'Gres negro', shrink: .12, dry: [.20, .18, .165], wet: [.085, .074, .068], fired: [.05, .044, .04], temp: 'Bizcocho a 980 °C, esmalte a 1220 °C', d: 'Precioso sin esmaltar por fuera. Mancha: ten paños aparte.' }
};
export const FIRM = { aireb: .95, airet: .95, aireg: .95, roja: 1, blanco: 1, tostado: 1.35, porcelana: .72, negro: 1.05 };
/** Piel de cada barro: poros, arena, motas claras, motas oscuras */
export const GRAIN = { aireb: [.35, .25, 0, 0], airet: [.7, .95, .34, .16], aireg: [.55, .7, .30, .5], roja: [.6, .8, .2, .1], blanco: [.4, .4, 0, .1], tostado: [1, 1.3, .6, .35], porcelana: [.1, .05, 0, 0], negro: [.5, .7, .15, 0] };
/** Texturas: nombre, con qué se hace en casa, cómo y fuerza del relieve */
export const TEX = {
  no: { n: 'Lisa' },
  tela: { i: 1, n: 'Tela', f: .19, con: 'un trozo de lino, arpillera o un trapo de cocina con trama', x: 'Envuélvela con la tela y aprieta con la palma, sin frotar. Retírala despacio tirando hacia un lado.' },
  cuerda: { i: 2, n: 'Cuerda', f: .30, con: 'cuerda de cocina o de yute', x: 'Dale vueltas alrededor, una junto a otra, aprieta un poco y desenróllala.' },
  rayas: { i: 3, n: 'Tenedor', f: .26, con: 'un tenedor', x: 'Apoya las púas abajo y sube recto hasta el borde. Limpia el tenedor en cada pasada.' },
  golpes: { i: 4, n: 'Cuchara', f: .36, con: 'el dorso de una cuchara', x: 'Da golpecitos suaves, uno al lado de otro. Sujeta la pared por dentro con la otra mano.' },
  hojas: { i: 5, n: 'Hojas', f: .24, con: 'hojas frescas con los nervios marcados', x: 'Ponlas con los nervios hacia el barro, aprieta con el dedo desde el centro y levántalas por el rabito.' },
  puntos: { i: 6, n: 'Puntos', f: .28, con: 'la punta redonda de un palillo o de un pincel', x: 'Hunde la punta un par de milímetros, por filas y al tresbolillo.' },
  encaje: { i: 7, n: 'Ganchillo', f: .22, con: 'un tapete de ganchillo o una puntilla', x: 'Apóyalo sobre el barro, pásale una botella por encima sin apretar mucho y retíralo.' }
};
export const FORMN = { libre: 'A pulso', franja: 'Franja', lunar: 'Lunar', flor: 'Flor', hoja: 'Hoja', corazon: 'Corazón', estrella: 'Estrella' };
export const TEXW = { toda: 'Entera', abajo: 'Abajo', franja: 'Una franja', arriba: 'Arriba' };
/** c: color lineal · g: brillo propio (0 espejo, 1 mate) · o: opaco */
export const GLAZE = {
  ninguno: { n: 'Sin esmalte' }, transparente: { n: 'Transparente', c: [.97, .94, .86], g: .08 }, miel: { n: 'Miel', c: [.86, .52, .17], g: .09 }, ambar: { n: 'Ámbar', c: [.80, .30, .06], g: .08 }, celadon: { n: 'Celadón', c: [.50, .80, .72], g: .1 }, botella: { n: 'Verde botella', c: [.16, .48, .22], g: .08 }, cobalto: { n: 'Cobalto', c: [.13, .22, .58], g: .09 }, amatista: { n: 'Amatista', c: [.48, .22, .55], g: .09 }, cereza: { n: 'Cereza', c: [.62, .06, .07], g: .08 },
  blanco: { n: 'Blanco satinado', c: [.82, .79, .72], g: .38, o: 1 }, nata: { n: 'Nata', c: [.80, .68, .48], g: .3, o: 1 }, mostaza: { n: 'Mostaza', c: [.62, .36, .05], g: .35, o: 1 }, coral: { n: 'Coral', c: [.75, .20, .12], g: .3, o: 1 }, rosa: { n: 'Rosa palo', c: [.70, .40, .36], g: .42, o: 1 }, burdeos: { n: 'Burdeos', c: [.20, .018, .03], g: .15, o: 1 }, lavanda: { n: 'Lavanda', c: [.42, .36, .60], g: .4, o: 1 }, cielo: { n: 'Azul cielo', c: [.30, .50, .66], g: .32, o: 1 }, turquesa: { n: 'Turquesa mate', c: [.12, .36, .36], g: .55, o: 1 }, petroleo: { n: 'Azul petróleo', c: [.02, .10, .14], g: .22, o: 1 }, salvia: { n: 'Salvia', c: [.30, .38, .26], g: .5, o: 1 }, musgo: { n: 'Musgo', c: [.10, .15, .05], g: .4, o: 1 }, tenmoku: { n: 'Tenmoku', c: [.075, .04, .026], g: .1, o: 1 }, negro: { n: 'Negro mate', c: [.018, .017, .017], g: .6, o: 1 },
  propio: { n: 'Tu color', c: [.10, .28, .45], g: .25, o: 1 }
};
export const FINISH = { propio: ['El suyo', 0], brillo: ['Brillante', .06], satin: ['Satinado', .32], mate: ['Mate', .66] };
export const VARNISH = { brillo: ['Brillante', .1], satin: ['Satinado', .34], mate: ['Mate', .62] };
export const PAINTS = [['Blanco', '#e9e3d7'], ['Crema', '#e8cf9f'], ['Amarillo', '#e0a526'], ['Ocre', '#b8762a'], ['Naranja', '#cf6427'], ['Rojo hierro', '#8e2f20'], ['Rosa', '#d38d8a'], ['Oliva', '#7b7a3a'], ['Verde', '#2f6b49'], ['Turquesa', '#2f8c8c'], ['Celeste', '#86aecb'], ['Cobalto', '#344f8f'], ['Morado', '#5d3c70'], ['Marrón', '#4e3224'], ['Negro', '#23201f']];
/** Etapas cuando el barro seca al aire: encoge todo al secar y no hay horno. */
export const AIR = { humeda: { n: 'Húmeda', f: 0, s: 'se modela' }, cuero: { n: 'A medio secar', f: .4, s: 'se talla y se pega' }, seca: { n: 'Seca', f: 1, s: 'se lija y se pinta' }, esmaltada: { n: 'Pintada y barnizada', f: 1, s: 'terminada' } };
export const lin = h => [1, 3, 5].map(i => Math.pow(parseInt(h.slice(i, i + 2), 16) / 255, 2.2));
export const STAGES = ['humeda', 'cuero', 'seca', 'bizcocho', 'esmaltada'];
export const STAGE = {
  humeda: { n: 'Húmeda', f: 0 }, cuero: { n: 'Dureza de cuero', f: .3 }, seca: { n: 'Seca', f: .55 }, bizcocho: { n: 'Bizcocho', f: .62 }, esmaltada: { n: 'Cocida y esmaltada', f: 1 }
};
const s = (d, f = 0) => `<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="${f ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${d}</g></svg>`;
export const ICON = {
  dedos: s('<path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V11m0-1V4.2a1.5 1.5 0 0 1 3 0V11m0-.5V6a1.5 1.5 0 0 1 3 0v8c0 4-2 7-5.500 7S7 19 5.700 16.500L4.300 13.700c-.7-1.500 1.200-2.600 2.200-1.300L8 14"/>'),
  pulgar: s('<path d="M9 3.500h6V12a3 3 0 0 1-6 0zM10.500 10.500c1 .7 2 .7 3 0"/><path d="M3 15.500c2.500 0 3.500 5 9 5s6.500-5 9-5"/>'),
  pellizco: s('<path d="M3 9c3-1 5 0 6.500 3C8 15 6 16 3 15M21 9c-3-1-5 0-6.500 3 1.500 3 3.500 4 6.500 3"/><path d="M12 3v18" stroke-width="2.600"/>'),
  palma: s('<path d="M4 9h13a3 3 0 0 1 0 5H7c-2 0-3-2-3-5zM8 9V7M12 9V6.500M16 9V7"/><path d="M3 19h18M12 16v1"/>'),
  alisar: s('<path d="M3 17c4 0 4-6 9-6s5 6 9 6"/><path d="M8 6c2-1.500 6-1.500 8 0M14 4l2.300 2L14 8"/>'),
  anadir: s('<path d="M4 18c0-5 3.500-8 8-8s8 3 8 8z"/><path d="M12 2.500v5M9.500 5h5"/>'),
  unir: s('<path d="M3 8h7v8H3zM14 8h7v8h-7z"/><path d="M10 10c1.500 1 2.500 1 4 0M10 14c1.500-1 2.500-1 4 0"/>'),
  palillo: s('<path d="M4 20 15.500 6.500c1-1.200 3-3 4-2s-1 3-2.200 4z"/>'),
  costilla: s('<path d="M4 7c5-3 11-3 16 0 1 6-2 11-8 11S3 13 4 7z"/><circle cx="12" cy="10.500" r="1.200"/>'),
  raspador: s('<path d="M5 4h14v7H5zM5 11l1 2h12l1-2M12 13v8"/>'),
  esponja: s('<rect x="3.500" y="7" width="17" height="10" rx="4"/><path d="M8 11h.01M12 13.500h.01M15.500 10.500h.01M9.500 14.500h.01M12.500 10h.01" stroke-width="2.400"/>'),
  vaciador: s('<path d="M12 21v-9M12 12C7 11 6.500 3 12 3s5 8 0 9z"/>'),
  aguja: s('<path d="m3 21 9.500-9.500"/><path d="m12.500 11.500 5-6 2 2-6 5z"/>'),
  alambre: s('<path d="M3 5v5M21 14v5M3 7.500c6 0 6 9 18 9"/>'),
  rodillo: s('<rect x="6" y="8.500" width="12" height="7" rx="1.500"/><path d="M2.500 12H6M18 12h3.500"/>'),
  churro: s('<path d="M12 12c0-2 3-2 3 .5S12 16.500 9.500 15.500 6 11.500 8 9s7-3 9.500 0 1.500 8-1.500 10"/>', 0),
  pieza: s('<path d="M12 3v18M3 12h18M12 3 9.500 5.500M12 3l2.500 2.500M12 21l-2.500-2.500M12 21l2.500-2.500M3 12l2.500-2.500M3 12l2.500 2.500M21 12l-2.500-2.500M21 12l-2.500 2.500"/>'),
  pincel: s('<path d="M20 3 11 12.500M11 12.500c2 .5 2.500 2 2 3.500-.8 2.500-4 4.500-9 4 2-1.500 1.500-3 2-5s3-3.300 5-2.500z"/>'),
  centrar: s('<ellipse cx="12" cy="18" rx="9" ry="2.500"/><path d="M7 16c0-5 2-8 5-8s5 3 5 8M12 2v3M3 10l2.500 1.500M21 10l-2.500 1.500"/>'),
  abrir: s('<path d="M4 9c0 8 3 11 8 11s8-3 8-11c-2-1-4 0-4 2 0 3-1.500 4-4 4s-4-1-4-4c0-2-2-3-4-2z"/><path d="M12 3v7M9.500 8 12 10.500 14.500 8"/>'),
  subir: s('<path d="M6 21V8M18 21V8M6 21h12M9 21V10M15 21V10"/><path d="M12 14V3M9.500 5.500 12 3l2.500 2.500"/>'),
  forma: s('<path d="M8 3c0 4-4 5-4 10 0 4 2 8 4 8h8c2 0 4-4 4-8 0-5-4-6-4-10z"/>'),
  retornear: s('<path d="M5 4h9v6c0 5-2 8-3 10H5M14 8l6-4M14 8c2 3 5 2 6-1"/>'),
  undo: s('<path d="M8 5 3.500 9.500 8 14M4 9.500h10a5.500 5.500 0 0 1 0 11h-3"/>'), redo: s('<path d="M16 5l4.500 4.500L16 14M20 9.500H10a5.500 5.500 0 0 0 0 11h3"/>'),
  menos: s('<path d="M6 14.500l6-6 6 6"/>'), mas: s('<path d="M12 5v14M5 12h14"/>'),
  corte: s('<path d="M4 8h16M5 8c0 7 2 11 7 11s7-4 7-11"/><path d="M12 3v18" stroke-dasharray="2.500 2.500"/>'), cotas: s('<path d="M4 3v18M2 3h4M2 21h4M9 21h12M9 19v4M21 19v4M10 4h9v12h-9z"/>'),
  camara: s('<path d="M20 12a8 8 0 1 1-2.500-5.800M20 3v4h-4"/>'), nueva: s('<path d="M4 17c0-5 3.500-9 8-9s8 4 8 9c0 1.500-1 2.500-3 2.500H7c-2 0-3-1-3-2.500z"/>'), guia: s('<path d="M6 4c0 5 1 6 1 9s-1 4 1 7h8c2-3 1-4 1-7s1-4 1-9" stroke-dasharray="2.600 2.600"/>'), panel: s('<path d="M4 5h7v15H4zM13 5h7v15h-7z"/>')
};
// f: también a dureza de cuero · opt: variantes
export const TOOLS = {
  dedos: { n: 'Estirar', h: 'Agarra el barro y arrastra.', keep: 1, r: 1 },
  pulgar: { n: 'Hundir', h: 'Mantén el dedo y se hace un hueco.', keep: 1, r: 1 },
  pellizco: { n: 'Afinar', h: 'Mantén el dedo en la pared: se hace más fina y se abre.', keep: 1, r: 1 },
  palma: { n: 'Aplastar', h: 'Mantén el dedo y baja hacia la mesa.', keep: 1, r: 1 },
  alisar: { n: 'Alisar', h: 'Pasa el dedo para quitar bultos.', keep: 1, r: 1 },
  anadir: { n: 'Añadir', h: 'Pasa el dedo para poner más barro.', r: 1 },
  unir: { n: 'Unir', h: 'Pasa el dedo por las juntas para que no se noten.', r: 1 },
  palillo: { n: 'Dibujar', h: 'Marca líneas y dibujos en el barro.', r: 1, f: 1 },
  costilla: { n: 'Igualar', casa: 'una tarjeta de plástico vieja', h: 'Costilla de metal: iguala curvas y deja la superficie prieta.', keep: 1, r: 1, f: 1 },
  raspador: { n: 'Raspar', casa: 'el canto de una regla', h: 'Rebaja solo lo que sobresale. Quita barro.', r: 1, f: 1 },
  esponja: { n: 'Esponja', casa: 'un trozo de esponja húmeda', h: 'Humedece y suaviza, sobre todo los bordes.', keep: 1, r: 1, f: 1 },
  vaciador: { n: 'Quitar', h: 'Pasa el dedo para sacar barro.', r: 1, f: 1 },
  aguja: { n: 'Cortar', casa: 'un cúter o un palillo afilado', h: '', opt: { cortar: ['Cortar', 'Dibuja el corte: atraviesa todo el barro que tengas delante.'], medir: ['Medir', 'Toca un punto y te digo cuánto barro hay debajo.'], marcar: ['Rayar', 'Raya las dos partes antes de pegarlas: así agarran.'] }, f: 1 },
  alambre: { n: 'Cortar', h: 'Cruza la pieza con una línea: se va el trozo pequeño.', f: 1 },
  rodillo: { n: 'Rodillo', casa: 'una botella lisa y dos listones iguales', h: 'Rueda sobre el barro. No baja del grosor de los listones; cambia de dirección para que quede redonda.', keep: 1, guide: 1 },
  churro: { n: 'Tira', h: '', opt: { anillo: ['Vuelta entera', 'Toca el borde: se pone una tira de barro alrededor.'], asa: ['Asa', 'Arrastra de un punto a otro de la pared y sale un asa.'] }, coil: 1 },
  pieza: { n: 'Mover', casa: 'tus manos, con papel de horno debajo', h: '', opt: { mover: ['Mover', 'Arrastra una pieza suelta por la mesa.'], altura: ['Subir', 'Arrastra arriba o abajo.'], girar: ['Girar', 'Arrastra a los lados para girarla.'], doblar: ['Doblar', 'Arrastra a los lados: la plancha se curva hasta cerrar un cilindro.'] }, acts: 1 },
  pincel: { n: 'Pintar', h: 'Elige un color. Pinta con el dedo o toca para poner una figura.', r: 1, f: 1, pal: 1 }
};
export const WTOOLS = {
  abrir: { n: 'Hacer hueco', h: 'Mantén el dedo en el centro. Luego arrastra hacia fuera para ensanchar.', r: 1 },
  subir: { n: 'Subir', h: 'Arrastra despacio desde abajo hasta el borde. Repite para que suba más.', r: 1 },
  forma: { n: 'Dar forma', h: 'Arrastra la pared hacia fuera o hacia dentro.', r: 1 },
  esponja: { n: 'Alisar', h: 'Pasa el dedo para dejarla lisa y redondear el borde.', r: 1 }
};
export const TECH = {
  libre: { n: 'A mano', t: ['pulgar', 'pellizco', 'dedos', 'palma', 'alisar', 'anadir', 'vaciador', 'alambre', 'palillo', 'pincel'] },
  churros: { n: 'Con tiras', t: ['churro', 'unir', 'dedos', 'alisar', 'alambre', 'pincel'] },
  torno: { n: 'Torno', t: ['abrir', 'subir', 'forma', 'esponja'] }
};
/** Colores que se ofrecen; el resto sigue existiendo para piezas ya guardadas. */
export const COLORS = { ninguno: 'Sin pintar', blanco: 'Blanco', nata: 'Crema', mostaza: 'Mostaza', coral: 'Coral', rosa: 'Rosa', burdeos: 'Granate', lavanda: 'Lavanda', cielo: 'Azul cielo', petroleo: 'Azul oscuro', salvia: 'Verde claro', musgo: 'Verde oscuro', negro: 'Negro' };
