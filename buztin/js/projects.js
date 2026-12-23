// Proyectos paso a paso, en barro que seca al aire.
// chk: [medida, mínimo, máximo] · g: silueta guía [radio, altura]
const cil = (r, h, b = r) => [[0, 0], [b * .96, 0], [b, .15], [r, h * .4], [r, h], [r - .5, h]];
const B1 = [[0, 0], [3, 0], [4.7, 2], [5.4, 4.5], [5.5, 6]];
export const PROJECTS = [
  { id: 'primeros', n: 'Primeros pasos', sub: '3 minutos. Empieza por aquí', tec: 'libre', corto: 1, pasos: [
    { t: 'Haz un hueco', x: 'Pon el dedo en el centro de la bola y mantenlo quieto unos segundos. Si te pasas, pulsa la flecha de deshacer.', tool: 'pulgar', size: 1.7, top: 1, start: { s: 'bola', g: 300 }, chk: [['base', .5, 2]] },
    { t: 'Mírala por todos lados', x: 'Usa dos dedos para girar y acercar. Pulsa «Por dentro», arriba, para verla partida por la mitad.', tool: 'pulgar' },
    { t: 'Abre el cuenco', x: 'Mantén el dedo un segundo en la pared, por fuera. Gira un poco y repite hasta dar la vuelta.', tool: 'pellizco', size: 1.6, chk: [['wall', .5, 1.3]] },
    { t: 'Píntala y mírala en casa', x: 'Abre «Decorar» y toca un color. Después abre «En casa». Ya está: no hay más que saber.', tool: 'alisar', size: 1.8 }] },
  { id: 'cuenco', n: 'Cuenco pequeño', sub: 'Fácil. Para llaves o joyas', tec: 'libre', pasos: [
    { t: 'Haz un hueco', x: 'Mantén el dedo en el centro hasta que el fondo quede en 1 cm.', tool: 'pulgar', size: 1.6, top: 1, start: { s: 'bola', g: 300 }, chk: [['base', .6, 1.6]], g: [[0, 0], [2.4, 0], [3.6, 2], [3.6, 5], [3, 5.6]] },
    { t: 'Abre la pared', x: 'Toca la pared por fuera, dando la vuelta poco a poco. Empieza por abajo.', tool: 'pellizco', size: 1.6, chk: [['wall', .55, 1.1], ['dia', 9, 13]], g: B1 },
    { t: 'Alisa', x: 'Pasa el dedo por fuera y por el borde.', tool: 'alisar', size: 1.8, g: B1 }] },
  { id: 'joyero', n: 'Joyero', sub: 'Fácil. Un platito con borde', tec: 'libre', pasos: [
    { t: 'Levanta el borde', x: 'Agarra el borde y súbelo un poco. Repite dando toda la vuelta.', tool: 'dedos', size: 2.4, start: { s: 'disco', d: 13, t: .8 }, chk: [['h', 1.8, 4]], g: [[0, 0], [4.2, 0], [6, .7], [7, 2.4]] },
    { t: 'Alisa', x: 'Pasa el dedo por dentro y por el borde.', tool: 'alisar', size: 2 },
    { t: 'Dibuja, si quieres', x: 'Marca líneas, hojas o tus iniciales.', tool: 'palillo', size: 1.1 }] },
  { id: 'taza', n: 'Taza decorativa', sub: 'Media. Para lápices o flores secas', tec: 'torno', nota: 'Es de adorno: el barro que seca al aire no vale para beber, ni con barniz.', pasos: [
    { t: 'Haz el hueco', x: 'Mantén el dedo en el centro hasta el fondo. Luego arrastra un poco hacia fuera.', tool: 'abrir', start: { s: 'torno', g: 560 }, chk: [['cap', 20, 900]], g: cil(5.4, 4, 5.4) },
    { t: 'Sube la pared', x: 'Arrastra despacio desde abajo hasta el borde. Hazlo dos o tres veces.', tool: 'subir', chk: [['h', 8.5, 13], ['wall', .55, 1.1]], g: cil(4.8, 10.5, 4.9) },
    { t: 'Dale forma', x: 'Lleva la pared hacia fuera o hacia dentro, como más te guste.', tool: 'forma', g: [[0, 0], [4.3, 0], [4.8, 2], [4.85, 5], [4.6, 10.5]] },
    { t: 'Ponle el asa', x: 'Arrastra por la pared de arriba abajo.', tec: 'churros', tool: 'churro', opt: 'asa', coil: .5 },
    { t: 'Une el asa', x: 'Pasa el dedo por donde el asa toca la taza.', tec: 'churros', tool: 'unir', size: 1 }] },
  { id: 'jarron', n: 'Jarrón', sub: 'Media. Para flores secas', tec: 'churros', nota: 'Si quieres flores frescas, mete dentro un vasito de cristal.', pasos: [
    { t: 'Pon la primera tira', x: 'Toca cerca del borde de la base.', tool: 'churro', opt: 'anillo', coil: .6, start: { s: 'disco', d: 9, t: .9 }, chk: [['h', 1.5, 3.2]], g: cil(4.6, 2) },
    { t: 'Sigue subiendo', x: 'Toca el borde una y otra vez. Con «Abre» se ensancha.', tool: 'churro', opt: 'anillo', coil: .6, tilt: .3, chk: [['h', 8, 13]], g: [[0, 0], [4.5, 0], [5.4, 4], [5.7, 8], [5.5, 11]] },
    { t: 'Cierra el cuello', x: 'Con «Cierra», cada tira queda más adentro.', tool: 'churro', opt: 'anillo', coil: .55, tilt: -.35, chk: [['h', 14, 21]], g: [[0, 0], [4.5, 0], [5.4, 4], [5.7, 8], [5, 12], [3.3, 15.5], [3.3, 18]] },
    { t: 'Une las tiras', x: 'Pasa el dedo por las juntas. O déjalas a la vista, que también queda bonito.', tool: 'unir', size: 1.4 }] },
  { id: 'vela', n: 'Portavelas', sub: 'Fácil. Para una vela LED', tec: 'libre', nota: 'Úsalo con vela LED: este barro no está pensado para el fuego.', pasos: [
    { t: 'Aplasta la bola', x: 'Mantén el dedo encima hasta que quede ancha y baja.', tool: 'palma', size: 2.4, start: { s: 'bola', g: 260 }, chk: [['h', 3, 4.8]], g: [[0, 0], [3.2, 0], [3.7, 1.8], [3, 4], [0, 4.3]] },
    { t: 'Haz el hueco', x: 'Hunde el centro y ensánchalo hasta que quepa la vela: unos 4,5 cm.', tool: 'pulgar', size: 2, top: 1, chk: [['base', .6, 1.6]], g: [[0, 0], [3.2, 0], [3.7, 2], [3.4, 4.5]] },
    { t: 'Decora', x: 'Marca líneas o dibujos alrededor.', tool: 'palillo', size: 1.1 }] }
];
export const REFS = {
  no: { n: 'Nada' }, taza: { n: 'Taza de desayuno', h: 9.5, d: 8.4, p: [[0, 0], [3.7, 0], [4.1, .4], [4.2, 2], [4.2, 9.5], [3.85, 9.5], [3.8, 1], [0, .7]] }, lata: { n: 'Lata de 33 cl', h: 12.1, d: 6.6, p: [[0, 0], [2.6, 0], [3.3, 1], [3.3, 10.9], [2.7, 12], [2.7, 12.1], [2.5, 11.7], [0, 11.7]] },
  cuenco: { n: 'Cuenco de cereales', h: 6.5, d: 15, p: [[0, 0], [3.6, 0], [3.8, .5], [6.6, 3], [7.5, 6.5], [7.1, 6.5], [6, 3], [3, .9], [0, .8]] }, plato: { n: 'Plato llano', h: 2.4, d: 26, p: [[0, 0], [8, 0], [9.5, .7], [13, 2.4], [12.8, 2.6], [9, 1.1], [0, .6]] }, vino: { n: 'Botella de vino', h: 30, d: 7.5, p: [[0, 0], [3.6, 0], [3.75, .5], [3.75, 18], [3.3, 20.5], [1.5, 23.5], [1.4, 30], [0, 30]] }
};
