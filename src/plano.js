// El trazo del jardín. Visto desde arriba es una flor: siete pétalos, un lago en el centro y un sendero como tallo.
import { DORADO, PI, TAU, cos, hypot, limita, max, mezcla, min, semilla, sin, sqrt } from './vivo/base.js'
import { curva } from './vivo/terreno.js'
export const LADO = 420, LAGO = 16.5, CENTRO = 62, LARGO = 39, ANCHO = 23.5
// giro: hacia dónde apunta el pétalo; 0 es el fondo. Los árboles altos quedan atrás y las flores adelante.
export const PETALOS = [
  { id: 'mundo', n: 0, tinte: [1.02, 1.02, 0.92] },
  { id: 'bosque', n: 1, tinte: [0.92, 0.95, 0.86] },
  { id: 'desierto', n: 2, tinte: [0.98, 0.6, 0.24] },
  { id: 'huerto', n: 3, tinte: [1.06, 0.98, 0.86] },
  { id: 'flores', n: 4, tinte: [0.98, 1.04, 0.9] },
  { id: 'selva', n: 5, tinte: [0.8, 0.98, 0.78] },
  { id: 'flor', n: 6, tinte: [1, 1.05, 0.9] },
].map((p) => { const a = (p.n / 7) * TAU; return { ...p, a, x: sin(a) * CENTRO, z: -cos(a) * CENTRO, u: [sin(a), -cos(a)], t: [cos(a), sin(a)] } })
const DE = Object.fromEntries(PETALOS.map((p) => [p.id, p]))
// Punto dentro de un pétalo: r a lo largo (hacia afuera es positivo) y s a lo ancho.
export const en = (id, r, s) => { const p = DE[id]; return [p.x + p.u[0] * r + p.t[0] * s, p.z + p.u[1] * r + p.t[1] * s] }
// Orilla del pétalo; k la encoge hacia el centro.
export const orilla = (id, f, k = 1) => en(id, cos(f) * LARGO * k, sin(f) * ANCHO * (1 + 0.16 * cos(f)) * k)
// Qué tan adentro del pétalo está un punto: 0 en el centro, 1 en la orilla.
export function dentro(p, x, z) {
  const dx = x - p.x, dz = z - p.z, r = (dx * p.u[0] + dz * p.u[1]) / LARGO, s = (dx * p.t[0] + dz * p.t[1]) / (ANCHO * (1 + 0.16 * r))
  return hypot(r, s)
}
export const dentroVivero = (x, z) => { const dx = x - VIVERO.x, dz = z - VIVERO.z; return Math.abs(dx * cos(VIVERO.giro) + dz * sin(VIVERO.giro)) < 8 && Math.abs(dz * cos(VIVERO.giro) - dx * sin(VIVERO.giro)) < 4.4 }
export function zona(x, z) {
  if (dentroVivero(x, z)) return 'raras'
  if (hypot(x, z) < 21) return 'lago'
  for (const p of PETALOS) if (dentro(p, x, z) < 1.03) return p.id
  return null
}
// ---------- Sendero del tallo, con dos hojas ----------
const TALLO = [[0, 20], [1.4, 44], [-0.6, 70], [2.2, 96], [7, 122], [15, 150], [27, 178]]
const HOJAS = [[[2.4, 97], [16, 92], [30, 101], [38, 116], [24, 116], [10, 108]], [[4.8, 110], [-9, 110], [-24, 121], [-33, 137], [-18, 135], [-4, 124]]]
const suave = (c, P, cierra) => {
  const n = P.length, q = (i) => (cierra ? P[(i + n) % n] : P[limita(i, 0, n - 1)])
  c.moveTo(...P[0])
  for (let i = 0; i < (cierra ? n : n - 1); i++) { const a = q(i - 1), b = q(i), d = q(i + 1), e = q(i + 2); c.bezierCurveTo(b[0] + (d[0] - a[0]) / 6, b[1] + (d[1] - a[1]) / 6, d[0] - (e[0] - b[0]) / 6, d[1] - (e[1] - b[1]) / 6, ...d) }
  if (cierra) c.closePath()
}
// Nervio central de cada pétalo: por aquí se camina entre los árboles.
const NERVIO = { mundo: [[-12, 1.2], [2, -6], [12, -1.5], [24, -1]], bosque: [[-15, -2.4], [-2, 0], [11, 0], [22, 0.6]], desierto: [[-12, -4.6], [0, 1.8], [12, -1.8], [25, 3]], huerto: [[-19, 0.4], [-13.4, 0], [-13.2, 8.2], [8.5, 8.2], [11, 0], [24, -1.6]], selva: [[-16, -1.4], [-6, 1.8], [5, -2.2], [18, 2]], flor: [[-13, -1.4], [-4, 0.4], [9, 0.6], [22, 0]] }
export const nervio = (id) => (NERVIO[id] ? [en(id, -LARGO, 0), en(id, -25, 0.4), ...NERVIO[id].map(([a, b]) => en(id, a, b)), en(id, LARGO, 0)] : null)
const SENDAS = [...PETALOS.map((p) => nervio(p.id)).filter(Boolean), TALLO].map((l) => curva(l, 8))
const alTramo = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = limita(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1)); return hypot(x - a[0] - dx * t, z - a[1] - dz * t) }
// El invernadero ocupa la hoja derecha del tallo. Sus plantas crecen sobre dos mesas.
export const VIVERO = { x: 20.4, z: 104.6, giro: 0.49 }
export const enVivero = (a, b) => [VIVERO.x + cos(VIVERO.giro) * a - sin(VIVERO.giro) * b, VIVERO.z + sin(VIVERO.giro) * a + cos(VIVERO.giro) * b]
// Distancia al sendero más cercano.
export function senda(x, z) { let m = 99; for (const l of SENDAS) for (let i = 0; i < l.length - 1; i++) m = min(m, alTramo(x, z, l[i], l[i + 1])); return m }
// ---------- Lo que se siembra ----------
// ralo: 1 en computadora; en equipos sencillos las hierbas van más separadas y un poco más grandes.
// Cada cama del jardín de flores: de la orilla del pétalo hacia el centro.
// Devuelve { id de modelo: [{ x, z, talla, giro, alto? }] }. Las tallas van de árbol joven a adulto; 1 es la altura real de la especie.
const CAMAS = [['lavanda', 0.955, 0.82, 0.62, 0.85, 1.12], ['tulipan', 0.82, 0.685, 0.42, 0.9, 1.15], ['dalia', 0.685, 0.555, 0.78, 0.8, 1.05], ['amapola', 0.555, 0.43, 0.42, 0.9, 1.15], ['cempasuchil', 0.43, 0.305, 0.52, 0.85, 1.1], ['lirio', 0.305, 0.195, 0.5, 0.85, 1.05], ['girasol', 0.195, 0, 0.8, 0.85, 1.05]]
export function siembra(ralo = 1) {
  const L = {}, r = semilla(41), mete = (id, x, z, talla = 1, mas) => (L[id] ??= []).push({ x, z, talla, giro: r() * TAU, azar: r(), v: (r() * 8) | 0, ...mas }),
    RADIO = { secuoya: 6, baobab: 5, araucaria: 4, ginkgo: 5, arce: 5.5, abedul: 2.6, oyamel: 3.4, pino: 4, encino: 5.4, colorin: 3, ceiba: 7, cacao: 2.6, palma: 2.4, platano: 1.8, helecho: 1.8, mangle: 3, hibisco: 1.5, pasiflora: 1.4, saguaro: 1.7, nopal: 2, maguey: 1.4, biznaga: 0.6, jacaranda: 5.4, framboyan: 6, cerezo: 4, magnolia: 4.6, bugambilia: 1.9, liquidambar: 5, madrono: 3.2, cafe: 1.2, vainilla: 0.5, ocotillo: 1.9, sabila: 0.7, cazahuate: 3.6, plumeria: 2.8, camelia: 1.5, bambu: 2.6, tejocote: 2.8, 'cedro-blanco': 4, fresno: 5, aile: 3.4, tepozan: 3, eloxochitl: 4, chicozapote: 5, hule: 5, 'palo-mulato': 4.4, monstera: 1.6, pitahaya: 1.4, papaya: 1.6, 'higuera-de-bengala': 10, 'eucalipto-arcoiris': 6, 'cedro-del-libano': 6.5, olivo: 3.4, drago: 3.6, 'arbol-del-viajero': 3, primavera: 6, macuilis: 5.6, 'arbol-de-las-manitas': 5, 'lluvia-de-oro': 4.6, glicinia: 3.4, mezquite: 4, cirio: 1.2, viejito: 1, 'palma-china': 1.8 },
    pon = (id, pet, lista) => { for (const [a, b, t] of lista) { const [x, z] = en(pet, a, b); mete(id, x, z, t); ocupa.push([x, z, (RADIO[id] || 1) * t]) } },
    // Relleno en manchones, como nacen los helechos.
    llena = (id, pet, n, k0, k1, t0, t1, vale = () => true) => { for (let i = 0; i < n; ) { const [x, z] = orilla(pet, r() * TAU, sqrt(mezcla(k0 * k0, k1 * k1, r()))), m = 3 + ((r() * 7) | 0); for (let j = 0; j < m && i < n; j++, i++) { const g = j * DORADO + x, q = 0.55 * sqrt(j), X = x + cos(g) * q, Z = z + sin(g) * q; if (vale(X, Z) && zona(X, Z) === pet) mete(id, X, Z, mezcla(t0, t1, r())) } } },
    // Hileras que siguen la forma del pétalo.
    banda = (id, pet, k, paso, t0, t1, corre = 0) => {
      let q = orilla(pet, 0, k), d = corre * paso
      for (let i = 1; i <= 1400; i++) { const f = (i / 1400) * TAU, p = orilla(pet, f, k); d += hypot(p[0] - q[0], p[1] - q[1]); q = p; if (d < paso) continue; d -= paso; mete(id, p[0] + (r() - 0.5) * paso * 0.45, p[1] + (r() - 0.5) * paso * 0.45, mezcla(t0, t1, r())) }
    },
    // Una cama llena de orilla a orilla, con hileras alternadas.
    cama = (id, pet, k0, k1, paso, t0, t1) => { paso *= ralo; const n = max(1, Math.round(((k0 - k1) * ANCHO) / (paso * 0.88))); for (let i = 0; i < n; i++) banda(id, pet, mezcla(k0, k1, (i + 0.5) / n), paso, t0 * mezcla(1, ralo, 0.5), t1 * mezcla(1, ralo, 0.5), (i % 2) * 0.5) },
    // Árboles sueltos que respetan senderos y vecinos.
    ocupa = [],
    entre = (pet, lista, n, aire, borde = 0.9) => {
      let k = 0
      for (let i = 0; i < n * 14 && k < n; i++) {
        const [x, z] = orilla(pet, r() * TAU, sqrt(r()) * borde), [id, t0, t1, R] = lista[k % lista.length], T = mezcla(t0, t1, r())
        if (senda(x, z) < 1.1 + R * 0.22 || ocupa.some((o) => hypot(o[0] - x, o[1] - z) < (o[2] + R) * aire)) continue
        ocupa.push([x, z, R]); mete(id, x, z, T); k++
      }
    }
  const abs1 = Math.abs
  for (const [a, t] of [[0.5, 0.92], [3.75, 0.74]]) mete('ahuehuete', sin(a) * 19.6, -cos(a) * 19.6, t)
  for (const [a, t] of [[2.25, 0.92], [5.2, 0.8]]) mete('sauce', sin(a) * 19.8, -cos(a) * 19.8, t)
  // Los nenúfares flotan en grupos y dejan espejo de agua entre ellos.
  for (const [a, q, n] of [[0.6, 11.6, 16], [1.9, 12.4, 13], [2.9, 11, 17], [4.3, 12.2, 15], [5.6, 11.4, 14], [3.5, 5.2, 9]]) for (let i = 0; i < n; i++) { const g = i * DORADO, w = 0.78 * sqrt(i + 0.3); mete('nenufar', sin(a) * q + cos(g) * w * 1.25, cos(a) * q + sin(g) * w, mezcla(0.75, 1.3, r()), { agua: true }) }
  for (let i = 0; i < 74; i++) { const a = (i % 5) * 1.31 + 0.3 + (r() - 0.5) * 0.55, q = mezcla(15.4, 17.2, r()); mete('cola', sin(a) * q, cos(a) * q, mezcla(0.6, 1, r())) }
  for (let i = 0; i < 26; i++) { const a = (i % 4) * 1.55 + 1.1 + (r() - 0.5) * 0.35, q = mezcla(17, 18.3, r()); mete('alcatraz', sin(a) * q, cos(a) * q, mezcla(0.7, 1, r())) }
  // Árboles del mundo.
  pon('secuoya', 'mundo', [[17, -7, 1], [27, 5, 0.62]])
  pon('baobab', 'mundo', [[-1, 11, 0.86], [-17, -8.5, 0.6]])
  pon('araucaria', 'mundo', [[9, 14.5, 0.8], [30, -6, 0.66], [2, -15.5, 0.52]])
  pon('ginkgo', 'mundo', [[-22, 4.5, 0.66], [-6, -3.5, 0.95], [18, 9, 0.6]])
  pon('arce', 'mundo', [[-10.5, -14.5, 0.72], [7, 1.5, 0.9], [-27, -4, 0.42]])
  pon('abedul', 'mundo', [[13, -17.5, 0.8], [19.5, -16, 0.92], [10, -12, 0.66], [22, 15, 0.86], [27, 13.5, 0.7], [-13, 13.5, 0.78], [-18, 11.5, 0.6]])
  // Bosques de México.
  pon('oyamel', 'bosque', [[28, -4, 1], [21, 6, 0.84], [31, 5, 0.6], [15, -9, 0.9], [24, -13, 0.7], [11, 13, 0.62]])
  pon('pino', 'bosque', [[4, -2.5, 0.96], [-3, 11.5, 0.8], [9, 5, 0.66], [2, -15.5, 0.86], [19, 15.5, 0.72], [-9, -7, 0.55]])
  pon('encino', 'bosque', [[-14, 3.5, 1], [-6, 3, 0.72], [-20, -6, 0.8], [-11, -15, 0.9], [-15, 12.5, 0.66], [13, -18, 0.6]])
  pon('colorin', 'bosque', [[-28, 1, 0.94], [-24, 8.5, 0.76], [-27, -8, 0.7], [-4, 18, 0.8], [-3, -19.5, 0.8]])
  // El chamal crece entre rocas, en laderas de encinar.
  pon('cicada', 'bosque', [[-19.5, 1.2, 1], [-22.5, -2, 0.8], [-9, 8.5, 0.95], [-7.5, -11.5, 0.9], [3, 6.5, 0.8]])
  for (const [a, b, q] of [[-20.8, 0.2, 0.7], [-18.4, 2.6, 0.46], [-8, 9.8, 0.6], [-6.4, -12.6, 0.7], [4.4, 7.4, 0.5]]) mete('roca', ...en('bosque', a, b), q)
  entre('bosque', [['pino', 0.4, 0.9, 3.2], ['encino', 0.35, 0.8, 4], ['oyamel', 0.35, 0.8, 2.8], ['pino', 0.5, 1, 3.6]], 26, 0.62)
  llena('helechito', 'bosque', 420, 0.08, 0.92, 0.5, 1.15, (x, z) => senda(x, z) > 1)
  // Selva: dos ceibas dominan; el cacao crece a su sombra, como en la realidad.
  pon('ceiba', 'selva', [[9, -4, 0.94], [27, 9, 0.7]])
  pon('cacao', 'selva', [[2, 4.5, 0.95], [15, 4, 0.8], [3, -12, 0.9], [17, -11, 0.86], [-5, -2.5, 0.74]])
  pon('palma', 'selva', [[-11, 14.5, 1], [-3, 17.5, 0.82], [31, -6, 0.9], [-19, 12, 0.7], [24, -14, 0.78], [6, 19, 0.6]])
  pon('platano', 'selva', [[-9, -13, 1], [-13, -9.5, 0.86], [-5.5, -17.5, 0.9], [11, 14.5, 0.9], [15.5, 17, 0.76]])
  pon('helecho', 'selva', [[-7, 6.5, 0.8], [7, 10, 0.95], [19, -2, 0.7], [10, -17.5, 0.84], [23, 2.5, 0.9], [33, 3, 0.62], [-1, -7, 0.6]])
  pon('mangle', 'selva', [[-27.5, 3.5, 0.92], [-23.5, -8, 0.8], [-31, -3, 0.62]])
  pon('hibisco', 'selva', [[-14, 1.5, 0.9], [20, 17.5, 0.8], [29.5, 14, 0.86], [28, -11, 0.8]])
  pon('pasiflora', 'selva', [[-1, 12, 0.9], [12, -7.5, 0.76], [20, 10.5, 0.8]])
  pon('orquidea', 'selva', [[-9.6, 2.4, 1.1], [-9, 1.6, 1], [-8.4, 2.6, 1.15], [13.2, 0.3, 1], [13.9, 1, 1.1], [12.6, 1.2, 1]])
  for (const [a, b, n] of [[-17, -4, 9], [5, 1, 7], [25, -4, 8], [15, 10.5, 7]]) for (let i = 0; i < n; i++) { const g = i * DORADO, q = 0.62 * sqrt(i + 0.4); mete('paraiso', ...en('selva', a + cos(g) * q, b + sin(g) * q), mezcla(0.75, 1.05, r())) }
  for (let i = 0; i < 18; i++) mete('pina', ...en('selva', -1.5 + (i % 6) * 1.1, 13.6 + ((i / 6) | 0) * 1.15 - (i % 6) * 0.3), mezcla(0.8, 1.05, r()))
  entre('selva', [['palma', 0.4, 1, 2.2], ['platano', 0.6, 1, 1.7], ['helecho', 0.5, 1, 1.6], ['cacao', 0.6, 0.95, 2.2], ['helecho', 0.5, 0.9, 1.5], ['hibisco', 0.7, 1, 1.4], ['platano', 0.7, 1.05, 1.7]], 58, 0.66)
  llena('helechito', 'selva', 760, 0.08, 0.93, 0.6, 1.4, (x, z) => senda(x, z) > 1)
  // Desierto.
  pon('saguaro', 'desierto', [[10, 3, 1], [22, -8, 0.82], [-6, -8, 0.64], [27, 8, 0.9], [3, 14, 0.5], [-20, 3, 0.36], [16, 15, 0.7], [33, -1, 0.56]])
  pon('nopal', 'desierto', [[-1, 6.5, 1], [14, -12, 0.85], [-15, -9, 0.9], [20, 6, 0.7], [-24, -3, 0.7], [7, -17, 0.8], [-10, 13, 0.85], [29, -9, 0.72]])
  pon('maguey', 'desierto', [[4, -3, 1], [-11, 2, 0.95], [-4, 16, 0.8], [12, 9, 0.9], [21, 0, 0.84], [-26, 5, 0.7], [-17, 9, 0.9], [2, -10, 0.72], [25, 14, 0.76], [16, -17, 0.8], [30, 3, 0.7]])
  pon('biznaga', 'desierto', [[-7, -2, 1], [-5.6, -3, 0.6], [-6.6, -3.6, 0.42], [7, 8, 0.86], [8.2, 8.8, 0.5], [17, -5, 0.94], [18, -4, 0.5], [-16, -3, 0.8], [25, -3, 0.7], [-21, 8, 0.62], [1, 10, 0.7], [11, -7, 0.55], [-13, 7, 0.5]])
  entre('desierto', [['maguey', 0.55, 1, 1.3], ['nopal', 0.5, 0.95, 1.7], ['saguaro', 0.18, 0.95, 1.7], ['maguey', 0.4, 0.9, 1.1], ['nopal', 0.45, 0.8, 1.5]], 46, 0.86)
  for (let i = 0; i < 30; i++) { const [x, z] = orilla('desierto', r() * TAU, sqrt(r()) * 0.9); if (senda(x, z) < 1.2) continue; for (let j = 0; j < 1 + ((r() * 4) | 0); j++) mete('biznaga', x + (r() - 0.5) * 1.5, z + (r() - 0.5) * 1.5, mezcla(0.3, 0.95, r())) }
  for (let i = 0; i < 150; i++) { const [x, z] = orilla('desierto', r() * TAU, sqrt(r()) * 0.95); if (senda(x, z) > 1.2) mete('arenisca', x, z, mezcla(0.08, 0.7, r() ** 3)) }
  for (let i = 0; i < 150; i++) { const [x, z] = orilla('desierto', r() * TAU, sqrt(r()) * 0.95); if (senda(x, z) > 1) mete('hierba', x, z, mezcla(0.5, 0.95, r())) }
  // Árboles en flor.
  pon('jacaranda', 'flor', [[14, -8, 1], [24, 5, 0.94], [4, -15.5, 0.8], [-15, -7.5, 0.72]])
  pon('framboyan', 'flor', [[8, 9.5, 1], [-13, 12, 0.86], [28, -10, 0.8]])
  pon('cerezo', 'flor', [[-4, -5, 1], [-24, -2, 0.86], [-9, 3.5, 0.8], [15, 16.5, 0.92], [-21, 7, 0.7]])
  pon('magnolia', 'flor', [[33, 3, 0.9], [-3, 17.5, 0.8], [15, -19.5, 0.7]])
  pon('bugambilia', 'flor', [[-29, 3, 0.9], [-9, -16, 1], [1, 3, 0.9], [20, -2, 0.8], [24, 14.5, 0.9]])
  // Jardín de flores: franjas de color que repiten la forma del pétalo.
  const F = 'flores'
  for (const [id, k0, k1, paso, t0, t1] of CAMAS) cama(id, F, k0 - 0.008, k1 + 0.02, paso, t0, t1)
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const f = PI - s * (0.34 + i * 0.16); mete('nochebuena', ...orilla(F, f, 1.12), mezcla(0.6, 0.85, r())) }
  for (const s of [-1, 1]) for (let i = 0; i < 7; i++) mete('rosa', ...orilla(F, s * (0.28 + i * 0.2), 1.1), mezcla(0.85, 1.1, r()))
  // Huerto: milpa al centro, surcos a los lados y frutales atrás.
  const H = 'huerto', surco = (id, r0, r1, s, paso, t0, t1) => { for (let x = r0; x <= r1; x += paso) mete(id, ...en(H, x + (r() - 0.5) * 0.2, s + (r() - 0.5) * 0.15), mezcla(t0, t1, r())) }
  for (let j = 0; j < 7; j++) { const s = -6 + j * 1.9; surco('maiz', -10, 7, s, 1.1, 0.85, 1.05); surco('frijol', -9.5, 7, s + 0.45, 1.6, 0.8, 1.1) }
  for (let j = 0; j < 3; j++) surco('calabaza', -8.6, 6, -4.9 + j * 4.4, 4.4, 0.8, 1.1)
  for (const [id, s, r0, r1, paso] of [['jitomate', -9.6, -16, 9, 1.05], ['jitomate', -11, -14, 8, 1.05], ['chile', -13, -14, 7, 0.85], ['chile', -14.3, -12, 5, 0.85], ['papa', 9.6, -17, 9, 0.8], ['papa', 10.9, -16, 8, 0.8], ['zanahoria', 12.7, -15, 6, 0.55], ['zanahoria', 13.6, -14, 5, 0.55], ['fresa', 15.3, -12, 3, 0.6], ['fresa', 16.2, -11, 2, 0.6]]) surco(id, r0, r1, s, paso, 0.85, 1.1)
  pon('aguacate', H, [[20, -10.5, 0.94], [28, 4, 0.76]])
  pon('mango', H, [[19, 9.5, 0.82]])
  pon('naranjo', H, [[14, -18, 0.92], [-19, -9.5, 0.9], [30.5, -7, 0.86], [-23, -3.5, 0.8]])
  pon('manzano', H, [[12, 18, 0.96], [-19, 9.5, 0.86], [28.5, 13.5, 0.9], [-23.5, 4, 0.76]])
  banda('cempasuchil', H, 0.935, 0.6 * ralo, 0.7, 0.95)
  banda('cempasuchil', H, 0.905, 0.6 * ralo, 0.7, 0.95, 0.5)
  // Las dos hojas del tallo: lavanda y helechos.
  for (const [i, H1] of HOJAS.entries()) { if (!i) { mete('invernadero', VIVERO.x, VIVERO.z, 1, { giro: -VIVERO.giro }); continue } const [cx, cz] = [0, 1].map((k) => H1.reduce((s, p) => s + p[k], 0) / H1.length); for (let k = 0; k < 90; k++) { const p = H1[k % H1.length], q = H1[(k + 1) % H1.length], u = r(), w = sqrt(r()) * 0.86; mete(i ? 'helechito' : 'paraiso', mezcla(cx, mezcla(p[0], q[0], u), w), mezcla(cz, mezcla(p[1], q[1], u), w), mezcla(0.7, 1.1, r())) } }
  // Un bosque lejano abraza el jardín; se dibuja casi siempre como retrato plano.
  for (let i = 0; i < 330; i++) {
    const a = r() * TAU, q = mezcla(121, 196, sqrt(r())), x = sin(a) * q, z = cos(a) * q
    if (TALLO.some(([tx, tz]) => hypot(x - tx, z - tz) < 15) || HOJAS.some((h) => h.some((p) => hypot(p[0] - x, p[1] - z) < 13))) continue
    mete(['encino', 'pino', 'encino', 'liquidambar', 'pino', 'oyamel'][(i * 7) % 6], x, z, mezcla(0.55, 1, r()), { fondo: true })
  }
  // Pasto alto y suelto donde nadie pisa.
  for (let i = 0; i < 2600; i++) { const a = r() * TAU, q = mezcla(24, 150, sqrt(r())), x = sin(a) * q, z = cos(a) * q, p = PETALOS.find((p) => dentro(p, x, z) < 1.09); if ((p && !['mundo', 'flor', 'bosque'].includes(p.id)) || (p && dentro(p, x, z) > 0.94) || senda(x, z) < 2.4) continue; mete('hierba', x, z, mezcla(0.5, 1.1, r())) }
  // Las especies nuevas van al final: así no se mueve lo que ya estaba sembrado.
  for (const a0 of [1.33, 2.28, 3.54, 5]) for (let i = 0; i < 7; i++) { const a = a0 + (i - 3) * 0.045 + (r() - 0.5) * 0.03, q = mezcla(15, 16.7, r()); mete('tule', sin(a) * q, cos(a) * q, mezcla(0.7, 1, r())) }
  for (const a0 of [0.66, 2.02, 3.22, 4.74]) for (let i = 0; i < 6; i++) { const a = a0 + (i - 2.5) * 0.05 + (r() - 0.5) * 0.03, q = mezcla(17.1, 18.3, r()); mete('lobelia', sin(a) * q, cos(a) * q, mezcla(0.8, 1.1, r())) }
  pon('liquidambar', 'bosque', [[29, -10.5, 0.86], [31, 10, 0.74], [7, 10, 0.6], [6, -20, 0.66]])
  pon('madrono', 'bosque', [[-10, 17.5, 1], [-31, 6, 0.9], [-33, -4, 0.8], [0, 4, 0.84], [3.5, -8.5, 0.92]])
  pon('cafe', 'selva', [[-1.5, -15, 1], [0.4, -16.8, 0.85], [11, 7.5, 1], [12.6, 9.3, 0.86], [17, -6, 0.95], [-13.5, 9, 1], [-11.6, 9.8, 0.8], [24, 15.5, 0.9], [-22.5, 7, 0.86]])
  pon('vainilla', 'selva', [[-16, -12.5, 1], [-14.8, -13, 0.86], [-26.5, -4, 0.94], [23, -9.5, 1], [2.5, -20.5, 0.9]])
  pon('ocotillo', 'desierto', [[0, -18, 1], [15, 5, 0.94], [-5.5, 11, 0.9], [31.5, 7, 0.86], [-24.5, 9, 0.8], [-10, -9, 1], [22, 17, 0.9], [12.5, -19.5, 0.76]])
  for (const [a, b] of [[-15.5, 4], [22.5, 10], [11, 19], [-9.5, -18.5], [-32.5, -3.5]]) pon('sabila', 'desierto', [[a, b, 1], [a + 1.1, b + 0.6, 0.8], [a - 0.4, b + 1.2, 0.9], [a + 0.5, b - 1.1, 0.7]])
  pon('cazahuate', 'flor', [[-23, -10.5, 0.94], [5, 19, 0.86], [20.5, -14.5, 1]])
  pon('plumeria', 'flor', [[-2.5, 9, 1], [4.5, -6, 0.9], [-27.5, 8.5, 0.86], [17, 9.5, 0.8]])
  pon('camelia', 'mundo', [[-9, 7, 1], [-7, 8.8, 0.8], [-24, -10.5, 1], [-3, -11.5, 0.92], [7, -19, 0.86], [-23, 12.5, 0.9]])
  pon('bambu', 'mundo', [[-7, 17.5, 0.8], [25.5, -11.5, 1], [15.5, 17.5, 0.86], [-13.5, -3.5, 0.55]])
  // La flor de tigre brota donde el tulipán ya se secó, y el mirasol donde hubo amapolas: la misma cama da dos veces.
  cama('tigridia', F, 0.8, 0.705, 0.62, 0.9, 1.15)
  cama('mirasol', F, 0.54, 0.445, 0.86, 0.8, 1.05)
  for (let j = 0; j < 3; j++) surco('amaranto', -11, 4 - j, -16.4 - j * 1.1, 0.72, 0.75, 1)
  pon('tejocote', H, [[5, 19.5, 1], [-30, 5.5, 0.9], [19.5, 17, 0.8], [-29.5, -5.5, 0.84]])
  // Segunda ampliación: 58 plantas más.
  // Montón redondo alrededor de un punto; paso es la distancia entre una y otra.
  const monton = (id, x, z, n, paso, t0, t1, mas) => { for (let i = 0; i < n; i++) { const g = i * DORADO + x, q = paso * 0.62 * sqrt(i + 0.25); mete(id, x + cos(g) * q, z + sin(g) * q, mezcla(t0, t1, r()), mas) } },
    grupo = (id, pet, lista, n, paso, t0, t1) => { for (const [a, b] of lista) { const [x, z] = en(pet, a, b); monton(id, x, z, n, paso, t0, t1); ocupa.push([x, z, paso * 0.62 * sqrt(n)]) } },
    // Parcela de hileras rectas: cols a lo largo y filas a lo ancho.
    parcela = (id, pet, a, b, cols, filas, pa, pb, t0, t1) => { for (let i = 0; i < cols; i++) for (let j = 0; j < filas; j++) mete(id, ...en(pet, a + (i - (cols - 1) / 2) * pa + (r() - 0.5) * pa * 0.12, b + (j - (filas - 1) / 2) * pb + (r() - 0.5) * pb * 0.12), mezcla(t0, t1, r())); ocupa.push([...en(pet, a, b), max(cols * pa, filas * pb) / 2]) },
    agua = { agua: true }, ribera = (id, a0, n, da, q0, q1, t0, t1) => { for (let i = 0; i < n; i++) { const a = a0 + (i - (n - 1) / 2) * da + (r() - 0.5) * da * 0.4, q = mezcla(q0, q1, r()); mete(id, sin(a) * q, cos(a) * q, mezcla(t0, t1, r())) } }
  // Lago: la victoria al centro, los lotos en los huecos de los nenúfares y los papiros en la orilla.
  for (const [x, z, t] of [[3.6, 2.6, 1], [-3.4, 3.8, 0.84], [2.2, -3.4, 0.7]]) mete('victoria', x, z, t, agua)
  for (const [a, q, n] of [[1.25, 13, 5], [3.62, 12.6, 5], [4.95, 12.8, 4]]) monton('loto', sin(a) * q, cos(a) * q, n, 1.5, 0.75, 1.05, agua)
  for (const [a, q, n] of [[2.4, 13.2, 7], [6.1, 12.8, 7], [0.02, 9.2, 5]]) monton('lirio-acuatico', sin(a) * q, cos(a) * q, n, 0.9, 0.8, 1.15, agua)
  for (const a of [0.96, 2.62, 5.86]) ribera('papiro', a, 4, 0.085, 15.6, 16.8, 0.7, 1)
  for (const a of [0.08, 1.86, 3.96, 5.36]) ribera('lirio-amarillo', a, 7, 0.045, 16.2, 17.4, 0.8, 1.1)
  // Bosque: el musgo viste las piedras y la sombra.
  pon('cedro-blanco', 'bosque', [[-21.5, 16.3, 0.56], [-28.5, 11.8, 0.48]])
  pon('fresno', 'bosque', [[-22.5, -15.7, 0.56], [1.5, 15.3, 0.46]])
  pon('aile', 'bosque', [[36, 4.3, 0.62], [24, -18.2, 0.56], [34.2, 6.6, 0.5]])
  pon('tepozan', 'bosque', [[-17.5, -17.7, 0.9], [-31.5, -9.7, 0.8], [-16, 18.3, 0.7]])
  pon('eloxochitl', 'bosque', [[23, 18.8, 0.58], [14.5, -3.7, 0.5]])
  for (const [a, b] of [[-20.8, 0.2], [-18.4, 2.6], [-8, 9.8], [-6.4, -12.6], [4.4, 7.4], [17, 2.4], [24, -7], [8, -6]]) monton('musgo', ...en('bosque', a, b), 16, 0.42, 0.8, 1.4)
  // Selva.
  pon('chicozapote', 'selva', [[-8, 20.8, 0.56]])
  pon('hule', 'selva', [[35, 7.3, 0.5]])
  pon('palo-mulato', 'selva', [[-33.5, -7.7, 0.72], [-31, 9.8, 0.6]])
  pon('monstera', 'selva', [[-21.5, 16.3, 1], [32.5, -11.2, 0.9], [-13.5, 18.8, 0.8]])
  grupo('heliconia', 'selva', [[20.5, -19.7], [15, 21.3]], 4, 1.7, 0.75, 1.05)
  pon('pitahaya', 'selva', [[-1, 21.8, 1], [-16.5, -18.2, 0.95], [-18.8, -17, 0.8]])
  pon('papaya', 'selva', [[-8.5, -20.7, 1], [-11, -19.6, 0.8]])
  // Árboles del mundo.
  pon('higuera-de-bengala', 'mundo', [[-31.5, 9.3, 0.6]])
  pon('eucalipto-arcoiris', 'mundo', [[2, 21.8, 0.76], [-34, -6.7, 0.6]])
  pon('cedro-del-libano', 'mundo', [[-3, -21.7, 0.66], [-18, 17.8, 0.5]])
  pon('olivo', 'mundo', [[-19.5, -17.2, 1], [-15, 6.8, 0.84], [11, 21.8, 0.8]])
  pon('drago', 'mundo', [[35.5, 6.3, 1]])
  pon('arbol-del-viajero', 'mundo', [[25, -17.7, 0.9], [5, -10.7, 0.72]])
  // Árboles en flor.
  pon('primavera', 'flor', [[-33, -8.2, 0.74], [35.5, -5.7, 0.56]])
  pon('macuilis', 'flor', [[-17, -18.2, 0.78], [-34.5, 6.3, 0.6]])
  pon('arbol-de-las-manitas', 'flor', [[-23, 15.3, 0.76]])
  pon('lluvia-de-oro', 'flor', [[31.5, 12.3, 0.86], [8.5, -22.2, 0.64]])
  pon('glicinia', 'flor', [[-3.5, -21.2, 1]])
  // Desierto.
  pon('mezquite', 'desierto', [[-5, -21.2, 0.8], [-12.5, 19.3, 0.72]])
  pon('cirio', 'desierto', [[20.5, -19.7, 0.9], [31, -13.2, 0.7], [16, 20.8, 0.56]])
  pon('viejito', 'desierto', [[-20.5, -16.7, 1], [-27.5, 12.8, 0.84], [-18.8, -18.4, 0.6]])
  pon('palma-china', 'desierto', [[-32, 9.3, 0.8], [36, -3.7, 0.9]])
  grupo('biznaga-dorada', 'desierto', [[-20, 16.8], [-1, -13.2]], 7, 1.15, 0.5, 1)
  parcela('agave-azul', 'desierto', 3.8, -22, 3, 2, 2.3, 2.5, 0.8, 1)
  // Huerto: una parcela para cada cultivo.
  parcela('trigo', H, 12.5, -6.4, 9, 8, 0.62, 0.62, 0.85, 1.05)
  parcela('arroz', H, -14.5, -4.6, 6, 6, 0.8, 0.8, 0.85, 1.05)
  parcela('vid', H, 8, -17.6, 3, 2, 2.6, 2.4, 0.9, 1.05)
  parcela('cana', H, 12, 11.8, 3, 2, 1.7, 1.9, 0.75, 1)
  parcela('sandia', H, 15, 3.1, 3, 2, 1.9, 1.9, 0.85, 1.1)
  parcela('brocoli', H, 21.6, 2.7, 4, 3, 0.95, 1, 0.85, 1.1)
  parcela('cebolla', H, -25, -8.9, 9, 4, 0.42, 0.8, 0.8, 1.1)
  parcela('cacahuate', H, 25, -5.6, 5, 4, 0.75, 0.9, 0.85, 1.1)
  // Jardín de flores: orillas que florecen cuando descansa la cama de al lado, y arbustos en los dos costados.
  banda('narciso', F, 0.832, 0.34 * ralo, 0.9, 1.15)
  banda('narciso', F, 0.84, 0.34 * ralo, 0.9, 1.15, 0.5)
  banda('pensamiento', F, 0.967, 0.36 * ralo, 0.9, 1.2)
  banda('pensamiento', F, 0.692, 0.36 * ralo, 0.9, 1.2)
  banda('margarita', F, 0.562, 0.5 * ralo, 0.85, 1.1)
  banda('margarita', F, 0.437, 0.5 * ralo, 0.85, 1.1)
  // Bulbos entre las plantas de verano: florecen en primavera y se secan justo cuando brotan las demás.
  cama('narciso', F, 0.672, 0.58, 0.5, 0.9, 1.15)
  cama('tulipan', F, 0.418, 0.33, 0.46, 0.85, 1.1)
  cama('narciso', F, 0.3, 0.206, 0.47, 0.9, 1.15)
  cama('tulipan', F, 0.188, 0, 0.48, 0.85, 1.1)
  for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) mete('hortensia', ...orilla(F, s * (1.6 + i * 0.12), 1.11), mezcla(0.8, 1.05, r())); for (let i = 0; i < 6; i++) mete('peonia', ...orilla(F, s * (0.36 + i * 0.2), 1.1), mezcla(0.85, 1.1, r())) }
  // Diente de león: nadie lo siembra, sale solo en el pasto.
  for (let i = 0; i < 260 / ralo; ) { const a = r() * TAU, q = mezcla(23, 76, sqrt(r())), x = sin(a) * q, z = cos(a) * q, n = 2 + ((r() * 5) | 0), c = PETALOS.find((t) => dentro(t, x, z) < 1.09); i += n; if ((c && !['mundo', 'flor'].includes(c.id)) || senda(x, z) < 1.6) continue; monton('diente-de-leon', x, z, n, 0.7, 0.8, 1.15) }
  // Invernadero: las chicas sobre las mesas, en macizos; el titán y la welwitschia, en el pasillo.
  const mesa = (id, lado, a0, a1, filas, paso, t0, t1) => { const n = max(1, Math.round((a1 - a0) / paso)); for (let i = 0; i < n; i++) for (let j = 0; j < filas; j++) mete(id, ...enVivero(mezcla(a0, a1, (i + 0.5 + (r() - 0.5) * 0.3) / n), lado * 2.38 + ((j + 0.5) / filas - 0.5) * 1.12 + (r() - 0.5) * 0.06), mezcla(t0, t1, r()), { sobre: 0.68 }) }
  mesa('sarracenia', -1, -6, -3.1, 3, 0.42, 0.8, 1.1)
  mesa('venus', -1, -2.8, 0.2, 3, 0.42, 0.9, 1.2)
  mesa('rocio-de-sol', -1, 0.5, 3, 3, 0.4, 0.9, 1.2)
  mesa('nepenthes', -1, 3.3, 6, 2, 0.7, 0.85, 1.1)
  mesa('piedra-viva', 1, -6, -3.1, 3, 0.42, 0.9, 1.2)
  mesa('violeta-de-barranca', 1, -2.8, 0.6, 3, 0.45, 0.9, 1.2)
  mesa('sensitiva', 1, 1, 6, 2, 0.62, 0.85, 1.1)
  mete('titan', ...enVivero(3.4, 0), 0.82)
  mete('welwitschia', ...enVivero(-3.2, 0), 0.72)
  // Las orillas de la cama de flores cruzan el sendero del tallo: ahí no se siembra nada.
  for (const id of ['nochebuena', 'hortensia']) L[id] = L[id].filter((q) => senda(q.x, q.z) > 2)
  return L
}
// Plano pintado: rojo = grava, verde = hojarasca, azul = tierra labrada; negro = pasto.
export function dibuja(L, lado = 1024) {
  const o = typeof OffscreenCanvas === 'undefined' ? Object.assign(document.createElement('canvas'), { width: lado, height: lado }) : new OffscreenCanvas(lado, lado), c = o.getContext('2d'), k = lado / LADO
  c.fillStyle = '#000'
  c.fillRect(0, 0, lado, lado)
  c.setTransform(k, 0, 0, k, lado / 2, lado / 2)
  const petalo = (id, e = 1) => { c.beginPath(); for (let i = 0; i <= 96; i++) c.lineTo(...orilla(id, (i / 96) * TAU, e)); c.closePath() },
    llena = (id, col, e) => { petalo(id, e); c.fillStyle = col; c.fill() }
  llena('bosque', '#0b0')
  llena('selva', '#080')
  llena('desierto', '#d00')
  // Hojarasca al pie de cada árbol.
  c.globalCompositeOperation = 'lighter'
  for (const [id, q] of [['secuoya', 9], ['baobab', 8], ['araucaria', 6], ['ginkgo', 6], ['arce', 7], ['abedul', 3.4], ['jacaranda', 6], ['framboyan', 6], ['cerezo', 4.6], ['magnolia', 6], ['ahuehuete', 6], ['sauce', 4], ['aguacate', 5], ['mango', 6], ['naranjo', 3], ['manzano', 3.4], ['bugambilia', 2.4], ['liquidambar', 6], ['madrono', 4], ['cazahuate', 4], ['plumeria', 3], ['camelia', 2], ['bambu', 4], ['tejocote', 3.2], ['cedro-blanco', 5], ['fresno', 6], ['aile', 5], ['tepozan', 3.6], ['eloxochitl', 5], ['higuera-de-bengala', 12], ['eucalipto-arcoiris', 7], ['cedro-del-libano', 7], ['olivo', 3.4], ['drago', 3.4], ['arbol-del-viajero', 2.6], ['primavera', 7], ['macuilis', 6.5], ['arbol-de-las-manitas', 6], ['lluvia-de-oro', 5], ['glicinia', 4], ['monstera', 2.4], ['hortensia', 1.2], ['peonia', 0.9]]) for (const p of L[id] || []) { if (p.fondo) continue; const R = q * p.talla, g = c.createRadialGradient(p.x, p.z, R * 0.25, p.x, p.z, R); g.addColorStop(0, '#0d0'); g.addColorStop(1, '#000'); c.fillStyle = g; c.beginPath(); c.arc(p.x, p.z, R, 0, TAU); c.fill() }
  c.globalCompositeOperation = 'source-over'
  // Camas de flores y surcos.
  const F = 'flores'
  for (const [, a, b] of CAMAS) { llena(F, '#00f', a); if (b) llena(F, '#000', b + 0.014) }
  for (const s of [-1, 1]) for (const [f0, f1] of [[0.2, PI - 0.28]]) { c.beginPath(); for (let i = 0; i <= 16; i++) c.lineTo(...orilla(F, s * mezcla(f0, f1, i / 16), 1.11)); c.strokeStyle = '#00f'; c.lineWidth = 2; c.lineCap = 'round'; c.stroke() }
  const franja = (id, r0, r1, s, w, col = '#00f') => { c.beginPath(); c.moveTo(...en(id, r0, s)); c.lineTo(...en(id, r1, s)); c.lineWidth = w; c.lineCap = 'round'; c.strokeStyle = col; c.stroke() }
  for (let j = 0; j < 7; j++) franja('huerto', -10.6, 7.6, -6 + j * 1.9, 1.34)
  for (const [s, a, b, w] of [[-10.3, -16.5, 9.5, 2.5], [-13.65, -14.4, 7.2, 2.3], [10.25, -17.4, 9.4, 2.3], [13.15, -15.4, 6.4, 1.7], [15.75, -12.4, 3.4, 1.7], [-17.4, -11.4, 3.6, 3]]) franja('huerto', a, b, s, w)
  for (const [a, b, w, h, col] of [[12.5, -6.4, 6, 5.4, '#00f'], [-14.5, -4.6, 5.4, 5.4, '#00f'], [8, -17.6, 8, 5, '#00f'], [12, 11.8, 5.4, 4.2, '#00f'], [15, 3.1, 6, 4, '#00f'], [21.6, 2.7, 4.2, 3.2, '#00f'], [-25, -8.9, 4.2, 3.4, '#00f'], [25, -5.6, 4.2, 3.8, '#00f']]) { c.beginPath(); for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) c.lineTo(...en('huerto', a + (i * w) / 2, b + (j * h) / 2)); c.closePath(); c.fillStyle = c.strokeStyle = col; c.lineJoin = 'round'; c.lineWidth = 0.5; c.fill(); c.stroke() }
  petalo('huerto', 0.93)
  c.lineWidth = 1.3
  c.strokeStyle = '#00f'
  c.stroke()
  c.beginPath()
  suave(c, HOJAS[1], true)
  c.fillStyle = '#00f'
  c.fill()
  c.lineWidth = 1.5
  c.strokeStyle = '#f00'
  c.stroke()
  // Invernadero: un paso de grava lo rodea y otro lo une al sendero.
  c.save()
  c.translate(VIVERO.x, VIVERO.z)
  c.rotate(VIVERO.giro)
  c.fillStyle = '#f00'
  c.fillRect(-8.7, -4.9, 17.4, 9.8)
  c.fillRect(-20, -0.9, 12, 1.8)
  c.restore()
  // Senderos.
  c.strokeStyle = '#f00'
  for (const p of PETALOS) {
    petalo(p.id, 1.035)
    c.lineWidth = 1.7
    c.stroke()
    // Nervio central: por aquí se camina entre los árboles.
    if (p.id === F) continue
    c.beginPath()
    suave(c, nervio(p.id))
    c.lineWidth = 1.25
    c.stroke()
  }
  c.beginPath()
  c.arc(0, 0, 20.6, 0, TAU)
  c.lineWidth = 2
  c.stroke()
  c.beginPath()
  suave(c, TALLO)
  c.lineWidth = 3
  c.stroke()
  const px = c.getImageData(0, 0, lado, lado).data
  return { lienzo: o, camino: (x, z) => px[((max(0, min(lado - 1, ((z + LADO / 2) * k) | 0)) * lado + max(0, min(lado - 1, ((x + LADO / 2) * k) | 0))) * 4)] / 255 }
}
