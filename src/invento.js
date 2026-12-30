// Inventa una flor: cada decisión cambia la forma, y la forma decide quién llega a visitarla.
import { TAU, limita, max, min, rampa } from './vivo/base.js'
import { pinta } from './vivo/flor.js'
import { I, baraja, btn } from './ui.js'
import { Dices, Target } from 'lucide'

const COLOR = {
  morado: ['Morado', '#5a37a6', '#9a80e0', '#2f1a68', 'violacea'], azul: ['Azul', '#2d55b8', '#86a9ef', '#16307a', 'caerulea'], amarillo: ['Amarillo', '#dc920c', '#fbd544', '#93500a', 'lutea'], rosa: ['Rosa', '#c8437a', '#f6a6c2', '#8c1d4c', 'rosea'],
  rojo: ['Rojo', '#a01322', '#ea3b3c', '#54081a', 'rubra'], naranja: ['Naranja', '#cc560e', '#fb9a3c', '#7e2c06', 'aurantiaca'], blanco: ['Blanco', '#ece5d0', '#fffdf6', '#b4bd84', 'alba'], verde: ['Verde', '#7d9a45', '#bcd382', '#4b6a2c', 'viridis'], cafe: ['Café rojizo', '#5e2e24', '#96533f', '#34150f', 'fusca'],
}
const OP = {
  forma: ['Forma', [['plato', 'Plato'], ['copa', 'Copa'], ['campana', 'Campana'], ['tubo', 'Tubo'], ['nada', 'Sin pétalos']]],
  n: ['Pétalos', [3, 4, 5, 6, 8, 13].map((n) => [n, n])],
  color: ['Color', Object.entries(COLOR).map(([k, c]) => [k, c[0]])],
  guia: ['Marcas hacia el centro', [[1, 'Sí'], [0, 'No']]],
  polen: ['Estambres', [['pocos', 'Pocos'], ['muchos', 'Muchos']]],
  aroma: ['Aroma', [['nada', 'Sin olor'], ['dulce', 'Dulce'], ['fruta', 'Fruta madura'], ['podrido', 'Carne podrida']]],
  hora: ['Abre', [['dia', 'De día'], ['noche', 'De noche']]],
}
const q = { forma: 'plato', n: 5, color: 'morado', guia: 1, polen: 'pocos', aroma: 'dulce', hora: 'dia' }
let reto = null, logrado = false

// ---------- La forma ----------
export function definicion() {
  const [, base, punta, gar] = COLOR[q.color], P = pinta({ base, punta, veta: 0.12, garganta: q.guia ? gar : undefined }), verde = ['#5b7d33', '#8bab52'], n = q.n, an = (r, l, k = 1.15) => limita((TAU * r * k) / n / l, 0.15, 1.1), hondo = (u, v) => rampa(q.guia ? [gar, base, punta] : [base, base, punta], v)
  const f = { pie: { largo: 0.42, grueso: 0.022 }, sepalos: { n: min(n, 6), largo: 0.2, ancho: 0.42, beta: [0.6, 1], col: verde, abre: 98, radio: 0.035, sube: -0.03, giro: 180 / n } }
  const pistilo = (largo) => ({ ovario: { r: 0.045, alto: 0.09 }, largo, grueso: 0.012, col: '#c9d58a', estigma: { n: min(n, 5), talla: 0.012, largo: 0.045, col: '#7f9238' } })
  const estambres = (largo, abre, sube = 0.02) => (q.polen === 'muchos' ? { n: 64, espiral: true, radio: 0.07, sube, largo, abre: [abre * 0.35, abre * 1.5], col: '#f3ecc9', grueso: 0.0045, antera: { largo: 0.03, grueso: 0.0105, col: '#e8b436' } } : { n: min(n, 6), radio: 0.04, sube, largo, abre, giro: 90 / n, col: '#f3ecc9', grueso: 0.008, antera: { largo: 0.07, grueso: 0.015, col: '#e3b23a' } })
  if (q.forma === 'plato') Object.assign(f, { petalos: { n, largo: 0.5, ancho: an(0.31, 0.5), beta: [1.15, 0.55], abre: 80, radio: 0.035, cae: 0.32, copa: 0.14, onda: 0.05, pasos: 11, cara: 6, pinta: P }, estambres: estambres(0.17, 36), pistilo: pistilo(0.16) })
  if (q.forma === 'copa') Object.assign(f, { petalos: { n, largo: 0.56, ancho: an(0.24, 0.56, 1.3), beta: [0.8, 0.7], abre: 42, radio: 0.085, cae: -0.5, copa: 0.4, onda: 0.03, pasos: 13, cara: 7, pinta: P }, estambres: estambres(0.17, 13), pistilo: pistilo(0.19) })
  if (q.forma === 'campana') Object.assign(f, { tubo: { largo: 0.46, radio: 0.055, boca: 0.24, curva: 1.35, lados: 40, pinta: hondo }, petalos: { n, largo: 0.2, ancho: an(0.27, 0.2, 1.05), beta: [0.4, 0.62], abre: 56, radio: 0.222, sube: 0.44, cae: 0.7, pasos: 8, cara: 6, pinta: pinta({ base: punta, punta, veta: 0.1 }) }, estambres: estambres(0.36, 9, 0.06), pistilo: pistilo(0.42) })
  if (q.forma === 'tubo') Object.assign(f, { tubo: { largo: 0.72, radio: 0.042, boca: 0.08, curva: 1.3, lados: 28, pinta: hondo }, petalos: { n, largo: 0.17, ancho: an(0.12, 0.17, 1.05), beta: [0.5, 0.75], abre: 74, radio: 0.072, sube: 0.71, cae: 0.7, pasos: 7, cara: 4, pinta: pinta({ base: punta, punta, veta: 0.1 }) }, estambres: { n: min(n, 6), radio: 0.016, sube: 0.12, largo: 0.72, abre: 2.2, col: '#f3ecc9', grueso: 0.0065, antera: { largo: 0.055, grueso: 0.012, col: '#e3b23a' } }, pistilo: pistilo(0.86) })
  if (q.forma === 'nada') Object.assign(f, { sepalos: { ...f.sepalos, largo: 0.13, abre: 70, col: ['#8a9a4a', '#c3b878'] }, estambres: { n: q.polen === 'muchos' ? 14 : 7, radio: 0.03, largo: 0.36, abre: 74, curva: 0.42, sube: 0.02, col: '#e9e2b8', grueso: 0.005, antera: { largo: 0.13, grueso: 0.022, col: '#d9b14a' } }, pistilo: { ovario: { r: 0.05, alto: 0.1 }, largo: 0.12, grueso: 0.012, col: '#c9d58a', estigma: { n: 3, talla: 0.012, largo: 0.2, col: '#c98f9a' } } })
  if (q.forma === 'campana' || q.forma === 'tubo') f.sepalos = { ...f.sepalos, abre: 13, radio: 0.052, largo: 0.15 }
  return f
}
// ---------- Quién llega ----------
const V = (color, aroma, dia, noche, forma, extra = () => 0) => ({ color, aroma, dia, noche, forma, extra })
const GUSTO = {
  abeja: V({ morado: 3, azul: 3, amarillo: 3, blanco: 1.5, rosa: 1.5, naranja: 1, verde: -1, rojo: -2, cafe: -2 }, { dulce: 2, nada: 0, fruta: -0.5, podrido: -3 }, 2, -5, { plato: 1.5, campana: 2, copa: 1, tubo: -1, nada: -4 }, () => (q.guia ? 1.5 : 0)),
  colibri: V({ rojo: 4, naranja: 3, rosa: 1.5, amarillo: 0.5, morado: 0, azul: -0.5, blanco: -1, verde: -1, cafe: -2 }, { nada: 2.5, dulce: 0, fruta: -1, podrido: -3 }, 2, -5, { tubo: 4, campana: 2, copa: 0, plato: -2, nada: -4 }),
  murcielago: V({ blanco: 3, verde: 2.5, cafe: 1, amarillo: 1, rosa: 0, morado: 1, azul: -1, rojo: -1, naranja: -1 }, { fruta: 3.5, podrido: 0, dulce: 0, nada: -2 }, -5, 4, { campana: 2.5, copa: 2.5, plato: 0.5, tubo: -1.5, nada: -4 }, () => (q.polen === 'muchos' ? 1 : 0)),
  polilla: V({ blanco: 3, amarillo: 1, rosa: 1, verde: 0, morado: -0.5, azul: -0.5, rojo: -2, naranja: -1, cafe: -2 }, { dulce: 3.5, fruta: 0, nada: -2, podrido: -3 }, -5, 4, { tubo: 3, campana: 1, plato: 0.5, copa: 0, nada: -4 }),
  escarabajo: V({ blanco: 2, verde: 2, cafe: 1, amarillo: 0.5, rosa: 0, morado: -1, azul: -1, rojo: -0.5, naranja: 0 }, { fruta: 3.5, dulce: 0.5, podrido: 0.5, nada: -2 }, 1, 0.5, { copa: 2.5, plato: 2, campana: 0, tubo: -4, nada: -4 }, () => (q.polen === 'muchos' ? 2 : 0)),
  mosca: V({ cafe: 4, rojo: 1, verde: 0.5, blanco: 0, amarillo: 0, rosa: -1, morado: 0, azul: -2, naranja: -1 }, { podrido: 5.5, fruta: 0.5, dulce: -1, nada: -3 }, 1.5, -2, { plato: 1.5, campana: 1, copa: 1, tubo: -2, nada: -4 }),
  viento: V({}, { nada: 1.5, dulce: -1.5, fruta: -1.5, podrido: -1.5 }, 0.5, 0.5, { nada: 7, plato: -5, copa: -5, campana: -5, tubo: -5 }, () => (q.polen === 'muchos' ? 2 : 0)),
}
export const VISITA = {
  abeja: ['Una abeja', 'Distingue muy bien el azul, el morado y el amarillo; el rojo casi no lo ve. Las marcas hacia el centro le sirven de pista de aterrizaje.'],
  colibri: ['Un colibrí', 'Ve el rojo de maravilla y casi no usa el olfato para buscar flores. Su pico largo entra en los tubos y necesita mucho néctar para seguir aleteando.'],
  murcielago: ['Un murciélago', 'Sale de noche, cuando se notan más las flores claras. Lo guía un olor intenso, como a humedad o a fruta pasada, y busca flores fuertes donde meter la cabeza.'],
  polilla: ['Una polilla', 'Vuela de noche guiada por el perfume. Su lengua enrollada se estira y llega al fondo de los tubos.'],
  escarabajo: ['Un escarabajo', 'Camina dentro de flores abiertas y resistentes, come polen y prefiere el olor a fruta madura.'],
  mosca: ['Una mosca', 'Busca carne para poner sus huevos. La flor la engaña con su color y su mal olor, y la mosca se lleva el polen.'],
  viento: ['El viento', 'No ve ni huele: sólo sopla. Por eso estas flores no gastan en pétalos ni néctar y sueltan muchísimo polen.'],
}
const COMO = { abeja: 'que la vea una abeja: azul, morada o amarilla, de día y con aroma dulce', colibri: 'que quepa un pico largo: tubo rojo, sin olor y de día', murcielago: 'que huela a fruta en la noche, y que sea clara y ancha', polilla: 'un tubo blanco y perfumado que abra de noche', escarabajo: 'una copa clara con mucho polen y olor a fruta madura', mosca: 'algo que parezca carne: color café y muy mal olor', viento: 'olvidarte de los adornos: sin pétalos, sin olor y con mucho polen' }
export function quien() {
  const l = Object.entries(GUSTO).map(([k, g]) => [k, (g.color[q.color] ?? 0) + g.aroma[q.aroma] + g[q.hora] + g.forma[q.forma] + g.extra()]).sort((a, b) => b[1] - a[1])
  return l.map(([k, v]) => [k, limita((v + 1) / 12)])
}
// Siluetas de quienes visitan flores.
const ala = (x, y, rx, ry, g) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${g} ${x} ${y})" opacity=".42"/>`
const BICHO = {
  abeja: ala(9, 8, 3, 6, -28) + ala(16, 7, 3, 6, 18) + '<ellipse cx="12.5" cy="15" rx="7.5" ry="4.8"/><path d="M10 10.8v8.4M13.4 10.3v9.3M16.6 11.6v7" stroke="#fffdf5" stroke-width="1.5"/><circle cx="20.4" cy="14" r="2.4"/>',
  colibri: '<path d="M1.5 6.2 9 8.4c1.2-2 4.600-2 5.600.4 3.900-4.400 6-5 8-4.900-.7 4-2.900 6.700-6.300 8.200-.6 3.100-2.600 5-5.300 6.300L7.600 22l.7-4.600c-1.400-2.300-1.300-4.700.2-6.800L8.700 9.700Z"/>',
  murcielago: '<path d="M12 8.600c.5-.9.8-2 .9-3.100l1.500 1.700c4-2.300 7-1.700 9.100.6-1.700.6-2.500 1.700-2.700 3.400-1.600-.5-2.900.1-3.700 1.500-1.400-.5-2.500 0-3.100 1.500L12 18.400l-2-4.200c-.6-1.500-1.700-2-3.100-1.500-.8-1.400-2.100-2-3.700-1.500C3 9.500 2.200 8.400.5 7.800 2.600 5.500 5.600 4.900 9.600 7.200l1.500-1.700c.1 1.100.4 2.200.9 3.100Z"/>',
  polilla: '<path d="M11 9C7 3.500 2.500 3.600 1.300 5.200 1 9.200 4.200 12.300 10.600 13 5.500 13.600 4 16.600 5.400 19.600c3 .3 5-1.800 6-4.600 1 2.800 3 4.900 6 4.600 1.400-3-.1-6-5.200-6.600 6.400-.7 9.600-3.800 9.300-7.800C20.300 3.600 15.800 3.500 11.800 9Z" opacity=".8"/><ellipse cx="11.400" cy="13" rx="1.500" ry="5"/>',
  escarabajo: '<path d="M4 9l3.500 2M3.500 14H7M5 19.500 7.800 17M20 9l-3.500 2M20.500 14H17M19 19.500 16.200 17" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><ellipse cx="12" cy="14" rx="5.600" ry="7"/><circle cx="12" cy="6" r="2.800"/><path d="M12 8.500V21" stroke="#fffdf5" stroke-width="1.200"/>',
  mosca: ala(6.500, 14, 2.700, 6.500, 32) + ala(17.500, 14, 2.700, 6.500, -32) + '<ellipse cx="12" cy="14" rx="3.700" ry="5.600"/><circle cx="12" cy="6.800" r="3"/>',
  viento: '<path d="M2 9h12a3 3 0 1 0-3-3M2 13h17a3 3 0 1 1-3 3M2 17h8a2.500 2.500 0 1 1-2.500 2.500" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
}
export const bicho = (k, n = 30) => `<svg class="bicho" viewBox="0 0 24 24" width="${n}" height="${n}" fill="currentColor" aria-hidden="true">${BICHO[k] || BICHO.abeja}</svg>`

// ---------- Ficha de la flor inventada ----------
export const INVENTADA = {
  id: 'inventada', nombre: 'Inventa una flor', familia: 'Del laboratorio', linaje: 'eudicotiledoneas', col: 'flores', porte: 'Hierba', inventada: true, vida: '', altura: '', meses: {},
  get cientifico() { return `Fantasia ${q.forma === 'nada' ? 'apetala' : { 3: 'tripetala', 4: 'tetrapetala', 5: 'pentapetala', 6: 'hexapetala', 8: 'octopetala', 13: 'multipetala' }[q.n]} var. ${COLOR[q.color][4]}` },
  flor: { get formula() { const n = q.forma === 'nada' ? 0 : q.n, u = q.forma === 'campana' || q.forma === 'tubo'; return `K${min(q.n, 6)} C${u ? `(${n})` : n} A${q.polen === 'muchos' ? '∞' : min(q.n, 6)} G(${min(q.n, 5)})` }, texto: '' },
  get ancho() { return { plato: 0.06, copa: 0.05, campana: 0.035, tubo: 0.02, nada: 0.012 }[q.forma] },
  pregunta: ['¿Qué le cambiarías a tu flor para que la visite otro animal?', 'Depende del animal: cambia la forma, el color, el aroma o la hora en que abre.'],
  saber: ['En la naturaleza nadie escoge: las flores que reciben más visitas dejan más semillas, y así van cambiando poco a poco.', 'Muchas flores reciben a varios visitantes; estas pistas sólo dicen cuál es el más probable.'],
  texto: 'La forma, el color, el aroma y la hora en que abre una flor son pistas de quién lleva su polen.',
}
export function panel() {
  const [[k, v]] = quien(), l = quien().filter(([, x]) => x > 0.22).slice(0, 3), fijo = q.forma === 'nada'
  const grupo = (id) => { const [t, op] = OP[id]; return `<fieldset class="grupo ${id}"><legend>${t}</legend>${op.map(([x, n]) => btn(`inv:${id}.${x}`, id === 'color' ? `<i style="--c:${COLOR[x][2]};--d:${COLOR[x][1]}"></i>` : n, 'opcion', id === 'color' ? n : '', q[id] === x)).join('')}</fieldset>` }
  return `<div class="visitante" aria-live="polite">${bicho(k, 46)}<div><small>${v > 0.45 ? 'Lo más probable es que venga' : 'Casi nadie la encontraría. Quizá'}</small><b>${VISITA[k][0]}</b></div></div>
  <p>${VISITA[k][1]}</p>
  <div class="barras">${l.map(([k, v]) => `<span style="--v:${v.toFixed(2)}">${bicho(k, 20)}<i></i><em>${VISITA[k][0].replace(/^\S+ /, '')}</em></span>`).join('')}</div>
  <div class="reto${logrado ? ' logrado' : ''}">${reto ? `<p><b>${logrado ? '¡Lo lograste!' : 'Reto:'}</b> ${logrado ? VISITA[reto][0] + ' ya encontró tu flor.' : 'haz una flor para ' + VISITA[reto][0].toLowerCase() + '. Pista: piensa en ' + COMO[reto] + '.'}</p>` : ''}${btn('reto', I(Target, 16) + (reto ? 'Otro reto' : 'Ponme un reto'), 'accion')}${btn('inv:azar', I(Dices, 16) + 'Al azar', 'accion')}</div>
  ${['forma', ...(fijo ? [] : ['n', 'color', 'guia']), 'polen', 'aroma', 'hora'].map(grupo).join('')}`
}
// Devuelve qué hay que rehacer: la flor completa o sólo el panel.
export function cambia(k) {
  if (k === 'azar') for (const id in OP) q[id] = baraja(OP[id][1])[0][0]
  else { const [id, v] = k.split('.'), o = OP[id]?.[1].find((x) => String(x[0]) === v); if (!o) return null; q[id] = o[0] }
  if (reto && !logrado && quien()[0][0] === reto) logrado = true
  return !/^(aroma|hora)/.test(k)
}
export function ponReto() { const a = Object.keys(VISITA).filter((k) => k !== reto && k !== quien()[0][0]); reto = baraja(a)[0]; logrado = false }
